package com.campuscore.model;

import jakarta.persistence.*;

@Entity
@Table(name = "timetable")
public class TimetableEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "subject_id", nullable = false)
    private Subject subject;

    @ManyToOne(optional = false)
    @JoinColumn(name = "faculty_id", nullable = false)
    private Faculty faculty;

    @Column(nullable = false)
    private int semester;

    @Column(nullable = false, length = 8)
    private String section;

    @Column(nullable = false, length = 16)
    private String dayOfWeek;

    @Column(nullable = false, length = 8)
    private String startTime;

    @Column(nullable = false, length = 8)
    private String endTime;

    @Column(nullable = false, length = 32)
    private String classroom;

    public TimetableEntry() {}

    public TimetableEntry(Subject subject, Faculty faculty, int semester, String section,
                          String dayOfWeek, String startTime, String endTime, String classroom) {
        this.subject = subject;
        this.faculty = faculty;
        this.semester = semester;
        this.section = section;
        this.dayOfWeek = dayOfWeek;
        this.startTime = startTime;
        this.endTime = endTime;
        this.classroom = classroom;
    }

    public Long getId() { return id; }
    public Subject getSubject() { return subject; }
    public void setSubject(Subject subject) { this.subject = subject; }
    public Faculty getFaculty() { return faculty; }
    public void setFaculty(Faculty faculty) { this.faculty = faculty; }
    public int getSemester() { return semester; }
    public void setSemester(int semester) { this.semester = semester; }
    public String getSection() { return section; }
    public void setSection(String section) { this.section = section; }
    public String getDayOfWeek() { return dayOfWeek; }
    public void setDayOfWeek(String dayOfWeek) { this.dayOfWeek = dayOfWeek; }
    public String getStartTime() { return startTime; }
    public void setStartTime(String startTime) { this.startTime = startTime; }
    public String getEndTime() { return endTime; }
    public void setEndTime(String endTime) { this.endTime = endTime; }
    public String getClassroom() { return classroom; }
    public void setClassroom(String classroom) { this.classroom = classroom; }
}
