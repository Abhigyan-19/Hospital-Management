package com.hospital.management.repository;

import com.hospital.management.entity.Diagnosis;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DiagnosisRepository extends JpaRepository<Diagnosis, Long> {
    List<Diagnosis> findByAdmission_IdOrderByDiagnosedAtDesc(Long admissionId);
    Optional<Diagnosis> findFirstByAdmission_IdOrderByDiagnosedAtDesc(Long admissionId);
    boolean existsByAdmission_Id(Long admissionId);
}
