package com.campuscore.config;

import com.campuscore.model.*;
import com.campuscore.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepo;
    private final DepartmentRepository deptRepo;
    private final StudentRepository studentRepo;
    private final FacultyRepository facultyRepo;
    private final SubjectRepository subjectRepo;
    private final AttendanceRepository attendanceRepo;
    private final MarkRepository markRepo;
    private final TimetableRepository timetableRepo;
    private final AssignmentRepository assignmentRepo;
    private final AnnouncementRepository announcementRepo;
    private final LeaveRequestRepository leaveRepo;
    private final StudyResourceRepository resourceRepo;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepo, DepartmentRepository deptRepo, StudentRepository studentRepo,
                      FacultyRepository facultyRepo, SubjectRepository subjectRepo, AttendanceRepository attendanceRepo,
                      MarkRepository markRepo, TimetableRepository timetableRepo, AssignmentRepository assignmentRepo,
                      AnnouncementRepository announcementRepo, LeaveRequestRepository leaveRepo,
                      StudyResourceRepository resourceRepo, PasswordEncoder passwordEncoder) {
        this.userRepo = userRepo;
        this.deptRepo = deptRepo;
        this.studentRepo = studentRepo;
        this.facultyRepo = facultyRepo;
        this.subjectRepo = subjectRepo;
        this.attendanceRepo = attendanceRepo;
        this.markRepo = markRepo;
        this.timetableRepo = timetableRepo;
        this.assignmentRepo = assignmentRepo;
        this.announcementRepo = announcementRepo;
        this.leaveRepo = leaveRepo;
        this.resourceRepo = resourceRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (userRepo.count() > 0) {
            return;
        }

        Department cse = deptRepo.save(new Department("CSE", "Computer Science & Engineering"));
        Department ise = deptRepo.save(new Department("ISE", "Information Science & Engineering"));
        deptRepo.save(new Department("ECE", "Electronics & Communication Engineering"));

        userRepo.save(new User("admin", "admin@campuscore.edu", passwordEncoder.encode("admin123"), "Dr. Rajesh Kulkarni", Role.ADMIN));

        User f1User = userRepo.save(new User("faculty1", "ananya.d@campuscore.edu", passwordEncoder.encode("faculty123"), "Prof. Ananya Deshmukh", Role.FACULTY));
        User f2User = userRepo.save(new User("faculty2", "vikram.rao@campuscore.edu", passwordEncoder.encode("faculty123"), "Prof. Vikramaditya Rao", Role.FACULTY));

        Faculty f1 = facultyRepo.save(new Faculty(f1User, "FAC-CSE-01", "+91-9845011223", cse, "Associate Professor"));
        Faculty f2 = facultyRepo.save(new Faculty(f2User, "FAC-CSE-02", "+91-9845044556", cse, "Assistant Professor"));

        User s1User = userRepo.save(new User("student1", "aarav.sharma@campuscore.edu", passwordEncoder.encode("student123"), "Aarav Sharma", Role.STUDENT));
        User s2User = userRepo.save(new User("student2", "diya.nair@campuscore.edu", passwordEncoder.encode("student123"), "Diya Nair", Role.STUDENT));
        User s3User = userRepo.save(new User("student3", "rohan.verma@campuscore.edu", passwordEncoder.encode("student123"), "Rohan Verma", Role.STUDENT));
        User s4User = userRepo.save(new User("student4", "sneha.iyer@campuscore.edu", passwordEncoder.encode("student123"), "Sneha Iyer", Role.STUDENT));

        Student s1 = studentRepo.save(new Student(s1User, "1BG25CS001", "+91-9900112233", cse, 3, "A", "2025-26"));
        Student s2 = studentRepo.save(new Student(s2User, "1BG25CS002", "+91-9900112234", cse, 3, "A", "2025-26"));
        Student s3 = studentRepo.save(new Student(s3User, "1BG25CS003", "+91-9900112235", cse, 3, "A", "2025-26"));
        Student s4 = studentRepo.save(new Student(s4User, "1BG25CS004", "+91-9900112236", ise, 3, "B", "2025-26"));

        Subject javaLab = subjectRepo.save(new Subject("1BAIL306", "OOPs with Java Programming Lab", 3, 2, cse, f1));
        Subject dsa = subjectRepo.save(new Subject("BCS304", "Data Structures and Applications", 3, 4, cse, f1));
        Subject os = subjectRepo.save(new Subject("BCS303", "Operating Systems", 3, 4, cse, f2));
        Subject math = subjectRepo.save(new Subject("BCS301", "Mathematics for Computer Science", 3, 4, cse, f2));
        Subject ddco = subjectRepo.save(new Subject("BCS302", "Digital Design & Computer Org", 3, 4, cse, f2));

        List<Subject> allSubjects = List.of(javaLab, dsa, os, math, ddco);

        LocalDate baseDate = LocalDate.now().minusDays(14);
        for (Subject subj : allSubjects) {
            for (int day = 0; day < 8; day++) {
                LocalDate d = baseDate.plusDays(day);
                attendanceRepo.save(new AttendanceRecord(s1, subj, d, day == 3 ? "ABSENT" : (day == 6 ? "LATE" : "PRESENT")));
                attendanceRepo.save(new AttendanceRecord(s2, subj, d, (day == 6 && subj.equals(math)) ? "ABSENT" : "PRESENT"));
                attendanceRepo.save(new AttendanceRecord(s3, subj, d, day % 3 == 0 ? "ABSENT" : "PRESENT"));
                attendanceRepo.save(new AttendanceRecord(s4, subj, d, day == 5 ? "ABSENT" : "PRESENT"));
            }
        }

        for (Student st : List.of(s1, s2, s3, s4)) {
            double bonus = st.equals(s2) ? 4 : (st.equals(s3) ? -10 : 0);
            markRepo.save(new MarkRecord(st, javaLab, clamp(25 + bonus, 30), clamp(26 + bonus, 30), clamp(27 + bonus, 30), 23, 24));
            markRepo.save(new MarkRecord(st, dsa, clamp(23 + bonus, 30), clamp(24 + bonus, 30), clamp(25 + bonus, 30), 21, 20));
            markRepo.save(new MarkRecord(st, os, clamp(24 + bonus, 30), clamp(22 + bonus, 30), clamp(25 + bonus, 30), 20, 22));
            markRepo.save(new MarkRecord(st, math, clamp(21 + bonus, 30), clamp(20 + bonus, 30), clamp(23 + bonus, 30), 19, 18));
            markRepo.save(new MarkRecord(st, ddco, clamp(24 + bonus, 30), clamp(25 + bonus, 30), clamp(24 + bonus, 30), 22, 21));
        }

        timetableRepo.save(new TimetableEntry(javaLab, f1, 3, "A", "MONDAY", "09:00", "11:00", "Lab-204"));
        timetableRepo.save(new TimetableEntry(dsa, f1, 3, "A", "MONDAY", "11:15", "12:15", "LH-301"));
        timetableRepo.save(new TimetableEntry(os, f2, 3, "A", "TUESDAY", "09:00", "10:00", "LH-301"));
        timetableRepo.save(new TimetableEntry(ddco, f2, 3, "A", "TUESDAY", "10:15", "11:15", "LH-302"));
        timetableRepo.save(new TimetableEntry(math, f2, 3, "A", "WEDNESDAY", "10:15", "11:15", "LH-302"));
        timetableRepo.save(new TimetableEntry(dsa, f1, 3, "A", "WEDNESDAY", "14:00", "15:00", "LH-301"));
        timetableRepo.save(new TimetableEntry(ddco, f2, 3, "A", "THURSDAY", "11:15", "12:15", "LH-301"));
        timetableRepo.save(new TimetableEntry(os, f2, 3, "A", "THURSDAY", "14:00", "15:00", "LH-303"));
        timetableRepo.save(new TimetableEntry(javaLab, f1, 3, "A", "FRIDAY", "14:00", "16:00", "Lab-204"));
        timetableRepo.save(new TimetableEntry(math, f2, 3, "A", "SATURDAY", "09:00", "10:00", "LH-302"));

        assignmentRepo.save(new Assignment("Lab 4: Custom Exception Handling", "Implement InvalidMarksException and InvalidAttendanceException in Java with try-with-resources.", javaLab, f1, LocalDate.now().plusDays(4), 3, "A"));
        assignmentRepo.save(new Assignment("Linked List & Stack Applications", "Solve infix to postfix conversion using custom Stack ADT.", dsa, f1, LocalDate.now().plusDays(7), 3, "A"));
        assignmentRepo.save(new Assignment("CPU Scheduling Simulation", "Compare FCFS, SJF, and Round Robin turnaround times.", os, f2, LocalDate.now().plusDays(2), 3, "A"));

        announcementRepo.save(new Announcement(
                "1BAIL306 Java Lab Internal Assessment Schedule",
                "All 3rd Semester CSE students must complete Experiments 1 through 8 in the CampusCore Java Lab Hub before the upcoming practical evaluation.",
                "ACADEMIC", true, "Prof. Ananya Deshmukh", "FACULTY"));
        announcementRepo.save(new Announcement(
                "Minimum 75% Attendance Mandatory for SEE",
                "Students with attendance below 75% in any subject are advised to meet their respective class mentors immediately.",
                "EXAMINATION", true, "Dr. Rajesh Kulkarni", "ADMIN"));
        announcementRepo.save(new Announcement(
                "CampusCore Hackathon & Tech Symposium 2026",
                "Registrations are open for the inter-departmental software engineering showcase in the Main Auditorium.",
                "EVENTS", false, "Dr. Rajesh Kulkarni", "ADMIN"));

        leaveRepo.save(new LeaveRequest(s1, "ON_DUTY", LocalDate.now().plusDays(3), LocalDate.now().plusDays(4), "Representing CSE Dept at Inter-College Java Coding Symposium."));
        LeaveRequest approvedLeave = new LeaveRequest(s2, "MEDICAL", LocalDate.now().minusDays(3), LocalDate.now().minusDays(2), "Viral fever recovery with medical certificate.");
        approvedLeave.setStatus("APPROVED");
        approvedLeave.setReviewerName("Prof. Ananya Deshmukh");
        approvedLeave.setReviewerRemarks("Approved. Medical certificate verified.");
        leaveRepo.save(approvedLeave);

        StudyResource r1 = new StudyResource();
        r1.setTitle("1BAIL306 Official Java 2025 Scheme Lab Manual");
        r1.setDescription("Complete syllabus, rubric, and viva preparation guide for all 12 OOPs with Java experiments.");
        r1.setSubject(javaLab);
        r1.setResourceType("SYLLABUS");
        r1.setExternalUrl("https://docs.oracle.com/en/java/javase/");
        r1.setUploadedBy("Prof. Ananya Deshmukh");
        resourceRepo.save(r1);

        StudyResource r2 = new StudyResource();
        r2.setTitle("Java Streams & Lambda Cheat Sheet");
        r2.setDescription("Quick reference for Predicate, Function, Consumer, Collectors.groupingBy, and parallel streams.");
        r2.setSubject(javaLab);
        r2.setResourceType("NOTE");
        r2.setExternalUrl("https://dev.java/learn/lambdas/");
        r2.setUploadedBy("Prof. Ananya Deshmukh");
        resourceRepo.save(r2);

        StudyResource r3 = new StudyResource();
        r3.setTitle("Trees, Graphs & Hashing Lecture Slides");
        r3.setDescription("Unit 3 & 4 DSA visual slides covering AVL rotations, BFS/DFS, and open addressing.");
        r3.setSubject(dsa);
        r3.setResourceType("SLIDES");
        r3.setExternalUrl("https://visualgo.net/en");
        r3.setUploadedBy("Prof. Ananya Deshmukh");
        resourceRepo.save(r3);
    }

    private static double clamp(double val, double max) {
        return Math.max(0, Math.min(max, val));
    }
}
