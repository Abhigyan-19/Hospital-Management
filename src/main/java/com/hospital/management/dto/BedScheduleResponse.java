package com.hospital.management.dto;

import com.hospital.management.entity.BedScheduleStatus;
import java.time.LocalDateTime;

public record BedScheduleResponse(
        Long id,
        Long bedId,
        Integer bedNumber,
        Long wardId,
        String wardName,
        Long patientId,
        String patientName,
        Long admissionId,
        LocalDateTime startTime,
        LocalDateTime expectedEndTime,
        LocalDateTime actualEndTime,
        BedScheduleStatus status,
        String notes
) {
}
