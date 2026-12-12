package com.hospital.management.service;

import com.hospital.management.config.ShiftConfigProperties;
import com.hospital.management.dto.CurrentNurseResponse;
import com.hospital.management.dto.NurseAssignmentRequest;
import com.hospital.management.dto.NurseAssignmentResponse;
import com.hospital.management.dto.NurseRequest;
import com.hospital.management.dto.NurseResponse;
import com.hospital.management.entity.Admission;
import com.hospital.management.entity.Nurse;
import com.hospital.management.entity.NurseAssignment;
import com.hospital.management.entity.Role;
import com.hospital.management.entity.Ward;
import com.hospital.management.exception.ResourceNotFoundException;
import com.hospital.management.repository.AdmissionRepository;
import com.hospital.management.repository.NurseAssignmentRepository;
import com.hospital.management.repository.NurseRepository;
import com.hospital.management.repository.WardRepository;
import com.hospital.management.security.CustomUserDetails;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

@Service
public class NurseService {

    private final NurseRepository nurseRepository;
    private final NurseAssignmentRepository nurseAssignmentRepository;
    private final AdmissionRepository admissionRepository;
    private final WardRepository wardRepository;
    private final ShiftConfigProperties shiftConfig;

    public NurseService(
            NurseRepository nurseRepository,
            NurseAssignmentRepository nurseAssignmentRepository,
            AdmissionRepository admissionRepository,
            WardRepository wardRepository,
            ShiftConfigProperties shiftConfig) {
        this.nurseRepository = nurseRepository;
        this.nurseAssignmentRepository = nurseAssignmentRepository;
        this.admissionRepository = admissionRepository;
        this.wardRepository = wardRepository;
        this.shiftConfig = shiftConfig;
    }

    @Transactional(readOnly = true)
    public List<NurseResponse> getAllNurses() {
        return nurseRepository.findAll().stream().map(this::toNurseResponse).toList();
    }

    @Transactional
    public NurseResponse createNurse(NurseRequest request) {
        String code = request.employeeCode().trim();
        if (nurseRepository.existsByEmployeeCodeIgnoreCase(code)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Employee code already exists: " + code);
        }

        Ward ward = null;
        if (request.wardId() != null) {
            ward = wardRepository.findById(request.wardId())
                    .orElseThrow(() -> new ResourceNotFoundException("Ward not found with id: " + request.wardId()));
        }

        Nurse nurse = new Nurse();
        nurse.setName(request.name().trim());
        nurse.setPhone(request.phone().trim());
        nurse.setWard(ward);
        nurse.setEmployeeCode(code);

        return toNurseResponse(nurseRepository.save(nurse));
    }

    @Transactional
    public NurseAssignmentResponse assignNurse(NurseAssignmentRequest request) {
        Admission admission = admissionRepository.findById(request.admissionId())
                .orElseThrow(() -> new ResourceNotFoundException("Admission not found with id: " + request.admissionId()));

        Nurse nurse = nurseRepository.findById(request.nurseId())
                .orElseThrow(() -> new ResourceNotFoundException("Nurse not found with id: " + request.nurseId()));

        if (nurseAssignmentRepository.existsByAdmission_IdAndShiftDateAndShift(
                admission.getId(), request.shiftDate(), request.shift())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "A nurse is already assigned to this admission for " + request.shiftDate() + " (" + request.shift() + ")."
            );
        }

        NurseAssignment assignment = new NurseAssignment();
        assignment.setAdmission(admission);
        assignment.setNurse(nurse);
        assignment.setShiftDate(request.shiftDate());
        assignment.setShift(request.shift());

        return toAssignmentResponse(nurseAssignmentRepository.save(assignment));
    }

    @Transactional(readOnly = true)
    public CurrentNurseResponse getCurrentNurse(Long admissionId, CustomUserDetails userDetails) {
        Admission admission = admissionRepository.findById(admissionId)
                .orElseThrow(() -> new ResourceNotFoundException("Admission not found with id: " + admissionId));

        if (userDetails != null && userDetails.getUser().getRole() == Role.PATIENT) {
            if (userDetails.getPatientId() == null || !userDetails.getPatientId().equals(admission.getPatient().getId())) {
                throw new AccessDeniedException("Patients can only view their own assigned nurse.");
            }
        }

        return findCurrentNurseForAdmission(admissionId)
                .orElseThrow(() -> new ResourceNotFoundException("No nurse assigned for the current shift."));
    }

    @Transactional(readOnly = true)
    public Optional<CurrentNurseResponse> findCurrentNurseForAdmission(Long admissionId) {
        ShiftConfigProperties.ShiftSlot slot = shiftConfig.currentShiftSlot();
        return nurseAssignmentRepository
                .findByAdmission_IdAndShiftDateAndShift(admissionId, slot.shiftDate(), slot.shift())
                .map(a -> new CurrentNurseResponse(
                        a.getNurse().getId(),
                        a.getNurse().getName(),
                        a.getNurse().getPhone(),
                        a.getNurse().getEmployeeCode(),
                        slot.shift(),
                        slot.shiftDate()
                ));
    }

    @Transactional(readOnly = true)
    public Optional<Nurse> findCurrentNurseEntityForAdmission(Long admissionId) {
        ShiftConfigProperties.ShiftSlot slot = shiftConfig.currentShiftSlot();
        return nurseAssignmentRepository
                .findByAdmission_IdAndShiftDateAndShift(admissionId, slot.shiftDate(), slot.shift())
                .map(NurseAssignment::getNurse);
    }

    private NurseResponse toNurseResponse(Nurse nurse) {
        return new NurseResponse(
                nurse.getId(),
                nurse.getName(),
                nurse.getPhone(),
                nurse.getWard() != null ? nurse.getWard().getId() : null,
                nurse.getWard() != null ? nurse.getWard().getName() : null,
                nurse.getEmployeeCode()
        );
    }

    private NurseAssignmentResponse toAssignmentResponse(NurseAssignment a) {
        return new NurseAssignmentResponse(
                a.getId(),
                a.getAdmission().getId(),
                a.getNurse().getId(),
                a.getNurse().getName(),
                a.getNurse().getPhone(),
                a.getShiftDate(),
                a.getShift()
        );
    }
}
