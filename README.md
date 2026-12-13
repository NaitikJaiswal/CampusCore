# CampusCore — Smart College ERP & Interactive Java 27 Lab Platform

**CampusCore** is a full-stack college academic ERP and interactive Java programming lab platform built with **Java 27**, **Spring Boot 4.2.0**, **H2 Embedded Database**, and **React 18 + Vite 6 + Tailwind CSS 3**, inspired by and significantly upgrading [CampusOne](https://github.com/ayush35099-cloud/CampusOne).

---

## Key Upgrades Over CampusOne

| Area | CampusOne | CampusCore |
| :--- | :--- | :--- |
| **Platform** | Java 21 + Spring Boot 3.4.1 | **Java 27 + Spring Boot 4.2.0** |
| **Java Lab Execution** | Static expected output + 1 Streams demo | **Live In-Browser Java 27 Compiler & Sandbox Runner** (`POST /api/javalab/run` with stdin, 5s timeout, memory cap, security filter) + **JDBC H2 Inspector** + **36 Interactive Viva MCQs** |
| **Security & Sessions** | In-memory token revocation (lost on restart) | **Persistent DB-backed `tokenVersion` revocation** across restarts + **Self-Service Profile Edit & Password Change** |
| **Attendance** | Present / Absent only | **`PRESENT`, `LATE`, `ABSENT`, `EXCUSED`**, one-click bulk mark all, **Classes Needed for 75% / Safe Bunks Calculator**, CSV export |
| **Marks & GPA** | IA marks + letter grade | **Credit-weighted SGPA**, **Interactive What-If Grade & SGPA Simulator**, live faculty grade preview, CSV marksheet export |
| **Timetable** | Day cards + add/delete | **Visual Weekly Grid Matrix + Day Cards toggle**, full **Create / Edit / Delete** with conflict detection |
| **New ERP Modules** | — | **Leave / On-Duty (OD) Approval Workflow** (`/api/leaves`) + **Study Resources & Notes Vault** (`/api/resources`) |
| **UX & Testing** | Light mode only; no frontend tests | **Dark/Light Mode**, **`Ctrl+K` Command Palette**, **Vitest + React Testing Library** + **JUnit 5 Integration Suite** |

---

## Quick Start (Windows)

### Prerequisites
- **Java 27 JDK** (e.g. `C:\Program Files\Java\jdk-27.0.1`)
- **Node.js 24+** and **npm 11+**

### 1. Run Backend (Port 8080)
```cmd
cd backend
set JAVA_HOME=C:\Program Files\Java\jdk-27.0.1
mvnw.cmd spring-boot:run
```

### 2. Run Frontend (Port 5173)
```cmd
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

### Demo Credentials
| Role | Username | Password | Identity |
| :--- | :--- | :--- | :--- |
| **Student** | `student1` | `student123` | Aarav Sharma (`1BG25CS001`, Sem 3 Sec A, CSE) |
| **Faculty** | `faculty1` | `faculty123` | Prof. Ananya Deshmukh (`FAC-CSE-01`, CSE) |
| **Admin** | `admin` | `admin123` | Dr. Rajesh Kulkarni (Administrator) |

---

## Testing & Verification

- **Backend Integration Suite:**
  ```cmd
  cd backend
  set JAVA_HOME=C:\Program Files\Java\jdk-27.0.1
  mvnw.cmd test
  ```
- **Frontend Unit Tests & Build:**
  ```cmd
  cd frontend
  npm test
  npm run build
  ```
