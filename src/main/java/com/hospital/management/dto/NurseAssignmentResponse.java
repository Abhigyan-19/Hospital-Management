package com.hospital.management.dto;

import com.hospital.management.entity.ShiftType;
import java.time.LocalDate;

public record NurseAssignmentResponse(
        Long id,
        Long admissionId,
        Long nurseId,
        String nurseName,
        String nursePhone,
        LocalDate shiftDate,
        ShiftType shift
) {
}
