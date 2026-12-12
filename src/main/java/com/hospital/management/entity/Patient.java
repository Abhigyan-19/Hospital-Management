package com.hospital.management.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "patient", indexes = {
        @Index(name = "idx_patient_phone", columnList = "phone"),
        @Index(name = "idx_patient_name", columnList = "name")
})
public class Patient {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private int age;

    @Column(length = 1, columnDefinition = "CHAR(1)")
    private String gender;

    private String phone;
    private String bloodGroup;
    private String allergies;
    private String emergencyContact;

    public Patient() {
    }

    public Patient(String name, int age, String gender, String phone) {
        this.name = name;
        this.age = age;
        this.gender = normalizeGender(gender);
        this.phone = phone;
    }

    public Patient(String name, int age, String gender, String phone, String bloodGroup, String allergies) {
        this.name = name;
        this.age = age;
        this.gender = normalizeGender(gender);
        this.phone = phone;
        this.bloodGroup = bloodGroup;
        this.allergies = allergies;
    }

    public static String normalizeGender(String raw) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        String trimmed = raw.trim().toUpperCase(java.util.Locale.ROOT);
        if (trimmed.equals("M") || trimmed.equals("MALE")) {
            return "M";
        }
        if (trimmed.equals("F") || trimmed.equals("FEMALE")) {
            return "F";
        }
        return "O";
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public int getAge() {
        return age;
    }

    public void setAge(int age) {
        this.age = age;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = normalizeGender(gender);
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getBloodGroup() {
        return bloodGroup;
    }

    public void setBloodGroup(String bloodGroup) {
        this.bloodGroup = bloodGroup;
    }

    public String getAllergies() {
        return allergies;
    }

    public void setAllergies(String allergies) {
        this.allergies = allergies;
    }

    public String getEmergencyContact() {
        return emergencyContact;
    }

    public void setEmergencyContact(String emergencyContact) {
        this.emergencyContact = emergencyContact;
    }
}
