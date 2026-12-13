package com.campuscore.controller;

import com.campuscore.model.*;
import com.campuscore.repository.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/marks")
public class MarksController {

    private final MarkRepository markRepo;
    private final StudentRepository studentRepo;
    private final SubjectRepository subjectRepo;
    private final FacultyRepository facultyRepo;
    private final UserRepository userRepo;

    public MarksController(MarkRepository markRepo, StudentRepository studentRepo,
                           SubjectRepository subjectRepo, FacultyRepository facultyRepo, UserRepository userRepo) {
        this.markRepo = markRepo;
        this.studentRepo = studentRepo;
        this.subjectRepo = subjectRepo;
        this.facultyRepo = facultyRepo;
        this.userRepo = userRepo;
    }

    @GetMapping("/student")
    @PreAuthorize("hasRole('STUDENT')")
    public Map<String, Object> getStudentMarks(Authentication auth) {
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        Student student = studentRepo.findByUser(user).orElseThrow();

        List<MarkRecord> marks = markRepo.findByStudentId(student.getId());
        double totalSum = marks.stream().mapToDouble(MarkRecord::getTotalMarks).sum();
        double maxSum = marks.stream().mapToDouble(MarkRecord::getMaxMarks).sum();
        double average = marks.isEmpty() ? 0.0 : Math.round((totalSum / marks.size()) * 10.0) / 10.0;
        double percentage = maxSum == 0 ? 0.0 : Math.round((totalSum * 1000.0) / maxSum) / 10.0;
        long failedCount = marks.stream().filter(m -> "F".equalsIgnoreCase(m.getGrade())).count();
        int totalCredits = marks.stream().mapToInt(m -> m.getSubject().getCredits()).sum();
        double sgpa = DashboardController.calculateSgpa(marks);

        List<Map<String, Object>> subjects = marks.stream().map(m -> Map.<String, Object>ofEntries(
                Map.entry("id", m.getId()),
                Map.entry("subjectCode", m.getSubject().getCode()),
                Map.entry("subjectName", m.getSubject().getName()),
                Map.entry("credits", m.getSubject().getCredits()),
                Map.entry("ia1", m.getIa1()),
                Map.entry("ia2", m.getIa2()),
                Map.entry("ia3", m.getIa3()),
                Map.entry("internalMarks", m.getInternalMarks()),
                Map.entry("assignmentMarks", m.getAssignmentMarks()),
                Map.entry("practicalMarks", m.getPracticalMarks()),
                Map.entry("totalMarks", m.getTotalMarks()),
                Map.entry("maxMarks", m.getMaxMarks()),
                Map.entry("grade", m.getGrade()),
                Map.entry("gradePoints", m.getGradePoints())
        )).toList();

        return Map.of(
                "averageMarks", average,
                "overallPercentage", percentage,
                "sgpa", sgpa,
                "totalCredits", totalCredits,
                "failedSubjects", failedCount,
                "subjects", subjects
        );
    }

    @GetMapping("/subject")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN')")
    public List<Map<String, Object>> getSubjectMarks(
            Authentication auth,
            @RequestParam Long subjectId,
            @RequestParam int semester,
            @RequestParam String section) {
        Subject subject = verifySubjectAccess(auth, subjectId);
        List<Student> students = studentRepo.findBySemesterAndSection(semester, section.trim().toUpperCase())
                .stream()
                .filter(s -> s.getDepartment().getId().equals(subject.getDepartment().getId()))
                .toList();

        Map<Long, MarkRecord> marksByStudent = markRepo.findBySubjectId(subjectId)
                .stream()
                .collect(Collectors.toMap(m -> m.getStudent().getId(), m -> m, (a, b) -> b));

        return students.stream().map(st -> {
            MarkRecord m = marksByStudent.get(st.getId());
            return Map.<String, Object>ofEntries(
                    Map.entry("studentId", st.getId()),
                    Map.entry("usn", st.getUsn()),
                    Map.entry("fullName", st.getUser().getFullName()),
                    Map.entry("ia1", m != null ? m.getIa1() : 0.0),
                    Map.entry("ia2", m != null ? m.getIa2() : 0.0),
                    Map.entry("ia3", m != null ? m.getIa3() : 0.0),
                    Map.entry("internalMarks", m != null ? m.getInternalMarks() : 0.0),
                    Map.entry("assignmentMarks", m != null ? m.getAssignmentMarks() : 0.0),
                    Map.entry("practicalMarks", m != null ? m.getPracticalMarks() : 0.0),
                    Map.entry("totalMarks", m != null ? m.getTotalMarks() : 0.0),
                    Map.entry("grade", m != null ? m.getGrade() : "N/A")
            );
        }).toList();
    }

    public record MarkEntryItem(Long studentId, double ia1, double ia2, double ia3, double assignmentMarks, double practicalMarks) {}
    public record SaveMarksRequest(Long subjectId, List<MarkEntryItem> entries) {}

    @PostMapping
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN')")
    @Transactional
    public Map<String, Object> saveMarks(Authentication auth, @RequestBody SaveMarksRequest req) {
        if (req.subjectId() == null || req.entries() == null) {
            throw new IllegalArgumentException("Subject and mark entries are required");
        }
        Subject subject = verifySubjectAccess(auth, req.subjectId());

        int saved = 0;
        for (MarkEntryItem item : req.entries()) {
            validateRange(item.ia1(), 0, 30, "IA-1");
            validateRange(item.ia2(), 0, 30, "IA-2");
            validateRange(item.ia3(), 0, 30, "IA-3");
            validateRange(item.assignmentMarks(), 0, 25, "Assignment marks");
            validateRange(item.practicalMarks(), 0, 25, "Practical marks");

            Student student = studentRepo.findById(item.studentId())
                    .orElseThrow(() -> new NoSuchElementException("Student not found: " + item.studentId()));

            MarkRecord record = markRepo.findByStudentIdAndSubjectId(student.getId(), subject.getId())
                    .orElseGet(() -> new MarkRecord(student, subject, item.ia1(), item.ia2(), item.ia3(), item.assignmentMarks(), item.practicalMarks()));
            record.setIa1(item.ia1());
            record.setIa2(item.ia2());
            record.setIa3(item.ia3());
            record.setAssignmentMarks(item.assignmentMarks());
            record.setPracticalMarks(item.practicalMarks());
            record.recalculateFromIa();
            markRepo.save(record);
            saved++;
        }

        return Map.of("saved", saved, "subjectCode", subject.getCode());
    }

    private void validateRange(double val, double min, double max, String label) {
        if (Double.isNaN(val) || val < min || val > max) {
            throw new IllegalArgumentException(label + " must be between " + min + " and " + max);
        }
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
