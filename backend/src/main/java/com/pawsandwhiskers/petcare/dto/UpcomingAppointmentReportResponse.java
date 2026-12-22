package com.pawsandwhiskers.petcare.dto;

import java.time.LocalDateTime;
import java.util.List;

public record UpcomingAppointmentReportResponse(
        int windowDays,
        LocalDateTime generatedAt,
        int totalCount,
        List<AppointmentResponse> items
) {
}
