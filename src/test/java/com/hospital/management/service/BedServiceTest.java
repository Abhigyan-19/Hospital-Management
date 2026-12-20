package com.hospital.management.service;

import com.hospital.management.dto.BedRequest;
import com.hospital.management.dto.BedResponse;
import com.hospital.management.dto.BedScheduleRequest;
import com.hospital.management.dto.BedScheduleResponse;
import com.hospital.management.entity.Bed;
import com.hospital.management.entity.BedSchedule;
import com.hospital.management.entity.BedScheduleStatus;
import com.hospital.management.entity.Patient;
import com.hospital.management.entity.Ward;
import com.hospital.management.repository.BedRepository;
import com.hospital.management.repository.BedScheduleRepository;
import com.hospital.management.repository.PatientRepository;
import com.hospital.management.repository.WardRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class BedServiceTest {

    @Mock
    private BedRepository bedRepository;
    @Mock
    private BedScheduleRepository bedScheduleRepository;
    @Mock
    private WardRepository wardRepository;
    @Mock
    private PatientRepository patientRepository;
    @Mock
    private SmsService smsService;

    @InjectMocks
    private BedService bedService;

    private Ward ward;
    private Bed bed;

    @BeforeEach
    void setUp() {
        ward = new Ward("Cardiology Ward", "Cardiology", 2);
        ReflectionTestUtils.setField(ward, "id", 1L);

        bed = new Bed(101, ward);
    }

    @Test
    @DisplayName("Should create bed with integer bed number")
    void createBed_IntegerBedNumber_Succeeds() {
        when(wardRepository.findById(1L)).thenReturn(Optional.of(ward));
        when(bedRepository.existsByWard_IdAndBedNumber(1L, 101)).thenReturn(false);
        when(bedRepository.save(any(Bed.class))).thenReturn(bed);

        BedResponse response = bedService.createBed(new BedRequest(101, 1L));
        assertThat(response.bedNumber()).isEqualTo(101);
        assertThat(response.wardName()).isEqualTo("Cardiology Ward");
    }

    @Test
    @DisplayName("Should reject overlapping bed schedule window")
    void scheduleBed_OverlappingWindow_ThrowsConflict() {
        LocalDateTime start = LocalDateTime.of(2026, 12, 15, 10, 0);
        LocalDateTime end = LocalDateTime.of(2026, 12, 17, 10, 0);

        when(bedRepository.findById(10L)).thenReturn(Optional.of(bed));
        when(bedScheduleRepository.existsOverlappingSchedule(eq(10L), anyCollection(), eq(start), eq(end)))
                .thenReturn(true);

        BedScheduleRequest req = new BedScheduleRequest(1L, null, start, end, BedScheduleStatus.RESERVED, "Planned");
        assertThatThrownBy(() -> bedService.scheduleBed(10L, req))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("already scheduled or occupied");
    }

    @Test
    @DisplayName("Should create bed schedule when window is free")
    void scheduleBed_FreeWindow_Succeeds() {
        LocalDateTime start = LocalDateTime.of(2026, 12, 15, 10, 0);
        LocalDateTime end = LocalDateTime.of(2026, 12, 17, 10, 0);
        Patient patient = new Patient("Maya Iyer", 28, "Female", "+91 9876543210");
        assertThat(patient.getGender()).isEqualTo("F");

        when(bedRepository.findById(10L)).thenReturn(Optional.of(bed));
        when(bedScheduleRepository.existsOverlappingSchedule(eq(10L), anyCollection(), eq(start), eq(end)))
                .thenReturn(false);
        when(patientRepository.findById(1L)).thenReturn(Optional.of(patient));
        when(bedScheduleRepository.save(any(BedSchedule.class))).thenAnswer(inv -> inv.getArgument(0));

        BedScheduleRequest req = new BedScheduleRequest(1L, null, start, end, BedScheduleStatus.RESERVED, "Planned");
        BedScheduleResponse resp = bedService.scheduleBed(10L, req);

        assertThat(resp.bedNumber()).isEqualTo(101);
        assertThat(resp.status()).isEqualTo(BedScheduleStatus.RESERVED);
        assertThat(resp.patientName()).isEqualTo("Maya Iyer");
    }
}
