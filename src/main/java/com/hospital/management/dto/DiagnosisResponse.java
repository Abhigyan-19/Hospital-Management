package com.hospital.management.dto;

import com.hospital.management.entity.DiagnosisSeverity;
import java.time.LocalDateTime;

public record DiagnosisResponse(
        Long id,
        Long admissionId,
        Long doctorId,
        String doctorName,
        String description,
        DiagnosisSeverity severity,
        String icdCode,
        LocalDateTime diagnosedAt
) {
}
