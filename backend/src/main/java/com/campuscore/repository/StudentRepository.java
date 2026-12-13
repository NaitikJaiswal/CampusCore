package com.campuscore.repository;

import com.campuscore.model.Student;
import com.campuscore.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface StudentRepository extends JpaRepository<Student, Long> {
    Optional<Student> findByUser(User user);
    List<Student> findByDepartmentId(Long departmentId);
    List<Student> findBySemesterAndSection(int semester, String section);
    boolean existsByUsnIgnoreCase(String usn);
}
