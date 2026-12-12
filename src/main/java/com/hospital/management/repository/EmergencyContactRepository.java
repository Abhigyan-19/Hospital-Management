package com.hospital.management.repository;

import com.hospital.management.entity.EmergencyContact;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EmergencyContactRepository extends JpaRepository<EmergencyContact, Long> {
    List<EmergencyContact> findByPatient_IdOrderByIsPrimaryDescIdAsc(Long patientId);
    boolean existsByPatient_Id(Long patientId);
}
