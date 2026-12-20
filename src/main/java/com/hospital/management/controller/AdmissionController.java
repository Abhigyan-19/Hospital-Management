package com.hospital.management.controller;

import com.hospital.management.dto.*;
import com.hospital.management.security.CustomUserDetails;
import com.hospital.management.service.AdmissionService;
import com.hospital.management.service.AuditLogService;
import com.hospital.management.service.BedAssignmentService;
import com.hospital.management.service.NurseService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.OffsetDateTime;
import java.util.List;

@RestController
@RequestMapping("/admissions")
public class AdmissionController {

    private final AdmissionService admissionService;
    private final NurseService nurseService;
    private final BedAssignmentService bedAssignmentService;
    private final AuditLogService auditLogService;

    public AdmissionController(
            AdmissionService admissionService,
            NurseService nurseService,
            BedAssignmentService bedAssignmentService,
            AuditLogService auditLogService) {
        this.admissionService = admissionService;
        this.nurseService = nurseService;
        this.bedAssignmentService = bedAssignmentService;
        this.auditLogService = auditLogService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RECEPTIONIST', 'DOCTOR')")
    public ResponseEntity<AdmissionResponse> admitPatient(
            @Valid @RequestBody AdmissionRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            HttpServletRequest servletRequest) {
        AdmissionResponse created = admissionService.admitPatient(request);
        auditLogService.recordLog(userDetails, "CREATE", "ADMISSION", String.valueOf(created.id()),
                "Admitted patient #" + created.patientId() + " to ward " + created.wardName() + " bed " + created.bedNumber(),
                servletRequest);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST', 'PATIENT')")
    public List<AdmissionResponse> getAdmissions(@AuthenticationPrincipal CustomUserDetails userDetails) {
        return admissionService.getAdmissions(userDetails);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST', 'PATIENT')")
    public AdmissionResponse getAdmissionById(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return admissionService.getAdmissionById(id, userDetails);
    }

    @PutMapping("/{id}/discharge")
    @PreAuthorize("hasRole('DOCTOR')")
    public DischargeTransferResponse dischargePatient(
            @PathVariable Long id,
            @RequestBody(required = false) DischargeRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            HttpServletRequest servletRequest) {
        DischargeTransferResponse response = admissionService.dischargePatient(id, request, userDetails);
        auditLogService.recordLog(userDetails, "UPDATE", "ADMISSION", String.valueOf(id),
                "Discharged admission #" + id, servletRequest);
        return response;
    }

    @PostMapping("/{id}/diagnosis")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<DiagnosisResponse> createDiagnosis(
            @PathVariable Long id,
            @Valid @RequestBody DiagnosisRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            HttpServletRequest servletRequest) {
        DiagnosisResponse created = admissionService.createDiagnosis(id, request, userDetails);
        auditLogService.recordLog(userDetails, "CREATE", "DIAGNOSIS", String.valueOf(created.id()),
                "Created diagnosis for admission #" + id, servletRequest);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}/diagnosis")
    @PreAuthorize("hasRole('DOCTOR')")
    public DiagnosisResponse updateDiagnosis(
            @PathVariable Long id,
            @Valid @RequestBody DiagnosisRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            HttpServletRequest servletRequest) {
        DiagnosisResponse updated = admissionService.updateDiagnosis(id, request, userDetails);
        auditLogService.recordLog(userDetails, "UPDATE", "DIAGNOSIS", String.valueOf(updated.id()),
                "Updated diagnosis for admission #" + id, servletRequest);
        return updated;
    }

    @GetMapping("/{id}/diagnosis")
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST', 'PATIENT')")
    public DiagnosisResponse getDiagnosis(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return admissionService.getDiagnosis(id, userDetails);
    }

    @GetMapping("/{id}/current-nurse")
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST', 'PATIENT')")
    public CurrentNurseResponse getCurrentNurse(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return nurseService.getCurrentNurse(id, userDetails);
    }

    @PostMapping("/{id}/nursing-records")
    @PreAuthorize("hasRole('NURSE')")
    public ResponseEntity<NursingRecordResponse> addNursingRecord(
            @PathVariable Long id,
            @Valid @RequestBody NursingRecordRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            HttpServletRequest servletRequest) {
        NursingRecordResponse created = admissionService.addNursingRecord(id, request, userDetails);
        auditLogService.recordLog(userDetails, "CREATE", "NURSING_RECORD", String.valueOf(created.id()),
                "Recorded vitals for admission #" + id, servletRequest);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/{id}/nursing-records")
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST', 'PATIENT')")
    public List<NursingRecordResponse> getNursingRecords(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return admissionService.getNursingRecords(id, userDetails);
    }

    @PostMapping("/{id}/transfer-or-death")
    @PreAuthorize("hasRole('DOCTOR')")
    public DischargeTransferResponse transferOrDeath(
            @PathVariable Long id,
            @Valid @RequestBody TransferOrDeathRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            HttpServletRequest servletRequest) {
        DischargeTransferResponse response = admissionService.transferOrDeath(id, request, userDetails);
        auditLogService.recordLog(userDetails, "UPDATE", "ADMISSION", String.valueOf(id),
                "Recorded " + request.outcome() + " for admission #" + id, servletRequest);
        return response;
    }

    @PostMapping("/{id}/room-transfer")
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR', 'RECEPTIONIST')")
    public ResponseEntity<BedAssignmentHistoryResponse> transferRoom(
            @PathVariable Long id,
            @Valid @RequestBody RoomTransferRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            HttpServletRequest servletRequest) {
        BedAssignmentHistoryResponse moved = bedAssignmentService.transferPatient(id, request, userDetails);
        auditLogService.recordLog(userDetails, "UPDATE", "BED_ASSIGNMENT", String.valueOf(id),
                "Transferred admission #" + id + " to bed #" + moved.bedId()
                        + (moved.roomNumber() != null ? " (room " + moved.roomNumber() + ")" : ""),
                servletRequest);
        return ResponseEntity.status(HttpStatus.CREATED).body(moved);
    }

    @GetMapping("/{id}/room-history")
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST', 'PATIENT')")
    public List<BedAssignmentHistoryResponse> getRoomHistory(@PathVariable Long id) {
        return bedAssignmentService.getHistoryByAdmission(id);
    }

    @GetMapping("/{id}/room-at")
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST', 'PATIENT')")
    public BedAssignmentHistoryResponse getRoomAtTime(
            @PathVariable Long id,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) OffsetDateTime at) {
        return bedAssignmentService.getRoomAtTime(id, at);
    }
}
