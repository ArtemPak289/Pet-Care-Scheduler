package com.pawsandwhiskers.petcare.repository;

import com.pawsandwhiskers.petcare.model.Pet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PetRepository extends JpaRepository<Pet, String> {

    @Query("SELECT DISTINCT p FROM Pet p LEFT JOIN FETCH p.appointments ORDER BY p.name ASC, p.id ASC")
    List<Pet> findAllWithAppointments();

    @Query("SELECT p FROM Pet p LEFT JOIN FETCH p.appointments WHERE p.id = :id")
    Optional<Pet> findByIdWithAppointments(@Param("id") String id);

    boolean existsByIdIgnoreCase(String id);

    @Query("""
            SELECT DISTINCT p FROM Pet p
            LEFT JOIN FETCH p.appointments
            WHERE (:species IS NULL OR LOWER(p.species) = LOWER(:species))
              AND (:search IS NULL
                   OR LOWER(p.id) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(p.ownerName) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(COALESCE(p.breed, '')) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(p.species) LIKE LOWER(CONCAT('%', :search, '%')))
            ORDER BY p.name ASC, p.id ASC
            """)
    List<Pet> searchWithAppointments(@Param("search") String search, @Param("species") String species);
}
