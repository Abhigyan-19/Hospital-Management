package com.hospital.management.service;

import com.hospital.management.dto.RoomRequest;
import com.hospital.management.dto.RoomResponse;
import com.hospital.management.entity.Room;
import com.hospital.management.entity.RoomType;
import com.hospital.management.entity.Ward;
import com.hospital.management.exception.ResourceNotFoundException;
import com.hospital.management.repository.RoomRepository;
import com.hospital.management.repository.WardRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class RoomService {

    private final RoomRepository roomRepository;
    private final WardRepository wardRepository;

    public RoomService(RoomRepository roomRepository, WardRepository wardRepository) {
        this.roomRepository = roomRepository;
        this.wardRepository = wardRepository;
    }

    @Transactional
    public RoomResponse createRoom(RoomRequest request) {
        Ward ward = wardRepository.findById(request.wardId())
                .orElseThrow(() -> new ResourceNotFoundException("Ward not found with id: " + request.wardId()));

        String normalizedNumber = request.roomNumber().trim();
        if (roomRepository.existsByWard_IdAndRoomNumber(ward.getId(), normalizedNumber)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Room " + normalizedNumber + " already exists in ward " + ward.getName());
        }

        Room room = new Room(ward, normalizedNumber, request.roomType(), request.capacity());
        return toResponse(roomRepository.save(room));
    }

    @Transactional(readOnly = true)
    public List<RoomResponse> getRooms(Long wardId, RoomType roomType) {
        List<Room> rooms;
        if (wardId != null) {
            rooms = roomRepository.findByWard_IdOrderByRoomNumberAsc(wardId);
        } else if (roomType != null) {
            rooms = roomRepository.findByRoomTypeOrderByWard_IdAscRoomNumberAsc(roomType);
        } else {
            rooms = roomRepository.findAll();
        }
        return rooms.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public RoomResponse getRoomById(Long id) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + id));
        return toResponse(room);
    }

    public RoomResponse toResponse(Room room) {
        return new RoomResponse(
                room.getId(),
                room.getWard().getId(),
                room.getWard().getName(),
                room.getRoomNumber(),
                room.getRoomType(),
                room.getCapacity()
        );
    }
}
