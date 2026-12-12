package com.hospital.management.repository;

import com.hospital.management.entity.BedSchedule;
import com.hospital.management.entity.BedScheduleStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;

public interface BedScheduleRepository extends JpaRepository<BedSchedule, Long> {

    List<BedSchedule> findByBed_IdOrderByStartTimeAsc(Long bedId);

    List<BedSchedule> findByBed_IdAndStatusIn(Long bedId, Collection<BedScheduleStatus> statuses);

    @Query("""
            SELECT COUNT(s) > 0 FROM BedSchedule s
            WHERE s.bed.id = :bedId
              AND s.status IN :activeStatuses
              AND s.startTime < :endTime
              AND COALESCE(s.actualEndTime, s.expectedEndTime) > :startTime
            """)
    boolean existsOverlappingSchedule(
            @Param("bedId") Long bedId,
            @Param("activeStatuses") Collection<BedScheduleStatus> activeStatuses,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime
    );
}
