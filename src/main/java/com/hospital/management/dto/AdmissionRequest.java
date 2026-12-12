package com.hospital.management.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

public record AdmissionRequest(
        @NotNull(message = "Patient ID is required")
        Long patientId,
        @NotNull(message = "Admitting doctor ID is required")
        Long admittingDoctorId,
        @NotNull(message = "Ward ID is required")
        Long wardId,
        @NotNull(message = "Bed ID is required")
        Long bedId,
        @Valid
        EmergencyContactRequest emergencyContact
) {
}
