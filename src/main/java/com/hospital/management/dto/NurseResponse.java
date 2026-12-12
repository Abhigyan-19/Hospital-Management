package com.hospital.management.dto;

public record NurseResponse(
        Long id,
        String name,
        String phone,
        Long wardId,
        String wardName,
        String employeeCode
) {
}
