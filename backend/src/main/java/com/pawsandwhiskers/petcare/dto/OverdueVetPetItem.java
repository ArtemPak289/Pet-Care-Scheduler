package com.pawsandwhiskers.petcare.dto;

import java.time.LocalDateTime;

public record OverdueVetPetItem(
        String petId,
        String petName,
        String species,
        String breed,
        String ownerName,
        String contactInfo,
        LocalDateTime lastVetVisitDateTime,
        Long daysSinceLastVetVisit,
        LocalDateTime nextScheduledVetVisitDateTime
) {
}
