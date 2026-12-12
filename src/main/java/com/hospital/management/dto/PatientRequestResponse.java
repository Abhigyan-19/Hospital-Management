package com.hospital.management.dto;

import com.hospital.management.entity.PatientRequestStatus;
import com.hospital.management.entity.PatientRequestType;
import java.time.LocalDateTime;

public record PatientRequestResponse(
        Long id,
        Long admissionId,
        Long patientId,
        String patientName,
        String wardName,
        Integer bedNumber,
        Long nurseId,
        String nurseName,
        PatientRequestType type,
        String description,
        PatientRequestStatus status,
        LocalDateTime raisedAt,
        LocalDateTime resolvedAt
) {
}
