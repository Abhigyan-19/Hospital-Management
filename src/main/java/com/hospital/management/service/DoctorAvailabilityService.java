package com.hospital.management.service;

import com.hospital.management.dto.DoctorAvailabilityDto;
import com.hospital.management.entity.Doctor;
import com.hospital.management.entity.DoctorLeave;
import com.hospital.management.entity.DoctorSchedule;
import com.hospital.management.exception.ResourceNotFoundException;
import com.hospital.management.repository.DoctorLeaveRepository;
import com.hospital.management.repository.DoctorRepository;
import com.hospital.management.repository.DoctorScheduleRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
public class DoctorAvailabilityService {

    private static final Logger log = LoggerFactory.getLogger(DoctorAvailabilityService.class);
    private static final List<String> DEFAULT_WORKING_DAYS = List.of(
            "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"
    );

    private final DoctorScheduleRepository scheduleRepository;
    private final DoctorLeaveRepository leaveRepository;
    private final DoctorRepository doctorRepository;

    public DoctorAvailabilityService(
            DoctorScheduleRepository scheduleRepository,
            DoctorLeaveRepository leaveRepository,
            DoctorRepository doctorRepository) {
        this.scheduleRepository = scheduleRepository;
        this.leaveRepository = leaveRepository;
        this.doctorRepository = doctorRepository;
    }

    @Transactional(readOnly = true)
    public DoctorAvailabilityDto getAvailability(Long doctorId) {
        List<DoctorSchedule> schedules = scheduleRepository.findByDoctor_IdOrderByIdAsc(doctorId);
        List<String> leaveDates = leaveRepository.findByDoctor_IdOrderByLeaveDateAsc(doctorId)
                .stream()
                .map(leave -> leave.getLeaveDate().toString())
                .distinct()
                .toList();

        if (schedules.isEmpty()) {
            return new DoctorAvailabilityDto(
                    DEFAULT_WORKING_DAYS,
                    "09:00",
                    "17:00",
                    30,
                    leaveDates
            );
        }

        List<String> workingDays = schedules.stream()
                .map(DoctorSchedule::getDayOfWeek)
                .distinct()
                .toList();
        DoctorSchedule first = schedules.get(0);

        return new DoctorAvailabilityDto(
                workingDays,
                first.getStartTime(),
                first.getEndTime(),
                first.getSlotMinutes(),
                leaveDates
        );
    }

    @Transactional
    public DoctorAvailabilityDto updateAvailability(Long doctorId, DoctorAvailabilityDto dto) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with id: " + doctorId));

        String startTime = dto.getStartTime() != null && !dto.getStartTime().isBlank() ? dto.getStartTime().trim() : "09:00";
        String endTime = dto.getEndTime() != null && !dto.getEndTime().isBlank() ? dto.getEndTime().trim() : "17:00";
        int slotMinutes = dto.getSlotMinutes() > 0 ? dto.getSlotMinutes() : 30;

        scheduleRepository.deleteByDoctor_Id(doctorId);
        List<String> savedDays = new ArrayList<>();
        if (dto.getWorkingDays() != null) {
            for (String day : dto.getWorkingDays()) {
                if (day != null && !day.isBlank()) {
                    String trimmedDay = day.trim();
                    scheduleRepository.save(new DoctorSchedule(doctor, trimmedDay, startTime, endTime, slotMinutes));
                    savedDays.add(trimmedDay);
                }
            }
        }

        leaveRepository.deleteByDoctor_Id(doctorId);
        List<String> savedLeaves = new ArrayList<>();
        if (dto.getLeaveDates() != null) {
            for (String leaveStr : dto.getLeaveDates()) {
                if (leaveStr != null && !leaveStr.isBlank()) {
                    try {
                        LocalDate leaveDate = LocalDate.parse(leaveStr.trim(), DateTimeFormatter.ISO_LOCAL_DATE);
                        leaveRepository.save(new DoctorLeave(doctor, leaveDate, null, null, "Scheduled leave"));
                        savedLeaves.add(leaveDate.toString());
                    } catch (DateTimeParseException e) {
                        log.warn("Ignoring invalid leave date '{}': {}", leaveStr, e.getMessage());
                    }
                }
            }
        }

        return new DoctorAvailabilityDto(savedDays, startTime, endTime, slotMinutes, savedLeaves);
    }

    @Transactional(readOnly = true)
    public void validateDoctorAvailable(Long doctorId, String date, String time) {
        if (doctorId == null || date == null || date.isBlank()) {
            return;
        }

        LocalDate appointmentDate = null;
        try {
            appointmentDate = LocalDate.parse(date.trim(), DateTimeFormatter.ISO_LOCAL_DATE);
        } catch (DateTimeParseException e) {
            log.warn("Could not parse appointment date for availability validation: {}", date);
            return;
        }

        // 1. Check leave dates (DoctorLeave weak entity)
        List<DoctorLeave> leaves = leaveRepository.findByDoctor_IdAndLeaveDate(doctorId, appointmentDate);
        String requestedTime = time != null ? time.trim() : null;
        for (DoctorLeave leave : leaves) {
            if (leave.getStartTime() == null || leave.getEndTime() == null || requestedTime == null || requestedTime.isBlank()) {
                throw new IllegalArgumentException("Doctor is on scheduled leave on " + date + ".");
            }
            if (requestedTime.compareTo(leave.getStartTime()) >= 0 && requestedTime.compareTo(leave.getEndTime()) < 0) {
                throw new IllegalArgumentException("Doctor is on scheduled leave on " + date + " at " + requestedTime + ".");
            }
        }

        // 2. Check recurring weekly shifts (DoctorSchedule weak entity)
        List<DoctorSchedule> allSchedules = scheduleRepository.findByDoctor_IdOrderByIdAsc(doctorId);
        if (allSchedules.isEmpty()) {
            return; // Default open schedule applies when no custom shifts are configured
        }

        String dayOfWeek = appointmentDate.getDayOfWeek().getDisplayName(TextStyle.FULL, Locale.ENGLISH);
        List<DoctorSchedule> dayShifts = allSchedules.stream()
                .filter(s -> s.getDayOfWeek().equalsIgnoreCase(dayOfWeek))
                .toList();

        if (dayShifts.isEmpty()) {
            throw new IllegalArgumentException("Doctor is not scheduled to consult on " + dayOfWeek + "s.");
        }

        // 3. Check consultation time bounds across the day's shifts
        if (requestedTime != null && !requestedTime.isBlank()) {
            boolean inAnyShift = dayShifts.stream().anyMatch(shift ->
                    requestedTime.compareTo(shift.getStartTime().trim()) >= 0
                            && requestedTime.compareTo(shift.getEndTime().trim()) < 0
            );
            if (!inAnyShift) {
                DoctorSchedule firstShift = dayShifts.get(0);
                if (requestedTime.compareTo(firstShift.getStartTime().trim()) < 0) {
                    throw new IllegalArgumentException("Requested time " + requestedTime
                            + " is earlier than doctor's start time (" + firstShift.getStartTime() + ").");
                }
                throw new IllegalArgumentException("Requested time " + requestedTime
                        + " is after doctor's consultation hours end (" + firstShift.getEndTime() + ").");
            }
        }
    }
}
