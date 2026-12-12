package com.hospital.management.dto;

import com.hospital.management.entity.DiagnosisSeverity;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record DiagnosisRequest(
        @NotBlank(message = "Diagnosis description is required")
        String description,
        @NotNull(message = "Severity is required")
        DiagnosisSeverity severity,
        String icdCode
) {
}
