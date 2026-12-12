package com.hospital.management.repository;

import com.hospital.management.entity.NurseAssignment;
import com.hospital.management.entity.ShiftType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface NurseAssignmentRepository extends JpaRepository<NurseAssignment, Long> {
    Optional<NurseAssignment> findByAdmission_IdAndShiftDateAndShift(Long admissionId, LocalDate shiftDate, ShiftType shift);
    boolean existsByAdmission_IdAndShiftDateAndShift(Long admissionId, LocalDate shiftDate, ShiftType shift);
    List<NurseAssignment> findByNurse_IdAndShiftDateAndShift(Long nurseId, LocalDate shiftDate, ShiftType shift);
    List<NurseAssignment> findByAdmission_IdOrderByShiftDateDesc(Long admissionId);
}
