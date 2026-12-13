package com.campuscore.controller;

import com.campuscore.model.Announcement;
import com.campuscore.model.Role;
import com.campuscore.model.User;
import com.campuscore.repository.AnnouncementRepository;
import com.campuscore.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/announcements")
public class AnnouncementController {

    private final AnnouncementRepository announcementRepo;
    private final UserRepository userRepo;

    public AnnouncementController(AnnouncementRepository announcementRepo, UserRepository userRepo) {
        this.announcementRepo = announcementRepo;
        this.userRepo = userRepo;
    }

    @GetMapping
    public List<Map<String, Object>> listAnnouncements(@RequestParam(required = false) String category) {
        List<Announcement> list = (category != null && !category.isBlank() && !"ALL".equalsIgnoreCase(category))
                ? announcementRepo.findByCategoryIgnoreCaseOrderByCreatedAtDesc(category.trim())
                : announcementRepo.findAllByOrderByCreatedAtDesc();
        return list.stream().map(this::toDto).toList();
    }

    public record AnnouncementRequest(String title, String content, String category, boolean important) {}

    @PostMapping
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN')")
    public Map<String, Object> createAnnouncement(Authentication auth, @RequestBody AnnouncementRequest req) {
        if (req.title() == null || req.title().isBlank() || req.content() == null || req.content().isBlank()) {
            throw new IllegalArgumentException("Title and content are required");
        }
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        String cat = (req.category() != null && !req.category().isBlank()) ? req.category().trim().toUpperCase() : "GENERAL";
        Announcement saved = announcementRepo.save(new Announcement(
                req.title().trim(), req.content().trim(), cat, req.important(),
                user.getFullName(), user.getRole().name()));
        return toDto(saved);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN')")
    public Map<String, Object> updateAnnouncement(Authentication auth, @PathVariable Long id, @RequestBody AnnouncementRequest req) {
        Announcement a = announcementRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Announcement not found"));
        verifyOwnership(auth, a);
        if (req.title() != null && !req.title().isBlank()) a.setTitle(req.title().trim());
        if (req.content() != null && !req.content().isBlank()) a.setContent(req.content().trim());
        if (req.category() != null && !req.category().isBlank()) a.setCategory(req.category().trim().toUpperCase());
        a.setImportant(req.important());
        return toDto(announcementRepo.save(a));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN')")
    public Map<String, String> deleteAnnouncement(Authentication auth, @PathVariable Long id) {
        Announcement a = announcementRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Announcement not found"));
        verifyOwnership(auth, a);
        announcementRepo.delete(a);
        return Map.of("message", "Announcement deleted");
    }

    private void verifyOwnership(Authentication auth, Announcement a) {
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        if (user.getRole() != Role.ADMIN && !a.getAuthorName().equals(user.getFullName())) {
            throw new AccessDeniedException("You can only edit or delete your own announcements");
        }
    }

    private Map<String, Object> toDto(Announcement a) {
        return Map.of(
                "id", a.getId(),
                "title", a.getTitle(),
                "content", a.getContent(),
                "category", a.getCategory(),
                "important", a.isImportant(),
                "authorName", a.getAuthorName(),
                "authorRole", a.getAuthorRole(),
                "createdAt", a.getCreatedAt().toString()
        );
    }
}
