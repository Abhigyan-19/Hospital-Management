package com.hospital.management.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record VitalsTelemetryPoint(
    Long admissionId,
    Long patientId,
    Long bedId,
    Long roomId,
    Long wardId,
    Integer bpSystolic,
    Integer bpDiastolic,
    Integer heartRate,
    Integer spo2,
    BigDecimal temperature,
    Instant recordedAt
) {
}
