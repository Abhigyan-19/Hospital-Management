package com.hospital.management.dto;

public record EmergencyContactResponse(
        Long id,
        Long patientId,
        String name,
        String relationship,
        String phone,
        String altPhone,
        boolean isPrimary
) {
}
