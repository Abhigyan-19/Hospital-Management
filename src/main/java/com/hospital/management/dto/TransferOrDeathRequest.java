package com.hospital.management.dto;

import com.hospital.management.entity.DischargeOutcome;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record TransferOrDeathRequest(
        @NotNull(message = "Outcome is required")
        DischargeOutcome outcome,
        String destinationHospital,
        @NotBlank(message = "Reason is required")
        String reason,
        Long familyContactId
) {
}
