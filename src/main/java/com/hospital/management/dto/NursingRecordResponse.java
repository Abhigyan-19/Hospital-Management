package com.hospital.management.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record NursingRecordResponse(
        Long id,
        Long admissionId,
        Long nurseId,
        String nurseName,
        String bp,
        BigDecimal temperature,
        Integer pulse,
        Integer spo2,
        String notes,
        LocalDateTime recordedAt
) {
}
