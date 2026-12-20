package com.hospital.management.service;

import com.hospital.management.dto.BedAssignmentHistoryResponse;
import com.hospital.management.dto.RoomTransferRequest;
import com.hospital.management.entity.*;
import com.hospital.management.exception.ResourceNotFoundException;
import com.hospital.management.repository.AdmissionRepository;
import com.hospital.management.repository.BedAssignmentRepository;
import com.hospital.management.repository.BedRepository;
import com.hospital.management.repository.DoctorRepository;
import com.hospital.management.security.CustomUserDetails;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;

@Service
public class BedAssignmentService {

    private final BedAssignmentRepository bedAssignmentRepository;
    private final AdmissionRepository admissionRepository;
    private final BedRepository bedRepository;
    private final DoctorRepository doctorRepository;

    public BedAssignmentService(
            BedAssignmentRepository bedAssignmentRepository,
            AdmissionRepository admissionRepository,
            BedRepository bedRepository,
            DoctorRepository doctorRepository) {
        this.bedAssignmentRepository = bedAssignmentRepository;
        this.admissionRepository = admissionRepository;
        this.bedRepository = bedRepository;
        this.doctorRepository = doctorRepository;
    }

    @Transactional
    public BedAssignmentHistoryResponse recordInitialAssignment(Admission admission, OffsetDateTime startTime) {
        BedAssignment assignment = new BedAssignment();
        assignment.setAdmission(admission);
        assignment.setBed(admission.getBed());
        assignment.setStartTime(startTime != null ? startTime : OffsetDateTime.now(ZoneOffset.UTC));
        assignment.setEndTime(null);
        assignment.setTransferReason(TransferReason.ADMISSION);
        assignment.setAssignedBy(admission.getAdmittingDoctor());
        assignment.setNotes("Initial bed assignment on admission");
        return toResponse(saveWithOverlapHandling(assignment));
    }

    @Transactional
    public void closeActiveAssignment(Long admissionId, OffsetDateTime endTime) {
        OffsetDateTime effectiveEnd = endTime != null ? endTime : OffsetDateTime.now(ZoneOffset.UTC);
        bedAssignmentRepository.findByAdmission_IdAndEndTimeIsNull(admissionId).ifPresent(active -> {
            if (!effectiveEnd.isAfter(active.getStartTime())) {
                active.setEndTime(active.getStartTime().plusSeconds(1));
            } else {
                active.setEndTime(effectiveEnd);
            }
            bedAssignmentRepository.save(active);
        });
    }

    /**
     * Atomically transfers an admitted patient from their current bed/room to targetBedId
     * at transferTime, closing the previous interval as [start, transferTime) and opening
     * the new interval as [transferTime, NULL).
     */
    @Transactional
    public BedAssignmentHistoryResponse transferPatient(
            Long admissionId,
            RoomTransferRequest request,
            CustomUserDetails userDetails) {
        Admission admission = admissionRepository.findById(admissionId)
                .orElseThrow(() -> new ResourceNotFoundException("Admission not found with id: " + admissionId));

        if (admission.getStatus() != AdmissionStatus.ADMITTED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cannot transfer a closed admission.");
        }

        Bed targetBed = bedRepository.findById(request.targetBedId())
                .orElseThrow(() -> new ResourceNotFoundException("Target bed not found with id: " + request.targetBedId()));

        Bed currentBed = admission.getBed();
        if (currentBed != null && currentBed.getId().equals(targetBed.getId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Patient is already assigned to this bed.");
        }

        if (targetBed.getStatus() != BedStatus.AVAILABLE) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Target bed is not available.");
        }

        OffsetDateTime transferTime = request.transferTime() != null
                ? request.transferTime()
                : OffsetDateTime.now(ZoneOffset.UTC);

        // Close active interval before opening the new one (flush ensures EXCLUDE constraint passes)
        bedAssignmentRepository.findByAdmission_IdAndEndTimeIsNull(admissionId).ifPresent(active -> {
            if (!transferTime.isAfter(active.getStartTime())) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Transfer time must be strictly after the current room assignment start time.");
            }
            active.setEndTime(transferTime);
            bedAssignmentRepository.saveAndFlush(active);
        });

        // Update physical bed statuses and backward-compatible admission pointers
        if (currentBed != null) {
            currentBed.setPatient(null);
            currentBed.setStatus(BedStatus.AVAILABLE);
            bedRepository.save(currentBed);
        }

        targetBed.setPatient(admission.getPatient());
        targetBed.setStatus(BedStatus.OCCUPIED);
        bedRepository.save(targetBed);

        admission.setBed(targetBed);
        admission.setWard(targetBed.getWard());
        admissionRepository.save(admission);

        Doctor assignedBy = resolveDoctor(userDetails, admission);

        BedAssignment next = new BedAssignment();
        next.setAdmission(admission);
        next.setBed(targetBed);
        next.setStartTime(transferTime);
        next.setEndTime(null);
        next.setTransferReason(request.transferReason() != null ? request.transferReason() : TransferReason.TRANSFER);
        next.setAssignedBy(assignedBy);
        next.setNotes(request.notes());

        return toResponse(saveWithOverlapHandling(next));
    }

    @Transactional(readOnly = true)
    public List<BedAssignmentHistoryResponse> getHistoryByAdmission(Long admissionId) {
        if (!admissionRepository.existsById(admissionId)) {
            throw new ResourceNotFoundException("Admission not found with id: " + admissionId);
        }
        return bedAssignmentRepository.findByAdmission_IdOrderByStartTimeAsc(admissionId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public BedAssignmentHistoryResponse getRoomAtTime(Long admissionId, OffsetDateTime queryTime) {
        if (!admissionRepository.existsById(admissionId)) {
            throw new ResourceNotFoundException("Admission not found with id: " + admissionId);
        }
        OffsetDateTime at = queryTime != null ? queryTime : OffsetDateTime.now(ZoneOffset.UTC);
        BedAssignment assignment = bedAssignmentRepository.findAssignmentAtTime(admissionId, at)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No room assignment found for admission #" + admissionId + " at " + at));
        return toResponse(assignment);
    }

    private BedAssignment saveWithOverlapHandling(BedAssignment assignment) {
        try {
            return bedAssignmentRepository.saveAndFlush(assignment);
        } catch (DataIntegrityViolationException ex) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Overlapping bed/room assignment detected for admission or bed.",
                    ex);
        }
    }

    private Doctor resolveDoctor(CustomUserDetails userDetails, Admission admission) {
        if (userDetails != null && userDetails.getDoctorId() != null) {
            return doctorRepository.findById(userDetails.getDoctorId())
                    .orElse(admission.getAdmittingDoctor());
        }
        return admission.getAdmittingDoctor();
    }

    public BedAssignmentHistoryResponse toResponse(BedAssignment ba) {
        Bed bed = ba.getBed();
        Room room = bed.getRoom();
        Ward ward = bed.getWard();
        Doctor doctor = ba.getAssignedBy();
        return new BedAssignmentHistoryResponse(
                ba.getId(),
                ba.getAdmission().getId(),
                ward.getId(),
                ward.getName(),
                room != null ? room.getId() : null,
                room != null ? room.getRoomNumber() : null,
                room != null ? room.getRoomType() : null,
                bed.getId(),
                bed.getBedNumber(),
                ba.getStartTime(),
                ba.getEndTime(),
                ba.getTransferReason(),
                doctor != null ? doctor.getId() : null,
                doctor != null ? doctor.getName() : null,
                ba.getNotes()
        );
    }
}
