package com.campuscore.repository;

import com.campuscore.model.Announcement;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AnnouncementRepository extends JpaRepository<Announcement, Long> {
    List<Announcement> findAllByOrderByCreatedAtDesc();
    List<Announcement> findByCategoryIgnoreCaseOrderByCreatedAtDesc(String category);
}
