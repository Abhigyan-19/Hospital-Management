package com.hospital.management.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

/**
 * Weak entity of {@link Doctor} representing a specific leave date or partial-day time-off.
 * Conceptually identified by (doctor_id, leave_date, start_time).
 */
@Entity
@Table(name = "doctor_leave", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"doctor_id", "leave_date", "start_time"})
})
public class DoctorLeave {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "doctor_id", nullable = false)
    private Doctor doctor;

    @Column(name = "leave_date", nullable = false)
    private LocalDate leaveDate;

    @Column(name = "start_time", length = 10)
    private String startTime;

    @Column(name = "end_time", length = 10)
    private String endTime;

    @Column(length = 255)
    private String reason;

    public DoctorLeave() {
    }

    public DoctorLeave(Doctor doctor, LocalDate leaveDate, String startTime, String endTime, String reason) {
        this.doctor = doctor;
        this.leaveDate = leaveDate;
        this.startTime = startTime;
        this.endTime = endTime;
        this.reason = reason;
    }

    public Long getId() {
        return id;
    }

    public Doctor getDoctor() {
        return doctor;
    }

    public void setDoctor(Doctor doctor) {
        this.doctor = doctor;
    }

    public LocalDate getLeaveDate() {
        return leaveDate;
    }

    public void setLeaveDate(LocalDate leaveDate) {
        this.leaveDate = leaveDate;
    }

    public String getStartTime() {
        return startTime;
    }

    public void setStartTime(String startTime) {
        this.startTime = startTime;
    }

    public String getEndTime() {
        return endTime;
    }

    public void setEndTime(String endTime) {
        this.endTime = endTime;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }
}
