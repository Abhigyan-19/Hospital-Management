package com.hospital.management.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "discharge_transfer")
public class DischargeTransfer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "admission_id", nullable = false, unique = true)
    private Admission admission;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "doctor_id", nullable = false)
    private Doctor doctor;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private DischargeOutcome outcome;

    @Column(name = "destination_hospital")
    private String destinationHospital;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String reason;

    @Column(name = "decided_at", nullable = false)
    private LocalDateTime decidedAt = LocalDateTime.now();

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "family_contact_id")
    private EmergencyContact familyContact;

    @Column(name = "family_notified_at")
    private LocalDateTime familyNotifiedAt;

    public DischargeTransfer() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Admission getAdmission() {
        return admission;
    }

    public void setAdmission(Admission admission) {
        this.admission = admission;
    }

    public Doctor getDoctor() {
        return doctor;
    }

    public void setDoctor(Doctor doctor) {
        this.doctor = doctor;
    }

    public DischargeOutcome getOutcome() {
        return outcome;
    }

    public void setOutcome(DischargeOutcome outcome) {
        this.outcome = outcome;
    }

    public String getDestinationHospital() {
        return destinationHospital;
    }

    public void setDestinationHospital(String destinationHospital) {
        this.destinationHospital = destinationHospital;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

    public LocalDateTime getDecidedAt() {
        return decidedAt;
    }

    public void setDecidedAt(LocalDateTime decidedAt) {
        this.decidedAt = decidedAt;
    }

    public EmergencyContact getFamilyContact() {
        return familyContact;
    }

    public void setFamilyContact(EmergencyContact familyContact) {
        this.familyContact = familyContact;
    }

    public LocalDateTime getFamilyNotifiedAt() {
        return familyNotifiedAt;
    }

    public void setFamilyNotifiedAt(LocalDateTime familyNotifiedAt) {
        this.familyNotifiedAt = familyNotifiedAt;
    }
}
