package com.campuscore.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "assignments")
public class Assignment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 160)
    private String title;

    @Column(nullable = false, length = 2000)
    private String description;

    @ManyToOne(optional = false)
    @JoinColumn(name = "subject_id", nullable = false)
    private Subject subject;

    @ManyToOne(optional = false)
    @JoinColumn(name = "faculty_id", nullable = false)
    private Faculty createdBy;

    @Column(nullable = false)
    private LocalDate dueDate;

    @Column(nullable = false)
    private int semester;

    @Column(nullable = false, length = 8)
    private String section;

    @Column(nullable = false)
    private int maxScore = 25;

    public Assignment() {}

    public Assignment(String title, String description, Subject subject, Faculty createdBy,
                      LocalDate dueDate, int semester, String section) {
        this.title = title;
        this.description = description;
        this.subject = subject;
        this.createdBy = createdBy;
        this.dueDate = dueDate;
        this.semester = semester;
        this.section = section;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Subject getSubject() { return subject; }
    public void setSubject(Subject subject) { this.subject = subject; }
    public Faculty getCreatedBy() { return createdBy; }
    public void setCreatedBy(Faculty createdBy) { this.createdBy = createdBy; }
    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }
    public int getSemester() { return semester; }
    public void setSemester(int semester) { this.semester = semester; }
    public String getSection() { return section; }
    public void setSection(String section) { this.section = section; }
    public int getMaxScore() { return maxScore; }
    public void setMaxScore(int maxScore) { this.maxScore = maxScore; }
}
