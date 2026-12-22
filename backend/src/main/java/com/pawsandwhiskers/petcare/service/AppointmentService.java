package com.pawsandwhiskers.petcare.service;

import com.pawsandwhiskers.petcare.dto.AppointmentRequest;
import com.pawsandwhiskers.petcare.dto.AppointmentResponse;
import com.pawsandwhiskers.petcare.dto.AppointmentUpdateRequest;
import com.pawsandwhiskers.petcare.exception.ResourceNotFoundException;
import com.pawsandwhiskers.petcare.model.Appointment;
import com.pawsandwhiskers.petcare.model.AppointmentStatus;
import com.pawsandwhiskers.petcare.model.AppointmentType;
import com.pawsandwhiskers.petcare.model.Pet;
import com.pawsandwhiskers.petcare.repository.AppointmentRepository;
import com.pawsandwhiskers.petcare.repository.PetRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Stream;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final PetRepository petRepository;
    private final Clock clock;

    public AppointmentService(
            AppointmentRepository appointmentRepository,
            PetRepository petRepository,
            Clock clock
    ) {
        this.appointmentRepository = appointmentRepository;
        this.petRepository = petRepository;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponse> listAppointments(
            String petId,
            String scope,
            AppointmentType type,
            AppointmentStatus status,
            LocalDateTime from,
            LocalDateTime to
    ) {
        if (from != null && to != null && from.isAfter(to)) {
            throw new IllegalArgumentException("'from' date cannot be after 'to' date.");
        }

        String normalizedScope = (scope == null || scope.isBlank()) ? "all" : scope.trim().toLowerCase();
        if (!List.of("all", "upcoming", "past").contains(normalizedScope)) {
            throw new IllegalArgumentException("Invalid scope '" + scope + "'. Allowed values: all, upcoming, past.");
        }

        List<Appointment> base = (petId == null || petId.isBlank())
                ? appointmentRepository.findAllWithPet()
                : appointmentRepository.findByPetIdWithPet(petId.trim());

        LocalDateTime now = LocalDateTime.now(clock);

        Stream<Appointment> stream = base.stream();
        if ("upcoming".equals(normalizedScope)) {
            stream = stream.filter(a -> !a.getDateTime().isBefore(now));
        } else if ("past".equals(normalizedScope)) {
            stream = stream.filter(a -> a.getDateTime().isBefore(now));
        }

        if (type != null) {
            stream = stream.filter(a -> a.getType() == type);
        }
        if (status != null) {
            stream = stream.filter(a -> a.getStatus() == status);
        }
        if (from != null) {
            stream = stream.filter(a -> !a.getDateTime().isBefore(from));
        }
        if (to != null) {
            stream = stream.filter(a -> !a.getDateTime().isAfter(to));
        }

        Comparator<Appointment> comparator = "upcoming".equals(normalizedScope)
                ? Comparator.comparing(Appointment::getDateTime)
                : Comparator.comparing(Appointment::getDateTime).reversed();

        return stream.sorted(comparator)
                .map(PetCareMapper::toAppointmentResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public AppointmentResponse getAppointment(Long id) {
        return PetCareMapper.toAppointmentResponse(findWithPetOrThrow(id));
    }

    @Transactional
    public AppointmentResponse scheduleAppointment(String petId, AppointmentRequest request) {
        String trimmedPetId = petId.trim();
        Pet pet = petRepository.findById(trimmedPetId)
                .orElseThrow(() -> new ResourceNotFoundException("Pet with ID '" + trimmedPetId + "' was not found."));

        AppointmentStatus status = request.status() != null
                ? request.status()
                : AppointmentStatus.SCHEDULED;

        Appointment appointment = new Appointment(
                request.type(),
                status,
                request.dateTime(),
                request.notes()
        );
        pet.addAppointment(appointment);
        Appointment saved = appointmentRepository.save(appointment);
        return PetCareMapper.toAppointmentResponse(saved);
    }

    @Transactional
    public AppointmentResponse updateAppointment(Long id, AppointmentUpdateRequest request) {
        Appointment appointment = findWithPetOrThrow(id);
        appointment.setType(request.type());
        appointment.setDateTime(request.dateTime());
        appointment.setNotes(request.notes());
        appointment.setStatus(request.status());
        Appointment saved = appointmentRepository.save(appointment);
        return PetCareMapper.toAppointmentResponse(saved);
    }

    @Transactional
    public AppointmentResponse updateStatus(Long id, AppointmentStatus status) {
        Appointment appointment = findWithPetOrThrow(id);
        appointment.setStatus(status);
        Appointment saved = appointmentRepository.save(appointment);
        return PetCareMapper.toAppointmentResponse(saved);
    }

    @Transactional
    public void deleteAppointment(Long id) {
        Appointment appointment = findWithPetOrThrow(id);
        appointment.getPet().removeAppointment(appointment);
        appointmentRepository.delete(appointment);
    }

    private Appointment findWithPetOrThrow(Long id) {
        return appointmentRepository.findByIdWithPet(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment with ID '" + id + "' was not found."));
    }
}
