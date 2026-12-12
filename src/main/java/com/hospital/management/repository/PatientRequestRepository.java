package com.hospital.management.repository;

import com.hospital.management.entity.PatientRequest;
import com.hospital.management.entity.PatientRequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PatientRequestRepository extends JpaRepository<PatientRequest, Long> {
    List<PatientRequest> findByStatusOrderByRaisedAtDesc(PatientRequestStatus status);
    List<PatientRequest> findAllByOrderByRaisedAtDesc();
    List<PatientRequest> findByAdmission_IdOrderByRaisedAtDesc(Long admissionId);
    List<PatientRequest> findByAdmission_Patient_IdOrderByRaisedAtDesc(Long patientId);
    List<PatientRequest> findByAdmission_IdInAndStatusOrderByRaisedAtDesc(List<Long> admissionIds, PatientRequestStatus status);
    List<PatientRequest> findByAdmission_IdInOrderByRaisedAtDesc(List<Long> admissionIds);
}
