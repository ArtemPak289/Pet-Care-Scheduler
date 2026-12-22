package com.pawsandwhiskers.petcare.model;

import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;

class ModelValidationTest {

    @Test
    void petEnforcesValidationAndUnmodifiableAppointments() {
        Pet pet = new Pet("PET-010", "  Biscuit ", "Dog", "  ", 3, "Alice", "555-0100", LocalDate.of(2025, 1, 10), "  calm  ");
        assertEquals("PET-010", pet.getId());
        assertEquals("Biscuit", pet.getName());
        assertNull(pet.getBreed());
        assertEquals("calm", pet.getNotes());

        assertThrows(IllegalArgumentException.class, () -> pet.setAge(-1));
        assertThrows(IllegalArgumentException.class, () -> pet.setName("   "));
        assertThrows(IllegalArgumentException.class, () -> pet.setContactInfo(""));
        assertThrows(IllegalArgumentException.class, () -> pet.setRegistrationDate(null));

        Appointment appt = new Appointment(AppointmentType.VET_VISIT, null, LocalDateTime.of(2026, 1, 10, 9, 0), "");
        assertEquals(AppointmentStatus.SCHEDULED, appt.getStatus());
        assertNull(appt.getNotes());

        pet.addAppointment(appt);
        assertEquals(1, pet.getAppointments().size());
        assertSame(pet, appt.getPet());
        assertThrows(UnsupportedOperationException.class, () -> pet.getAppointments().clear());

        pet.removeAppointment(appt);
        assertEquals(0, pet.getAppointments().size());
        assertNull(appt.getPet());
    }

    @Test
    void appointmentRejectsNullTypeOrDateTime() {
        assertThrows(IllegalArgumentException.class,
                () -> new Appointment(null, AppointmentStatus.SCHEDULED, LocalDateTime.now(), null));
        assertThrows(IllegalArgumentException.class,
                () -> new Appointment(AppointmentType.GROOMING, AppointmentStatus.SCHEDULED, null, null));
    }
}
