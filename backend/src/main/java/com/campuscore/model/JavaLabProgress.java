package com.campuscore.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "java_lab_progress", uniqueConstraints = @UniqueConstraint(columnNames = {"student_id", "experiment_number"}))
public class JavaLabProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @Column(name = "experiment_number", nullable = false)
    private int experimentNumber;

    @Column(nullable = false)
    private boolean completed;

    private LocalDateTime completedAt;

    public JavaLabProgress() {}

    public JavaLabProgress(Student student, int experimentNumber, boolean completed) {
        this.student = student;
        this.experimentNumber = experimentNumber;
        this.completed = completed;
        this.completedAt = completed ? LocalDateTime.now() : null;
    }

    public Long getId() { return id; }
    public Student getStudent() { return student; }
    public void setStudent(Student student) { this.student = student; }
    public int getExperimentNumber() { return experimentNumber; }
    public void setExperimentNumber(int experimentNumber) { this.experimentNumber = experimentNumber; }
    public boolean isCompleted() { return completed; }
    public void setCompleted(boolean completed) { this.completed = completed; }
    public LocalDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }
}
