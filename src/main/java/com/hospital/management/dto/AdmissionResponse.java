package com.hospital.management.dto;

import com.hospital.management.entity.AdmissionStatus;
import java.time.LocalDateTime;
import java.util.List;

public record AdmissionResponse(
        Long id,
        Long patientId,
        String patientName,
        String patientPhone,
        Long admittingDoctorId,
        String admittingDoctorName,
        Long wardId,
        String wardName,
        Long bedId,
        Integer bedNumber,
        LocalDateTime admittedAt,
        LocalDateTime dischargedAt,
        AdmissionStatus status,
        DiagnosisResponse diagnosis,
        CurrentNurseResponse currentNurse,
        List<EmergencyContactResponse> emergencyContacts,
        DischargeTransferResponse dischargeTransfer
) {
}
