package com.campuscore.controller;

import com.campuscore.model.*;
import com.campuscore.repository.*;
import org.springframework.http.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/assignments")
public class AssignmentController {

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("pdf", "txt", "java", "md", "zip", "doc", "docx");
    private static final long MAX_FILE_BYTES = 2 * 1024 * 1024;

    private final AssignmentRepository assignmentRepo;
    private final AssignmentSubmissionRepository submissionRepo;
    private final SubjectRepository subjectRepo;
    private final FacultyRepository facultyRepo;
    private final StudentRepository studentRepo;
    private final UserRepository userRepo;

    public AssignmentController(AssignmentRepository assignmentRepo, AssignmentSubmissionRepository submissionRepo,
                                SubjectRepository subjectRepo, FacultyRepository facultyRepo,
                                StudentRepository studentRepo, UserRepository userRepo) {
        this.assignmentRepo = assignmentRepo;
        this.submissionRepo = submissionRepo;
        this.subjectRepo = subjectRepo;
        this.facultyRepo = facultyRepo;
        this.studentRepo = studentRepo;
        this.userRepo = userRepo;
    }

    @GetMapping
    public List<Map<String, Object>> listAssignments(Authentication auth) {
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        if (user.getRole() == Role.STUDENT) {
            Student st = studentRepo.findByUser(user).orElseThrow();
            return assignmentRepo.findBySemesterAndSectionOrderByDueDateAsc(st.getSemester(), st.getSection())
                    .stream()
                    .map(a -> toStudentAssignmentDto(a, st.getId()))
                    .toList();
        }
        if (user.getRole() == Role.FACULTY) {
            Faculty f = facultyRepo.findByUser(user).orElseThrow();
            return assignmentRepo.findByCreatedByIdOrderByDueDateAsc(f.getId())
                    .stream()
                    .map(this::toFacultyAssignmentDto)
                    .toList();
        }
        return assignmentRepo.findAllByOrderByDueDateAsc().stream()
                .map(this::toFacultyAssignmentDto)
                .toList();
    }

    public record AssignmentRequest(String title, String description, Long subjectId, String dueDate, int semester, String section, Integer maxScore) {}

    @PostMapping
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN')")
    public Map<String, Object> createAssignment(Authentication auth, @RequestBody AssignmentRequest req) {
        Subject subject = subjectRepo.findById(req.subjectId())
                .orElseThrow(() -> new NoSuchElementException("Subject not found"));
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        Faculty creator;
        if (user.getRole() == Role.FACULTY) {
            creator = facultyRepo.findByUser(user).orElseThrow();
            if (subject.getFaculty() == null || !subject.getFaculty().getId().equals(creator.getId())) {
                throw new AccessDeniedException("You are not assigned to subject " + subject.getCode());
            }
        } else {
            creator = subject.getFaculty() != null ? subject.getFaculty() : facultyRepo.findAll().stream().findFirst().orElseThrow();
        }
        Assignment saved = new Assignment(
                req.title().trim(), req.description().trim(), subject, creator,
                LocalDate.parse(req.dueDate()), req.semester(), req.section().trim().toUpperCase());
        if (req.maxScore() != null && req.maxScore() > 0) saved.setMaxScore(req.maxScore());
        return toFacultyAssignmentDto(assignmentRepo.save(saved));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN')")
    public Map<String, Object> updateAssignment(Authentication auth, @PathVariable Long id, @RequestBody AssignmentRequest req) {
        Assignment a = assignmentRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Assignment not found"));
        verifyOwnership(auth, a);
        if (req.title() != null && !req.title().isBlank()) a.setTitle(req.title().trim());
        if (req.description() != null && !req.description().isBlank()) a.setDescription(req.description().trim());
        if (req.dueDate() != null && !req.dueDate().isBlank()) a.setDueDate(LocalDate.parse(req.dueDate()));
        if (req.semester() > 0) a.setSemester(req.semester());
        if (req.section() != null && !req.section().isBlank()) a.setSection(req.section().trim().toUpperCase());
        if (req.maxScore() != null && req.maxScore() > 0) a.setMaxScore(req.maxScore());
        return toFacultyAssignmentDto(assignmentRepo.save(a));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN')")
    @Transactional
    public Map<String, String> deleteAssignment(Authentication auth, @PathVariable Long id) {
        Assignment a = assignmentRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Assignment not found"));
        verifyOwnership(auth, a);
        submissionRepo.deleteByAssignmentId(id);
        assignmentRepo.delete(a);
        return Map.of("message", "Assignment deleted");
    }

    @PostMapping(value = "/{id}/submit", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('STUDENT')")
    @Transactional
    public Map<String, Object> submitAssignment(
            Authentication auth,
            @PathVariable Long id,
            @RequestParam(required = false) String answerText,
            @RequestParam(required = false) MultipartFile file) throws IOException {
        Assignment assignment = assignmentRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Assignment not found"));
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        Student student = studentRepo.findByUser(user).orElseThrow();

        if (student.getSemester() != assignment.getSemester() || !student.getSection().equalsIgnoreCase(assignment.getSection())) {
            throw new AccessDeniedException("This assignment is not for your semester/section");
        }
        if ((answerText == null || answerText.isBlank()) && (file == null || file.isEmpty())) {
            throw new IllegalArgumentException("Provide an answer text or attach a file");
        }

        AssignmentSubmission sub = submissionRepo.findByAssignmentIdAndStudentId(id, student.getId())
                .orElseGet(AssignmentSubmission::new);
        sub.setAssignment(assignment);
        sub.setStudent(student);
        sub.setAnswerText(answerText != null ? answerText.trim() : "");
        sub.setSubmittedAt(LocalDateTime.now());
        sub.setStatus("SUBMITTED");

        if (file != null && !file.isEmpty()) {
            if (file.getSize() > MAX_FILE_BYTES) {
                throw new IllegalArgumentException("File exceeds 2 MB limit");
            }
            String original = file.getOriginalFilename() != null ? file.getOriginalFilename() : "submission.txt";
            String ext = original.contains(".") ? original.substring(original.lastIndexOf('.') + 1).toLowerCase() : "";
            if (!ALLOWED_EXTENSIONS.contains(ext)) {
                throw new IllegalArgumentException("Unsupported file type. Allowed: " + ALLOWED_EXTENSIONS);
            }
            sub.setFileName(original);
            sub.setFileContentType(file.getContentType() != null ? file.getContentType() : "application/octet-stream");
            sub.setFileData(file.getBytes());
        }

        AssignmentSubmission saved = submissionRepo.save(sub);
        return Map.of(
                "submissionId", saved.getId(),
                "status", saved.getStatus(),
                "submittedAt", saved.getSubmittedAt().toString(),
                "fileName", saved.getFileName() != null ? saved.getFileName() : ""
        );
    }

    @GetMapping("/{id}/submissions")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN')")
    public List<Map<String, Object>> getSubmissions(Authentication auth, @PathVariable Long id) {
        Assignment a = assignmentRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Assignment not found"));
        verifyOwnership(auth, a);
        return submissionRepo.findByAssignmentId(id).stream().map(s -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", s.getId());
            m.put("usn", s.getStudent().getUsn());
            m.put("studentName", s.getStudent().getUser().getFullName());
            m.put("answerText", s.getAnswerText());
            m.put("fileName", s.getFileName());
            m.put("hasFile", s.getFileData() != null && s.getFileData().length > 0);
            m.put("submittedAt", s.getSubmittedAt() != null ? s.getSubmittedAt().toString() : null);
            m.put("score", s.getScore());
            m.put("feedback", s.getFeedback());
            m.put("status", s.getStatus());
            return m;
        }).toList();
    }

    public record EvaluateRequest(Double score, String feedback) {}

    @PostMapping("/submissions/{submissionId}/evaluate")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN')")
    public Map<String, Object> evaluateSubmission(Authentication auth, @PathVariable Long submissionId, @RequestBody EvaluateRequest req) {
        AssignmentSubmission sub = submissionRepo.findById(submissionId)
                .orElseThrow(() -> new NoSuchElementException("Submission not found"));
        verifyOwnership(auth, sub.getAssignment());
        int max = sub.getAssignment().getMaxScore();
        if (req.score() == null || req.score() < 0 || req.score() > max) {
            throw new IllegalArgumentException("Score must be between 0 and " + max);
        }
        sub.setScore(req.score());
        sub.setFeedback(req.feedback() != null ? req.feedback().trim() : "");
        sub.setStatus("GRADED");
        submissionRepo.save(sub);
        return Map.of("id", sub.getId(), "score", sub.getScore(), "status", sub.getStatus());
    }

    @GetMapping("/submissions/{submissionId}/file")
    public ResponseEntity<byte[]> downloadSubmissionFile(Authentication auth, @PathVariable Long submissionId) {
        AssignmentSubmission sub = submissionRepo.findById(submissionId)
                .orElseThrow(() -> new NoSuchElementException("Submission not found"));
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        if (user.getRole() == Role.STUDENT) {
            if (!sub.getStudent().getUser().getId().equals(user.getId())) {
                throw new AccessDeniedException("You cannot download another student's submission");
            }
        } else {
            verifyOwnership(auth, sub.getAssignment());
        }
        if (sub.getFileData() == null || sub.getFileData().length == 0) {
            throw new NoSuchElementException("No file attached to this submission");
        }
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(sub.getFileContentType() != null ? sub.getFileContentType() : "application/octet-stream"))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + sub.getFileName() + "\"")
                .body(sub.getFileData());
    }

    private void verifyOwnership(Authentication auth, Assignment a) {
        boolean isAdmin = auth.getAuthorities().stream().anyMatch(g -> g.getAuthority().equals("ROLE_ADMIN"));
        if (!isAdmin) {
            User user = userRepo.findByUsername(auth.getName()).orElseThrow();
            Faculty f = facultyRepo.findByUser(user).orElseThrow();
            if (!a.getCreatedBy().getId().equals(f.getId())) {
                throw new AccessDeniedException("You do not own this assignment");
            }
        }
    }

    private Map<String, Object> toStudentAssignmentDto(Assignment a, Long studentId) {
        Optional<AssignmentSubmission> sub = submissionRepo.findByAssignmentIdAndStudentId(a.getId(), studentId);
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", a.getId());
        m.put("title", a.getTitle());
        m.put("description", a.getDescription());
        m.put("subjectId", a.getSubject().getId());
        m.put("subjectCode", a.getSubject().getCode());
        m.put("subjectName", a.getSubject().getName());
        m.put("facultyName", a.getCreatedBy().getUser().getFullName());
        m.put("dueDate", a.getDueDate().toString());
        m.put("semester", a.getSemester());
        m.put("section", a.getSection());
        m.put("maxScore", a.getMaxScore());
        m.put("submitted", sub.isPresent());
        m.put("submissionStatus", sub.map(AssignmentSubmission::getStatus).orElse("PENDING"));
        m.put("submissionId", sub.map(AssignmentSubmission::getId).orElse(null));
        m.put("answerText", sub.map(AssignmentSubmission::getAnswerText).orElse(""));
        m.put("fileName", sub.map(AssignmentSubmission::getFileName).orElse(null));
        m.put("score", sub.map(AssignmentSubmission::getScore).orElse(null));
        m.put("feedback", sub.map(AssignmentSubmission::getFeedback).orElse(null));
        return m;
    }

    private Map<String, Object> toFacultyAssignmentDto(Assignment a) {
        long count = submissionRepo.findByAssignmentId(a.getId()).size();
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", a.getId());
        m.put("title", a.getTitle());
        m.put("description", a.getDescription());
        m.put("subjectId", a.getSubject().getId());
        m.put("subjectCode", a.getSubject().getCode());
        m.put("subjectName", a.getSubject().getName());
        m.put("facultyName", a.getCreatedBy().getUser().getFullName());
        m.put("dueDate", a.getDueDate().toString());
        m.put("semester", a.getSemester());
        m.put("section", a.getSection());
        m.put("maxScore", a.getMaxScore());
        m.put("submissionCount", count);
        return m;
    }
}
