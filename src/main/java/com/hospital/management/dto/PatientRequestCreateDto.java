package com.hospital.management.dto;

import com.hospital.management.entity.PatientRequestType;
import jakarta.validation.constraints.NotNull;

public record PatientRequestCreateDto(
        @NotNull(message = "Admission ID is required")
        Long admissionId,
        @NotNull(message = "Request type is required")
        PatientRequestType type,
        String description
) {
}
