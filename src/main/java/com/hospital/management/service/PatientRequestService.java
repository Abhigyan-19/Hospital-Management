package com.hospital.management.service;

import com.hospital.management.config.ShiftConfigProperties;
import com.hospital.management.dto.PatientRequestCreateDto;
import com.hospital.management.dto.PatientRequestResponse;
import com.hospital.management.entity.*;
import com.hospital.management.exception.ResourceNotFoundException;
import com.hospital.management.repository.AdmissionRepository;
import com.hospital.management.repository.NurseAssignmentRepository;
import com.hospital.management.repository.NurseRepository;
import com.hospital.management.repository.PatientRequestRepository;
import com.hospital.management.security.CustomUserDetails;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class PatientRequestService {

    private final PatientRequestRepository patientRequestRepository;
    private final AdmissionRepository admissionRepository;
    private final NurseAssignmentRepository nurseAssignmentRepository;
    private final NurseRepository nurseRepository;
    private final NurseService nurseService;
    private final ShiftConfigProperties shiftConfig;

    public PatientRequestService(
            PatientRequestRepository patientRequestRepository,
            AdmissionRepository admissionRepository,
            NurseAssignmentRepository nurseAssignmentRepository,
            NurseRepository nurseRepository,
            NurseService nurseService,
            ShiftConfigProperties shiftConfig) {
        this.patientRequestRepository = patientRequestRepository;
        this.admissionRepository = admissionRepository;
        this.nurseAssignmentRepository = nurseAssignmentRepository;
        this.nurseRepository = nurseRepository;
        this.nurseService = nurseService;
        this.shiftConfig = shiftConfig;
    }

    @Transactional
    public PatientRequestResponse createRequest(PatientRequestCreateDto dto, CustomUserDetails userDetails) {
        Admission admission = admissionRepository.findById(dto.admissionId())
                .orElseThrow(() -> new ResourceNotFoundException("Admission not found with id: " + dto.admissionId()));

        if (userDetails != null && userDetails.getUser().getRole() == Role.PATIENT) {
            if (userDetails.getPatientId() == null || !userDetails.getPatientId().equals(admission.getPatient().getId())) {
                throw new AccessDeniedException("Patients can only raise requests for their own admission.");
            }
        }

        if (admission.getStatus() != AdmissionStatus.ADMITTED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Requests can only be raised for active admissions.");
        }

        Nurse currentNurse = nurseService.findCurrentNurseEntityForAdmission(admission.getId()).orElse(null);

        PatientRequest req = new PatientRequest();
        req.setAdmission(admission);
        req.setNurse(currentNurse);
        req.setType(dto.type());
        req.setDescription(dto.description());
        req.setStatus(PatientRequestStatus.OPEN);
        req.setRaisedAt(LocalDateTime.now());

        return toResponse(patientRequestRepository.save(req));
    }

    @Transactional(readOnly = true)
    public List<PatientRequestResponse> getRequests(PatientRequestStatus status, CustomUserDetails userDetails) {
        if (userDetails == null) {
            return List.of();
        }
        Role role = userDetails.getUser().getRole();

        if (role == Role.PATIENT) {
            Long patientId = userDetails.getPatientId();
            if (patientId == null) {
                return List.of();
            }
            return patientRequestRepository.findByAdmission_Patient_IdOrderByRaisedAtDesc(patientId)
                    .stream()
                    .filter(r -> status == null || r.getStatus() == status)
                    .map(this::toResponse)
                    .toList();
        }

        if (role == Role.NURSE) {
            Long nurseId = userDetails.getNurseId();
            if (nurseId == null) {
                return List.of();
            }
            ShiftConfigProperties.ShiftSlot slot = shiftConfig.currentShiftSlot();
            List<Long> admissionIds = nurseAssignmentRepository
                    .findByNurse_IdAndShiftDateAndShift(nurseId, slot.shiftDate(), slot.shift())
                    .stream()
                    .map(a -> a.getAdmission().getId())
                    .distinct()
                    .toList();
            if (admissionIds.isEmpty()) {
                return List.of();
            }
            List<PatientRequest> requests = status != null
                    ? patientRequestRepository.findByAdmission_IdInAndStatusOrderByRaisedAtDesc(admissionIds, status)
                    : patientRequestRepository.findByAdmission_IdInOrderByRaisedAtDesc(admissionIds);
            return requests.stream().map(this::toResponse).toList();
        }

        List<PatientRequest> requests = status != null
                ? patientRequestRepository.findByStatusOrderByRaisedAtDesc(status)
                : patientRequestRepository.findAllByOrderByRaisedAtDesc();
        return requests.stream().map(this::toResponse).toList();
    }

    @Transactional
    public PatientRequestResponse resolveRequest(Long id, CustomUserDetails userDetails) {
        PatientRequest req = patientRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient request not found with id: " + id));

        if (req.getStatus() == PatientRequestStatus.RESOLVED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Request is already resolved.");
        }

        if (userDetails != null && userDetails.getNurseId() != null) {
            Nurse nurse = nurseRepository.findById(userDetails.getNurseId())
                    .orElseThrow(() -> new ResourceNotFoundException("Nurse not found with id: " + userDetails.getNurseId()));
            req.setNurse(nurse);
        }

        req.setStatus(PatientRequestStatus.RESOLVED);
        req.setResolvedAt(LocalDateTime.now());

        return toResponse(patientRequestRepository.save(req));
    }

    private PatientRequestResponse toResponse(PatientRequest r) {
        Admission admission = r.getAdmission();
        return new PatientRequestResponse(
                r.getId(),
                admission.getId(),
                admission.getPatient().getId(),
                admission.getPatient().getName(),
                admission.getWard().getName(),
                admission.getBed().getBedNumber(),
                r.getNurse() != null ? r.getNurse().getId() : null,
                r.getNurse() != null ? r.getNurse().getName() : null,
                r.getType(),
                r.getDescription(),
                r.getStatus(),
                r.getRaisedAt(),
                r.getResolvedAt()
        );
    }
}
