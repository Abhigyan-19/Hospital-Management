package com.hospital.management.repository;

import com.hospital.management.entity.DoctorSchedule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DoctorScheduleRepository extends JpaRepository<DoctorSchedule, Long> {

    List<DoctorSchedule> findByDoctor_IdOrderByIdAsc(Long doctorId);

    List<DoctorSchedule> findByDoctor_IdAndDayOfWeekIgnoreCase(Long doctorId, String dayOfWeek);

    void deleteByDoctor_Id(Long doctorId);
}
