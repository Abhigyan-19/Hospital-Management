package com.hospital.management.dto;

import jakarta.validation.constraints.NotBlank;

public record EmergencyContactRequest(
        @NotBlank(message = "Contact name is required")
        String name,
        @NotBlank(message = "Relationship is required")
        String relationship,
        @NotBlank(message = "Phone number is required")
        String phone,
        String altPhone,
        Boolean isPrimary
) {
}
