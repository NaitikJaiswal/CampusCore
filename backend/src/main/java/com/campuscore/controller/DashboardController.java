package com.campuscore.controller;

import com.campuscore.model.*;
import com.campuscore.repository.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final UserRepository userRepo;
    private final StudentRepository studentRepo;
    private final FacultyRepository facultyRepo;
    private final DepartmentRepository deptRepo;
    private final SubjectRepository subjectRepo;
    private final AttendanceRepository attendanceRepo;
    private final MarkRepository markRepo;
    private final TimetableRepository timetableRepo;
    private final AssignmentRepository assignmentRepo;
    private final AssignmentSubmissionRepository submissionRepo;
    private final AnnouncementRepository announcementRepo;
    private final JavaLabProgressRepository labProgressRepo;
    private final LeaveRequestRepository leaveRepo;

    public DashboardController(UserRepository userRepo, StudentRepository studentRepo, FacultyRepository facultyRepo,
                               DepartmentRepository deptRepo, SubjectRepository subjectRepo,
                               AttendanceRepository attendanceRepo, MarkRepository markRepo,
                               TimetableRepository timetableRepo, AssignmentRepository assignmentRepo,
                               AssignmentSubmissionRepository submissionRepo, AnnouncementRepository announcementRepo,
                               JavaLabProgressRepository labProgressRepo, LeaveRequestRepository leaveRepo) {
        this.userRepo = userRepo;
        this.studentRepo = studentRepo;
        this.facultyRepo = facultyRepo;
        this.deptRepo = deptRepo;
        this.subjectRepo = subjectRepo;
        this.attendanceRepo = attendanceRepo;
        this.markRepo = markRepo;
        this.timetableRepo = timetableRepo;
        this.assignmentRepo = assignmentRepo;
        this.submissionRepo = submissionRepo;
        this.announcementRepo = announcementRepo;
        this.labProgressRepo = labProgressRepo;
        this.leaveRepo = leaveRepo;
    }

    @GetMapping("/student")
    @PreAuthorize("hasRole('STUDENT')")
    public Map<String, Object> studentDashboard(Authentication auth) {
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        Student student = studentRepo.findByUser(user).orElseThrow();

        List<AttendanceRecord> attendance = attendanceRepo.findByStudentIdOrderByDateDesc(student.getId());
        double attendancePct = calculateAttendancePercentage(attendance);

        List<MarkRecord> marks = markRepo.findByStudentId(student.getId());
        double avgMarks = marks.isEmpty() ? 0.0
                : round1(marks.stream().mapToDouble(MarkRecord::getTotalMarks).average().orElse(0.0));
        double sgpa = calculateSgpa(marks);

        List<Assignment> assignments = assignmentRepo.findBySemesterAndSectionOrderByDueDateAsc(
                student.getSemester(), student.getSection());
        Set<Long> submittedIds = submissionRepo.findByStudentId(student.getId()).stream()
                .map(s -> s.getAssignment().getId())
                .collect(Collectors.toSet());
        long pendingAssignments = assignments.stream().filter(a -> !submittedIds.contains(a.getId())).count();

        long labDone = labProgressRepo.findByStudentId(student.getId()).stream()
                .filter(JavaLabProgress::isCompleted).count();

        long pendingLeaves = leaveRepo.findByStudentIdOrderByCreatedAtDesc(student.getId()).stream()
                .filter(l -> "PENDING".equalsIgnoreCase(l.getStatus())).count();

        List<Map<String, Object>> performanceChart = marks.stream().map(m -> Map.<String, Object>of(
                "subjectCode", m.getSubject().getCode(),
                "subjectName", m.getSubject().getName(),
                "totalMarks", m.getTotalMarks(),
                "grade", m.getGrade()
        )).toList();

        List<Map<String, Object>> upcomingClasses = timetableRepo
                .findBySemesterAndSection(student.getSemester(), student.getSection()).stream()
                .limit(5)
                .map(t -> Map.<String, Object>of(
                        "subjectCode", t.getSubject().getCode(),
                        "subjectName", t.getSubject().getName(),
                        "dayOfWeek", t.getDayOfWeek(),
                        "time", t.getStartTime() + " - " + t.getEndTime(),
                        "classroom", t.getClassroom()
                )).toList();

        List<Map<String, Object>> upcomingAssignments = assignments.stream()
                .filter(a -> !submittedIds.contains(a.getId()))
                .limit(4)
                .map(a -> Map.<String, Object>of(
                        "id", a.getId(),
                        "title", a.getTitle(),
                        "subjectCode", a.getSubject().getCode(),
                        "dueDate", a.getDueDate().toString()
                )).toList();

        List<Map<String, Object>> announcements = announcementRepo.findAllByOrderByCreatedAtDesc().stream()
                .limit(4)
                .map(a -> Map.<String, Object>of(
                        "id", a.getId(),
                        "title", a.getTitle(),
                        "content", a.getContent(),
                        "category", a.getCategory(),
                        "important", a.isImportant()
                )).toList();

        return Map.of(
                "profile", Map.of(
                        "fullName", user.getFullName(),
                        "usn", student.getUsn(),
                        "department", student.getDepartment().getName(),
                        "semester", student.getSemester(),
                        "section", student.getSection(),
                        "academicYear", student.getAcademicYear()
                ),
                "stats", Map.of(
                        "attendancePercentage", attendancePct,
                        "totalSubjects", marks.size(),
                        "averageMarks", avgMarks,
                        "sgpa", sgpa,
                        "pendingAssignments", pendingAssignments,
                        "labCompleted", labDone,
                        "pendingLeaves", pendingLeaves
                ),
                "performanceChart", performanceChart,
                "upcomingClasses", upcomingClasses,
                "upcomingAssignments", upcomingAssignments,
                "announcements", announcements
        );
    }

    @GetMapping("/faculty")
    @PreAuthorize("hasRole('FACULTY')")
    public Map<String, Object> facultyDashboard(Authentication auth) {
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        Faculty faculty = facultyRepo.findByUser(user).orElseThrow();

        List<Subject> mySubjects = subjectRepo.findByFacultyId(faculty.getId());
        List<Student> deptStudents = studentRepo.findByDepartmentId(faculty.getDepartment().getId());

        List<Map<String, Object>> lowAttendanceStudents = new ArrayList<>();
        for (Student st : deptStudents) {
            double pct = calculateAttendancePercentage(attendanceRepo.findByStudentIdOrderByDateDesc(st.getId()));
            if (pct > 0 && pct < 75.0) {
                lowAttendanceStudents.add(Map.of(
                        "usn", st.getUsn(),
                        "name", st.getUser().getFullName(),
                        "semester", st.getSemester(),
                        "section", st.getSection(),
                        "attendancePercentage", pct
                ));
            }
        }

        List<Map<String, Object>> subjectAnalytics = mySubjects.stream().map(s -> {
            List<MarkRecord> sMarks = markRepo.findBySubjectId(s.getId());
            double avg = sMarks.isEmpty() ? 0.0
                    : round1(sMarks.stream().mapToDouble(MarkRecord::getTotalMarks).average().orElse(0.0));
            return Map.<String, Object>of(
                    "subjectCode", s.getCode(),
                    "subjectName", s.getName(),
                    "averageMarks", avg
            );
        }).toList();

        List<Map<String, Object>> schedule = timetableRepo.findByFacultyId(faculty.getId()).stream()
                .map(t -> Map.<String, Object>of(
                        "subjectCode", t.getSubject().getCode(),
                        "subjectName", t.getSubject().getName(),
                        "semester", t.getSemester(),
                        "section", t.getSection(),
                        "dayOfWeek", t.getDayOfWeek(),
                        "time", t.getStartTime() + " - " + t.getEndTime(),
                        "classroom", t.getClassroom()
                )).toList();

        long pendingLeaves = leaveRepo.findAllByOrderByCreatedAtDesc().stream()
                .filter(l -> "PENDING".equalsIgnoreCase(l.getStatus())).count();

        List<Map<String, Object>> announcements = announcementRepo.findAllByOrderByCreatedAtDesc().stream()
                .limit(4)
                .map(a -> Map.<String, Object>of(
                        "id", a.getId(),
                        "title", a.getTitle(),
                        "category", a.getCategory(),
                        "authorName", a.getAuthorName()
                )).toList();

        return Map.of(
                "profile", Map.of(
                        "fullName", user.getFullName(),
                        "facultyCode", faculty.getFacultyCode(),
                        "department", faculty.getDepartment().getName(),
                        "designation", faculty.getDesignation()
                ),
                "stats", Map.of(
                        "totalAssignedStudents", deptStudents.size(),
                        "assignedSubjectsCount", mySubjects.size(),
                        "pendingLeaveRequests", pendingLeaves,
                        "lowAttendanceCount", lowAttendanceStudents.size()
                ),
                "subjectAnalytics", subjectAnalytics,
                "lowAttendanceStudents", lowAttendanceStudents,
                "schedule", schedule,
                "announcements", announcements
        );
    }

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> adminDashboard(Authentication auth) {
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        List<Student> allStudents = studentRepo.findAll();
        List<Faculty> allFaculty = facultyRepo.findAll();
        List<Subject> allSubjects = subjectRepo.findAll();
        List<Department> allDepts = deptRepo.findAll();
        List<AttendanceRecord> allAtt = attendanceRepo.findAll();

        double overallAttendance = calculateAttendancePercentage(allAtt);

        List<Map<String, Object>> departmentStats = allDepts.stream().map(d -> Map.<String, Object>of(
                "code", d.getCode(),
                "name", d.getName(),
                "students", studentRepo.findByDepartmentId(d.getId()).size()
        )).toList();

        List<Map<String, Object>> academicAnalytics = allSubjects.stream().map(s -> {
            List<MarkRecord> sMarks = markRepo.findBySubjectId(s.getId());
            double avg = sMarks.isEmpty() ? 0.0
                    : round1(sMarks.stream().mapToDouble(MarkRecord::getTotalMarks).average().orElse(0.0));
            return Map.<String, Object>of(
                    "subjectCode", s.getCode(),
                    "subjectName", s.getName(),
                    "averageMarks", avg
            );
        }).toList();

        long pendingLeaves = leaveRepo.findAllByOrderByCreatedAtDesc().stream()
                .filter(l -> "PENDING".equalsIgnoreCase(l.getStatus())).count();

        List<Map<String, Object>> announcements = announcementRepo.findAllByOrderByCreatedAtDesc().stream()
                .limit(3)
                .map(a -> Map.<String, Object>of(
                        "id", a.getId(),
                        "title", a.getTitle(),
                        "category", a.getCategory(),
                        "important", a.isImportant(),
                        "authorName", a.getAuthorName()
                )).toList();

        return Map.of(
                "profile", Map.of("fullName", user.getFullName(), "role", user.getRole().name()),
                "stats", Map.of(
                        "totalStudents", allStudents.size(),
                        "totalFaculty", allFaculty.size(),
                        "totalSubjects", allSubjects.size(),
                        "totalDepartments", allDepts.size(),
                        "overallAttendance", overallAttendance,
                        "pendingLeaveRequests", pendingLeaves
                ),
                "departmentStats", departmentStats,
                "academicAnalytics", academicAnalytics,
                "announcements", announcements
        );
    }

    public static double calculateAttendancePercentage(List<AttendanceRecord> records) {
        List<AttendanceRecord> counted = records.stream()
                .filter(r -> !"EXCUSED".equalsIgnoreCase(r.getStatus()))
                .toList();
        if (counted.isEmpty()) return 0.0;
        long attended = counted.stream()
                .filter(r -> "PRESENT".equalsIgnoreCase(r.getStatus()) || "LATE".equalsIgnoreCase(r.getStatus()))
                .count();
        return round1((attended * 100.0) / counted.size());
    }

    public static double calculateSgpa(List<MarkRecord> marks) {
        int totalCredits = marks.stream().mapToInt(m -> m.getSubject().getCredits()).sum();
        if (totalCredits == 0) return 0.0;
        int weightedSum = marks.stream()
                .mapToInt(m -> m.getGradePoints() * m.getSubject().getCredits())
                .sum();
        return Math.round((weightedSum * 100.0) / totalCredits) / 100.0;
    }

    private static double round1(double v) {
        return Math.round(v * 10.0) / 10.0;
    }
}
