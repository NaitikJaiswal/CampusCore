package com.campuscore.repository;

import com.campuscore.model.MarkRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface MarkRepository extends JpaRepository<MarkRecord, Long> {
    List<MarkRecord> findByStudentId(Long studentId);
    List<MarkRecord> findBySubjectId(Long subjectId);
    Optional<MarkRecord> findByStudentIdAndSubjectId(Long studentId, Long subjectId);
    void deleteByStudentId(Long studentId);
    void deleteBySubjectId(Long subjectId);
}
