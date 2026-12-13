package com.campuscore.controller;

import com.campuscore.model.*;
import com.campuscore.repository.*;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.*;

@RestController
@RequestMapping("/api/resources")
public class ResourceController {

    private static final Set<String> VALID_TYPES = Set.of("NOTE", "SYLLABUS", "SLIDES", "LINK");
    private static final long MAX_FILE_BYTES = 2 * 1024 * 1024;

    private final StudyResourceRepository resourceRepo;
    private final SubjectRepository subjectRepo;
    private final UserRepository userRepo;

    public ResourceController(StudyResourceRepository resourceRepo, SubjectRepository subjectRepo, UserRepository userRepo) {
        this.resourceRepo = resourceRepo;
        this.subjectRepo = subjectRepo;
        this.userRepo = userRepo;
    }

    @GetMapping
    public List<Map<String, Object>> listResources(
            @RequestParam(required = false) Long subjectId,
            @RequestParam(required = false) String type) {
        List<StudyResource> list = subjectId != null
                ? resourceRepo.findBySubjectIdOrderByCreatedAtDesc(subjectId)
                : resourceRepo.findAllByOrderByCreatedAtDesc();
        return list.stream()
                .filter(r -> type == null || type.isBlank() || "ALL".equalsIgnoreCase(type)
                        || r.getResourceType().equalsIgnoreCase(type.trim()))
                .map(this::toDto)
                .toList();
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN')")
    public Map<String, Object> createResource(
            Authentication auth,
            @RequestParam String title,
            @RequestParam(required = false) String description,
            @RequestParam Long subjectId,
            @RequestParam String resourceType,
            @RequestParam(required = false) String externalUrl,
            @RequestParam(required = false) MultipartFile file) throws IOException {
        if (title == null || title.isBlank()) {
            throw new IllegalArgumentException("Resource title is required");
        }
        String rType = resourceType != null ? resourceType.trim().toUpperCase() : "NOTE";
        if (!VALID_TYPES.contains(rType)) {
            throw new IllegalArgumentException("Resource type must be NOTE, SYLLABUS, SLIDES, or LINK");
        }
        if ((externalUrl == null || externalUrl.isBlank()) && (file == null || file.isEmpty())) {
            throw new IllegalArgumentException("Provide an external URL or attach a study file");
        }

        Subject subject = subjectRepo.findById(subjectId)
                .orElseThrow(() -> new NoSuchElementException("Subject not found"));
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();

        StudyResource res = new StudyResource();
        res.setTitle(title.trim());
        res.setDescription(description != null ? description.trim() : "");
        res.setSubject(subject);
        res.setResourceType(rType);
        res.setExternalUrl(externalUrl != null && !externalUrl.isBlank() ? externalUrl.trim() : null);
        res.setUploadedBy(user.getFullName());

        if (file != null && !file.isEmpty()) {
            if (file.getSize() > MAX_FILE_BYTES) {
                throw new IllegalArgumentException("File exceeds 2 MB limit");
            }
            res.setFileName(file.getOriginalFilename());
            res.setFileContentType(file.getContentType() != null ? file.getContentType() : "application/octet-stream");
            res.setFileData(file.getBytes());
        }

        return toDto(resourceRepo.save(res));
    }

    @GetMapping("/{id}/file")
    public ResponseEntity<byte[]> downloadResource(@PathVariable Long id) {
        StudyResource res = resourceRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Study resource not found"));
        if (res.getFileData() == null || res.getFileData().length == 0) {
            throw new NoSuchElementException("No downloadable file attached to this resource");
        }
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(res.getFileContentType() != null ? res.getFileContentType() : "application/octet-stream"))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + res.getFileName() + "\"")
                .body(res.getFileData());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN')")
    public Map<String, String> deleteResource(@PathVariable Long id) {
        if (!resourceRepo.existsById(id)) {
            throw new NoSuchElementException("Study resource not found");
        }
        resourceRepo.deleteById(id);
        return Map.of("message", "Resource deleted");
    }

    private Map<String, Object> toDto(StudyResource r) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", r.getId());
        m.put("title", r.getTitle());
        m.put("description", r.getDescription());
        m.put("subjectId", r.getSubject().getId());
        m.put("subjectCode", r.getSubject().getCode());
        m.put("subjectName", r.getSubject().getName());
        m.put("resourceType", r.getResourceType());
        m.put("externalUrl", r.getExternalUrl());
        m.put("fileName", r.getFileName());
        m.put("hasFile", r.getFileData() != null && r.getFileData().length > 0);
        m.put("uploadedBy", r.getUploadedBy());
        m.put("createdAt", r.getCreatedAt().toString());
        return m;
    }
}
