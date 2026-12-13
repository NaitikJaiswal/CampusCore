package com.campuscore.repository;

import com.campuscore.model.AttendanceRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AttendanceRepository extends JpaRepository<AttendanceRecord, Long> {
    List<AttendanceRecord> findByStudentIdOrderByDateDesc(Long studentId);
    List<AttendanceRecord> findBySubjectIdOrderByDateDesc(Long subjectId);
    List<AttendanceRecord> findBySubjectIdAndDate(Long subjectId, LocalDate date);
    Optional<AttendanceRecord> findByStudentIdAndSubjectIdAndDate(Long studentId, Long subjectId, LocalDate date);
    void deleteByStudentId(Long studentId);
    void deleteBySubjectId(Long subjectId);
}
