package com.hospital.management.controller;

import com.hospital.management.dto.PatientRequestCreateDto;
import com.hospital.management.dto.PatientRequestResponse;
import com.hospital.management.entity.PatientRequestStatus;
import com.hospital.management.security.CustomUserDetails;
import com.hospital.management.service.PatientRequestService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/patient-requests")
public class PatientRequestController {

    private final PatientRequestService patientRequestService;

    public PatientRequestController(PatientRequestService patientRequestService) {
        this.patientRequestService = patientRequestService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('PATIENT', 'ADMIN', 'RECEPTIONIST', 'NURSE')")
    public ResponseEntity<PatientRequestResponse> createRequest(
            @Valid @RequestBody PatientRequestCreateDto request,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(patientRequestService.createRequest(request, userDetails));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('NURSE', 'ADMIN', 'DOCTOR', 'PATIENT')")
    public List<PatientRequestResponse> getRequests(
            @RequestParam(required = false) PatientRequestStatus status,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return patientRequestService.getRequests(status, userDetails);
    }

    @PatchMapping("/{id}/resolve")
    @PreAuthorize("hasRole('NURSE')")
    public PatientRequestResponse resolveRequest(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return patientRequestService.resolveRequest(id, userDetails);
    }
}
