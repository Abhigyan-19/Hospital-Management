package com.hospital.management.repository;

import com.hospital.management.entity.Admission;
import com.hospital.management.entity.AdmissionStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AdmissionRepository extends JpaRepository<Admission, Long> {
    List<Admission> findByPatient_IdOrderByAdmittedAtDesc(Long patientId);
    List<Admission> findAllByOrderByAdmittedAtDesc();
    List<Admission> findByStatusOrderByAdmittedAtDesc(AdmissionStatus status);
    Optional<Admission> findFirstByPatient_IdAndStatus(Long patientId, AdmissionStatus status);
    boolean existsByPatient_IdAndStatus(Long patientId, AdmissionStatus status);
}
