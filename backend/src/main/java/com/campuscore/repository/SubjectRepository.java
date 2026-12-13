package com.campuscore.repository;

import com.campuscore.model.Subject;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SubjectRepository extends JpaRepository<Subject, Long> {
    List<Subject> findByDepartmentId(Long departmentId);
    List<Subject> findByFacultyId(Long facultyId);
    List<Subject> findBySemester(int semester);
    boolean existsByCodeIgnoreCase(String code);
}
