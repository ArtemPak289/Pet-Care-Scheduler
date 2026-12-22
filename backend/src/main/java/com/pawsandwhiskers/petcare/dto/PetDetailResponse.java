package com.pawsandwhiskers.petcare.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record PetDetailResponse(
        String id,
        String name,
        String species,
        String breed,
        int age,
        String ownerName,
        String contactInfo,
        LocalDate registrationDate,
        String notes,
        LocalDateTime lastVetVisitDateTime,
        boolean overdueForVet,
        List<AppointmentResponse> appointments
) {
}
