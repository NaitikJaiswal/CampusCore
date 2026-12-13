package com.campuscore.repository;

import com.campuscore.model.Assignment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AssignmentRepository extends JpaRepository<Assignment, Long> {
    List<Assignment> findBySemesterAndSectionOrderByDueDateAsc(int semester, String section);
    List<Assignment> findByCreatedByIdOrderByDueDateAsc(Long facultyId);
    List<Assignment> findAllByOrderByDueDateAsc();
    void deleteBySubjectId(Long subjectId);
}
