package com.pawsandwhiskers.petcare.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record PetRequest(
        @Size(max = 32, message = "Pet ID must be at most 32 characters")
        @Pattern(regexp = "^$|^[A-Za-z0-9_-]+$", message = "Pet ID may only contain letters, numbers, hyphens, and underscores")
        String id,

        @NotBlank(message = "Pet name is required")
        @Size(max = 80, message = "Pet name must be at most 80 characters")
        String name,

        @NotBlank(message = "Species is required")
        @Size(max = 40, message = "Species must be at most 40 characters")
        String species,

        @Size(max = 80, message = "Breed must be at most 80 characters")
        String breed,

        @NotNull(message = "Age is required")
        @Min(value = 0, message = "Age cannot be negative")
        @Max(value = 100, message = "Age must be 100 or less")
        Integer age,

        @NotBlank(message = "Owner name is required")
        @Size(max = 100, message = "Owner name must be at most 100 characters")
        String ownerName,

        @NotBlank(message = "Contact info is required")
        @Size(max = 120, message = "Contact info must be at most 120 characters")
        String contactInfo,

        @PastOrPresent(message = "Registration date cannot be in the future")
        LocalDate registrationDate,

        @Size(max = 500, message = "Notes must be at most 500 characters")
        String notes
) {
}
