package com.hospital.management.dto;

import com.hospital.management.entity.DischargeOutcome;
import java.time.LocalDateTime;

public record DischargeTransferResponse(
        Long id,
        Long admissionId,
        Long doctorId,
        String doctorName,
        DischargeOutcome outcome,
        String destinationHospital,
        String reason,
        LocalDateTime decidedAt,
        Long familyContactId,
        String familyContactName,
        String familyContactPhone,
        LocalDateTime familyNotifiedAt
) {
}
