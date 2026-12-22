package com.pawsandwhiskers.petcare.service;

import com.pawsandwhiskers.petcare.dto.AppointmentResponse;
import com.pawsandwhiskers.petcare.dto.OverdueVetPetItem;
import com.pawsandwhiskers.petcare.dto.PetDetailResponse;
import com.pawsandwhiskers.petcare.dto.PetSummaryResponse;
import com.pawsandwhiskers.petcare.model.Appointment;
import com.pawsandwhiskers.petcare.model.AppointmentStatus;
import com.pawsandwhiskers.petcare.model.AppointmentType;
import com.pawsandwhiskers.petcare.model.Pet;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

public final class PetCareMapper {

    public static final int DEFAULT_OVERDUE_MONTHS = 6;

    private PetCareMapper() {
    }

    public static AppointmentResponse toAppointmentResponse(Appointment appointment) {
        Pet pet = appointment.getPet();
        return new AppointmentResponse(
                appointment.getId(),
                pet.getId(),
                pet.getName(),
                pet.getSpecies(),
                appointment.getType(),
                appointment.getType().getLabel(),
                appointment.getStatus(),
                appointment.getStatus().getLabel(),
                appointment.getDateTime(),
                appointment.getNotes()
        );
    }

    public static PetSummaryResponse toPetSummary(Pet pet, LocalDateTime now) {
        List<Appointment> appointments = pet.getAppointments();
        Optional<Appointment> nextAppt = appointments.stream()
                .filter(a -> a.getStatus() == AppointmentStatus.SCHEDULED)
                .filter(a -> !a.getDateTime().isBefore(now))
                .min(Comparator.comparing(Appointment::getDateTime));

        LocalDateTime lastVetVisit = findLastVetVisit(pet, now);
        boolean overdue = isOverdueForVet(lastVetVisit, now, DEFAULT_OVERDUE_MONTHS);

        return new PetSummaryResponse(
                pet.getId(),
                pet.getName(),
                pet.getSpecies(),
                pet.getBreed(),
                pet.getAge(),
                pet.getOwnerName(),
                pet.getContactInfo(),
                pet.getRegistrationDate(),
                pet.getNotes(),
                appointments.size(),
                nextAppt.map(Appointment::getDateTime).orElse(null),
                nextAppt.map(Appointment::getType).orElse(null),
                lastVetVisit,
                overdue
        );
    }

    public static PetDetailResponse toPetDetail(Pet pet, LocalDateTime now) {
        LocalDateTime lastVetVisit = findLastVetVisit(pet, now);
        boolean overdue = isOverdueForVet(lastVetVisit, now, DEFAULT_OVERDUE_MONTHS);

        List<AppointmentResponse> sortedAppointments = pet.getAppointments().stream()
                .sorted(Comparator.comparing(Appointment::getDateTime).reversed())
                .map(PetCareMapper::toAppointmentResponse)
                .toList();

        return new PetDetailResponse(
                pet.getId(),
                pet.getName(),
                pet.getSpecies(),
                pet.getBreed(),
                pet.getAge(),
                pet.getOwnerName(),
                pet.getContactInfo(),
                pet.getRegistrationDate(),
                pet.getNotes(),
                lastVetVisit,
                overdue,
                sortedAppointments
        );
    }

    public static OverdueVetPetItem toOverdueVetItem(Pet pet, LocalDateTime now, LocalDateTime lastVetVisit) {
        Long daysSince = lastVetVisit == null
                ? null
                : Math.max(0L, ChronoUnit.DAYS.between(lastVetVisit.toLocalDate(), now.toLocalDate()));

        LocalDateTime nextScheduledVet = pet.getAppointments().stream()
                .filter(a -> a.getType() == AppointmentType.VET_VISIT)
                .filter(a -> a.getStatus() == AppointmentStatus.SCHEDULED)
                .filter(a -> a.getDateTime().isAfter(now))
                .map(Appointment::getDateTime)
                .min(LocalDateTime::compareTo)
                .orElse(null);

        return new OverdueVetPetItem(
                pet.getId(),
                pet.getName(),
                pet.getSpecies(),
                pet.getBreed(),
                pet.getOwnerName(),
                pet.getContactInfo(),
                lastVetVisit,
                daysSince,
                nextScheduledVet
        );
    }

    public static LocalDateTime findLastVetVisit(Pet pet, LocalDateTime now) {
        return pet.getAppointments().stream()
                .filter(a -> a.getType() == AppointmentType.VET_VISIT)
                .filter(a -> a.getStatus() != AppointmentStatus.CANCELLED)
                .filter(a -> !a.getDateTime().isAfter(now))
                .map(Appointment::getDateTime)
                .max(LocalDateTime::compareTo)
                .orElse(null);
    }

    public static boolean isOverdueForVet(LocalDateTime lastVetVisit, LocalDateTime now, int thresholdMonths) {
        if (lastVetVisit == null) {
            return true;
        }
        return lastVetVisit.isBefore(now.minusMonths(thresholdMonths));
    }
}
