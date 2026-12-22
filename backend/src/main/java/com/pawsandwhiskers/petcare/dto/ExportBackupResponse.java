package com.pawsandwhiskers.petcare.dto;

import java.time.LocalDateTime;
import java.util.List;

public record ExportBackupResponse(
        LocalDateTime exportedAt,
        String version,
        int petCount,
        int appointmentCount,
        List<PetDetailResponse> pets
) {
}
