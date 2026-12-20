package com.hospital.management.dto;

import com.hospital.management.entity.TransferReason;
import jakarta.validation.constraints.NotNull;
import java.time.OffsetDateTime;

public record RoomTransferRequest(
    @NotNull(message = "Target bed ID is required")
    Long targetBedId,

    OffsetDateTime transferTime,

    TransferReason transferReason,

    String notes
) {
}
