package com.pawsandwhiskers.petcare.dto;

import java.util.List;

public record DashboardReportResponse(
        long totalPets,
        long upcomingNext7DaysCount,
        long overdueVetCount,
        long completedThisMonthCount,
        long totalAppointmentsCount,
        List<SpeciesCountItem> speciesBreakdown,
        List<AppointmentResponse> upcomingAppointments,
        List<OverdueVetPetItem> overduePets
) {
}
