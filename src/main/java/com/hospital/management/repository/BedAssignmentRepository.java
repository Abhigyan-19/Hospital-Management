package com.hospital.management.repository;

import com.hospital.management.entity.BedAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;

public interface BedAssignmentRepository extends JpaRepository<BedAssignment, Long> {

    List<BedAssignment> findByAdmission_IdOrderByStartTimeAsc(Long admissionId);

    Optional<BedAssignment> findByAdmission_IdAndEndTimeIsNull(Long admissionId);

    Optional<BedAssignment> findByBed_IdAndEndTimeIsNull(Long bedId);

    /**
     * Exact point-in-time lookup using PostgreSQL half-open range [start_time, end_time).
     * Guarantees zero gap and zero overlap even at exact transfer timestamps.
     */
    @Query(value = """
        SELECT ba.*
        FROM bed_assignment ba
        WHERE ba.admission_id = :admissionId
          AND tstzrange(ba.start_time, COALESCE(ba.end_time, 'infinity'::timestamptz), '[)')
              @> CAST(:queryTime AS timestamptz)
        """, nativeQuery = true)
    Optional<BedAssignment> findAssignmentAtTime(
            @Param("admissionId") Long admissionId,
            @Param("queryTime") OffsetDateTime queryTime
    );
}
