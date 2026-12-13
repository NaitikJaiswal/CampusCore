package com.campuscore.repository;

import com.campuscore.model.JavaLabProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface JavaLabProgressRepository extends JpaRepository<JavaLabProgress, Long> {
    List<JavaLabProgress> findByStudentId(Long studentId);
    Optional<JavaLabProgress> findByStudentIdAndExperimentNumber(Long studentId, int experimentNumber);
    void deleteByStudentId(Long studentId);
}
