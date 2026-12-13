package com.campuscore.model;

import jakarta.persistence.*;

@Entity
@Table(name = "marks", uniqueConstraints = @UniqueConstraint(columnNames = {"student_id", "subject_id"}))
public class MarkRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @ManyToOne(optional = false)
    @JoinColumn(name = "subject_id", nullable = false)
    private Subject subject;

    private double ia1;
    private double ia2;
    private double ia3;
    private double internalMarks;
    private double assignmentMarks;
    private double practicalMarks;
    private double totalMarks;
    private double maxMarks = 100.0;

    @Column(length = 4)
    private String grade;

    private int gradePoints;

    public MarkRecord() {}

    public MarkRecord(Student student, Subject subject, double ia1, double ia2, double ia3,
                      double assignmentMarks, double practicalMarks) {
        this.student = student;
        this.subject = subject;
        this.ia1 = ia1;
        this.ia2 = ia2;
        this.ia3 = ia3;
        this.assignmentMarks = assignmentMarks;
        this.practicalMarks = practicalMarks;
        recalculateFromIa();
    }

    public void recalculateFromIa() {
        double avgIa = (ia1 + ia2 + ia3) / 3.0;
        this.internalMarks = Math.round(((avgIa / 30.0) * 50.0) * 10.0) / 10.0;
        this.totalMarks = Math.round((this.internalMarks + assignmentMarks + practicalMarks) * 10.0) / 10.0;
        this.grade = computeGrade(this.totalMarks);
        this.gradePoints = computeGradePoints(this.grade);
    }

    public static String computeGrade(double total) {
        if (total >= 90) return "O";
        if (total >= 80) return "A+";
        if (total >= 70) return "A";
        if (total >= 60) return "B+";
        if (total >= 50) return "B";
        if (total >= 40) return "C";
        return "F";
    }

    public static int computeGradePoints(String grade) {
        return switch (grade) {
            case "O" -> 10;
            case "A+" -> 9;
            case "A" -> 8;
            case "B+" -> 7;
            case "B" -> 6;
            case "C" -> 5;
            default -> 0;
        };
    }

    public Long getId() { return id; }
    public Student getStudent() { return student; }
    public void setStudent(Student student) { this.student = student; }
    public Subject getSubject() { return subject; }
    public void setSubject(Subject subject) { this.subject = subject; }
    public double getIa1() { return ia1; }
    public void setIa1(double ia1) { this.ia1 = ia1; }
    public double getIa2() { return ia2; }
    public void setIa2(double ia2) { this.ia2 = ia2; }
    public double getIa3() { return ia3; }
    public void setIa3(double ia3) { this.ia3 = ia3; }
    public double getInternalMarks() { return internalMarks; }
    public double getAssignmentMarks() { return assignmentMarks; }
    public void setAssignmentMarks(double assignmentMarks) { this.assignmentMarks = assignmentMarks; }
    public double getPracticalMarks() { return practicalMarks; }
    public void setPracticalMarks(double practicalMarks) { this.practicalMarks = practicalMarks; }
    public double getTotalMarks() { return totalMarks; }
    public double getMaxMarks() { return maxMarks; }
    public String getGrade() { return grade; }
    public int getGradePoints() { return gradePoints; }
}
