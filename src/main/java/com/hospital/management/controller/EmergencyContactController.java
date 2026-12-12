package com.hospital.management.controller;

import com.hospital.management.dto.EmergencyContactRequest;
import com.hospital.management.dto.EmergencyContactResponse;
import com.hospital.management.security.CustomUserDetails;
import com.hospital.management.service.EmergencyContactService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/patients/{id}/emergency-contacts")
public class EmergencyContactController {

    private final EmergencyContactService emergencyContactService;

    public EmergencyContactController(EmergencyContactService emergencyContactService) {
        this.emergencyContactService = emergencyContactService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RECEPTIONIST', 'DOCTOR', 'NURSE', 'PATIENT')")
    public List<EmergencyContactResponse> getEmergencyContacts(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return emergencyContactService.getContactsForPatient(id, userDetails);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RECEPTIONIST', 'DOCTOR', 'PATIENT')")
    public ResponseEntity<EmergencyContactResponse> addEmergencyContact(
            @PathVariable Long id,
            @Valid @RequestBody EmergencyContactRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(emergencyContactService.addContactForPatient(id, request, userDetails));
    }
}
