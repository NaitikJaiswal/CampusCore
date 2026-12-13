package com.campuscore.controller;

import com.campuscore.model.*;
import com.campuscore.repository.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalTime;
import java.util.*;

@RestController
@RequestMapping("/api/timetable")
public class TimetableController {

    private final TimetableRepository timetableRepo;
    private final SubjectRepository subjectRepo;
    private final FacultyRepository facultyRepo;
    private final StudentRepository studentRepo;
    private final UserRepository userRepo;

    public TimetableController(TimetableRepository timetableRepo, SubjectRepository subjectRepo,
                               FacultyRepository facultyRepo, StudentRepository studentRepo,
                               UserRepository userRepo) {
        this.timetableRepo = timetableRepo;
        this.subjectRepo = subjectRepo;
        this.facultyRepo = facultyRepo;
        this.studentRepo = studentRepo;
        this.userRepo = userRepo;
    }

    @GetMapping
    public List<Map<String, Object>> getTimetable(
            Authentication auth,
            @RequestParam(required = false) Integer semester,
            @RequestParam(required = false) String section) {
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        List<TimetableEntry> entries;
        if (user.getRole() == Role.STUDENT) {
            Student st = studentRepo.findByUser(user).orElseThrow();
            entries = timetableRepo.findBySemesterAndSection(st.getSemester(), st.getSection());
        } else if (user.getRole() == Role.FACULTY) {
            Faculty f = facultyRepo.findByUser(user).orElseThrow();
            entries = timetableRepo.findByFacultyId(f.getId());
        } else {
            entries = timetableRepo.findAll().stream()
                    .filter(e -> semester == null || e.getSemester() == semester)
                    .filter(e -> section == null || section.isBlank() || e.getSection().equalsIgnoreCase(section.trim()))
                    .toList();
        }
        return entries.stream()
                .sorted(Comparator.comparing(TimetableEntry::getDayOfWeek).thenComparing(TimetableEntry::getStartTime))
                .map(this::toDto)
                .toList();
    }

    public record TimetableRequest(Long subjectId, Long facultyId, int semester, String section,
                                   String dayOfWeek, String startTime, String endTime, String classroom) {}

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> createEntry(@RequestBody TimetableRequest req) {
        Subject subject = subjectRepo.findById(req.subjectId())
                .orElseThrow(() -> new NoSuchElementException("Subject not found"));
        Faculty faculty = facultyRepo.findById(req.facultyId())
                .orElseThrow(() -> new NoSuchElementException("Faculty not found"));
        validateAndCheckConflicts(null, faculty.getId(), req);

        TimetableEntry entry = timetableRepo.save(new TimetableEntry(
                subject, faculty, req.semester(), req.section().trim().toUpperCase(),
                req.dayOfWeek().trim().toUpperCase(), req.startTime().trim(), req.endTime().trim(),
                req.classroom().trim()));
        return toDto(entry);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> updateEntry(@PathVariable Long id, @RequestBody TimetableRequest req) {
        TimetableEntry existing = timetableRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Timetable entry not found"));
        Subject subject = subjectRepo.findById(req.subjectId())
                .orElseThrow(() -> new NoSuchElementException("Subject not found"));
        Faculty faculty = facultyRepo.findById(req.facultyId())
                .orElseThrow(() -> new NoSuchElementException("Faculty not found"));
        validateAndCheckConflicts(id, faculty.getId(), req);

        existing.setSubject(subject);
        existing.setFaculty(faculty);
        existing.setSemester(req.semester());
        existing.setSection(req.section().trim().toUpperCase());
        existing.setDayOfWeek(req.dayOfWeek().trim().toUpperCase());
        existing.setStartTime(req.startTime().trim());
        existing.setEndTime(req.endTime().trim());
        existing.setClassroom(req.classroom().trim());
        return toDto(timetableRepo.save(existing));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, String> deleteEntry(@PathVariable Long id) {
        if (!timetableRepo.existsById(id)) {
            throw new NoSuchElementException("Timetable entry not found");
        }
        timetableRepo.deleteById(id);
        return Map.of("message", "Timetable entry removed");
    }

    private void validateAndCheckConflicts(Long excludeId, Long facultyId, TimetableRequest req) {
        LocalTime newStart = LocalTime.parse(req.startTime().trim());
        LocalTime newEnd = LocalTime.parse(req.endTime().trim());
        if (!newEnd.isAfter(newStart)) {
            throw new IllegalArgumentException("End time must be after start time");
        }
        String day = req.dayOfWeek().trim().toUpperCase();
        String section = req.section().trim().toUpperCase();
        String room = req.classroom().trim();

        for (TimetableEntry existing : timetableRepo.findByDayOfWeekIgnoreCase(day)) {
            if (excludeId != null && existing.getId().equals(excludeId)) continue;
            LocalTime exStart = LocalTime.parse(existing.getStartTime());
            LocalTime exEnd = LocalTime.parse(existing.getEndTime());
            boolean overlaps = newStart.isBefore(exEnd) && newEnd.isAfter(exStart);
            if (!overlaps) continue;

            if (existing.getFaculty().getId().equals(facultyId)) {
                throw new IllegalStateException("Faculty conflict on " + day + " (" + existing.getStartTime() + "-" + existing.getEndTime() + ")");
            }
            if (existing.getClassroom().equalsIgnoreCase(room)) {
                throw new IllegalStateException("Classroom " + room + " already booked on " + day);
            }
            if (existing.getSemester() == req.semester() && existing.getSection().equalsIgnoreCase(section)) {
                throw new IllegalStateException("Class Sem " + req.semester() + " Sec " + section + " already has a session at this time");
            }
        }
    }

    private Map<String, Object> toDto(TimetableEntry t) {
        return Map.ofEntries(
                Map.entry("id", t.getId()),
                Map.entry("subjectId", t.getSubject().getId()),
                Map.entry("subjectCode", t.getSubject().getCode()),
                Map.entry("subjectName", t.getSubject().getName()),
                Map.entry("facultyId", t.getFaculty().getId()),
                Map.entry("facultyName", t.getFaculty().getUser().getFullName()),
                Map.entry("semester", t.getSemester()),
                Map.entry("section", t.getSection()),
                Map.entry("dayOfWeek", t.getDayOfWeek()),
                Map.entry("startTime", t.getStartTime()),
                Map.entry("endTime", t.getEndTime()),
                Map.entry("classroom", t.getClassroom())
        );
    }
}
