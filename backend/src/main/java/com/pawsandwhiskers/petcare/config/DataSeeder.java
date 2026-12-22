package com.pawsandwhiskers.petcare.config;

import com.pawsandwhiskers.petcare.model.Appointment;
import com.pawsandwhiskers.petcare.model.AppointmentStatus;
import com.pawsandwhiskers.petcare.model.AppointmentType;
import com.pawsandwhiskers.petcare.model.Pet;
import com.pawsandwhiskers.petcare.repository.PetRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Component
@Profile("!test")
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true", matchIfMissing = true)
public class DataSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final PetRepository petRepository;
    private final Clock clock;

    public DataSeeder(PetRepository petRepository, Clock clock) {
        this.petRepository = petRepository;
        this.clock = clock;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (petRepository.count() > 0) {
            return;
        }

        LocalDate today = LocalDate.now(clock);
        LocalDateTime now = LocalDateTime.now(clock).withSecond(0).withNano(0);

        Pet bella = new Pet(
                "PET-001", "Bella", "Dog", "Golden Retriever", 4,
                "Maya Lin", "maya.lin@example.com · (555) 204-8821",
                today.minusMonths(18), "Friendly with staff; allergic to chicken-based treats."
        );
        bella.addAppointment(new Appointment(
                AppointmentType.VET_VISIT, AppointmentStatus.COMPLETED,
                at(today.minusMonths(2), 10, 0), "Annual wellness panel looked healthy."
        ));
        bella.addAppointment(new Appointment(
                AppointmentType.GROOMING, AppointmentStatus.SCHEDULED,
                at(today.plusDays(2), 14, 30), "Full summer trim and nail clip."
        ));
        bella.addAppointment(new Appointment(
                AppointmentType.VACCINATION, AppointmentStatus.SCHEDULED,
                at(today.plusDays(19), 9, 15), "Rabies booster reminder."
        ));

        Pet milo = new Pet(
                "PET-002", "Milo", "Cat", "British Shorthair", 6,
                "Daniel Brooks", "d.brooks@example.com · (555) 391-4402",
                today.minusMonths(24), "Prefers top-loading carrier."
        );
        milo.addAppointment(new Appointment(
                AppointmentType.VET_VISIT, AppointmentStatus.COMPLETED,
                at(today.minusMonths(8), 11, 0), "Slightly elevated weight; recommended portion control."
        ));
        milo.addAppointment(new Appointment(
                AppointmentType.DENTAL, AppointmentStatus.COMPLETED,
                at(today.minusDays(5), 13, 0), "Routine plaque cleaning completed smoothly."
        ));
        milo.addAppointment(new Appointment(
                AppointmentType.VET_VISIT, AppointmentStatus.SCHEDULED,
                at(today.plusDays(4), 10, 30), "Follow-up weigh-in and overdue semi-annual exam."
        ));

        Pet clover = new Pet(
                "PET-003", "Clover", "Rabbit", "Holland Lop", 2,
                "Sofia Martinez", "sofia.m@example.com · (555) 617-9304",
                today.minusMonths(10), "Bring hay pouch for waiting room."
        );
        clover.addAppointment(new Appointment(
                AppointmentType.CHECKUP, AppointmentStatus.COMPLETED,
                at(today.minusMonths(1), 15, 0), "Teeth alignment and coat look great."
        ));
        clover.addAppointment(new Appointment(
                AppointmentType.VACCINATION, AppointmentStatus.SCHEDULED,
                at(today.plusDays(6), 11, 45), "Annual rabbit vaccination check."
        ));

        Pet atlas = new Pet(
                "PET-004", "Atlas", "Dog", "Australian Shepherd", 3,
                "Liam O'Connor", "liam.oc@example.com · (555) 882-1290",
                today.minusMonths(14), "High energy; quick hallway transitions recommended."
        );
        atlas.addAppointment(new Appointment(
                AppointmentType.VET_VISIT, AppointmentStatus.COMPLETED,
                at(today.minusMonths(9), 9, 30), "Cleared for agility training."
        ));
        atlas.addAppointment(new Appointment(
                AppointmentType.GROOMING, AppointmentStatus.CANCELLED,
                at(today.plusDays(3), 16, 0), "Owner requested reschedule for next month."
        ));
        atlas.addAppointment(new Appointment(
                AppointmentType.CHECKUP, AppointmentStatus.SCHEDULED,
                at(today.plusDays(1), 15, 0), "Paw pad inspection after trail hike."
        ));

        Pet luna = new Pet(
                "PET-005", "Luna", "Cat", "Siamese", 1,
                "Hannah Kim", "hannah.k@example.com · (555) 452-7716",
                today.minusMonths(4), "Adopted from Harbor Rescue; loves chin scratches."
        );
        luna.addAppointment(new Appointment(
                AppointmentType.VACCINATION, AppointmentStatus.COMPLETED,
                at(today.minusWeeks(6), 10, 0), "Completed kitten vaccine series."
        ));
        luna.addAppointment(new Appointment(
                AppointmentType.VET_VISIT, AppointmentStatus.SCHEDULED,
                at(today.plusDays(12), 13, 30), "First full vet exam."
        ));

        Pet kiwi = new Pet(
                "PET-006", "Kiwi", "Bird", "Cockatiel", 5,
                "Noah Patel", "noah.patel@example.com · (555) 730-5581",
                today.minusMonths(30), "Talkative in the mornings; prefers quiet exam room."
        );
        kiwi.addAppointment(new Appointment(
                AppointmentType.VET_VISIT, AppointmentStatus.COMPLETED,
                at(today.minusMonths(3), 12, 0), "Beak and wing trim checked; great appetite."
        ));
        kiwi.addAppointment(new Appointment(
                AppointmentType.CHECKUP, AppointmentStatus.SCHEDULED,
                now.plusHours(3).isAfter(at(today, 20, 0)) ? at(today.plusDays(1), 9, 30) : now.plusHours(3),
                "Quick feather conditioning review."
        ));

        petRepository.saveAll(List.of(bella, milo, clover, atlas, luna, kiwi));
        log.info("Seeded {} sample pets with appointments.", 6);
    }

    private LocalDateTime at(LocalDate date, int hour, int minute) {
        return LocalDateTime.of(date, LocalTime.of(hour, minute));
    }
}
