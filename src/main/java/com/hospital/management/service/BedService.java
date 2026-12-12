package com.hospital.management.service;

import com.hospital.management.dto.BedRequest;
import com.hospital.management.dto.BedResponse;
import com.hospital.management.dto.BedScheduleRequest;
import com.hospital.management.dto.BedScheduleResponse;
import com.hospital.management.entity.Bed;
import com.hospital.management.entity.BedSchedule;
import com.hospital.management.entity.BedScheduleStatus;
import com.hospital.management.entity.BedStatus;
import com.hospital.management.entity.Patient;
import com.hospital.management.entity.Ward;
import com.hospital.management.repository.BedRepository;
import com.hospital.management.repository.BedScheduleRepository;
import com.hospital.management.repository.PatientRepository;
import com.hospital.management.repository.WardRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;

@Service
public class BedService {

    private static final Set<BedScheduleStatus> ACTIVE_SCHEDULE_STATUSES = EnumSet.of(
            BedScheduleStatus.RESERVED,
            BedScheduleStatus.OCCUPIED,
            BedScheduleStatus.MAINTENANCE
    );

    private final BedRepository bedRepository;
    private final BedScheduleRepository bedScheduleRepository;
    private final WardRepository wardRepository;
    private final PatientRepository patientRepository;
    private final SmsService smsService;

    public BedService(
            BedRepository bedRepository,
            BedScheduleRepository bedScheduleRepository,
            WardRepository wardRepository,
            PatientRepository patientRepository,
            SmsService smsService) {
        this.bedRepository = bedRepository;
        this.bedScheduleRepository = bedScheduleRepository;
        this.wardRepository = wardRepository;
        this.patientRepository = patientRepository;
        this.smsService = smsService;
    }

    @Transactional(readOnly = true)
    public List<BedResponse> getAllBeds() {
        return bedRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional
    public BedResponse createBed(BedRequest request) {
        if (request.bedNumber() == null || request.bedNumber() <= 0 || request.wardId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A positive bed number and ward are required.");
        }
        Ward ward = wardRepository.findById(request.wardId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ward not found."));
        if (bedRepository.existsByWard_IdAndBedNumber(ward.getId(), request.bedNumber())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "That bed number already exists in this ward.");
        }
        return toResponse(bedRepository.save(new Bed(request.bedNumber(), ward)));
    }

    @Transactional
    public BedResponse assignPatient(Long bedId, Long patientId) {
        Bed bed = getBed(bedId);
        if (bed.getStatus() != BedStatus.AVAILABLE) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only available beds can be assigned.");
        }
        if (patientId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A patient is required for bed assignment.");
        }
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Patient not found."));
        if (bedRepository.existsByPatient_Id(patientId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This patient is already assigned to a bed.");
        }

        LocalDateTime now = LocalDateTime.now();
        if (bedScheduleRepository.existsOverlappingSchedule(bedId, ACTIVE_SCHEDULE_STATUSES, now, now.plusMinutes(1))) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Bed has an overlapping reservation or maintenance window.");
        }

        bed.setPatient(patient);
        bed.setStatus(BedStatus.OCCUPIED);
        Bed saved = bedRepository.save(bed);

        BedSchedule schedule = new BedSchedule();
        schedule.setBed(saved);
        schedule.setPatient(patient);
        schedule.setStartTime(now);
        schedule.setExpectedEndTime(now.plusDays(3));
        schedule.setStatus(BedScheduleStatus.OCCUPIED);
        schedule.setNotes("Direct bed assignment");
        bedScheduleRepository.save(schedule);

        // Send SMS notification for assigned ward and bed
        smsService.sendBedAssignedSms(patient, bed.getWard().getName(), String.valueOf(bed.getBedNumber()));

        return toResponse(saved);
    }

    @Transactional
    public BedResponse releaseBed(Long bedId) {
        Bed bed = getBed(bedId);
        if (bed.getStatus() != BedStatus.OCCUPIED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only occupied beds can be released.");
        }
        bed.setPatient(null);
        bed.setStatus(BedStatus.AVAILABLE);

        LocalDateTime now = LocalDateTime.now();
        List<BedSchedule> activeSchedules = bedScheduleRepository.findByBed_IdAndStatusIn(
                bedId, List.of(BedScheduleStatus.OCCUPIED, BedScheduleStatus.RESERVED));
        for (BedSchedule schedule : activeSchedules) {
            schedule.setStatus(BedScheduleStatus.RELEASED);
            schedule.setActualEndTime(now);
            bedScheduleRepository.save(schedule);
        }

        return toResponse(bedRepository.save(bed));
    }

    @Transactional(readOnly = true)
    public List<BedScheduleResponse> getBedSchedules(Long bedId) {
        getBed(bedId);
        return bedScheduleRepository.findByBed_IdOrderByStartTimeAsc(bedId)
                .stream()
                .map(this::toScheduleResponse)
                .toList();
    }

    @Transactional
    public BedScheduleResponse scheduleBed(Long bedId, BedScheduleRequest request) {
        Bed bed = getBed(bedId);
        if (request.startTime() == null || request.expectedEndTime() == null
                || !request.expectedEndTime().isAfter(request.startTime())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "expectedEndTime must be after startTime.");
        }
        if (bedScheduleRepository.existsOverlappingSchedule(
                bedId, ACTIVE_SCHEDULE_STATUSES, request.startTime(), request.expectedEndTime())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Bed is already scheduled or occupied during this time window.");
        }

        Patient patient = null;
        if (request.patientId() != null) {
            patient = patientRepository.findById(request.patientId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Patient not found."));
        }

        BedSchedule schedule = new BedSchedule();
        schedule.setBed(bed);
        schedule.setPatient(patient);
        schedule.setAdmissionId(request.admissionId());
        schedule.setStartTime(request.startTime());
        schedule.setExpectedEndTime(request.expectedEndTime());
        schedule.setStatus(request.status() != null ? request.status() : BedScheduleStatus.RESERVED);
        schedule.setNotes(request.notes());

        return toScheduleResponse(bedScheduleRepository.save(schedule));
    }

    @Transactional
    public BedScheduleResponse releaseSchedule(Long scheduleId) {
        BedSchedule schedule = bedScheduleRepository.findById(scheduleId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Bed schedule not found."));
        schedule.setStatus(BedScheduleStatus.RELEASED);
        schedule.setActualEndTime(LocalDateTime.now());
        return toScheduleResponse(bedScheduleRepository.save(schedule));
    }

    @Transactional
    public BedResponse updateStatus(Long bedId, BedStatus status) {
        if (status == null || status == BedStatus.OCCUPIED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose available or maintenance status.");
        }
        Bed bed = getBed(bedId);
        if (bed.getStatus() == BedStatus.OCCUPIED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Release the patient before changing status.");
        }
        bed.setStatus(status);
        return toResponse(bedRepository.save(bed));
    }

    @Transactional
    public void deleteBed(Long id) {
        Bed bed = getBed(id);
        if (bed.getStatus() == BedStatus.OCCUPIED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Occupied beds cannot be deleted.");
        }
        bedRepository.delete(bed);
    }

    private Bed getBed(Long id) {
        return bedRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Bed not found."));
    }

    private BedResponse toResponse(Bed bed) {
        return new BedResponse(
                bed.getId(),
                bed.getBedNumber(),
                bed.getStatus(),
                bed.getWard().getId(),
                bed.getWard().getName(),
                bed.getPatient() != null ? bed.getPatient().getId() : null,
                bed.getPatient() != null ? bed.getPatient().getName() : null
        );
    }

    private BedScheduleResponse toScheduleResponse(BedSchedule schedule) {
        Bed bed = schedule.getBed();
        return new BedScheduleResponse(
                schedule.getId(),
                bed.getId(),
                bed.getBedNumber(),
                bed.getWard().getId(),
                bed.getWard().getName(),
                schedule.getPatient() != null ? schedule.getPatient().getId() : null,
                schedule.getPatient() != null ? schedule.getPatient().getName() : null,
                schedule.getAdmissionId(),
                schedule.getStartTime(),
                schedule.getExpectedEndTime(),
                schedule.getActualEndTime(),
                schedule.getStatus(),
                schedule.getNotes()
        );
    }
}
