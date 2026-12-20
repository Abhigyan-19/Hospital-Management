package com.hospital.management.dto;

import com.hospital.management.entity.RoomType;
import com.hospital.management.entity.TransferReason;
import java.time.OffsetDateTime;

public record BedAssignmentHistoryResponse(
    Long id,
    Long admissionId,
    Long wardId,
    String wardName,
    Long roomId,
    String roomNumber,
    RoomType roomType,
    Long bedId,
    Integer bedNumber,
    OffsetDateTime startTime,
    OffsetDateTime endTime,
    TransferReason transferReason,
    Long assignedByDoctorId,
    String assignedByDoctorName,
    String notes
) {
}
