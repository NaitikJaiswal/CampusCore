package com.campuscore.controller;

import com.campuscore.model.*;
import com.campuscore.repository.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {

    private static final Set<String> VALID_STATUSES = Set.of("PRESENT", "ABSENT", "LATE", "EXCUSED");

    private final AttendanceRepository attendanceRepo;
    private final StudentRepository studentRepo;
    private final SubjectRepository subjectRepo;
    private final FacultyRepository facultyRepo;
    private final UserRepository userRepo;

    public AttendanceController(AttendanceRepository attendanceRepo, StudentRepository studentRepo,
                                SubjectRepository subjectRepo, FacultyRepository facultyRepo, UserRepository userRepo) {
        this.attendanceRepo = attendanceRepo;
        this.studentRepo = studentRepo;
        this.subjectRepo = subjectRepo;
        this.facultyRepo = facultyRepo;
        this.userRepo = userRepo;
    }

    @GetMapping("/student")
    @PreAuthorize("hasRole('STUDENT')")
    public Map<String, Object> getStudentAttendance(Authentication auth) {
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        Student student = studentRepo.findByUser(user).orElseThrow();

        List<AttendanceRecord> records = attendanceRepo.findByStudentIdOrderByDateDesc(student.getId());
        long countedTotal = records.stream().filter(r -> !"EXCUSED".equalsIgnoreCase(r.getStatus())).count();
        long attended = records.stream()
                .filter(r -> "PRESENT".equalsIgnoreCase(r.getStatus()) || "LATE".equalsIgnoreCase(r.getStatus()))
                .count();
        long absent = records.stream().filter(r -> "ABSENT".equalsIgnoreCase(r.getStatus())).count();
        long excused = records.stream().filter(r -> "EXCUSED".equalsIgnoreCase(r.getStatus())).count();
        double overallPct = countedTotal == 0 ? 0.0 : Math.round((attended * 1000.0) / countedTotal) / 10.0;

        Map<Long, List<AttendanceRecord>> bySubject = records.stream()
                .collect(Collectors.groupingBy(r -> r.getSubject().getId()));

        List<Map<String, Object>> subjectSummary = bySubject.values().stream().map(list -> {
            Subject s = list.get(0).getSubject();
            long sCounted = list.stream().filter(r -> !"EXCUSED".equalsIgnoreCase(r.getStatus())).count();
            long sAttended = list.stream()
                    .filter(r -> "PRESENT".equalsIgnoreCase(r.getStatus()) || "LATE".equalsIgnoreCase(r.getStatus()))
                    .count();
            long sAbsent = list.stream().filter(r -> "ABSENT".equalsIgnoreCase(r.getStatus())).count();
            long sExcused = list.stream().filter(r -> "EXCUSED".equalsIgnoreCase(r.getStatus())).count();
            double pct = sCounted == 0 ? 0.0 : Math.round((sAttended * 1000.0) / sCounted) / 10.0;

            long classesNeededFor75 = 0;
            long safeBunks = 0;
            if (sCounted > 0) {
                if (pct < 75.0) {
                    classesNeededFor75 = Math.max(0, 3 * sCounted - 4 * sAttended);
                } else {
                    safeBunks = Math.max(0, (4 * sAttended - 3 * sCounted) / 3);
                }
            }

            return Map.<String, Object>ofEntries(
                    Map.entry("subjectId", s.getId()),
                    Map.entry("subjectCode", s.getCode()),
                    Map.entry("subjectName", s.getName()),
                    Map.entry("totalClasses", sCounted),
                    Map.entry("presentClasses", sAttended),
                    Map.entry("absentClasses", sAbsent),
                    Map.entry("excusedClasses", sExcused),
                    Map.entry("percentage", pct),
                    Map.entry("belowThreshold", sCounted > 0 && pct < 75.0),
                    Map.entry("classesNeededFor75", classesNeededFor75),
                    Map.entry("safeBunks", safeBunks)
            );
        }).toList();

        List<Map<String, Object>> history = records.stream().map(r -> Map.<String, Object>of(
                "id", r.getId(),
                "date", r.getDate().toString(),
                "subjectCode", r.getSubject().getCode(),
                "subjectName", r.getSubject().getName(),
                "status", r.getStatus()
        )).toList();

        return Map.of(
                "overallPercentage", overallPct,
                "totalClasses", countedTotal,
                "presentClasses", attended,
                "absentClasses", absent,
                "excusedClasses", excused,
                "belowThreshold", overallPct < 75.0 && countedTotal > 0,
                "subjectSummary", subjectSummary,
                "history", history
        );
    }

    @GetMapping("/session")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN')")
    public List<Map<String, Object>> getAttendanceSession(
            Authentication auth,
            @RequestParam Long subjectId,
            @RequestParam int semester,
            @RequestParam String section,
            @RequestParam String date) {
        Subject subject = verifySubjectAccess(auth, subjectId);
        LocalDate parsedDate = LocalDate.parse(date);

        List<Student> students = studentRepo.findBySemesterAndSection(semester, section.trim().toUpperCase())
                .stream()
                .filter(s -> s.getDepartment().getId().equals(subject.getDepartment().getId()))
                .toList();

        Map<Long, String> existingByStudent = attendanceRepo.findBySubjectIdAndDate(subjectId, parsedDate)
                .stream()
                .collect(Collectors.toMap(a -> a.getStudent().getId(), AttendanceRecord::getStatus, (a, b) -> b));

        return students.stream().map(st -> Map.<String, Object>of(
                "studentId", st.getId(),
                "usn", st.getUsn(),
                "fullName", st.getUser().getFullName(),
                "status", existingByStudent.getOrDefault(st.getId(), "PRESENT"),
                "alreadySaved", existingByStudent.containsKey(st.getId())
        )).toList();
    }

    public record StudentAttendanceItem(Long studentId, String status) {}
    public record SaveAttendanceRequest(Long subjectId, String date, List<StudentAttendanceItem> entries) {}

    @PostMapping("/session")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN')")
    @Transactional
    public Map<String, Object> saveAttendanceSession(Authentication auth, @RequestBody SaveAttendanceRequest req) {
        if (req.subjectId() == null || req.date() == null || req.entries() == null) {
            throw new IllegalArgumentException("Subject, date, and attendance entries are required");
        }
        Subject subject = verifySubjectAccess(auth, req.subjectId());
        LocalDate parsedDate = LocalDate.parse(req.date());

        int savedCount = 0;
        for (StudentAttendanceItem item : req.entries()) {
            String status = item.status() != null ? item.status().trim().toUpperCase() : "";
            if (!VALID_STATUSES.contains(status)) {
                throw new IllegalArgumentException("Invalid attendance status: " + item.status());
            }
            Student student = studentRepo.findById(item.studentId())
                    .orElseThrow(() -> new NoSuchElementException("Student not found: " + item.studentId()));

            AttendanceRecord record = attendanceRepo
                    .findByStudentIdAndSubjectIdAndDate(student.getId(), subject.getId(), parsedDate)
                    .orElseGet(() -> new AttendanceRecord(student, subject, parsedDate, status));
            record.setStatus(status);
            attendanceRepo.save(record);
            savedCount++;
        }

        return Map.of("saved", savedCount, "date", parsedDate.toString(), "subjectCode", subject.getCode());
    }

    @GetMapping("/history")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN')")
    public List<Map<String, Object>> getSubjectAttendanceHistory(Authentication auth, @RequestParam Long subjectId) {
        verifySubjectAccess(auth, subjectId);
        return attendanceRepo.findBySubjectIdOrderByDateDesc(subjectId).stream()
                .map(r -> Map.<String, Object>of(
                        "id", r.getId(),
                        "date", r.getDate().toString(),
                        "usn", r.getStudent().getUsn(),
                        "studentName", r.getStudent().getUser().getFullName(),
                        "section", r.getStudent().getSection(),
                        "status", r.getStatus()
                )).toList();
    }

    private Subject verifySubjectAccess(Authentication auth, Long subjectId) {
        Subject subject = subjectRepo.findById(subjectId)
                .orElseThrow(() -> new NoSuchElementException("Subject not found"));
        boolean isAdmin = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        if (!isAdmin) {
            User user = userRepo.findByUsername(auth.getName()).orElseThrow();
            Faculty faculty = facultyRepo.findByUser(user).orElseThrow();
            if (subject.getFaculty() == null || !subject.getFaculty().getId().equals(faculty.getId())) {
                throw new AccessDeniedException("You are not assigned to subject " + subject.getCode());
            }
        }
        return subject;
    }
}
