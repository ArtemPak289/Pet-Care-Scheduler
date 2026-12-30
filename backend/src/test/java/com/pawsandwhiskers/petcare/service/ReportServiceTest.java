package com.pawsandwhiskers.petcare.service;

import com.pawsandwhiskers.petcare.dto.DashboardReportResponse;
import com.pawsandwhiskers.petcare.dto.OverdueVetReportResponse;
import com.pawsandwhiskers.petcare.dto.UpcomingAppointmentReportResponse;
import com.pawsandwhiskers.petcare.model.Appointment;
import com.pawsandwhiskers.petcare.model.AppointmentStatus;
import com.pawsandwhiskers.petcare.model.AppointmentType;
import com.pawsandwhiskers.petcare.model.Pet;
import com.pawsandwhiskers.petcare.repository.AppointmentRepository;
import com.pawsandwhiskers.petcare.repository.PetRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.*;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReportServiceTest {

    @Mock
    private PetRepository petRepository;

    @Mock
    private AppointmentRepository appointments;

    private ReportService reportService;
    private LocalDateTime now;

    @BeforeEach
    void setUp() {
        Clock fixedClock = Clock.fixed(Instant.parse("2026-06-15T10:00:00Z"), ZoneOffset.UTC);
        now = LocalDateTime.now(fixedClock);
        reportService = new ReportService(petRepository, appointments, fixedClock);
    }

    @Test
    void upcomingAndOverdueReportsApplyDateAndStatusRulesAccurately() {
        // Pet 1: Recent vet visit (2 months ago), scheduled grooming in 3 days, cancelled visit in 2 days
        Pet healthy = new Pet("PET-001", "Healthy", "Dog", "Beagle", 4, "A", "555-1", LocalDate.of(2024, 1, 1), null);
        healthy.addAppointment(new Appointment(AppointmentType.VET_VISIT, AppointmentStatus.COMPLETED, now.minusMonths(2), null));
        healthy.addAppointment(new Appointment(AppointmentType.GROOMING, AppointmentStatus.SCHEDULED, now.plusDays(3), null));
        healthy.addAppointment(new Appointment(AppointmentType.CHECKUP, AppointmentStatus.CANCELLED, now.plusDays(2), null));
        healthy.addAppointment(new Appointment(AppointmentType.VACCINATION, AppointmentStatus.SCHEDULED, now.plusDays(12), null));
        healthy.addAppointment(new Appointment(AppointmentType.DENTAL, AppointmentStatus.COMPLETED, now.minusDays(4), null));

        // Pet 2: Old vet visit (8 months ago) + future scheduled vet visit in 5 days -> still overdue until visit happens
        Pet overdue = new Pet("PET-002", "OldVisit", "Cat", "Tabby", 7, "B", "555-2", LocalDate.of(2023, 1, 1), null);
        overdue.addAppointment(new Appointment(AppointmentType.VET_VISIT, AppointmentStatus.COMPLETED, now.minusMonths(8), null));
        overdue.addAppointment(new Appointment(AppointmentType.VET_VISIT, AppointmentStatus.SCHEDULED, now.plusDays(5), null));

        // Pet 3: Only cancelled vet visit within last 6 months -> still overdue (never visited)
        Pet neverVisited = new Pet("PET-003", "Never", "Dog", "Pug", 2, "C", "555-3", LocalDate.of(2025, 1, 1), null);
        neverVisited.addAppointment(new Appointment(AppointmentType.VET_VISIT, AppointmentStatus.CANCELLED, now.minusMonths(1), null));

        when(petRepository.findAllWithAppointments()).thenReturn(List.of(healthy, overdue, neverVisited));

        when(appointments.findInWindow(AppointmentStatus.SCHEDULED, now, now.plusDays(7)))
                .thenReturn(List.of(healthy.getAppointments().get(1), overdue.getAppointments().get(1)));
        UpcomingAppointmentReportResponse upcoming = reportService.getUpcomingReport(7);
        assertEquals(2, upcoming.totalCount());
        assertEquals("Healthy", upcoming.items().get(0).petName());
        assertEquals("OldVisit", upcoming.items().get(1).petName());

        OverdueVetReportResponse overdueReport = reportService.getOverdueVetReport(6);
        assertEquals(2, overdueReport.totalCount());
        // Never visited comes first (null lastVetVisit)
        assertEquals("Never", overdueReport.items().get(0).petName());
        assertNull(overdueReport.items().get(0).lastVetVisitDateTime());
        assertNull(overdueReport.items().get(0).daysSinceLastVetVisit());

        assertEquals("OldVisit", overdueReport.items().get(1).petName());
        assertNotNull(overdueReport.items().get(1).nextScheduledVetVisitDateTime());
        assertTrue(overdueReport.items().get(1).daysSinceLastVetVisit() >= 240);

        DashboardReportResponse dashboard = reportService.getDashboard();
        assertEquals(3, dashboard.totalPets());
        assertEquals(2, dashboard.upcomingNext7DaysCount());
        assertEquals(2, dashboard.overdueVetCount());
        assertEquals(1, dashboard.completedThisMonthCount());
        assertEquals(8, dashboard.totalAppointmentsCount());
        assertEquals("Dog", dashboard.speciesBreakdown().get(0).species());
        assertEquals(2, dashboard.speciesBreakdown().get(0).count());
    }

    @Test
    void reportsValidateParameterBounds() {
        assertThrows(IllegalArgumentException.class, () -> reportService.getUpcomingReport(0));
        assertThrows(IllegalArgumentException.class, () -> reportService.getUpcomingReport(400));
        assertThrows(IllegalArgumentException.class, () -> reportService.getOverdueVetReport(0));
        assertThrows(IllegalArgumentException.class, () -> reportService.getOverdueVetReport(61));
    }
}
