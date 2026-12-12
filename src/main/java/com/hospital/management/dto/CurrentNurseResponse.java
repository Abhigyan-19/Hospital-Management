package com.hospital.management.dto;

import com.hospital.management.entity.ShiftType;
import java.time.LocalDate;

public record CurrentNurseResponse(
        Long nurseId,
        String name,
        String phone,
        String employeeCode,
        ShiftType shift,
        LocalDate shiftDate
) {
}
