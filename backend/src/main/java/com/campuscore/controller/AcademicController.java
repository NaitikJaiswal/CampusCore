package com.campuscore.controller;

import com.campuscore.model.*;
import com.campuscore.repository.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api")
public class AcademicController {

    private final DepartmentRepository deptRepo;
    private final SubjectRepository subjectRepo;
    private final FacultyRepository facultyRepo;
    private final AttendanceRepository attendanceRepo;
    private final MarkRepository markRepo;
    private final TimetableRepository timetableRepo;
    private final AssignmentRepository assignmentRepo;
    private final AssignmentSubmissionRepository submissionRepo;
    private final StudyResourceRepository resourceRepo;

    public AcademicController(DepartmentRepository deptRepo, SubjectRepository subjectRepo,
                              FacultyRepository facultyRepo, AttendanceRepository attendanceRepo,
                              MarkRepository markRepo, TimetableRepository timetableRepo,
                              AssignmentRepository assignmentRepo, AssignmentSubmissionRepository submissionRepo,
                              StudyResourceRepository resourceRepo) {
        this.deptRepo = deptRepo;
        this.subjectRepo = subjectRepo;
        this.facultyRepo = facultyRepo;
        this.attendanceRepo = attendanceRepo;
        this.markRepo = markRepo;
        this.timetableRepo = timetableRepo;
        this.assignmentRepo = assignmentRepo;
        this.submissionRepo = submissionRepo;
        this.resourceRepo = resourceRepo;
    }

    @GetMapping("/departments")
    public List<Map<String, Object>> listDepartments() {
        return deptRepo.findAll().stream().map(d -> Map.<String, Object>of(
                "id", d.getId(),
                "code", d.getCode(),
                "name", d.getName()
        )).toList();
    }

    public record DepartmentRequest(String code, String name) {}

    @PostMapping("/departments")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> createDepartment(@RequestBody DepartmentRequest req) {
        if (req.code() == null || req.code().isBlank() || req.name() == null || req.name().isBlank()) {
            throw new IllegalArgumentException("Department code and name are required");
        }
        String code = req.code().trim().toUpperCase();
        if (deptRepo.existsByCodeIgnoreCase(code)) {
            throw new IllegalStateException("Department code already exists: " + code);
        }
        Department saved = deptRepo.save(new Department(code, req.name().trim()));
        return Map.of("id", saved.getId(), "code", saved.getCode(), "name", saved.getName());
    }

    @GetMapping("/subjects")
    public List<Map<String, Object>> listSubjects(@RequestParam(required = false) Long departmentId) {
        List<Subject> subjects = departmentId != null
                ? subjectRepo.findByDepartmentId(departmentId)
                : subjectRepo.findAll();
        return subjects.stream().map(this::toSubjectDto).toList();
    }

    public record SubjectRequest(String code, String name, int semester, int credits, Long departmentId, Long facultyId) {}

    @PostMapping("/subjects")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> createSubject(@RequestBody SubjectRequest req) {
        if (req.code() == null || req.code().isBlank() || req.name() == null || req.name().isBlank()) {
            throw new IllegalArgumentException("Subject code and name are required");
        }
        String code = req.code().trim().toUpperCase();
        if (subjectRepo.existsByCodeIgnoreCase(code)) {
            throw new IllegalStateException("Subject code already exists: " + code);
        }
        Department dept = deptRepo.findById(req.departmentId())
                .orElseThrow(() -> new NoSuchElementException("Department not found"));
        Faculty faculty = req.facultyId() != null
                ? facultyRepo.findById(req.facultyId()).orElseThrow(() -> new NoSuchElementException("Faculty not found"))
                : null;
        Subject saved = subjectRepo.save(new Subject(code, req.name().trim(), req.semester(), Math.max(1, req.credits()), dept, faculty));
        return toSubjectDto(saved);
    }

    @PutMapping("/subjects/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> updateSubject(@PathVariable Long id, @RequestBody SubjectRequest req) {
        Subject subj = subjectRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Subject not found"));
        if (req.name() != null && !req.name().isBlank()) subj.setName(req.name().trim());
        if (req.semester() > 0) subj.setSemester(req.semester());
        if (req.credits() > 0) subj.setCredits(req.credits());
        if (req.departmentId() != null) {
            subj.setDepartment(deptRepo.findById(req.departmentId())
                    .orElseThrow(() -> new NoSuchElementException("Department not found")));
        }
        if (req.facultyId() != null) {
            subj.setFaculty(facultyRepo.findById(req.facultyId())
                    .orElseThrow(() -> new NoSuchElementException("Faculty not found")));
        } else {
            subj.setFaculty(null);
        }
        return toSubjectDto(subjectRepo.save(subj));
    }

    @DeleteMapping("/subjects/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public Map<String, String> deleteSubject(@PathVariable Long id) {
        Subject subj = subjectRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Subject not found"));
        attendanceRepo.deleteBySubjectId(id);
        markRepo.deleteBySubjectId(id);
        timetableRepo.deleteBySubjectId(id);
        resourceRepo.deleteBySubjectId(id);
        assignmentRepo.findAllByOrderByDueDateAsc().stream()
                .filter(a -> a.getSubject().getId().equals(id))
                .forEach(a -> submissionRepo.deleteByAssignmentId(a.getId()));
        assignmentRepo.deleteBySubjectId(id);
        subjectRepo.delete(subj);
        return Map.of("message", "Subject deleted");
    }

    private Map<String, Object> toSubjectDto(Subject s) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", s.getId());
        map.put("code", s.getCode());
        map.put("name", s.getName());
        map.put("semester", s.getSemester());
        map.put("credits", s.getCredits());
        map.put("departmentId", s.getDepartment().getId());
        map.put("departmentCode", s.getDepartment().getCode());
        map.put("departmentName", s.getDepartment().getName());
        map.put("facultyId", s.getFaculty() != null ? s.getFaculty().getId() : null);
        map.put("facultyName", s.getFaculty() != null ? s.getFaculty().getUser().getFullName() : "Unassigned");
        return map;
    }
}
