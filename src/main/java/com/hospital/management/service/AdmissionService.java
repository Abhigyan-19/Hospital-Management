package com.hospital.management.service;

import com.hospital.management.dto.*;
import com.hospital.management.entity.*;
import com.hospital.management.exception.ResourceNotFoundException;
import com.hospital.management.repository.*;
import com.hospital.management.security.CustomUserDetails;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;

@Service
public class AdmissionService {

    private final AdmissionRepository admissionRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final WardRepository wardRepository;
    private final BedRepository bedRepository;
    private final DiagnosisRepository diagnosisRepository;
    private final EmergencyContactRepository emergencyContactRepository;
    private final NursingRecordRepository nursingRecordRepository;
    private final NurseRepository nurseRepository;
    private final DischargeTransferRepository dischargeTransferRepository;
    private final NurseService nurseService;
    private final EmergencyContactService emergencyContactService;
    private final BedAssignmentService bedAssignmentService;
    private final SmsService smsService;

    public AdmissionService(
            AdmissionRepository admissionRepository,
            PatientRepository patientRepository,
            DoctorRepository doctorRepository,
            WardRepository wardRepository,
            BedRepository bedRepository,
            DiagnosisRepository diagnosisRepository,
            EmergencyContactRepository emergencyContactRepository,
            NursingRecordRepository nursingRecordRepository,
            NurseRepository nurseRepository,
            DischargeTransferRepository dischargeTransferRepository,
            NurseService nurseService,
            EmergencyContactService emergencyContactService,
            BedAssignmentService bedAssignmentService,
            SmsService smsService) {
        this.admissionRepository = admissionRepository;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
        this.wardRepository = wardRepository;
        this.bedRepository = bedRepository;
        this.diagnosisRepository = diagnosisRepository;
        this.emergencyContactRepository = emergencyContactRepository;
        this.nursingRecordRepository = nursingRecordRepository;
        this.nurseRepository = nurseRepository;
        this.dischargeTransferRepository = dischargeTransferRepository;
        this.nurseService = nurseService;
        this.emergencyContactService = emergencyContactService;
        this.bedAssignmentService = bedAssignmentService;
        this.smsService = smsService;
    }

    @Transactional
    public AdmissionResponse admitPatient(AdmissionRequest request) {
        Patient patient = patientRepository.findById(request.patientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id: " + request.patientId()));

        Doctor doctor = doctorRepository.findById(request.admittingDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with id: " + request.admittingDoctorId()));

        Ward ward = wardRepository.findById(request.wardId())
                .orElseThrow(() -> new ResourceNotFoundException("Ward not found with id: " + request.wardId()));

        Bed bed = bedRepository.findById(request.bedId())
                .orElseThrow(() -> new ResourceNotFoundException("Bed not found with id: " + request.bedId()));

        if (!bed.getWard().getId().equals(ward.getId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selected bed does not belong to the selected ward.");
        }
        if (bed.getStatus() != BedStatus.AVAILABLE) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Selected bed is not available.");
        }
        if (admissionRepository.existsByPatient_IdAndStatus(patient.getId(), AdmissionStatus.ADMITTED)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Patient already has an active admission.");
        }

        if (request.emergencyContact() != null) {
            EmergencyContactRequest ecReq = request.emergencyContact();
            EmergencyContact ec = new EmergencyContact();
            ec.setPatient(patient);
            ec.setName(ecReq.name().trim());
            ec.setRelationship(ecReq.relationship().trim());
            ec.setPhone(ecReq.phone().trim());
            ec.setAltPhone(ecReq.altPhone() != null ? ecReq.altPhone().trim() : null);
            ec.setPrimary(ecReq.isPrimary() == null || ecReq.isPrimary());
            emergencyContactRepository.save(ec);
        } else if (!emergencyContactRepository.existsByPatient_Id(patient.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "At least one emergency contact is required for admission."
            );
        }

        bed.setPatient(patient);
        bed.setStatus(BedStatus.OCCUPIED);
        bedRepository.save(bed);

        Admission admission = new Admission();
        admission.setPatient(patient);
        admission.setAdmittingDoctor(doctor);
        admission.setWard(ward);
        admission.setBed(bed);
        admission.setAdmittedAt(LocalDateTime.now());
        admission.setStatus(AdmissionStatus.ADMITTED);

        Admission saved = admissionRepository.save(admission);
        bedAssignmentService.recordInitialAssignment(saved, saved.getAdmittedAt().atOffset(ZoneOffset.UTC));

        smsService.sendBedAssignedSms(patient, ward.getName(), String.valueOf(bed.getBedNumber()));

        return toAdmissionResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<AdmissionResponse> getAdmissions(CustomUserDetails userDetails) {
        List<Admission> admissions;
        if (userDetails != null && userDetails.getUser().getRole() == Role.PATIENT) {
            Long patientId = userDetails.getPatientId();
            admissions = patientId != null
                    ? admissionRepository.findByPatient_IdOrderByAdmittedAtDesc(patientId)
                    : List.of();
        } else {
            admissions = admissionRepository.findAllByOrderByAdmittedAtDesc();
        }
        return admissions.stream().map(this::toAdmissionResponse).toList();
    }

    @Transactional(readOnly = true)
    public AdmissionResponse getAdmissionById(Long id, CustomUserDetails userDetails) {
        Admission admission = getAdmissionEntity(id);
        verifyPatientOwnership(admission, userDetails);
        return toAdmissionResponse(admission);
    }

    @Transactional
    public DiagnosisResponse createDiagnosis(Long admissionId, DiagnosisRequest request, CustomUserDetails userDetails) {
        Admission admission = getAdmissionEntity(admissionId);
        Doctor doctor = resolveDoctor(userDetails, admission);

        Diagnosis diagnosis = new Diagnosis();
        diagnosis.setAdmission(admission);
        diagnosis.setDoctor(doctor);
        diagnosis.setDescription(request.description().trim());
        diagnosis.setSeverity(request.severity());
        diagnosis.setIcdCode(request.icdCode() != null ? request.icdCode().trim() : null);
        diagnosis.setDiagnosedAt(LocalDateTime.now());

        return toDiagnosisResponse(diagnosisRepository.save(diagnosis));
    }

    @Transactional
    public DiagnosisResponse updateDiagnosis(Long admissionId, DiagnosisRequest request, CustomUserDetails userDetails) {
        Admission admission = getAdmissionEntity(admissionId);
        Doctor doctor = resolveDoctor(userDetails, admission);

        Diagnosis diagnosis = diagnosisRepository.findFirstByAdmission_IdOrderByDiagnosedAtDesc(admissionId)
                .orElseThrow(() -> new ResourceNotFoundException("No diagnosis found for admission: " + admissionId));

        diagnosis.setDoctor(doctor);
        diagnosis.setDescription(request.description().trim());
        diagnosis.setSeverity(request.severity());
        diagnosis.setIcdCode(request.icdCode() != null ? request.icdCode().trim() : null);
        diagnosis.setDiagnosedAt(LocalDateTime.now());

        return toDiagnosisResponse(diagnosisRepository.save(diagnosis));
    }

    @Transactional(readOnly = true)
    public DiagnosisResponse getDiagnosis(Long admissionId, CustomUserDetails userDetails) {
        Admission admission = getAdmissionEntity(admissionId);
        verifyPatientOwnership(admission, userDetails);

        Diagnosis diagnosis = diagnosisRepository.findFirstByAdmission_IdOrderByDiagnosedAtDesc(admissionId)
                .orElseThrow(() -> new ResourceNotFoundException("No diagnosis found for admission: " + admissionId));

        return toDiagnosisResponse(diagnosis);
    }

    @Transactional
    public DischargeTransferResponse dischargePatient(
            Long admissionId,
            DischargeRequest request,
            CustomUserDetails userDetails) {
        Admission admission = getAdmissionEntity(admissionId);
        if (admission.getStatus() != AdmissionStatus.ADMITTED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Admission is already closed.");
        }
        if (!diagnosisRepository.existsByAdmission_Id(admissionId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot discharge patient without a diagnosis.");
        }

        Doctor doctor = resolveDoctor(userDetails, admission);
        EmergencyContact familyContact = resolveFamilyContact(
                admission.getPatient().getId(),
                request != null ? request.familyContactId() : null
        );

        DischargeTransfer dt = new DischargeTransfer();
        dt.setAdmission(admission);
        dt.setDoctor(doctor);
        dt.setOutcome(DischargeOutcome.DISCHARGE);
        dt.setReason(request != null && request.reason() != null && !request.reason().isBlank()
                ? request.reason().trim()
                : "Medical discharge approved");
        dt.setDecidedAt(LocalDateTime.now());
        dt.setFamilyContact(familyContact);

        admission.setStatus(AdmissionStatus.DISCHARGED);
        LocalDateTime dischargedAt = LocalDateTime.now();
        admission.setDischargedAt(dischargedAt);
        admissionRepository.save(admission);

        bedAssignmentService.closeActiveAssignment(admissionId, dischargedAt.atOffset(ZoneOffset.UTC));
        freeBed(admission.getBed());

        return toDischargeTransferResponse(dischargeTransferRepository.save(dt));
    }

    @Transactional
    public DischargeTransferResponse transferOrDeath(
            Long admissionId,
            TransferOrDeathRequest request,
            CustomUserDetails userDetails) {
        if (request.outcome() != DischargeOutcome.TRANSFER && request.outcome() != DischargeOutcome.DEATH) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Outcome must be TRANSFER or DEATH.");
        }
        if (request.outcome() == DischargeOutcome.TRANSFER
                && (request.destinationHospital() == null || request.destinationHospital().isBlank())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Destination hospital is required for TRANSFER.");
        }

        Admission admission = getAdmissionEntity(admissionId);
        if (admission.getStatus() != AdmissionStatus.ADMITTED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Admission is already closed.");
        }

        Doctor doctor = resolveDoctor(userDetails, admission);
        EmergencyContact familyContact = resolveFamilyContact(
                admission.getPatient().getId(),
                request.familyContactId()
        );

        DischargeTransfer dt = new DischargeTransfer();
        dt.setAdmission(admission);
        dt.setDoctor(doctor);
        dt.setOutcome(request.outcome());
        dt.setDestinationHospital(request.destinationHospital() != null ? request.destinationHospital().trim() : null);
        dt.setReason(request.reason().trim());
        dt.setDecidedAt(LocalDateTime.now());
        dt.setFamilyContact(familyContact);

        admission.setStatus(request.outcome() == DischargeOutcome.TRANSFER
                ? AdmissionStatus.TRANSFERRED
                : AdmissionStatus.DECEASED);
        LocalDateTime closedAt = LocalDateTime.now();
        admission.setDischargedAt(closedAt);
        admissionRepository.save(admission);

        bedAssignmentService.closeActiveAssignment(admissionId, closedAt.atOffset(ZoneOffset.UTC));
        freeBed(admission.getBed());

        return toDischargeTransferResponse(dischargeTransferRepository.save(dt));
    }

    @Transactional
    public NursingRecordResponse addNursingRecord(
            Long admissionId,
            NursingRecordRequest request,
            CustomUserDetails userDetails) {
        Admission admission = getAdmissionEntity(admissionId);
        Nurse nurse = resolveNurse(userDetails);

        NursingRecord record = new NursingRecord();
        record.setAdmission(admission);
        record.setNurse(nurse);
        record.setBp(request.bp());
        record.setTemperature(request.temperature());
        record.setPulse(request.pulse());
        record.setSpo2(request.spo2());
        record.setNotes(request.notes());
        record.setRecordedAt(LocalDateTime.now());

        return toNursingRecordResponse(nursingRecordRepository.save(record));
    }

    @Transactional(readOnly = true)
    public List<NursingRecordResponse> getNursingRecords(Long admissionId, CustomUserDetails userDetails) {
        Admission admission = getAdmissionEntity(admissionId);
        verifyPatientOwnership(admission, userDetails);
        return nursingRecordRepository.findByAdmission_IdOrderByRecordedAtDesc(admissionId)
                .stream()
                .map(this::toNursingRecordResponse)
                .toList();
    }

    private Admission getAdmissionEntity(Long id) {
        return admissionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Admission not found with id: " + id));
    }

    private void verifyPatientOwnership(Admission admission, CustomUserDetails userDetails) {
        if (userDetails != null && userDetails.getUser().getRole() == Role.PATIENT) {
            if (userDetails.getPatientId() == null || !userDetails.getPatientId().equals(admission.getPatient().getId())) {
                throw new AccessDeniedException("Patients can only access their own admission records.");
            }
        }
    }

    private Doctor resolveDoctor(CustomUserDetails userDetails, Admission admission) {
        if (userDetails != null && userDetails.getDoctorId() != null) {
            return doctorRepository.findById(userDetails.getDoctorId())
                    .orElse(admission.getAdmittingDoctor());
        }
        return admission.getAdmittingDoctor();
    }

    private Nurse resolveNurse(CustomUserDetails userDetails) {
        if (userDetails == null || userDetails.getNurseId() == null) {
            throw new AccessDeniedException("Nurse account must be linked to a nurse profile.");
        }
        return nurseRepository.findById(userDetails.getNurseId())
                .orElseThrow(() -> new ResourceNotFoundException("Nurse profile not found with id: " + userDetails.getNurseId()));
    }

    private EmergencyContact resolveFamilyContact(Long patientId, Long familyContactId) {
        if (familyContactId != null) {
            EmergencyContact contact = emergencyContactRepository.findById(familyContactId)
                    .orElseThrow(() -> new ResourceNotFoundException("Emergency contact not found with id: " + familyContactId));
            if (!contact.getPatient().getId().equals(patientId)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Emergency contact does not belong to this patient.");
            }
            return contact;
        }
        return emergencyContactRepository.findByPatient_IdOrderByIsPrimaryDescIdAsc(patientId)
                .stream()
                .findFirst()
                .orElse(null);
    }

    private void freeBed(Bed bed) {
        if (bed != null) {
            bed.setPatient(null);
            bed.setStatus(BedStatus.AVAILABLE);
            bedRepository.save(bed);
        }
    }

    private AdmissionResponse toAdmissionResponse(Admission admission) {
        DiagnosisResponse diagnosis = diagnosisRepository
                .findFirstByAdmission_IdOrderByDiagnosedAtDesc(admission.getId())
                .map(this::toDiagnosisResponse)
                .orElse(null);

        CurrentNurseResponse currentNurse = nurseService
                .findCurrentNurseForAdmission(admission.getId())
                .orElse(null);

        List<EmergencyContactResponse> contacts = emergencyContactRepository
                .findByPatient_IdOrderByIsPrimaryDescIdAsc(admission.getPatient().getId())
                .stream()
                .map(emergencyContactService::toResponse)
                .toList();

        DischargeTransferResponse dt = dischargeTransferRepository
                .findByAdmission_Id(admission.getId())
                .map(this::toDischargeTransferResponse)
                .orElse(null);

        return new AdmissionResponse(
                admission.getId(),
                admission.getPatient().getId(),
                admission.getPatient().getName(),
                admission.getPatient().getPhone(),
                admission.getAdmittingDoctor().getId(),
                admission.getAdmittingDoctor().getName(),
                admission.getWard().getId(),
                admission.getWard().getName(),
                admission.getBed().getId(),
                admission.getBed().getBedNumber(),
                admission.getAdmittedAt(),
                admission.getDischargedAt(),
                admission.getStatus(),
                diagnosis,
                currentNurse,
                contacts,
                dt
        );
    }

    private DiagnosisResponse toDiagnosisResponse(Diagnosis d) {
        return new DiagnosisResponse(
                d.getId(),
                d.getAdmission().getId(),
                d.getDoctor().getId(),
                d.getDoctor().getName(),
                d.getDescription(),
                d.getSeverity(),
                d.getIcdCode(),
                d.getDiagnosedAt()
        );
    }

    private NursingRecordResponse toNursingRecordResponse(NursingRecord r) {
        return new NursingRecordResponse(
                r.getId(),
                r.getAdmission().getId(),
                r.getNurse().getId(),
                r.getNurse().getName(),
                r.getBp(),
                r.getTemperature(),
                r.getPulse(),
                r.getSpo2(),
                r.getNotes(),
                r.getRecordedAt()
        );
    }

    private DischargeTransferResponse toDischargeTransferResponse(DischargeTransfer dt) {
        return new DischargeTransferResponse(
                dt.getId(),
                dt.getAdmission().getId(),
                dt.getDoctor().getId(),
                dt.getDoctor().getName(),
                dt.getOutcome(),
                dt.getDestinationHospital(),
                dt.getReason(),
                dt.getDecidedAt(),
                dt.getFamilyContact() != null ? dt.getFamilyContact().getId() : null,
                dt.getFamilyContact() != null ? dt.getFamilyContact().getName() : null,
                dt.getFamilyContact() != null ? dt.getFamilyContact().getPhone() : null,
                dt.getFamilyNotifiedAt()
        );
    }
}
