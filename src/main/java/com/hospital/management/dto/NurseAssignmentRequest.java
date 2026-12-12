package com.hospital.management.dto;

import com.hospital.management.entity.ShiftType;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record NurseAssignmentRequest(
        @NotNull(message = "Admission ID is required")
        Long admissionId,
        @NotNull(message = "Nurse ID is required")
        Long nurseId,
        @NotNull(message = "Shift date is required")
        LocalDate shiftDate,
        @NotNull(message = "Shift is required")
        ShiftType shift
) {
}
