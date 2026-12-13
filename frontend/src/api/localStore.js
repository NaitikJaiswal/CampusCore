import { JAVA_LAB_EXPERIMENTS } from '../data/javaLabExperiments';

const STORE_KEY = 'campuscore_local_db_v1';

function computeGrade(total) {
  if (total >= 90) return 'O';
  if (total >= 80) return 'A+';
  if (total >= 70) return 'A';
  if (total >= 60) return 'B+';
  if (total >= 50) return 'B';
  if (total >= 40) return 'C';
  return 'F';
}

function computePoints(grade) {
  return { O: 10, 'A+': 9, A: 8, 'B+': 7, B: 6, C: 5 }[grade] || 0;
}

function createInitialDb() {
  const today = new Date().toISOString().slice(0, 10);
  const plusDays = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);

  return {
    users: [
      { id: 1, username: 'admin', password: 'admin123', fullName: 'Dr. Rajesh Kulkarni', email: 'admin@campuscore.edu', role: 'ADMIN' },
      { id: 2, username: 'faculty1', password: 'faculty123', fullName: 'Prof. Ananya Deshmukh', email: 'ananya.d@campuscore.edu', role: 'FACULTY', facultyId: 1 },
      { id: 3, username: 'faculty2', password: 'faculty123', fullName: 'Prof. Vikramaditya Rao', email: 'vikram.rao@campuscore.edu', role: 'FACULTY', facultyId: 2 },
      { id: 4, username: 'student1', password: 'student123', fullName: 'Aarav Sharma', email: 'aarav.sharma@campuscore.edu', role: 'STUDENT', studentId: 1 },
      { id: 5, username: 'student2', password: 'student123', fullName: 'Diya Nair', email: 'diya.nair@campuscore.edu', role: 'STUDENT', studentId: 2 },
      { id: 6, username: 'student3', password: 'student123', fullName: 'Rohan Verma', email: 'rohan.verma@campuscore.edu', role: 'STUDENT', studentId: 3 },
      { id: 7, username: 'student4', password: 'student123', fullName: 'Sneha Iyer', email: 'sneha.iyer@campuscore.edu', role: 'STUDENT', studentId: 4 },
    ],
    departments: [
      { id: 1, code: 'CSE', name: 'Computer Science & Engineering' },
      { id: 2, code: 'ISE', name: 'Information Science & Engineering' },
      { id: 3, code: 'ECE', name: 'Electronics & Communication Engineering' },
    ],
    faculty: [
      { id: 1, username: 'faculty1', fullName: 'Prof. Ananya Deshmukh', email: 'ananya.d@campuscore.edu', facultyCode: 'FAC-CSE-01', phone: '+91-9845011223', departmentId: 1, departmentCode: 'CSE', departmentName: 'Computer Science & Engineering', designation: 'Associate Professor' },
      { id: 2, username: 'faculty2', fullName: 'Prof. Vikramaditya Rao', email: 'vikram.rao@campuscore.edu', facultyCode: 'FAC-CSE-02', phone: '+91-9845044556', departmentId: 1, departmentCode: 'CSE', departmentName: 'Computer Science & Engineering', designation: 'Assistant Professor' },
    ],
    students: [
      { id: 1, username: 'student1', fullName: 'Aarav Sharma', email: 'aarav.sharma@campuscore.edu', usn: '1BG25CS001', phone: '+91-9900112233', departmentId: 1, departmentCode: 'CSE', departmentName: 'Computer Science & Engineering', semester: 3, section: 'A', academicYear: '2025-26' },
      { id: 2, username: 'student2', fullName: 'Diya Nair', email: 'diya.nair@campuscore.edu', usn: '1BG25CS002', phone: '+91-9900112234', departmentId: 1, departmentCode: 'CSE', departmentName: 'Computer Science & Engineering', semester: 3, section: 'A', academicYear: '2025-26' },
      { id: 3, username: 'student3', fullName: 'Rohan Verma', email: 'rohan.verma@campuscore.edu', usn: '1BG25CS003', phone: '+91-9900112235', departmentId: 1, departmentCode: 'CSE', departmentName: 'Computer Science & Engineering', semester: 3, section: 'A', academicYear: '2025-26' },
      { id: 4, username: 'student4', fullName: 'Sneha Iyer', email: 'sneha.iyer@campuscore.edu', usn: '1BG25CS004', phone: '+91-9900112236', departmentId: 2, departmentCode: 'ISE', departmentName: 'Information Science & Engineering', semester: 3, section: 'B', academicYear: '2025-26' },
    ],
    subjects: [
      { id: 1, code: '1BAIL306', name: 'OOPs with Java Programming Lab', semester: 3, credits: 2, departmentId: 1, departmentCode: 'CSE', departmentName: 'Computer Science & Engineering', facultyId: 1, facultyName: 'Prof. Ananya Deshmukh' },
      { id: 2, code: 'BCS304', name: 'Data Structures and Applications', semester: 3, credits: 4, departmentId: 1, departmentCode: 'CSE', departmentName: 'Computer Science & Engineering', facultyId: 1, facultyName: 'Prof. Ananya Deshmukh' },
      { id: 3, code: 'BCS303', name: 'Operating Systems', semester: 3, credits: 4, departmentId: 1, departmentCode: 'CSE', departmentName: 'Computer Science & Engineering', facultyId: 2, facultyName: 'Prof. Vikramaditya Rao' },
      { id: 4, code: 'BCS301', name: 'Mathematics for Computer Science', semester: 3, credits: 4, departmentId: 1, departmentCode: 'CSE', departmentName: 'Computer Science & Engineering', facultyId: 2, facultyName: 'Prof. Vikramaditya Rao' },
      { id: 5, code: 'BCS302', name: 'Digital Design & Computer Org', semester: 3, credits: 4, departmentId: 1, departmentCode: 'CSE', departmentName: 'Computer Science & Engineering', facultyId: 2, facultyName: 'Prof. Vikramaditya Rao' },
    ],
    attendance: [
      { id: 1, studentId: 1, subjectId: 1, date: plusDays(-6), status: 'PRESENT' },
      { id: 2, studentId: 1, subjectId: 1, date: plusDays(-5), status: 'PRESENT' },
      { id: 3, studentId: 1, subjectId: 1, date: plusDays(-4), status: 'LATE' },
      { id: 4, studentId: 1, subjectId: 1, date: plusDays(-3), status: 'PRESENT' },
      { id: 5, studentId: 1, subjectId: 2, date: plusDays(-6), status: 'PRESENT' },
      { id: 6, studentId: 1, subjectId: 2, date: plusDays(-5), status: 'ABSENT' },
      { id: 7, studentId: 1, subjectId: 2, date: plusDays(-4), status: 'PRESENT' },
      { id: 8, studentId: 1, subjectId: 2, date: plusDays(-3), status: 'PRESENT' },
      { id: 9, studentId: 1, subjectId: 3, date: plusDays(-4), status: 'PRESENT' },
      { id: 10, studentId: 1, subjectId: 3, date: plusDays(-3), status: 'PRESENT' },
      { id: 11, studentId: 1, subjectId: 4, date: plusDays(-2), status: 'ABSENT' },
      { id: 12, studentId: 1, subjectId: 4, date: plusDays(-1), status: 'PRESENT' },
      { id: 13, studentId: 1, subjectId: 5, date: plusDays(-1), status: 'PRESENT' },
      { id: 14, studentId: 3, subjectId: 1, date: plusDays(-3), status: 'ABSENT' },
      { id: 15, studentId: 3, subjectId: 1, date: plusDays(-2), status: 'ABSENT' },
      { id: 16, studentId: 3, subjectId: 1, date: plusDays(-1), status: 'PRESENT' },
    ],
    marks: [
      { id: 1, studentId: 1, subjectId: 1, ia1: 25, ia2: 26, ia3: 27, assignmentMarks: 23, practicalMarks: 24 },
      { id: 2, studentId: 1, subjectId: 2, ia1: 23, ia2: 24, ia3: 25, assignmentMarks: 21, practicalMarks: 20 },
      { id: 3, studentId: 1, subjectId: 3, ia1: 24, ia2: 22, ia3: 25, assignmentMarks: 20, practicalMarks: 22 },
      { id: 4, studentId: 1, subjectId: 4, ia1: 21, ia2: 20, ia3: 23, assignmentMarks: 19, practicalMarks: 18 },
      { id: 5, studentId: 1, subjectId: 5, ia1: 24, ia2: 25, ia3: 24, assignmentMarks: 22, practicalMarks: 21 },
    ].map((m) => {
      const avg = (m.ia1 + m.ia2 + m.ia3) / 3;
      const internalMarks = Math.round(((avg / 30) * 50) * 10) / 10;
      const totalMarks = Math.round((internalMarks + m.assignmentMarks + m.practicalMarks) * 10) / 10;
      const grade = computeGrade(totalMarks);
      return { ...m, internalMarks, totalMarks, maxMarks: 100, grade, gradePoints: computePoints(grade) };
    }),
    timetable: [
      { id: 1, subjectId: 1, subjectCode: '1BAIL306', subjectName: 'OOPs with Java Programming Lab', facultyId: 1, facultyName: 'Prof. Ananya Deshmukh', semester: 3, section: 'A', dayOfWeek: 'MONDAY', startTime: '09:00', endTime: '11:00', classroom: 'Lab-204' },
      { id: 2, subjectId: 2, subjectCode: 'BCS304', subjectName: 'Data Structures and Applications', facultyId: 1, facultyName: 'Prof. Ananya Deshmukh', semester: 3, section: 'A', dayOfWeek: 'MONDAY', startTime: '11:15', endTime: '12:15', classroom: 'LH-301' },
      { id: 3, subjectId: 3, subjectCode: 'BCS303', subjectName: 'Operating Systems', facultyId: 2, facultyName: 'Prof. Vikramaditya Rao', semester: 3, section: 'A', dayOfWeek: 'TUESDAY', startTime: '09:00', endTime: '10:00', classroom: 'LH-301' },
      { id: 4, subjectId: 4, subjectCode: 'BCS301', subjectName: 'Mathematics for Computer Science', facultyId: 2, facultyName: 'Prof. Vikramaditya Rao', semester: 3, section: 'A', dayOfWeek: 'WEDNESDAY', startTime: '10:15', endTime: '11:15', classroom: 'LH-302' },
      { id: 5, subjectId: 5, subjectCode: 'BCS302', subjectName: 'Digital Design & Computer Org', facultyId: 2, facultyName: 'Prof. Vikramaditya Rao', semester: 3, section: 'A', dayOfWeek: 'THURSDAY', startTime: '11:15', endTime: '12:15', classroom: 'LH-301' },
      { id: 6, subjectId: 1, subjectCode: '1BAIL306', subjectName: 'OOPs with Java Programming Lab', facultyId: 1, facultyName: 'Prof. Ananya Deshmukh', semester: 3, section: 'A', dayOfWeek: 'FRIDAY', startTime: '14:00', endTime: '16:00', classroom: 'Lab-204' },
    ],
    assignments: [
      { id: 1, title: 'Lab 4: Custom Exception Handling', description: 'Implement InvalidMarksException and InvalidAttendanceException in Java with try-with-resources.', subjectId: 1, subjectCode: '1BAIL306', subjectName: 'OOPs with Java Programming Lab', facultyName: 'Prof. Ananya Deshmukh', dueDate: plusDays(4), semester: 3, section: 'A', maxScore: 25 },
      { id: 2, title: 'Linked List & Stack Applications', description: 'Solve infix to postfix conversion using custom Stack ADT.', subjectId: 2, subjectCode: 'BCS304', subjectName: 'Data Structures and Applications', facultyName: 'Prof. Ananya Deshmukh', dueDate: plusDays(7), semester: 3, section: 'A', maxScore: 25 },
      { id: 3, title: 'CPU Scheduling Simulation', description: 'Compare FCFS, SJF, and Round Robin turnaround times.', subjectId: 3, subjectCode: 'BCS303', subjectName: 'Operating Systems', facultyName: 'Prof. Vikramaditya Rao', dueDate: plusDays(2), semester: 3, section: 'A', maxScore: 25 },
    ],
    submissions: [],
    announcements: [
      { id: 1, title: '1BAIL306 Java Lab Internal Assessment Schedule', content: 'All 3rd Semester CSE students must complete Experiments 1 through 8 in the CampusCore Java Lab Hub before the upcoming practical evaluation.', category: 'ACADEMIC', important: true, authorName: 'Prof. Ananya Deshmukh', authorRole: 'FACULTY', createdAt: today },
      { id: 2, title: 'Minimum 75% Attendance Mandatory for SEE', content: 'Students with attendance below 75% in any subject are advised to meet their respective class mentors immediately.', category: 'EXAMINATION', important: true, authorName: 'Dr. Rajesh Kulkarni', authorRole: 'ADMIN', createdAt: today },
      { id: 3, title: 'CampusCore Hackathon & Tech Symposium 2026', content: 'Registrations are open for the inter-departmental software engineering showcase in the Main Auditorium.', category: 'EVENTS', important: false, authorName: 'Dr. Rajesh Kulkarni', authorRole: 'ADMIN', createdAt: today },
    ],
    leaves: [
      { id: 1, studentId: 1, usn: '1BG25CS001', studentName: 'Aarav Sharma', semester: 3, section: 'A', type: 'ON_DUTY', startDate: plusDays(3), endDate: plusDays(4), reason: 'Representing CSE Dept at Inter-College Java Coding Symposium.', status: 'PENDING', reviewerName: null, reviewerRemarks: null, createdAt: today },
      { id: 2, studentId: 2, usn: '1BG25CS002', studentName: 'Diya Nair', semester: 3, section: 'A', type: 'MEDICAL', startDate: plusDays(-3), endDate: plusDays(-2), reason: 'Viral fever recovery with medical certificate.', status: 'APPROVED', reviewerName: 'Prof. Ananya Deshmukh', reviewerRemarks: 'Approved. Medical certificate verified.', createdAt: today },
    ],
    resources: [
      { id: 1, title: '1BAIL306 Official Java 2025 Scheme Lab Manual', description: 'Complete syllabus, rubric, and viva preparation guide for all 12 OOPs with Java experiments.', subjectId: 1, subjectCode: '1BAIL306', subjectName: 'OOPs with Java Programming Lab', resourceType: 'SYLLABUS', externalUrl: 'https://docs.oracle.com/en/java/javase/', uploadedBy: 'Prof. Ananya Deshmukh', hasFile: false, createdAt: today },
      { id: 2, title: 'Java Streams & Lambda Cheat Sheet', description: 'Quick reference for Predicate, Function, Consumer, Collectors.groupingBy, and parallel streams.', subjectId: 1, subjectCode: '1BAIL306', subjectName: 'OOPs with Java Programming Lab', resourceType: 'NOTE', externalUrl: 'https://dev.java/learn/lambdas/', uploadedBy: 'Prof. Ananya Deshmukh', hasFile: false, createdAt: today },
      { id: 3, title: 'Trees, Graphs & Hashing Lecture Slides', description: 'Unit 3 & 4 DSA visual slides covering AVL rotations, BFS/DFS, and open addressing.', subjectId: 2, subjectCode: 'BCS304', subjectName: 'Data Structures and Applications', resourceType: 'SLIDES', externalUrl: 'https://visualgo.net/en', uploadedBy: 'Prof. Ananya Deshmukh', hasFile: false, createdAt: today },
    ],
    labProgress: { 1: [1, 2] },
  };
}

function getDb() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore parse error
  }
  const init = createInitialDb();
  saveDb(init);
  return init;
}

function saveDb(db) {
  localStorage.setItem(STORE_KEY, JSON.stringify(db));
}

function nextId(arr) {
  return arr.length === 0 ? 1 : Math.max(...arr.map((x) => x.id || 0)) + 1;
}

function currentUserFromToken(db) {
  const token = localStorage.getItem('campuscore_token') || '';
  const username = token.startsWith('local:') ? token.slice(6) : JSON.parse(localStorage.getItem('campuscore_user') || '{}')?.username;
  const user = db.users.find((u) => u.username === username);
  if (!user) throw new Error('Session expired. Please sign in again.');
  return user;
}

function calcAttendancePct(records) {
  const counted = records.filter((r) => r.status !== 'EXCUSED');
  if (counted.length === 0) return 0;
  const attended = counted.filter((r) => r.status === 'PRESENT' || r.status === 'LATE').length;
  return Math.round((attended * 1000) / counted.length) / 10;
}

export async function handleLocalApi(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const url = new URL(path, 'http://local');
  const pathname = url.pathname;
  const body = options.body && !(options.body instanceof FormData) ? JSON.parse(options.body) : null;
  const db = getDb();

  if (pathname === '/api/health') {
    return { status: 'UP', application: 'CampusCore (Standalone Mobile)', javaVersion: 'Mobile Offline Engine' };
  }

  if (pathname === '/api/auth/login' && method === 'POST') {
    const u = db.users.find((x) => x.username === (body?.username || '').trim());
    if (!u || u.password !== body?.password) {
      throw new Error('Invalid username or password');
    }
    return { token: `local:${u.username}`, username: u.username, fullName: u.fullName, email: u.email, role: u.role };
  }

  if (pathname === '/api/auth/logout' && method === 'POST') {
    return { message: 'Signed out' };
  }

  const user = currentUserFromToken(db);

  if (pathname === '/api/auth/me' && method === 'GET') {
    const res = { id: user.id, username: user.username, fullName: user.fullName, email: user.email, role: user.role };
    if (user.role === 'STUDENT') {
      const st = db.students.find((s) => s.username === user.username);
      if (st) Object.assign(res, st);
    } else if (user.role === 'FACULTY') {
      const f = db.faculty.find((x) => x.username === user.username);
      if (f) Object.assign(res, f);
    }
    return res;
  }

  if (pathname === '/api/auth/profile' && method === 'PUT') {
    if (body?.fullName) user.fullName = body.fullName.trim();
    const st = db.students.find((s) => s.username === user.username);
    if (st) { st.fullName = user.fullName; if (body?.phone != null) st.phone = body.phone; }
    const f = db.faculty.find((x) => x.username === user.username);
    if (f) { f.fullName = user.fullName; if (body?.phone != null) f.phone = body.phone; }
    saveDb(db);
    return handleLocalApi('/api/auth/me');
  }

  if (pathname === '/api/auth/change-password' && method === 'POST') {
    if (user.password !== body?.currentPassword) throw new Error('Current password is incorrect');
    if (!body?.newPassword || body.newPassword.length < 6) throw new Error('New password must be at least 6 characters');
    user.password = body.newPassword;
    saveDb(db);
    return { message: 'Password updated', token: `local:${user.username}` };
  }

  if (pathname === '/api/dashboard/student') {
    const st = db.students.find((s) => s.username === user.username) || db.students[0];
    const att = db.attendance.filter((a) => a.studentId === st.id);
    const marks = db.marks.filter((m) => m.studentId === st.id).map((m) => {
      const sub = db.subjects.find((s) => s.id === m.subjectId);
      return { ...m, subjectCode: sub?.code || 'SUB', subjectName: sub?.name || 'Subject', credits: sub?.credits || 3 };
    });
    const totalCr = marks.reduce((s, m) => s + m.credits, 0);
    const sgpa = totalCr ? Math.round((marks.reduce((s, m) => s + m.gradePoints * m.credits, 0) * 100) / totalCr) / 100 : 0;
    const avgMarks = marks.length ? Math.round((marks.reduce((s, m) => s + m.totalMarks, 0) / marks.length) * 10) / 10 : 0;
    const subsIds = new Set(db.submissions.filter((s) => s.studentId === st.id).map((s) => s.assignmentId));
    const pendingAssigns = db.assignments.filter((a) => !subsIds.has(a.id));
    return {
      profile: { fullName: user.fullName, usn: st.usn, department: st.departmentName, semester: st.semester, section: st.section, academicYear: st.academicYear },
      stats: {
        attendancePercentage: calcAttendancePct(att),
        totalSubjects: marks.length,
        averageMarks: avgMarks,
        sgpa,
        pendingAssignments: pendingAssigns.length,
        labCompleted: (db.labProgress[st.id] || []).length,
        pendingLeaves: db.leaves.filter((l) => l.studentId === st.id && l.status === 'PENDING').length,
      },
      performanceChart: marks.map((m) => ({ subjectCode: m.subjectCode, subjectName: m.subjectName, totalMarks: m.totalMarks, grade: m.grade })),
      upcomingClasses: db.timetable.slice(0, 5).map((t) => ({ subjectCode: t.subjectCode, subjectName: t.subjectName, dayOfWeek: t.dayOfWeek, time: `${t.startTime} - ${t.endTime}`, classroom: t.classroom })),
      upcomingAssignments: pendingAssigns.slice(0, 4),
      announcements: db.announcements.slice(0, 4),
    };
  }

  if (pathname === '/api/dashboard/faculty') {
    const f = db.faculty.find((x) => x.username === user.username) || db.faculty[0];
    const mySubjects = db.subjects.filter((s) => s.facultyId === f.id);
    const lowAtt = db.students.map((st) => ({
      usn: st.usn, name: st.fullName, semester: st.semester, section: st.section,
      attendancePercentage: calcAttendancePct(db.attendance.filter((a) => a.studentId === st.id)),
    })).filter((x) => x.attendancePercentage > 0 && x.attendancePercentage < 75);
    return {
      profile: { fullName: user.fullName, facultyCode: f.facultyCode, department: f.departmentName, designation: f.designation },
      stats: {
        totalAssignedStudents: db.students.length,
        assignedSubjectsCount: mySubjects.length,
        pendingLeaveRequests: db.leaves.filter((l) => l.status === 'PENDING').length,
        lowAttendanceCount: lowAtt.length,
      },
      subjectAnalytics: mySubjects.map((s) => {
        const sm = db.marks.filter((m) => m.subjectId === s.id);
        const avg = sm.length ? Math.round((sm.reduce((a, b) => a + b.totalMarks, 0) / sm.length) * 10) / 10 : 0;
        return { subjectCode: s.code, subjectName: s.name, averageMarks: avg };
      }),
      lowAttendanceStudents: lowAtt,
      schedule: db.timetable.filter((t) => t.facultyId === f.id).map((t) => ({ ...t, time: `${t.startTime} - ${t.endTime}` })),
      announcements: db.announcements.slice(0, 4),
    };
  }

  if (pathname === '/api/dashboard/admin') {
    return {
      profile: { fullName: user.fullName, role: user.role },
      stats: {
        totalStudents: db.students.length,
        totalFaculty: db.faculty.length,
        totalSubjects: db.subjects.length,
        totalDepartments: db.departments.length,
        overallAttendance: calcAttendancePct(db.attendance),
        pendingLeaveRequests: db.leaves.filter((l) => l.status === 'PENDING').length,
      },
      departmentStats: db.departments.map((d) => ({ code: d.code, name: d.name, students: db.students.filter((s) => s.departmentId === d.id).length })),
      academicAnalytics: db.subjects.map((s) => {
        const sm = db.marks.filter((m) => m.subjectId === s.id);
        const avg = sm.length ? Math.round((sm.reduce((a, b) => a + b.totalMarks, 0) / sm.length) * 10) / 10 : 0;
        return { subjectCode: s.code, subjectName: s.name, averageMarks: avg };
      }),
      announcements: db.announcements.slice(0, 3),
    };
  }

  if (pathname === '/api/departments') {
    if (method === 'POST') {
      const dept = { id: nextId(db.departments), code: body.code.toUpperCase(), name: body.name };
      db.departments.push(dept);
      saveDb(db);
      return dept;
    }
    return db.departments;
  }

  if (pathname === '/api/subjects') {
    if (method === 'POST') {
      const dept = db.departments.find((d) => d.id === Number(body.departmentId));
      const fac = db.faculty.find((f) => f.id === Number(body.facultyId));
      const subj = { id: nextId(db.subjects), code: body.code.toUpperCase(), name: body.name, semester: body.semester, credits: body.credits || 3, departmentId: dept?.id, departmentCode: dept?.code, departmentName: dept?.name, facultyId: fac?.id || null, facultyName: fac?.fullName || 'Unassigned' };
      db.subjects.push(subj);
      saveDb(db);
      return subj;
    }
    return db.subjects;
  }
  if (pathname.startsWith('/api/subjects/') && method === 'DELETE') {
    const id = Number(pathname.split('/').pop());
    db.subjects = db.subjects.filter((s) => s.id !== id);
    saveDb(db);
    return { message: 'Subject deleted' };
  }

  if (pathname === '/api/students') {
    if (method === 'POST') {
      const dept = db.departments.find((d) => d.id === Number(body.departmentId)) || db.departments[0];
      const st = { id: nextId(db.students), username: body.username, fullName: body.fullName, email: body.email, usn: body.usn.toUpperCase(), phone: body.phone || '', departmentId: dept.id, departmentCode: dept.code, departmentName: dept.name, semester: Number(body.semester), section: body.section.toUpperCase(), academicYear: body.academicYear || '2025-26' };
      db.students.push(st);
      db.users.push({ id: nextId(db.users), username: body.username, password: body.password, fullName: body.fullName, email: body.email, role: 'STUDENT', studentId: st.id });
      saveDb(db);
      return st;
    }
    const q = (url.searchParams.get('search') || '').toLowerCase();
    return db.students.filter((s) => !q || s.fullName.toLowerCase().includes(q) || s.usn.toLowerCase().includes(q));
  }
  if (pathname.startsWith('/api/students/') && method === 'DELETE') {
    const id = Number(pathname.split('/').pop());
    db.students = db.students.filter((s) => s.id !== id);
    saveDb(db);
    return { message: 'Student removed' };
  }

  if (pathname === '/api/faculty') {
    if (method === 'POST') {
      const dept = db.departments.find((d) => d.id === Number(body.departmentId)) || db.departments[0];
      const fac = { id: nextId(db.faculty), username: body.username, fullName: body.fullName, email: body.email, facultyCode: body.facultyCode.toUpperCase(), phone: body.phone || '', departmentId: dept.id, departmentCode: dept.code, departmentName: dept.name, designation: body.designation || 'Assistant Professor' };
      db.faculty.push(fac);
      db.users.push({ id: nextId(db.users), username: body.username, password: body.password, fullName: body.fullName, email: body.email, role: 'FACULTY', facultyId: fac.id });
      saveDb(db);
      return fac;
    }
    return db.faculty.map((f) => ({ ...f, assignedSubjects: db.subjects.filter((s) => s.facultyId === f.id) }));
  }
  if (pathname.startsWith('/api/faculty/') && method === 'DELETE') {
    const id = Number(pathname.split('/').pop());
    db.faculty = db.faculty.filter((f) => f.id !== id);
    saveDb(db);
    return { message: 'Faculty removed' };
  }

  if (pathname === '/api/attendance/student') {
    const st = db.students.find((s) => s.username === user.username) || db.students[0];
    const recs = db.attendance.filter((a) => a.studentId === st.id);
    const counted = recs.filter((r) => r.status !== 'EXCUSED');
    const attended = counted.filter((r) => r.status === 'PRESENT' || r.status === 'LATE').length;
    const absent = recs.filter((r) => r.status === 'ABSENT').length;
    const excused = recs.filter((r) => r.status === 'EXCUSED').length;
    const bySub = {};
    recs.forEach((r) => { (bySub[r.subjectId] = bySub[r.subjectId] || []).push(r); });
    const subjectSummary = Object.entries(bySub).map(([sid, list]) => {
      const sub = db.subjects.find((s) => s.id === Number(sid));
      const sc = list.filter((r) => r.status !== 'EXCUSED').length;
      const sa = list.filter((r) => r.status === 'PRESENT' || r.status === 'LATE').length;
      const pct = sc ? Math.round((sa * 1000) / sc) / 10 : 0;
      return {
        subjectId: Number(sid), subjectCode: sub?.code || 'SUB', subjectName: sub?.name || 'Subject',
        totalClasses: sc, presentClasses: sa, absentClasses: list.filter((r) => r.status === 'ABSENT').length,
        excusedClasses: list.filter((r) => r.status === 'EXCUSED').length, percentage: pct,
        belowThreshold: sc > 0 && pct < 75,
        classesNeededFor75: pct < 75 ? Math.max(0, 3 * sc - 4 * sa) : 0,
        safeBunks: pct >= 75 ? Math.max(0, Math.floor((4 * sa - 3 * sc) / 3)) : 0,
      };
    });
    return {
      overallPercentage: calcAttendancePct(recs),
      totalClasses: counted.length, presentClasses: attended, absentClasses: absent, excusedClasses: excused,
      belowThreshold: counted.length > 0 && calcAttendancePct(recs) < 75,
      subjectSummary,
      history: recs.map((r) => {
        const sub = db.subjects.find((s) => s.id === r.subjectId);
        return { id: r.id, date: r.date, subjectCode: sub?.code || 'SUB', subjectName: sub?.name || 'Subject', status: r.status };
      }),
    };
  }

  if (pathname === '/api/attendance/session') {
    if (method === 'POST') {
      for (const item of body.entries || []) {
        const idx = db.attendance.findIndex((a) => a.studentId === item.studentId && a.subjectId === body.subjectId && a.date === body.date);
        if (idx >= 0) db.attendance[idx].status = item.status;
        else db.attendance.push({ id: nextId(db.attendance), studentId: item.studentId, subjectId: body.subjectId, date: body.date, status: item.status });
      }
      saveDb(db);
      return { saved: (body.entries || []).length, subjectCode: db.subjects.find((s) => s.id === body.subjectId)?.code || '' };
    }
    const sid = Number(url.searchParams.get('subjectId'));
    const sem = Number(url.searchParams.get('semester'));
    const sec = (url.searchParams.get('section') || 'A').toUpperCase();
    const date = url.searchParams.get('date');
    return db.students.filter((s) => s.semester === sem && s.section === sec).map((st) => {
      const rec = db.attendance.find((a) => a.studentId === st.id && a.subjectId === sid && a.date === date);
      return { studentId: st.id, usn: st.usn, fullName: st.fullName, status: rec?.status || 'PRESENT', alreadySaved: Boolean(rec) };
    });
  }

  if (pathname === '/api/attendance/history') {
    const sid = Number(url.searchParams.get('subjectId'));
    return db.attendance.filter((a) => a.subjectId === sid).map((r) => {
      const st = db.students.find((s) => s.id === r.studentId);
      return { id: r.id, date: r.date, usn: st?.usn, studentName: st?.fullName, section: st?.section, status: r.status };
    });
  }

  if (pathname === '/api/marks/student') {
    const st = db.students.find((s) => s.username === user.username) || db.students[0];
    const subjects = db.marks.filter((m) => m.studentId === st.id).map((m) => {
      const sub = db.subjects.find((s) => s.id === m.subjectId);
      return { ...m, subjectCode: sub?.code || 'SUB', subjectName: sub?.name || 'Subject', credits: sub?.credits || 3 };
    });
    const totalCr = subjects.reduce((s, m) => s + m.credits, 0);
    const sgpa = totalCr ? Math.round((subjects.reduce((s, m) => s + m.gradePoints * m.credits, 0) * 100) / totalCr) / 100 : 0;
    const avg = subjects.length ? Math.round((subjects.reduce((s, m) => s + m.totalMarks, 0) / subjects.length) * 10) / 10 : 0;
    return { averageMarks: avg, overallPercentage: avg, sgpa, totalCredits: totalCr, failedSubjects: subjects.filter((m) => m.grade === 'F').length, subjects };
  }

  if (pathname === '/api/marks/subject') {
    const sid = Number(url.searchParams.get('subjectId'));
    const sem = Number(url.searchParams.get('semester'));
    const sec = (url.searchParams.get('section') || 'A').toUpperCase();
    return db.students.filter((s) => s.semester === sem && s.section === sec).map((st) => {
      const m = db.marks.find((x) => x.studentId === st.id && x.subjectId === sid);
      return { studentId: st.id, usn: st.usn, fullName: st.fullName, ia1: m?.ia1 ?? 0, ia2: m?.ia2 ?? 0, ia3: m?.ia3 ?? 0, internalMarks: m?.internalMarks ?? 0, assignmentMarks: m?.assignmentMarks ?? 0, practicalMarks: m?.practicalMarks ?? 0, totalMarks: m?.totalMarks ?? 0, grade: m?.grade ?? 'N/A' };
    });
  }

  if (pathname === '/api/marks' && method === 'POST') {
    for (const item of body.entries || []) {
      const avg = (item.ia1 + item.ia2 + item.ia3) / 3;
      const internalMarks = Math.round(((avg / 30) * 50) * 10) / 10;
      const totalMarks = Math.round((internalMarks + item.assignmentMarks + item.practicalMarks) * 10) / 10;
      const grade = computeGrade(totalMarks);
      const idx = db.marks.findIndex((m) => m.studentId === item.studentId && m.subjectId === body.subjectId);
      const rec = { id: idx >= 0 ? db.marks[idx].id : nextId(db.marks), studentId: item.studentId, subjectId: body.subjectId, ...item, internalMarks, totalMarks, maxMarks: 100, grade, gradePoints: computePoints(grade) };
      if (idx >= 0) db.marks[idx] = rec; else db.marks.push(rec);
    }
    saveDb(db);
    return { saved: (body.entries || []).length, subjectCode: db.subjects.find((s) => s.id === body.subjectId)?.code || '' };
  }

  if (pathname === '/api/timetable') {
    if (method === 'POST') {
      const sub = db.subjects.find((s) => s.id === Number(body.subjectId));
      const fac = db.faculty.find((f) => f.id === Number(body.facultyId));
      const entry = { id: nextId(db.timetable), ...body, subjectCode: sub?.code, subjectName: sub?.name, facultyName: fac?.fullName };
      db.timetable.push(entry);
      saveDb(db);
      return entry;
    }
    return db.timetable;
  }
  if (pathname.startsWith('/api/timetable/')) {
    const id = Number(pathname.split('/').pop());
    if (method === 'PUT') {
      const idx = db.timetable.findIndex((t) => t.id === id);
      if (idx >= 0) {
        const sub = db.subjects.find((s) => s.id === Number(body.subjectId));
        const fac = db.faculty.find((f) => f.id === Number(body.facultyId));
        db.timetable[idx] = { ...db.timetable[idx], ...body, subjectCode: sub?.code, subjectName: sub?.name, facultyName: fac?.fullName };
        saveDb(db);
        return db.timetable[idx];
      }
    }
    if (method === 'DELETE') {
      db.timetable = db.timetable.filter((t) => t.id !== id);
      saveDb(db);
      return { message: 'Removed' };
    }
  }

  if (pathname === '/api/assignments') {
    if (method === 'POST') {
      const sub = db.subjects.find((s) => s.id === Number(body.subjectId));
      const a = { id: nextId(db.assignments), ...body, subjectCode: sub?.code, subjectName: sub?.name, facultyName: user.fullName };
      db.assignments.push(a);
      saveDb(db);
      return a;
    }
    if (user.role === 'STUDENT') {
      const st = db.students.find((s) => s.username === user.username) || db.students[0];
      return db.assignments.map((a) => {
        const sub = db.submissions.find((s) => s.assignmentId === a.id && s.studentId === st.id);
        return { ...a, submitted: Boolean(sub), submissionStatus: sub?.status || 'PENDING', submissionId: sub?.id || null, answerText: sub?.answerText || '', score: sub?.score ?? null, feedback: sub?.feedback || null };
      });
    }
    return db.assignments.map((a) => ({ ...a, submissionCount: db.submissions.filter((s) => s.assignmentId === a.id).length }));
  }
  if (/^\/api\/assignments\/\d+\/submit$/.test(pathname) && method === 'POST') {
    const aid = Number(pathname.split('/')[3]);
    const st = db.students.find((s) => s.username === user.username) || db.students[0];
    const answerText = options.body instanceof FormData ? (options.body.get('answerText') || '') : '';
    const sub = { id: nextId(db.submissions), assignmentId: aid, studentId: st.id, usn: st.usn, studentName: st.fullName, answerText, status: 'SUBMITTED', submittedAt: new Date().toISOString() };
    db.submissions = db.submissions.filter((s) => !(s.assignmentId === aid && s.studentId === st.id));
    db.submissions.push(sub);
    saveDb(db);
    return { submissionId: sub.id, status: sub.status };
  }
  if (/^\/api\/assignments\/\d+\/submissions$/.test(pathname)) {
    const aid = Number(pathname.split('/')[3]);
    return db.submissions.filter((s) => s.assignmentId === aid);
  }
  if (/^\/api\/assignments\/submissions\/\d+\/evaluate$/.test(pathname) && method === 'POST') {
    const sid = Number(pathname.split('/')[4]);
    const sub = db.submissions.find((s) => s.id === sid);
    if (sub) { sub.score = body.score; sub.feedback = body.feedback; sub.status = 'GRADED'; saveDb(db); }
    return sub;
  }
  if (pathname.startsWith('/api/assignments/') && method === 'DELETE') {
    const id = Number(pathname.split('/').pop());
    db.assignments = db.assignments.filter((a) => a.id !== id);
    saveDb(db);
    return { message: 'Deleted' };
  }

  if (pathname === '/api/announcements') {
    if (method === 'POST') {
      const a = { id: nextId(db.announcements), ...body, authorName: user.fullName, authorRole: user.role, createdAt: new Date().toISOString() };
      db.announcements.unshift(a);
      saveDb(db);
      return a;
    }
    const cat = url.searchParams.get('category') || 'ALL';
    return cat === 'ALL' ? db.announcements : db.announcements.filter((a) => a.category === cat);
  }
  if (pathname.startsWith('/api/announcements/') && method === 'DELETE') {
    const id = Number(pathname.split('/').pop());
    db.announcements = db.announcements.filter((a) => a.id !== id);
    saveDb(db);
    return { message: 'Deleted' };
  }

  if (pathname === '/api/leaves') {
    if (method === 'POST') {
      const st = db.students.find((s) => s.username === user.username) || db.students[0];
      const l = { id: nextId(db.leaves), studentId: st.id, usn: st.usn, studentName: st.fullName, semester: st.semester, section: st.section, ...body, status: 'PENDING', reviewerName: null, reviewerRemarks: null, createdAt: new Date().toISOString() };
      db.leaves.unshift(l);
      saveDb(db);
      return l;
    }
    const status = url.searchParams.get('status') || 'ALL';
    let list = user.role === 'STUDENT' ? db.leaves.filter((l) => l.studentId === (db.students.find((s) => s.username === user.username)?.id || 1)) : db.leaves;
    return status === 'ALL' ? list : list.filter((l) => l.status === status);
  }
  if (/^\/api\/leaves\/\d+\/review$/.test(pathname) && method === 'POST') {
    const id = Number(pathname.split('/')[3]);
    const l = db.leaves.find((x) => x.id === id);
    if (l) { l.status = body.status; l.reviewerName = user.fullName; l.reviewerRemarks = body.remarks; saveDb(db); }
    return l;
  }
  if (pathname.startsWith('/api/leaves/') && method === 'DELETE') {
    const id = Number(pathname.split('/').pop());
    db.leaves = db.leaves.filter((l) => l.id !== id);
    saveDb(db);
    return { message: 'Withdrawn' };
  }

  if (pathname === '/api/resources') {
    if (method === 'POST') {
      const fd = options.body;
      const sub = db.subjects.find((s) => s.id === Number(fd.get('subjectId')));
      const r = { id: nextId(db.resources), title: fd.get('title'), description: fd.get('description'), subjectId: sub?.id, subjectCode: sub?.code, subjectName: sub?.name, resourceType: fd.get('resourceType'), externalUrl: fd.get('externalUrl'), uploadedBy: user.fullName, hasFile: false, createdAt: new Date().toISOString() };
      db.resources.unshift(r);
      saveDb(db);
      return r;
    }
    const sid = url.searchParams.get('subjectId');
    const type = url.searchParams.get('type') || 'ALL';
    return db.resources.filter((r) => (!sid || r.subjectId === Number(sid)) && (type === 'ALL' || r.resourceType === type));
  }
  if (pathname.startsWith('/api/resources/') && method === 'DELETE') {
    const id = Number(pathname.split('/').pop());
    db.resources = db.resources.filter((r) => r.id !== id);
    saveDb(db);
    return { message: 'Deleted' };
  }

  if (pathname === '/api/javalab/experiments') {
    const st = db.students.find((s) => s.username === user.username);
    const doneSet = new Set(st ? (db.labProgress[st.id] || []) : []);
    const experiments = JAVA_LAB_EXPERIMENTS.map((e) => ({ number: e.number, title: e.title, category: e.category, completed: doneSet.has(e.number) }));
    const completedExperiments = experiments.filter((e) => e.completed).length;
    return {
      courseCode: '1BAIL306', courseName: 'OOPs with Java Programming', scheme: '2025', semester: 'III',
      totalExperiments: 12, completedExperiments, pendingExperiments: 12 - completedExperiments,
      progressPercentage: Math.round((completedExperiments * 1000) / 12) / 10, experiments,
    };
  }
  if (/^\/api\/javalab\/experiments\/\d+\/toggle$/.test(pathname) && method === 'POST') {
    const num = Number(pathname.split('/')[4]);
    const st = db.students.find((s) => s.username === user.username) || db.students[0];
    const arr = new Set(db.labProgress[st.id] || []);
    const next = !arr.has(num);
    if (next) arr.add(num); else arr.delete(num);
    db.labProgress[st.id] = Array.from(arr);
    saveDb(db);
    return { experimentNumber: num, completed: next, completedExperiments: arr.size, pendingExperiments: 12 - arr.size, progressPercentage: Math.round((arr.size * 1000) / 12) / 10 };
  }
  if (pathname === '/api/javalab/progress/aggregate') {
    const students = db.students.map((st) => {
      const done = (db.labProgress[st.id] || []).length;
      return { usn: st.usn, fullName: st.fullName, completed: done, total: 12, percentage: Math.round((done * 1000) / 12) / 10 };
    });
    return { totalStudents: students.length, averageCompletionPercentage: 16.7, students };
  }
  if (pathname === '/api/javalab/streams-erp-demo') {
    const scores = db.marks.map((m) => m.totalMarks);
    const avg = scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10 : 0;
    return { totalRecords: db.marks.length, averageMarks: avg, passedCount: db.marks.filter((m) => m.grade !== 'F').length, failedCount: db.marks.filter((m) => m.grade === 'F').length, topScorer: { studentName: 'Aarav Sharma', subjectCode: '1BAIL306', totalMarks: 90.3 } };
  }
  if (pathname === '/api/javalab/jdbc-schema-demo') {
    return {
      driver: 'Standalone Mobile Store', mode: 'Local Indexed Cache',
      tables: [
        { tableName: 'USERS', rowCount: db.users.length },
        { tableName: 'STUDENTS', rowCount: db.students.length },
        { tableName: 'SUBJECTS', rowCount: db.subjects.length },
        { tableName: 'ATTENDANCE', rowCount: db.attendance.length },
        { tableName: 'MARKS', rowCount: db.marks.length },
        { tableName: 'LEAVE_REQUESTS', rowCount: db.leaves.length },
      ],
    };
  }
  if (pathname === '/api/javalab/run' && method === 'POST') {
    const exp = JAVA_LAB_EXPERIMENTS.find((e) => body?.code && body.code.includes(e.fileName.replace('.java', '')));
    return {
      compiled: true, exitCode: 0, durationMs: 12,
      stdout: exp ? `[Standalone Mobile Mode — Expected Output Preview]\n${exp.expectedOutput}` : '[Standalone Mobile Mode]\nConnect to your PC Spring Boot server (port 8080) for live JDK 27 javac compilation.',
      stderr: '',
    };
  }

  throw new Error(`Unsupported offline route: ${pathname}`);
}
