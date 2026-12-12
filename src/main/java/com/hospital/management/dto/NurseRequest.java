package com.hospital.management.dto;

import jakarta.validation.constraints.NotBlank;

public record NurseRequest(
        @NotBlank(message = "Nurse name is required")
        String name,
        @NotBlank(message = "Nurse phone is required")
        String phone,
        Long wardId,
        @NotBlank(message = "Employee code is required")
        String employeeCode
) {
}
