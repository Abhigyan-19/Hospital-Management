package com.hospital.management.repository;

import com.hospital.management.entity.Room;
import com.hospital.management.entity.RoomType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RoomRepository extends JpaRepository<Room, Long> {
    List<Room> findByWard_IdOrderByRoomNumberAsc(Long wardId);
    List<Room> findByRoomTypeOrderByWard_IdAscRoomNumberAsc(RoomType roomType);
    Optional<Room> findByWard_IdAndRoomNumber(Long wardId, String roomNumber);
    boolean existsByWard_IdAndRoomNumber(Long wardId, String roomNumber);
}
