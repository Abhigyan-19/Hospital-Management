package com.hospital.management.dto;

import com.hospital.management.entity.RoomType;

public record RoomResponse(
    Long id,
    Long wardId,
    String wardName,
    String roomNumber,
    RoomType roomType,
    Integer capacity
) {
}
