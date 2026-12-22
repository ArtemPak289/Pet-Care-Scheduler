package com.pawsandwhiskers.petcare.repository;

import com.pawsandwhiskers.petcare.model.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    @Query("SELECT a FROM Appointment a JOIN FETCH a.pet ORDER BY a.dateTime ASC")
    List<Appointment> findAllWithPet();

    @Query("SELECT a FROM Appointment a JOIN FETCH a.pet WHERE a.id = :id")
    Optional<Appointment> findByIdWithPet(@Param("id") Long id);

    @Query("SELECT a FROM Appointment a JOIN FETCH a.pet WHERE a.pet.id = :petId ORDER BY a.dateTime DESC")
    List<Appointment> findByPetIdWithPet(@Param("petId") String petId);
}
