package com.campuscore.controller;

import com.campuscore.model.*;
import com.campuscore.repository.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/students")
public class StudentController {

    private final StudentRepository studentRepo;
    private final UserRepository userRepo;
    private final DepartmentRepository deptRepo;
    private final AttendanceRepository attendanceRepo;
    private final MarkRepository markRepo;
    private final AssignmentSubmissionRepository submissionRepo;
    private final JavaLabProgressRepository labProgressRepo;
    private final LeaveRequestRepository leaveRepo;
    private final PasswordEncoder passwordEncoder;

    public StudentController(StudentRepository studentRepo, UserRepository userRepo,
                             DepartmentRepository deptRepo, AttendanceRepository attendanceRepo,
                             MarkRepository markRepo, AssignmentSubmissionRepository submissionRepo,
                             JavaLabProgressRepository labProgressRepo, LeaveRequestRepository leaveRepo,
                             PasswordEncoder passwordEncoder) {
        this.studentRepo = studentRepo;
        this.userRepo = userRepo;
        this.deptRepo = deptRepo;
        this.attendanceRepo = attendanceRepo;
        this.markRepo = markRepo;
        this.submissionRepo = submissionRepo;
        this.labProgressRepo = labProgressRepo;
        this.leaveRepo = leaveRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public Map<String, Object> myProfile(Authentication auth) {
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        Student st = studentRepo.findByUser(user).orElseThrow();
        return toDto(st);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','FACULTY')")
    public List<Map<String, Object>> listStudents(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) Integer semester,
            @RequestParam(required = false) String section) {
        String q = search != null ? search.trim().toLowerCase() : "";
        return studentRepo.findAll().stream()
                .filter(s -> departmentId == null || s.getDepartment().getId().equals(departmentId))
                .filter(s -> semester == null || s.getSemester() == semester)
                .filter(s -> section == null || section.isBlank() || s.getSection().equalsIgnoreCase(section.trim()))
                .filter(s -> q.isEmpty()
                        || s.getUser().getFullName().toLowerCase().contains(q)
                        || s.getUsn().toLowerCase().contains(q)
                        || s.getUser().getEmail().toLowerCase().contains(q)
                        || s.getDepartment().getCode().toLowerCase().contains(q))
                .map(this::toDto)
                .toList();
    }

    public record CreateStudentRequest(String username, String password, String fullName, String email,
                                       String usn, String phone, Long departmentId, int semester,
                                       String section, String academicYear) {}

    public record UpdateStudentRequest(String fullName, String email, String phone, Long departmentId,
                                       int semester, String section, String academicYear, Boolean active) {}

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public Map<String, Object> createStudent(@RequestBody CreateStudentRequest req) {
        if (req.username() == null || req.username().isBlank()
                || req.password() == null || req.password().isBlank()
                || req.usn() == null || req.usn().isBlank()) {
            throw new IllegalArgumentException("Username, password, and USN are required");
        }
        String username = req.username().trim();
        String usn = req.usn().trim().toUpperCase();
        String email = req.email().trim().toLowerCase();

        if (userRepo.existsByUsername(username)) {
            throw new IllegalStateException("Username already exists: " + username);
        }
        if (userRepo.existsByEmail(email)) {
            throw new IllegalStateException("Email already exists: " + email);
        }
        if (studentRepo.existsByUsnIgnoreCase(usn)) {
            throw new IllegalStateException("USN already exists: " + usn);
        }

        Department dept = deptRepo.findById(req.departmentId())
                .orElseThrow(() -> new NoSuchElementException("Department not found"));
        User user = userRepo.save(new User(username, email, passwordEncoder.encode(req.password()), req.fullName().trim(), Role.STUDENT));
        Student student = studentRepo.save(new Student(
                user, usn, req.phone() != null ? req.phone().trim() : "",
                dept, req.semester(), req.section().trim().toUpperCase(),
                req.academicYear() != null && !req.academicYear().isBlank() ? req.academicYear().trim() : "2025-26"));
        return toDto(student);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public Map<String, Object> updateStudent(@PathVariable Long id, @RequestBody UpdateStudentRequest req) {
        Student st = studentRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Student not found"));
        User user = st.getUser();
        if (req.fullName() != null && !req.fullName().isBlank()) user.setFullName(req.fullName().trim());
        if (req.email() != null && !req.email().isBlank()) user.setEmail(req.email().trim().toLowerCase());
        if (req.active() != null) user.setActive(req.active());
        userRepo.save(user);

        if (req.phone() != null) st.setPhone(req.phone().trim());
        if (req.departmentId() != null) {
            st.setDepartment(deptRepo.findById(req.departmentId())
                    .orElseThrow(() -> new NoSuchElementException("Department not found")));
        }
        if (req.semester() > 0) st.setSemester(req.semester());
        if (req.section() != null && !req.section().isBlank()) st.setSection(req.section().trim().toUpperCase());
        if (req.academicYear() != null && !req.academicYear().isBlank()) st.setAcademicYear(req.academicYear().trim());

        return toDto(studentRepo.save(st));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public Map<String, String> deleteStudent(@PathVariable Long id) {
        Student st = studentRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Student not found"));
        User user = st.getUser();
        attendanceRepo.deleteByStudentId(id);
        markRepo.deleteByStudentId(id);
        submissionRepo.deleteByStudentId(id);
        labProgressRepo.deleteByStudentId(id);
        leaveRepo.deleteByStudentId(id);
        studentRepo.delete(st);
        userRepo.delete(user);
        return Map.of("message", "Student removed");
    }

    private Map<String, Object> toDto(Student s) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", s.getId());
        map.put("username", s.getUser().getUsername());
        map.put("fullName", s.getUser().getFullName());
        map.put("email", s.getUser().getEmail());
        map.put("active", s.getUser().isActive());
        map.put("usn", s.getUsn());
        map.put("phone", s.getPhone());
        map.put("departmentId", s.getDepartment().getId());
        map.put("departmentCode", s.getDepartment().getCode());
        map.put("departmentName", s.getDepartment().getName());
        map.put("semester", s.getSemester());
        map.put("section", s.getSection());
        map.put("academicYear", s.getAcademicYear());
        return map;
    }
}
