package com.pawsandwhiskers.petcare.service;

import com.pawsandwhiskers.petcare.dto.PetDetailResponse;
import com.pawsandwhiskers.petcare.dto.PetRequest;
import com.pawsandwhiskers.petcare.dto.PetUpdateRequest;
import com.pawsandwhiskers.petcare.exception.DuplicateResourceException;
import com.pawsandwhiskers.petcare.exception.ResourceNotFoundException;
import com.pawsandwhiskers.petcare.model.Pet;
import com.pawsandwhiskers.petcare.repository.PetRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PetServiceTest {

    @Mock
    private PetRepository petRepository;

    private PetService petService;
    private Clock fixedClock;

    @BeforeEach
    void setUp() {
        fixedClock = Clock.fixed(Instant.parse("2026-06-15T10:00:00Z"), ZoneOffset.UTC);
        petService = new PetService(petRepository, fixedClock);
    }

    @Test
    void registerPetAutoGeneratesSequentialIdWhenBlank() {
        Pet existing = new Pet("PET-004", "Max", "Dog", null, 2, "Sam", "555-1111", LocalDate.of(2025, 2, 1), null);
        when(petRepository.findAll()).thenReturn(List.of(existing));
        when(petRepository.existsByIdIgnoreCase("PET-005")).thenReturn(false);
        when(petRepository.save(any(Pet.class))).thenAnswer(inv -> inv.getArgument(0));

        PetRequest request = new PetRequest(
                "   ", "Nala", "Cat", "Tabby", 1, "Elena", "elena@example.com", null, "Indoor cat"
        );
        PetDetailResponse result = petService.registerPet(request);

        assertEquals("PET-005", result.id());
        assertEquals(LocalDate.of(2026, 6, 15), result.registrationDate());
        assertTrue(result.overdueForVet());
    }

    @Test
    void registerPetThrowsDuplicateExceptionIgnoreCase() {
        when(petRepository.existsByIdIgnoreCase("pet-001")).thenReturn(true);

        PetRequest request = new PetRequest(
                "pet-001", "Shadow", "Dog", null, 4, "Tom", "555-2222", LocalDate.of(2026, 1, 1), null
        );
        assertThrows(DuplicateResourceException.class, () -> petService.registerPet(request));
        verify(petRepository, never()).save(any());
    }

    @Test
    void registerPetRejectsFutureRegistrationDate() {
        when(petRepository.existsByIdIgnoreCase("PET-099")).thenReturn(false);

        PetRequest request = new PetRequest(
                "PET-099", "Pip", "Bird", null, 1, "Lee", "555-3333", LocalDate.of(2026, 6, 16), null
        );
        assertThrows(IllegalArgumentException.class, () -> petService.registerPet(request));
    }

    @Test
    void updatePetUpdatesAttributesWhileKeepingId() {
        Pet existing = new Pet("PET-007", "Olive", "Cat", "Mixed", 3, "Mia", "555-4444", LocalDate.of(2025, 3, 1), null);
        when(petRepository.findByIdWithAppointments("PET-007")).thenReturn(Optional.of(existing));
        when(petRepository.save(any(Pet.class))).thenAnswer(inv -> inv.getArgument(0));

        PetUpdateRequest update = new PetUpdateRequest(
                "Olive Jr", "Cat", "Calico", 4, "Mia Chen", "mia@example.com", LocalDate.of(2025, 3, 2), "Allergic to pollen"
        );
        PetDetailResponse result = petService.updatePet("PET-007", update);

        assertEquals("PET-007", result.id());
        assertEquals("Olive Jr", result.name());
        assertEquals("Calico", result.breed());
        assertEquals(4, result.age());
        assertEquals("Mia Chen", result.ownerName());
    }

    @Test
    void getPetThrowsNotFoundWhenMissing() {
        when(petRepository.findByIdWithAppointments("MISSING")).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> petService.getPet("MISSING"));
    }
}
