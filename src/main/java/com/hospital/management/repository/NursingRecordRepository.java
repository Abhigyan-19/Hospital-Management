package com.hospital.management.repository;

import com.hospital.management.entity.NursingRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NursingRecordRepository extends JpaRepository<NursingRecord, Long> {
    List<NursingRecord> findByAdmission_IdOrderByRecordedAtDesc(Long admissionId);
}
