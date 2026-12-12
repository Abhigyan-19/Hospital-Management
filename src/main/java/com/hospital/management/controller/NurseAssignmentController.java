package com.hospital.management.controller;

import com.hospital.management.dto.NurseAssignmentRequest;
import com.hospital.management.dto.NurseAssignmentResponse;
import com.hospital.management.service.NurseService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/nurse-assignments")
public class NurseAssignmentController {

    private final NurseService nurseService;

    public NurseAssignmentController(NurseService nurseService) {
        this.nurseService = nurseService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RECEPTIONIST')")
    public ResponseEntity<NurseAssignmentResponse> assignNurse(@Valid @RequestBody NurseAssignmentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(nurseService.assignNurse(request));
    }
}
