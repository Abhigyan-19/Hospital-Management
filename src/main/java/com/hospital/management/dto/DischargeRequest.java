package com.hospital.management.dto;

public record DischargeRequest(
        String reason,
        Long familyContactId
) {
}
