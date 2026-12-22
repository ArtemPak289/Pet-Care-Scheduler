package com.pawsandwhiskers.petcare.controller;

import com.pawsandwhiskers.petcare.dto.*;
import com.pawsandwhiskers.petcare.service.PetService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/pets")
@Tag(name = "Pets", description = "Register, search, update, and manage pets")
public class PetController {

    private final PetService petService;

    public PetController(PetService petService) {
        this.petService = petService;
    }

    @GetMapping
    @Operation(summary = "List registered pets with optional search and species filter")
    public List<PetSummaryResponse> listPets(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String species
    ) {
        return petService.listPets(search, species);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a single pet and all its appointments")
    public PetDetailResponse getPet(@PathVariable String id) {
        return petService.getPet(id);
    }

    @PostMapping
    @Operation(summary = "Register a new pet")
    public ResponseEntity<PetDetailResponse> registerPet(@Valid @RequestBody PetRequest request) {
        PetDetailResponse created = petService.registerPet(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an existing pet profile")
    public PetDetailResponse updatePet(
            @PathVariable String id,
            @Valid @RequestBody PetUpdateRequest request
    ) {
        return petService.updatePet(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a pet and all of its appointments")
    public void deletePet(@PathVariable String id) {
        petService.deletePet(id);
    }
}
