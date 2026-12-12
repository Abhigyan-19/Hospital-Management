package com.hospital.management.controller;

import com.hospital.management.dto.NurseRequest;
import com.hospital.management.dto.NurseResponse;
import com.hospital.management.service.NurseService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/nurses")
public class NurseController {

    private final NurseService nurseService;

    public NurseController(NurseService nurseService) {
        this.nurseService = nurseService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RECEPTIONIST', 'DOCTOR', 'NURSE')")
    public List<NurseResponse> getAllNurses() {
        return nurseService.getAllNurses();
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RECEPTIONIST')")
    public ResponseEntity<NurseResponse> createNurse(@Valid @RequestBody NurseRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(nurseService.createNurse(request));
    }
}
