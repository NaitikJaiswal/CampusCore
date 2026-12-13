package com.campuscore.controller;

import com.campuscore.model.*;
import com.campuscore.repository.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/faculty")
public class FacultyController {

    private final FacultyRepository facultyRepo;
    private final UserRepository userRepo;
    private final DepartmentRepository deptRepo;
    private final SubjectRepository subjectRepo;
    private final PasswordEncoder passwordEncoder;

    public FacultyController(FacultyRepository facultyRepo, UserRepository userRepo,
                             DepartmentRepository deptRepo, SubjectRepository subjectRepo,
                             PasswordEncoder passwordEncoder) {
        this.facultyRepo = facultyRepo;
        this.userRepo = userRepo;
        this.deptRepo = deptRepo;
        this.subjectRepo = subjectRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','FACULTY')")
    public List<Map<String, Object>> listFaculty(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long departmentId) {
        String q = search != null ? search.trim().toLowerCase() : "";
        return facultyRepo.findAll().stream()
                .filter(f -> departmentId == null || f.getDepartment().getId().equals(departmentId))
                .filter(f -> q.isEmpty()
                        || f.getUser().getFullName().toLowerCase().contains(q)
                        || f.getFacultyCode().toLowerCase().contains(q)
                        || f.getUser().getEmail().toLowerCase().contains(q))
                .map(this::toDto)
                .toList();
    }

    public record CreateFacultyRequest(String username, String password, String fullName, String email,
                                       String facultyCode, String phone, Long departmentId, String designation) {}

    public record UpdateFacultyRequest(String fullName, String email, String phone, Long departmentId,
                                       String designation, Boolean active) {}

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public Map<String, Object> createFaculty(@RequestBody CreateFacultyRequest req) {
        if (req.username() == null || req.username().isBlank() || req.password() == null || req.facultyCode() == null) {
            throw new IllegalArgumentException("Username, password, and faculty code are required");
        }
        String username = req.username().trim();
        String code = req.facultyCode().trim().toUpperCase();
        String email = req.email().trim().toLowerCase();

        if (userRepo.existsByUsername(username)) throw new IllegalStateException("Username already exists");
        if (userRepo.existsByEmail(email)) throw new IllegalStateException("Email already exists");
        if (facultyRepo.existsByFacultyCodeIgnoreCase(code)) throw new IllegalStateException("Faculty code already exists");

        Department dept = deptRepo.findById(req.departmentId())
                .orElseThrow(() -> new NoSuchElementException("Department not found"));
        User user = userRepo.save(new User(username, email, passwordEncoder.encode(req.password()), req.fullName().trim(), Role.FACULTY));
        Faculty faculty = facultyRepo.save(new Faculty(
                user, code, req.phone() != null ? req.phone().trim() : "", dept,
                req.designation() != null && !req.designation().isBlank() ? req.designation().trim() : "Assistant Professor"));
        return toDto(faculty);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public Map<String, Object> updateFaculty(@PathVariable Long id, @RequestBody UpdateFacultyRequest req) {
        Faculty f = facultyRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Faculty not found"));
        User user = f.getUser();
        if (req.fullName() != null && !req.fullName().isBlank()) user.setFullName(req.fullName().trim());
        if (req.email() != null && !req.email().isBlank()) user.setEmail(req.email().trim().toLowerCase());
        if (req.active() != null) user.setActive(req.active());
        userRepo.save(user);

        if (req.phone() != null) f.setPhone(req.phone().trim());
        if (req.departmentId() != null) {
            f.setDepartment(deptRepo.findById(req.departmentId())
                    .orElseThrow(() -> new NoSuchElementException("Department not found")));
        }
        if (req.designation() != null && !req.designation().isBlank()) f.setDesignation(req.designation().trim());

        return toDto(facultyRepo.save(f));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public Map<String, String> deleteFaculty(@PathVariable Long id) {
        Faculty f = facultyRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Faculty not found"));
        subjectRepo.findByFacultyId(id).forEach(s -> {
            s.setFaculty(null);
            subjectRepo.save(s);
        });
        User user = f.getUser();
        facultyRepo.delete(f);
        userRepo.delete(user);
        return Map.of("message", "Faculty member removed");
    }

    private Map<String, Object> toDto(Faculty f) {
        List<Map<String, Object>> assigned = subjectRepo.findByFacultyId(f.getId()).stream()
                .map(s -> Map.<String, Object>of(
                        "id", s.getId(),
                        "code", s.getCode(),
                        "name", s.getName(),
                        "semester", s.getSemester()
                )).toList();

        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", f.getId());
        map.put("username", f.getUser().getUsername());
        map.put("fullName", f.getUser().getFullName());
        map.put("email", f.getUser().getEmail());
        map.put("active", f.getUser().isActive());
        map.put("facultyCode", f.getFacultyCode());
        map.put("phone", f.getPhone());
        map.put("departmentId", f.getDepartment().getId());
        map.put("departmentCode", f.getDepartment().getCode());
        map.put("departmentName", f.getDepartment().getName());
        map.put("designation", f.getDesignation());
        map.put("assignedSubjects", assigned);
        return map;
    }
}
