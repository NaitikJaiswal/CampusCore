package com.campuscore.repository;

import com.campuscore.model.Faculty;
import com.campuscore.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface FacultyRepository extends JpaRepository<Faculty, Long> {
    Optional<Faculty> findByUser(User user);
    List<Faculty> findByDepartmentId(Long departmentId);
    boolean existsByFacultyCodeIgnoreCase(String facultyCode);
}
