package com.hospital.management.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "room", uniqueConstraints = {
    @UniqueConstraint(name = "uq_ward_room", columnNames = {"ward_id", "room_number"})
})
public class Room {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ward_id", nullable = false)
    private Ward ward;

    @Column(name = "room_number", nullable = false, length = 50)
    private String roomNumber;

    @Enumerated(EnumType.STRING)
    @Column(name = "room_type", nullable = false, length = 30)
    private RoomType roomType = RoomType.GENERAL;

    @Column(nullable = false)
    private Integer capacity = 1;

    public Room() {
    }

    public Room(Ward ward, String roomNumber, RoomType roomType, Integer capacity) {
        this.ward = ward;
        this.roomNumber = roomNumber;
        this.roomType = roomType != null ? roomType : RoomType.GENERAL;
        this.capacity = capacity != null ? capacity : 1;
    }

    public Long getId() {
        return id;
    }

    public Ward getWard() {
        return ward;
    }

    public void setWard(Ward ward) {
        this.ward = ward;
    }

    public String getRoomNumber() {
        return roomNumber;
    }

    public void setRoomNumber(String roomNumber) {
        this.roomNumber = roomNumber;
    }

    public RoomType getRoomType() {
        return roomType;
    }

    public void setRoomType(RoomType roomType) {
        this.roomType = roomType;
    }

    public Integer getCapacity() {
        return capacity;
    }

    public void setCapacity(Integer capacity) {
        this.capacity = capacity;
    }
}
