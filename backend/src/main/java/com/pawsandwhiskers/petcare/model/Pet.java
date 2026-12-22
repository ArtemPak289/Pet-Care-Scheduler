package com.pawsandwhiskers.petcare.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Entity
@Table(name = "pets")
public class Pet {

    @Id
    @Column(name = "id", length = 32, nullable = false, updatable = false)
    private String id;

    @Column(name = "name", length = 80, nullable = false)
    private String name;

    @Column(name = "species", length = 40, nullable = false)
    private String species;

    @Column(name = "breed", length = 80)
    private String breed;

    @Column(name = "age", nullable = false)
    private int age;

    @Column(name = "owner_name", length = 100, nullable = false)
    private String ownerName;

    @Column(name = "contact_info", length = 120, nullable = false)
    private String contactInfo;

    @Column(name = "registration_date", nullable = false)
    private LocalDate registrationDate;

    @Column(name = "notes", length = 500)
    private String notes;

    @OneToMany(mappedBy = "pet", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<Appointment> appointments = new ArrayList<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected Pet() {
    }

    public Pet(
            String id,
            String name,
            String species,
            String breed,
            int age,
            String ownerName,
            String contactInfo,
            LocalDate registrationDate,
            String notes
    ) {
        if (id == null || id.isBlank()) {
            throw new IllegalArgumentException("Pet ID cannot be blank");
        }
        this.id = id.trim();
        setName(name);
        setSpecies(species);
        setBreed(breed);
        setAge(age);
        setOwnerName(ownerName);
        setContactInfo(contactInfo);
        setRegistrationDate(registrationDate);
        setNotes(notes);
    }

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("Pet name cannot be blank");
        }
        this.name = name.trim();
    }

    public String getSpecies() {
        return species;
    }

    public void setSpecies(String species) {
        if (species == null || species.isBlank()) {
            throw new IllegalArgumentException("Species cannot be blank");
        }
        this.species = species.trim();
    }

    public String getBreed() {
        return breed;
    }

    public void setBreed(String breed) {
        this.breed = (breed == null || breed.isBlank()) ? null : breed.trim();
    }

    public int getAge() {
        return age;
    }

    public void setAge(int age) {
        if (age < 0 || age > 100) {
            throw new IllegalArgumentException("Age must be between 0 and 100");
        }
        this.age = age;
    }

    public String getOwnerName() {
        return ownerName;
    }

    public void setOwnerName(String ownerName) {
        if (ownerName == null || ownerName.isBlank()) {
            throw new IllegalArgumentException("Owner name cannot be blank");
        }
        this.ownerName = ownerName.trim();
    }

    public String getContactInfo() {
        return contactInfo;
    }

    public void setContactInfo(String contactInfo) {
        if (contactInfo == null || contactInfo.isBlank()) {
            throw new IllegalArgumentException("Contact info cannot be blank");
        }
        this.contactInfo = contactInfo.trim();
    }

    public LocalDate getRegistrationDate() {
        return registrationDate;
    }

    public void setRegistrationDate(LocalDate registrationDate) {
        if (registrationDate == null) {
            throw new IllegalArgumentException("Registration date cannot be null");
        }
        this.registrationDate = registrationDate;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = (notes == null || notes.isBlank()) ? null : notes.trim();
    }

    public List<Appointment> getAppointments() {
        return Collections.unmodifiableList(appointments);
    }

    public void addAppointment(Appointment appointment) {
        if (appointment == null) {
            throw new IllegalArgumentException("Appointment cannot be null");
        }
        appointments.add(appointment);
        appointment.setPet(this);
    }

    public void removeAppointment(Appointment appointment) {
        if (appointments.remove(appointment)) {
            appointment.setPet(null);
        }
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
