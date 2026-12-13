package com.campuscore.controller;

import com.campuscore.model.*;
import com.campuscore.repository.*;
import com.campuscore.service.JavaRunnerService;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/javalab")
public class JavaLabController {

    private static final int TOTAL_EXPERIMENTS = 12;

    private static final List<Map<String, Object>> EXPERIMENT_CATALOG = List.of(
            Map.of("number", 1, "title", "Toolchain, Classes, Objects and Constructors", "category", "OOP Basics"),
            Map.of("number", 2, "title", "Method Overloading and Overriding", "category", "Polymorphism"),
            Map.of("number", 3, "title", "Packages, Interfaces and Dynamic Polymorphism", "category", "Abstraction"),
            Map.of("number", 4, "title", "Built-in and User-defined Exceptions", "category", "Error Handling"),
            Map.of("number", 5, "title", "Generics and Collections Framework", "category", "Collections"),
            Map.of("number", 6, "title", "Functional Programming", "category", "Lambdas"),
            Map.of("number", 7, "title", "Streams API: Student Performance Analysis", "category", "Streams"),
            Map.of("number", 8, "title", "Multithreaded Application with Three Threads", "category", "Concurrency"),
            Map.of("number", 9, "title", "Swing GUI and Event Handling", "category", "Desktop GUI"),
            Map.of("number", 10, "title", "TCP Client-Server and Chat Application", "category", "Networking"),
            Map.of("number", 11, "title", "JDBC CRUD Operations on Student Database", "category", "Database"),
            Map.of("number", 12, "title", "Servlet-based Student Information Web Application", "category", "Web Servlets")
    );

    private final JavaLabProgressRepository progressRepo;
    private final StudentRepository studentRepo;
    private final UserRepository userRepo;
    private final MarkRepository markRepo;
    private final JavaRunnerService javaRunnerService;
    private final JdbcTemplate jdbcTemplate;

    public JavaLabController(JavaLabProgressRepository progressRepo, StudentRepository studentRepo,
                             UserRepository userRepo, MarkRepository markRepo,
                             JavaRunnerService javaRunnerService, JdbcTemplate jdbcTemplate) {
        this.progressRepo = progressRepo;
        this.studentRepo = studentRepo;
        this.userRepo = userRepo;
        this.markRepo = markRepo;
        this.javaRunnerService = javaRunnerService;
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping("/experiments")
    public Map<String, Object> getExperimentsWithProgress(Authentication auth) {
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        Map<Integer, JavaLabProgress> progressMap = new HashMap<>();

        if (user.getRole() == Role.STUDENT) {
            Student student = studentRepo.findByUser(user).orElseThrow();
            progressRepo.findByStudentId(student.getId())
                    .forEach(p -> progressMap.put(p.getExperimentNumber(), p));
        }

        List<Map<String, Object>> list = EXPERIMENT_CATALOG.stream().map(meta -> {
            int num = (int) meta.get("number");
            JavaLabProgress prog = progressMap.get(num);
            boolean completed = prog != null && prog.isCompleted();
            Map<String, Object> item = new LinkedHashMap<>(meta);
            item.put("completed", completed);
            item.put("completedAt", completed && prog.getCompletedAt() != null ? prog.getCompletedAt().toString() : null);
            return item;
        }).toList();

        long completedCount = list.stream().filter(m -> Boolean.TRUE.equals(m.get("completed"))).count();
        long pendingCount = TOTAL_EXPERIMENTS - completedCount;
        double progressPct = Math.round((completedCount * 1000.0) / TOTAL_EXPERIMENTS) / 10.0;

        return Map.of(
                "courseCode", "1BAIL306",
                "courseName", "OOPs with Java Programming",
                "scheme", "2025",
                "semester", "III",
                "totalExperiments", TOTAL_EXPERIMENTS,
                "completedExperiments", completedCount,
                "pendingExperiments", pendingCount,
                "progressPercentage", progressPct,
                "experiments", list
        );
    }

    @GetMapping("/experiments/{number}")
    public Map<String, Object> getExperimentStatus(Authentication auth, @PathVariable int number) {
        if (number < 1 || number > TOTAL_EXPERIMENTS) {
            throw new IllegalArgumentException("Experiment number must be between 1 and 12");
        }
        Map<String, Object> meta = EXPERIMENT_CATALOG.get(number - 1);
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        boolean completed = false;
        String completedAt = null;
        if (user.getRole() == Role.STUDENT) {
            Student student = studentRepo.findByUser(user).orElseThrow();
            Optional<JavaLabProgress> prog = progressRepo.findByStudentIdAndExperimentNumber(student.getId(), number);
            if (prog.isPresent() && prog.get().isCompleted()) {
                completed = true;
                completedAt = prog.get().getCompletedAt() != null ? prog.get().getCompletedAt().toString() : null;
            }
        }
        Map<String, Object> res = new LinkedHashMap<>(meta);
        res.put("completed", completed);
        res.put("completedAt", completedAt);
        return res;
    }

    @PostMapping("/experiments/{number}/toggle")
    @PreAuthorize("hasRole('STUDENT')")
    @Transactional
    public Map<String, Object> toggleExperimentCompletion(Authentication auth, @PathVariable int number) {
        if (number < 1 || number > TOTAL_EXPERIMENTS) {
            throw new IllegalArgumentException("Experiment number must be between 1 and 12");
        }
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        Student student = studentRepo.findByUser(user).orElseThrow();

        JavaLabProgress prog = progressRepo.findByStudentIdAndExperimentNumber(student.getId(), number)
                .orElseGet(() -> new JavaLabProgress(student, number, false));

        boolean nextState = !prog.isCompleted();
        prog.setCompleted(nextState);
        prog.setCompletedAt(nextState ? LocalDateTime.now() : null);
        progressRepo.save(prog);

        long completedCount = progressRepo.findByStudentId(student.getId()).stream()
                .filter(JavaLabProgress::isCompleted)
                .count();
        double progressPct = Math.round((completedCount * 1000.0) / TOTAL_EXPERIMENTS) / 10.0;

        return Map.of(
                "experimentNumber", number,
                "completed", nextState,
                "completedAt", prog.getCompletedAt() != null ? prog.getCompletedAt().toString() : "",
                "completedExperiments", completedCount,
                "pendingExperiments", TOTAL_EXPERIMENTS - completedCount,
                "progressPercentage", progressPct
        );
    }

    public record RunJavaRequest(String code, String stdin) {}

    @PostMapping("/run")
    public Map<String, Object> runJavaSandbox(@RequestBody RunJavaRequest req) {
        return javaRunnerService.compileAndRun(req.code(), req.stdin());
    }

    @GetMapping("/progress/aggregate")
    @PreAuthorize("hasAnyRole('ADMIN','FACULTY')")
    public Map<String, Object> getAggregateProgress() {
        List<Student> students = studentRepo.findAll();
        List<Map<String, Object>> studentSummaries = students.stream().map(st -> {
            long done = progressRepo.findByStudentId(st.getId()).stream()
                    .filter(JavaLabProgress::isCompleted).count();
            double pct = Math.round((done * 1000.0) / TOTAL_EXPERIMENTS) / 10.0;
            return Map.<String, Object>of(
                    "usn", st.getUsn(),
                    "fullName", st.getUser().getFullName(),
                    "completed", done,
                    "total", TOTAL_EXPERIMENTS,
                    "percentage", pct
            );
        }).toList();

        double avgPct = studentSummaries.isEmpty() ? 0.0
                : Math.round(studentSummaries.stream().mapToDouble(m -> (double) m.get("percentage")).average().orElse(0.0) * 10.0) / 10.0;

        return Map.of(
                "totalStudents", students.size(),
                "averageCompletionPercentage", avgPct,
                "students", studentSummaries
        );
    }

    @GetMapping("/streams-erp-demo")
    public Map<String, Object> runLiveStreamsErpAnalysis() {
        List<MarkRecord> allMarks = markRepo.findAll();
        if (allMarks.isEmpty()) {
            return Map.of("totalRecords", 0, "averageMarks", 0.0, "passedCount", 0, "failedCount", 0, "aboveAverage", List.of());
        }

        double average = allMarks.stream()
                .mapToDouble(MarkRecord::getTotalMarks)
                .average()
                .orElse(0.0);
        double roundedAvg = Math.round(average * 10.0) / 10.0;

        long passedCount = allMarks.stream().filter(m -> !"F".equalsIgnoreCase(m.getGrade())).count();
        long failedCount = allMarks.stream().filter(m -> "F".equalsIgnoreCase(m.getGrade())).count();

        MarkRecord topRecord = allMarks.stream()
                .max(Comparator.comparingDouble(MarkRecord::getTotalMarks))
                .orElse(null);

        MarkRecord lowestRecord = allMarks.stream()
                .min(Comparator.comparingDouble(MarkRecord::getTotalMarks))
                .orElse(null);

        List<Map<String, Object>> aboveAverage = allMarks.stream()
                .filter(m -> m.getTotalMarks() > average)
                .sorted(Comparator.comparingDouble(MarkRecord::getTotalMarks).reversed())
                .limit(8)
                .map(m -> Map.<String, Object>of(
                        "usn", m.getStudent().getUsn(),
                        "studentName", m.getStudent().getUser().getFullName(),
                        "subjectCode", m.getSubject().getCode(),
                        "totalMarks", m.getTotalMarks(),
                        "grade", m.getGrade()
                )).toList();

        return Map.of(
                "totalRecords", allMarks.size(),
                "averageMarks", roundedAvg,
                "passedCount", passedCount,
                "failedCount", failedCount,
                "topScorer", topRecord != null ? Map.of(
                        "studentName", topRecord.getStudent().getUser().getFullName(),
                        "subjectCode", topRecord.getSubject().getCode(),
                        "totalMarks", topRecord.getTotalMarks()
                ) : Map.of(),
                "lowestScore", lowestRecord != null ? lowestRecord.getTotalMarks() : 0.0,
                "aboveAverage", aboveAverage
        );
    }

    @GetMapping("/jdbc-schema-demo")
    public Map<String, Object> inspectJdbcSchema() {
        List<String> tables = List.of("USERS", "DEPARTMENTS", "STUDENTS", "FACULTY", "SUBJECTS",
                "ATTENDANCE", "MARKS", "TIMETABLE", "ASSIGNMENTS", "LEAVE_REQUESTS", "STUDY_RESOURCES");
        List<Map<String, Object>> tableStats = new ArrayList<>();
        for (String table : tables) {
            Integer count = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM " + table, Integer.class);
            tableStats.add(Map.of("tableName", table, "rowCount", count != null ? count : 0));
        }
        return Map.of(
                "driver", "org.h2.Driver",
                "mode", "MySQL Compatibility Mode",
                "tables", tableStats
        );
    }
}
