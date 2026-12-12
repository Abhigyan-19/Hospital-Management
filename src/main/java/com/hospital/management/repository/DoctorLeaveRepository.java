package com.hospital.management.repository;

import com.hospital.management.entity.DoctorLeave;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface DoctorLeaveRepository extends JpaRepository<DoctorLeave, Long> {

    List<DoctorLeave> findByDoctor_IdOrderByLeaveDateAsc(Long doctorId);

    List<DoctorLeave> findByDoctor_IdAndLeaveDate(Long doctorId, LocalDate leaveDate);

    void deleteByDoctor_Id(Long doctorId);
}
