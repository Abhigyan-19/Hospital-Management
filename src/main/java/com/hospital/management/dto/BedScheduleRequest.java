package com.hospital.management.dto;

import com.hospital.management.entity.BedScheduleStatus;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

public record BedScheduleRequest(
        Long patientId,
        Long admissionId,
        @NotNull(message = "Start time is required") LocalDateTime startTime,
        @NotNull(message = "Expected end time is required") LocalDateTime expectedEndTime,
        BedScheduleStatus status,
        String notes
) {
}
