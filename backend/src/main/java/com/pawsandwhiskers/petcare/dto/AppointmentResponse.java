package com.pawsandwhiskers.petcare.dto;

import com.pawsandwhiskers.petcare.model.AppointmentStatus;
import com.pawsandwhiskers.petcare.model.AppointmentType;
import java.time.LocalDateTime;

public record AppointmentResponse(
        Long id,
        String petId,
        String petName,
        String petSpecies,
        AppointmentType type,
        String typeLabel,
        AppointmentStatus status,
        String statusLabel,
        LocalDateTime dateTime,
        String notes
) {
}
