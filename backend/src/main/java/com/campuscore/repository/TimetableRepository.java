package com.campuscore.repository;

import com.campuscore.model.TimetableEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TimetableRepository extends JpaRepository<TimetableEntry, Long> {
    List<TimetableEntry> findBySemesterAndSection(int semester, String section);
    List<TimetableEntry> findByFacultyId(Long facultyId);
    List<TimetableEntry> findByDayOfWeekIgnoreCase(String dayOfWeek);
    void deleteBySubjectId(Long subjectId);
}
