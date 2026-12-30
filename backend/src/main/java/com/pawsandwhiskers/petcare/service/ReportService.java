package com.pawsandwhiskers.petcare.service;

import com.pawsandwhiskers.petcare.dto.*;
import com.pawsandwhiskers.petcare.model.Appointment;
import com.pawsandwhiskers.petcare.model.AppointmentStatus;
import com.pawsandwhiskers.petcare.model.Pet;
import com.pawsandwhiskers.petcare.repository.AppointmentRepository;
import com.pawsandwhiskers.petcare.repository.PetRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ReportService {

    private final PetRepository petRepository;
    private final AppointmentRepository appointments;
    private final Clock clock;

    public ReportService(PetRepository petRepository, AppointmentRepository appointments, Clock clock) {
        this.petRepository = petRepository;
        this.appointments = appointments;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public UpcomingAppointmentReportResponse getUpcomingReport(int windowDays) {
        if (windowDays < 1 || windowDays > 365) {
            throw new IllegalArgumentException("Window days must be between 1 and 365.");
        }
        LocalDateTime now = LocalDateTime.now(clock);
        LocalDateTime end = now.plusDays(windowDays);

        List<AppointmentResponse> items = appointments.findInWindow(AppointmentStatus.SCHEDULED, now, end)
                .stream().map(PetCareMapper::toAppointmentResponse).toList();
        return new UpcomingAppointmentReportResponse(windowDays, now, items.size(), items);
    }

    @Transactional(readOnly = true)
    public OverdueVetReportResponse getOverdueVetReport(int thresholdMonths) {
        if (thresholdMonths < 1 || thresholdMonths > 60) {
            throw new IllegalArgumentException("Threshold months must be between 1 and 60.");
        }
        LocalDateTime now = LocalDateTime.now(clock);
        List<Pet> pets = petRepository.findAllWithAppointments();
        List<OverdueVetPetItem> items = computeOverdueVet(pets, now, thresholdMonths);
        return new OverdueVetReportResponse(thresholdMonths, now, items.size(), items);
    }

    @Transactional(readOnly = true)
    public DashboardReportResponse getDashboard() {
        LocalDateTime now = LocalDateTime.now(clock);
        LocalDateTime nextWeek = now.plusDays(7);
        YearMonth currentMonth = YearMonth.from(now);

        List<Pet> pets = petRepository.findAllWithAppointments();
        List<AppointmentResponse> upcoming = computeUpcoming(pets, now, nextWeek);
        List<OverdueVetPetItem> overdue = computeOverdueVet(pets, now, PetCareMapper.DEFAULT_OVERDUE_MONTHS);

        long totalAppointments = pets.stream()
                .mapToLong(p -> p.getAppointments().size())
                .sum();

        long completedThisMonth = pets.stream()
                .flatMap(p -> p.getAppointments().stream())
                .filter(a -> a.getStatus() == AppointmentStatus.COMPLETED)
                .filter(a -> YearMonth.from(a.getDateTime()).equals(currentMonth))
                .count();

        List<SpeciesCountItem> speciesBreakdown = pets.stream()
                .collect(Collectors.groupingBy(Pet::getSpecies, Collectors.counting()))
                .entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed()
                        .thenComparing(Map.Entry.comparingByKey()))
                .map(e -> new SpeciesCountItem(e.getKey(), e.getValue()))
                .toList();

        return new DashboardReportResponse(
                pets.size(),
                upcoming.size(),
                overdue.size(),
                completedThisMonth,
                totalAppointments,
                speciesBreakdown,
                upcoming,
                overdue
        );
    }

    private List<AppointmentResponse> computeUpcoming(List<Pet> pets, LocalDateTime now, LocalDateTime end) {
        return pets.stream()
                .flatMap(p -> p.getAppointments().stream())
                .filter(a -> a.getStatus() == AppointmentStatus.SCHEDULED)
                .filter(a -> !a.getDateTime().isBefore(now) && !a.getDateTime().isAfter(end))
                .sorted(Comparator.comparing(Appointment::getDateTime))
                .map(PetCareMapper::toAppointmentResponse)
                .toList();
    }

    private List<OverdueVetPetItem> computeOverdueVet(List<Pet> pets, LocalDateTime now, int thresholdMonths) {
        return pets.stream()
                .map(pet -> {
                    LocalDateTime lastVet = PetCareMapper.findLastVetVisit(pet, now);
                    if (!PetCareMapper.isOverdueForVet(lastVet, now, thresholdMonths)) {
                        return null;
                    }
                    return PetCareMapper.toOverdueVetItem(pet, now, lastVet);
                })
                .filter(item -> item != null)
                .sorted(Comparator
                        .comparing(OverdueVetPetItem::lastVetVisitDateTime,
                                Comparator.nullsFirst(Comparator.naturalOrder()))
                        .thenComparing(OverdueVetPetItem::petName, String.CASE_INSENSITIVE_ORDER))
                .toList();
    }
}
