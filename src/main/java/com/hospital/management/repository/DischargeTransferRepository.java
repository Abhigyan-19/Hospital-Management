package com.hospital.management.repository;

import com.hospital.management.entity.DischargeTransfer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface DischargeTransferRepository extends JpaRepository<DischargeTransfer, Long> {
    Optional<DischargeTransfer> findByAdmission_Id(Long admissionId);
    boolean existsByAdmission_Id(Long admissionId);
}
