package com.pawsandwhiskers.petcare.dto;

import com.pawsandwhiskers.petcare.model.AppointmentType;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record PetSummaryResponse(
        String id,
        String name,
        String species,
        String breed,
        int age,
        String ownerName,
        String contactInfo,
        LocalDate registrationDate,
        String notes,
        int appointmentCount,
        LocalDateTime nextAppointmentDateTime,
        AppointmentType nextAppointmentType,
        LocalDateTime lastVetVisitDateTime,
        boolean overdueForVet
) {
}
