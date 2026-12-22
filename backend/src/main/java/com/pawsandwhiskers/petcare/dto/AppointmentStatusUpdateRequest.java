package com.pawsandwhiskers.petcare.dto;

import com.pawsandwhiskers.petcare.model.AppointmentStatus;
import jakarta.validation.constraints.NotNull;

public record AppointmentStatusUpdateRequest(
        @NotNull(message = "Appointment status is required")
        AppointmentStatus status
) {
}
