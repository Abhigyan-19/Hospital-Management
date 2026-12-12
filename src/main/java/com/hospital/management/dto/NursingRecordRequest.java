package com.hospital.management.dto;

import java.math.BigDecimal;

public record NursingRecordRequest(
        String bp,
        BigDecimal temperature,
        Integer pulse,
        Integer spo2,
        String notes
) {
}
