package com.campuscore.repository;

import com.campuscore.model.StudyResource;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface StudyResourceRepository extends JpaRepository<StudyResource, Long> {
    List<StudyResource> findAllByOrderByCreatedAtDesc();
    List<StudyResource> findBySubjectIdOrderByCreatedAtDesc(Long subjectId);
    void deleteBySubjectId(Long subjectId);
}
