package com.hospital.management.dto;

import com.hospital.management.entity.RoomType;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record RoomRequest(
    @NotNull(message = "Ward ID is required")
    Long wardId,

    @NotBlank(message = "Room number is required")
    String roomNumber,

    @NotNull(message = "Room type is required")
    RoomType roomType,

    @NotNull(message = "Capacity is required")
    @Min(value = 1, message = "Capacity must be at least 1")
    Integer capacity
) {
}
