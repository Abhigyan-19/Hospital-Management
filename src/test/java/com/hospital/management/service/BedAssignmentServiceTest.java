package com.hospital.management.service;

import com.hospital.management.dto.BedAssignmentHistoryResponse;
import com.hospital.management.dto.RoomTransferRequest;
import com.hospital.management.entity.*;
import com.hospital.management.repository.AdmissionRepository;
import com.hospital.management.repository.BedAssignmentRepository;
import com.hospital.management.repository.BedRepository;
import com.hospital.management.repository.DoctorRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BedAssignmentServiceTest {

    @Mock
    private BedAssignmentRepository bedAssignmentRepository;
    @Mock
    private AdmissionRepository admissionRepository;
    @Mock
    private BedRepository bedRepository;
    @Mock
    private DoctorRepository doctorRepository;

    @InjectMocks
    private BedAssignmentService bedAssignmentService;

    private Ward icuWard;
    private Ward generalWard;
    private Room icuRoom;
    private Room generalRoom;
    private Bed icuBed;
    private Bed generalBed;
    private Patient patient;
    private Doctor doctor;
    private Admission admission;

    @BeforeEach
    void setUp() {
        icuWard = new Ward("ICU Ward", "Critical Care", 3);
        ReflectionTestUtils.setField(icuWard, "id", 1L);

        generalWard = new Ward("General Ward", "Internal Medicine", 1);
        ReflectionTestUtils.setField(generalWard, "id", 2L);

        icuRoom = new Room(icuWard, "ICU-301", RoomType.ICU, 1);
        ReflectionTestUtils.setField(icuRoom, "id", 10L);

        generalRoom = new Room(generalWard, "GEN-102", RoomType.GENERAL, 4);
        ReflectionTestUtils.setField(generalRoom, "id", 20L);

        patient = new Patient("John Doe", 45, "M", "9999999999", "O+", "None");
        patient.setEmergencyContact("Jane Doe");
        ReflectionTestUtils.setField(patient, "id", 100L);

        doctor = new Doctor("Dr. Smith", "Cardiology", 12);
        ReflectionTestUtils.setField(doctor, "id", 200L);

        icuBed = new Bed(1, BedStatus.OCCUPIED, icuWard, patient);
        ReflectionTestUtils.setField(icuBed, "id", 11L);
        icuBed.setRoom(icuRoom);

        generalBed = new Bed(2, BedStatus.AVAILABLE, generalWard, null);
        ReflectionTestUtils.setField(generalBed, "id", 22L);
        generalBed.setRoom(generalRoom);

        admission = new Admission();
        ReflectionTestUtils.setField(admission, "id", 500L);
        admission.setPatient(patient);
        admission.setAdmittingDoctor(doctor);
        admission.setWard(icuWard);
        admission.setBed(icuBed);
        admission.setStatus(AdmissionStatus.ADMITTED);
    }

    @Test
    void transferPatient_closesActiveIntervalAndOpensNewAtExactTimestamp() {
        OffsetDateTime start = OffsetDateTime.of(2026, 12, 19, 10, 0, 0, 0, ZoneOffset.UTC);
        OffsetDateTime transferAt = OffsetDateTime.of(2026, 12, 20, 14, 30, 0, 0, ZoneOffset.UTC);

        BedAssignment active = new BedAssignment();
        active.setAdmission(admission);
        active.setBed(icuBed);
        active.setStartTime(start);
        active.setEndTime(null);
        active.setTransferReason(TransferReason.ADMISSION);
        active.setAssignedBy(doctor);

        when(admissionRepository.findById(500L)).thenReturn(Optional.of(admission));
        when(bedRepository.findById(22L)).thenReturn(Optional.of(generalBed));
        when(bedAssignmentRepository.findByAdmission_IdAndEndTimeIsNull(500L)).thenReturn(Optional.of(active));
        when(bedAssignmentRepository.saveAndFlush(any(BedAssignment.class)))
                .thenAnswer(inv -> inv.getArgument(0));

        RoomTransferRequest req = new RoomTransferRequest(
                22L, transferAt, TransferReason.STEP_DOWN, "Stable; moved from ICU to General");

        BedAssignmentHistoryResponse result = bedAssignmentService.transferPatient(500L, req, null);

        // Previous interval closed at exact transferAt
        assertEquals(transferAt, active.getEndTime());
        assertEquals(BedStatus.AVAILABLE, icuBed.getStatus());
        assertNull(icuBed.getPatient());

        // New interval starts at exact transferAt and is open-ended
        assertEquals(transferAt, result.startTime());
        assertNull(result.endTime());
        assertEquals(RoomType.GENERAL, result.roomType());
        assertEquals("GEN-102", result.roomNumber());
        assertEquals(TransferReason.STEP_DOWN, result.transferReason());
        assertEquals(BedStatus.OCCUPIED, generalBed.getStatus());
        assertEquals(patient, generalBed.getPatient());

        verify(bedAssignmentRepository, times(2)).saveAndFlush(any(BedAssignment.class));
        ArgumentCaptor<Admission> admCaptor = ArgumentCaptor.forClass(Admission.class);
        verify(admissionRepository).save(admCaptor.capture());
        assertEquals(generalBed, admCaptor.getValue().getBed());
        assertEquals(generalWard, admCaptor.getValue().getWard());
    }

    @Test
    void transferPatient_rejectsTransferBeforeCurrentStartTime() {
        OffsetDateTime start = OffsetDateTime.of(2026, 12, 20, 10, 0, 0, 0, ZoneOffset.UTC);
        OffsetDateTime invalidTransferAt = start.minusMinutes(1);

        BedAssignment active = new BedAssignment();
        active.setAdmission(admission);
        active.setBed(icuBed);
        active.setStartTime(start);

        when(admissionRepository.findById(500L)).thenReturn(Optional.of(admission));
        when(bedRepository.findById(22L)).thenReturn(Optional.of(generalBed));
        when(bedAssignmentRepository.findByAdmission_IdAndEndTimeIsNull(500L)).thenReturn(Optional.of(active));

        RoomTransferRequest req = new RoomTransferRequest(22L, invalidTransferAt, TransferReason.STEP_DOWN, null);

        assertThrows(ResponseStatusException.class,
                () -> bedAssignmentService.transferPatient(500L, req, null));
    }

    @Test
    void transferPatient_rejectsSameBed() {
        when(admissionRepository.findById(500L)).thenReturn(Optional.of(admission));
        when(bedRepository.findById(11L)).thenReturn(Optional.of(icuBed));

        RoomTransferRequest req = new RoomTransferRequest(11L, null, TransferReason.TRANSFER, null);

        assertThrows(ResponseStatusException.class,
                () -> bedAssignmentService.transferPatient(500L, req, null));
    }

    @Test
    void getRoomAtTime_returnsUniqueRoomFromHalfOpenLookup() {
        OffsetDateTime queryAt = OffsetDateTime.of(2026, 12, 20, 12, 0, 0, 0, ZoneOffset.UTC);
        BedAssignment icuStay = new BedAssignment();
        icuStay.setAdmission(admission);
        icuStay.setBed(icuBed);
        icuStay.setStartTime(queryAt.minusHours(2));
        icuStay.setEndTime(queryAt.plusHours(2));
        icuStay.setTransferReason(TransferReason.ADMISSION);

        when(admissionRepository.existsById(500L)).thenReturn(true);
        when(bedAssignmentRepository.findAssignmentAtTime(500L, queryAt)).thenReturn(Optional.of(icuStay));

        BedAssignmentHistoryResponse resp = bedAssignmentService.getRoomAtTime(500L, queryAt);

        assertEquals("ICU-301", resp.roomNumber());
        assertEquals(RoomType.ICU, resp.roomType());
        assertEquals(11L, resp.bedId());
    }
}
