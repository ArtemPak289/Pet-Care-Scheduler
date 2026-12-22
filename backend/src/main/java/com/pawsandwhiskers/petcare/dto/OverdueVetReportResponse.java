package com.pawsandwhiskers.petcare.dto;

import java.time.LocalDateTime;
import java.util.List;

public record OverdueVetReportResponse(
        int thresholdMonths,
        LocalDateTime generatedAt,
        int totalCount,
        List<OverdueVetPetItem> items
) {
}
