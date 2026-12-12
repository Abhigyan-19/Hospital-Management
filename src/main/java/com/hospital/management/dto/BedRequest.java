package com.hospital.management.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record BedRequest(
        @NotNull(message = "Bed number is required") @Positive(message = "Bed number must be positive") Integer bedNumber,
        @NotNull(message = "Ward ID is required") Long wardId
) {
}
