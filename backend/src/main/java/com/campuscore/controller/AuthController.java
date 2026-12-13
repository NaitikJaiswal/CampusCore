package com.campuscore.controller;

import com.campuscore.model.*;
import com.campuscore.repository.*;
import com.campuscore.security.JwtService;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepo;
    private final StudentRepository studentRepo;
    private final FacultyRepository facultyRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(UserRepository userRepo, StudentRepository studentRepo, FacultyRepository facultyRepo,
                          PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepo = userRepo;
        this.studentRepo = studentRepo;
        this.facultyRepo = facultyRepo;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public record LoginRequest(String username, String password) {}
    public record ChangePasswordRequest(String currentPassword, String newPassword) {}
    public record UpdateProfileRequest(String fullName, String phone) {}

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody LoginRequest req) {
        if (req.username() == null || req.password() == null) {
            throw new IllegalArgumentException("Username and password are required");
        }
        User user = userRepo.findByUsername(req.username().trim())
                .orElseThrow(() -> new IllegalArgumentException("Invalid username or password"));

        if (!user.isActive()) {
            throw new IllegalArgumentException("Account is disabled");
        }
        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid username or password");
        }

        String token = jwtService.generateToken(user);
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("token", token);
        res.put("username", user.getUsername());
        res.put("fullName", user.getFullName());
        res.put("email", user.getEmail());
        res.put("role", user.getRole().name());
        return res;
    }

    @GetMapping("/me")
    public Map<String, Object> me(Authentication auth) {
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("id", user.getId());
        res.put("username", user.getUsername());
        res.put("fullName", user.getFullName());
        res.put("email", user.getEmail());
        res.put("role", user.getRole().name());

        if (user.getRole() == Role.STUDENT) {
            studentRepo.findByUser(user).ifPresent(st -> {
                res.put("usn", st.getUsn());
                res.put("phone", st.getPhone());
                res.put("department", st.getDepartment().getName());
                res.put("departmentCode", st.getDepartment().getCode());
                res.put("semester", st.getSemester());
                res.put("section", st.getSection());
                res.put("academicYear", st.getAcademicYear());
            });
        } else if (user.getRole() == Role.FACULTY) {
            facultyRepo.findByUser(user).ifPresent(f -> {
                res.put("facultyCode", f.getFacultyCode());
                res.put("phone", f.getPhone());
                res.put("department", f.getDepartment().getName());
                res.put("departmentCode", f.getDepartment().getCode());
                res.put("designation", f.getDesignation());
            });
        }
        return res;
    }

    @PostMapping("/logout")
    @Transactional
    public Map<String, String> logout(Authentication auth) {
        if (auth != null) {
            userRepo.findByUsername(auth.getName()).ifPresent(user -> {
                user.incrementTokenVersion();
                userRepo.save(user);
            });
        }
        return Map.of("message", "Signed out and active sessions revoked");
    }

    @PostMapping("/change-password")
    @Transactional
    public Map<String, Object> changePassword(Authentication auth, @RequestBody ChangePasswordRequest req) {
        if (req.currentPassword() == null || req.newPassword() == null || req.newPassword().length() < 6) {
            throw new IllegalArgumentException("New password must be at least 6 characters");
        }
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        if (!passwordEncoder.matches(req.currentPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Current password is incorrect");
        }
        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        user.incrementTokenVersion();
        userRepo.save(user);

        String freshToken = jwtService.generateToken(user);
        return Map.of("message", "Password updated successfully", "token", freshToken);
    }

    @PutMapping("/profile")
    @Transactional
    public Map<String, Object> updateProfile(Authentication auth, @RequestBody UpdateProfileRequest req) {
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        if (req.fullName() != null && !req.fullName().isBlank()) {
            user.setFullName(req.fullName().trim());
            userRepo.save(user);
        }
        if (req.phone() != null) {
            String cleanPhone = req.phone().trim();
            if (user.getRole() == Role.STUDENT) {
                studentRepo.findByUser(user).ifPresent(st -> {
                    st.setPhone(cleanPhone);
                    studentRepo.save(st);
                });
            } else if (user.getRole() == Role.FACULTY) {
                facultyRepo.findByUser(user).ifPresent(f -> {
                    f.setPhone(cleanPhone);
                    facultyRepo.save(f);
                });
            }
        }
        return me(auth);
    }
}
