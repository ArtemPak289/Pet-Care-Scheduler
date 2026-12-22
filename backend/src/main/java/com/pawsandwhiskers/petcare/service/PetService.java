package com.pawsandwhiskers.petcare.service;

import com.pawsandwhiskers.petcare.dto.PetDetailResponse;
import com.pawsandwhiskers.petcare.dto.PetRequest;
import com.pawsandwhiskers.petcare.dto.PetSummaryResponse;
import com.pawsandwhiskers.petcare.dto.PetUpdateRequest;
import com.pawsandwhiskers.petcare.exception.DuplicateResourceException;
import com.pawsandwhiskers.petcare.exception.ResourceNotFoundException;
import com.pawsandwhiskers.petcare.model.Pet;
import com.pawsandwhiskers.petcare.repository.PetRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class PetService {

    private static final Pattern GENERATED_ID_PATTERN = Pattern.compile("^PET-(\\d+)$", Pattern.CASE_INSENSITIVE);

    private final PetRepository petRepository;
    private final Clock clock;

    public PetService(PetRepository petRepository, Clock clock) {
        this.petRepository = petRepository;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public List<PetSummaryResponse> listPets(String search, String species) {
        String normalizedSearch = normalizeFilter(search);
        String normalizedSpecies = normalizeFilter(species);
        if ("all".equalsIgnoreCase(normalizedSpecies)) {
            normalizedSpecies = null;
        }

        LocalDateTime now = LocalDateTime.now(clock);
        return petRepository.searchWithAppointments(normalizedSearch, normalizedSpecies).stream()
                .map(pet -> PetCareMapper.toPetSummary(pet, now))
                .toList();
    }

    @Transactional(readOnly = true)
    public PetDetailResponse getPet(String id) {
        Pet pet = findPetWithAppointmentsOrThrow(id);
        return PetCareMapper.toPetDetail(pet, LocalDateTime.now(clock));
    }

    @Transactional
    public PetDetailResponse registerPet(PetRequest request) {
        String petId = (request.id() == null || request.id().isBlank())
                ? generateNextPetId()
                : request.id().trim();

        if (petRepository.existsByIdIgnoreCase(petId)) {
            throw new DuplicateResourceException("A pet with ID '" + petId + "' is already registered.");
        }

        LocalDate registrationDate = request.registrationDate() != null
                ? request.registrationDate()
                : LocalDate.now(clock);

        if (registrationDate.isAfter(LocalDate.now(clock))) {
            throw new IllegalArgumentException("Registration date cannot be in the future.");
        }

        Pet pet = new Pet(
                petId,
                request.name(),
                request.species(),
                request.breed(),
                request.age(),
                request.ownerName(),
                request.contactInfo(),
                registrationDate,
                request.notes()
        );

        Pet saved = petRepository.save(pet);
        return PetCareMapper.toPetDetail(saved, LocalDateTime.now(clock));
    }

    @Transactional
    public PetDetailResponse updatePet(String id, PetUpdateRequest request) {
        Pet pet = findPetWithAppointmentsOrThrow(id);

        if (request.registrationDate().isAfter(LocalDate.now(clock))) {
            throw new IllegalArgumentException("Registration date cannot be in the future.");
        }

        pet.setName(request.name());
        pet.setSpecies(request.species());
        pet.setBreed(request.breed());
        pet.setAge(request.age());
        pet.setOwnerName(request.ownerName());
        pet.setContactInfo(request.contactInfo());
        pet.setRegistrationDate(request.registrationDate());
        pet.setNotes(request.notes());

        Pet saved = petRepository.save(pet);
        return PetCareMapper.toPetDetail(saved, LocalDateTime.now(clock));
    }

    @Transactional
    public void deletePet(String id) {
        Pet pet = petRepository.findById(id.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Pet with ID '" + id + "' was not found."));
        petRepository.delete(pet);
    }

    private Pet findPetWithAppointmentsOrThrow(String id) {
        String trimmed = id.trim();
        return petRepository.findByIdWithAppointments(trimmed)
                .orElseThrow(() -> new ResourceNotFoundException("Pet with ID '" + trimmed + "' was not found."));
    }

    private String generateNextPetId() {
        int maxNumber = petRepository.findAll().stream()
                .map(Pet::getId)
                .map(GENERATED_ID_PATTERN::matcher)
                .filter(Matcher::matches)
                .mapToInt(m -> Integer.parseInt(m.group(1)))
                .max()
                .orElse(0);

        int next = maxNumber + 1;
        String candidate = String.format("PET-%03d", next);
        while (petRepository.existsByIdIgnoreCase(candidate)) {
            next++;
            candidate = String.format("PET-%03d", next);
        }
        return candidate;
    }

    private String normalizeFilter(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }
}
