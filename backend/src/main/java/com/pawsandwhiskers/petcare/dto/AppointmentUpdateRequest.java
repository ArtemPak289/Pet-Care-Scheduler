package com.pawsandwhiskers.petcare.dto;

import com.pawsandwhiskers.petcare.model.AppointmentStatus;
import com.pawsandwhiskers.petcare.model.AppointmentType;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

public record AppointmentUpdateRequest(
        @NotNull(message = "Appointment type is required")
        AppointmentType type,

        @NotNull(message = "Appointment date and time is required")
        LocalDateTime dateTime,

        @Size(max = 500, message = "Notes must be at most 500 characters")
        String notes,

        @NotNull(message = "Appointment status is required")
        AppointmentStatus status
) {
}
