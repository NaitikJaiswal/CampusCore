package com.campuscore.controller;

import com.campuscore.model.*;
import com.campuscore.repository.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/leaves")
public class LeaveController {

    private static final Set<String> VALID_TYPES = Set.of("MEDICAL", "ON_DUTY", "PERSONAL");
    private static final Set<String> VALID_DECISIONS = Set.of("APPROVED", "REJECTED");

    private final LeaveRequestRepository leaveRepo;
    private final StudentRepository studentRepo;
    private final UserRepository userRepo;

    public LeaveController(LeaveRequestRepository leaveRepo, StudentRepository studentRepo, UserRepository userRepo) {
        this.leaveRepo = leaveRepo;
        this.studentRepo = studentRepo;
        this.userRepo = userRepo;
    }

    @GetMapping
    public List<Map<String, Object>> listLeaves(Authentication auth, @RequestParam(required = false) String status) {
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        List<LeaveRequest> list;
        if (user.getRole() == Role.STUDENT) {
            Student st = studentRepo.findByUser(user).orElseThrow();
            list = leaveRepo.findByStudentIdOrderByCreatedAtDesc(st.getId());
        } else {
            list = leaveRepo.findAllByOrderByCreatedAtDesc();
        }
        return list.stream()
                .filter(l -> status == null || status.isBlank() || "ALL".equalsIgnoreCase(status)
                        || l.getStatus().equalsIgnoreCase(status.trim()))
                .map(this::toDto)
                .toList();
    }

    public record CreateLeaveRequest(String type, String startDate, String endDate, String reason) {}

    @PostMapping
    @PreAuthorize("hasRole('STUDENT')")
    public Map<String, Object> applyLeave(Authentication auth, @RequestBody CreateLeaveRequest req) {
        String type = req.type() != null ? req.type().trim().toUpperCase() : "";
        if (!VALID_TYPES.contains(type)) {
            throw new IllegalArgumentException("Leave type must be MEDICAL, ON_DUTY, or PERSONAL");
        }
        if (req.reason() == null || req.reason().isBlank()) {
            throw new IllegalArgumentException("Reason is required");
        }
        LocalDate start = LocalDate.parse(req.startDate());
        LocalDate end = LocalDate.parse(req.endDate());
        if (end.isBefore(start)) {
            throw new IllegalArgumentException("End date cannot be before start date");
        }
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        Student st = studentRepo.findByUser(user).orElseThrow();
        LeaveRequest saved = leaveRepo.save(new LeaveRequest(st, type, start, end, req.reason().trim()));
        return toDto(saved);
    }

    public record ReviewLeaveRequest(String status, String remarks) {}

    @PostMapping("/{id}/review")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN')")
    public Map<String, Object> reviewLeave(Authentication auth, @PathVariable Long id, @RequestBody ReviewLeaveRequest req) {
        LeaveRequest leave = leaveRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Leave request not found"));
        String decision = req.status() != null ? req.status().trim().toUpperCase() : "";
        if (!VALID_DECISIONS.contains(decision)) {
            throw new IllegalArgumentException("Decision must be APPROVED or REJECTED");
        }
        User reviewer = userRepo.findByUsername(auth.getName()).orElseThrow();
        leave.setStatus(decision);
        leave.setReviewerName(reviewer.getFullName());
        leave.setReviewerRemarks(req.remarks() != null ? req.remarks().trim() : "");
        leave.setReviewedAt(LocalDateTime.now());
        return toDto(leaveRepo.save(leave));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('STUDENT')")
    public Map<String, String> cancelLeave(Authentication auth, @PathVariable Long id) {
        LeaveRequest leave = leaveRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Leave request not found"));
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        if (!leave.getStudent().getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("You cannot withdraw another student's leave request");
        }
        if (!"PENDING".equalsIgnoreCase(leave.getStatus())) {
            throw new IllegalStateException("Only pending leave requests can be withdrawn");
        }
        leaveRepo.delete(leave);
        return Map.of("message", "Leave request withdrawn");
    }

    private Map<String, Object> toDto(LeaveRequest l) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", l.getId());
        m.put("usn", l.getStudent().getUsn());
        m.put("studentName", l.getStudent().getUser().getFullName());
        m.put("semester", l.getStudent().getSemester());
        m.put("section", l.getStudent().getSection());
        m.put("type", l.getType());
        m.put("startDate", l.getStartDate().toString());
        m.put("endDate", l.getEndDate().toString());
        m.put("reason", l.getReason());
        m.put("status", l.getStatus());
        m.put("reviewerName", l.getReviewerName());
        m.put("reviewerRemarks", l.getReviewerRemarks());
        m.put("createdAt", l.getCreatedAt().toString());
        m.put("reviewedAt", l.getReviewedAt() != null ? l.getReviewedAt().toString() : null);
        return m;
    }
}
