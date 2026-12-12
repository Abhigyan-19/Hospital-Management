package com.hospital.management.service;

import com.hospital.management.dto.EmergencyContactRequest;
import com.hospital.management.dto.EmergencyContactResponse;
import com.hospital.management.entity.EmergencyContact;
import com.hospital.management.entity.Patient;
import com.hospital.management.entity.Role;
import com.hospital.management.exception.ResourceNotFoundException;
import com.hospital.management.repository.EmergencyContactRepository;
import com.hospital.management.repository.PatientRepository;
import com.hospital.management.security.CustomUserDetails;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class EmergencyContactService {

    private final EmergencyContactRepository emergencyContactRepository;
    private final PatientRepository patientRepository;

    public EmergencyContactService(
            EmergencyContactRepository emergencyContactRepository,
            PatientRepository patientRepository) {
        this.emergencyContactRepository = emergencyContactRepository;
        this.patientRepository = patientRepository;
    }

    @Transactional(readOnly = true)
    public List<EmergencyContactResponse> getContactsForPatient(Long patientId, CustomUserDetails userDetails) {
        verifyPatientAccess(patientId, userDetails);
        if (!patientRepository.existsById(patientId)) {
            throw new ResourceNotFoundException("Patient not found with id: " + patientId);
        }
        return emergencyContactRepository.findByPatient_IdOrderByIsPrimaryDescIdAsc(patientId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public EmergencyContactResponse addContactForPatient(
            Long patientId,
            EmergencyContactRequest request,
            CustomUserDetails userDetails) {
        verifyPatientAccess(patientId, userDetails);
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id: " + patientId));

        EmergencyContact contact = new EmergencyContact();
        contact.setPatient(patient);
        contact.setName(request.name().trim());
        contact.setRelationship(request.relationship().trim());
        contact.setPhone(request.phone().trim());
        contact.setAltPhone(request.altPhone() != null ? request.altPhone().trim() : null);
        contact.setPrimary(Boolean.TRUE.equals(request.isPrimary()));

        return toResponse(emergencyContactRepository.save(contact));
    }

    public EmergencyContactResponse toResponse(EmergencyContact contact) {
        return new EmergencyContactResponse(
                contact.getId(),
                contact.getPatient().getId(),
                contact.getName(),
                contact.getRelationship(),
                contact.getPhone(),
                contact.getAltPhone(),
                contact.isPrimary()
        );
    }

    private void verifyPatientAccess(Long patientId, CustomUserDetails userDetails) {
        if (userDetails != null && userDetails.getUser().getRole() == Role.PATIENT) {
            if (userDetails.getPatientId() == null || !userDetails.getPatientId().equals(patientId)) {
                throw new AccessDeniedException("Patients can only access their own emergency contacts.");
            }
        }
    }
}
