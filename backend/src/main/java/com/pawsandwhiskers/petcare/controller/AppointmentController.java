package com.pawsandwhiskers.petcare.controller;

import com.pawsandwhiskers.petcare.dto.*;
import com.pawsandwhiskers.petcare.model.AppointmentStatus;
import com.pawsandwhiskers.petcare.model.AppointmentType;
import com.pawsandwhiskers.petcare.service.AppointmentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/v1")
@Tag(name = "Appointments", description = "Schedule, filter, update, and track pet appointments")
public class AppointmentController {

    private final AppointmentService appointmentService;

    public AppointmentController(AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    @GetMapping("/appointments")
    @Operation(summary = "List appointments with optional filters (petId, scope, type, status, from, to)")
    public List<AppointmentResponse> listAppointments(
            @RequestParam(required = false) String petId,
            @RequestParam(required = false, defaultValue = "all") String scope,
            @RequestParam(required = false) AppointmentType type,
            @RequestParam(required = false) AppointmentStatus status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime to
    ) {
        return appointmentService.listAppointments(petId, scope, type, status, from, to);
    }

    @GetMapping("/appointments/{id}")
    @Operation(summary = "Get a single appointment by ID")
    public AppointmentResponse getAppointment(@PathVariable Long id) {
        return appointmentService.getAppointment(id);
    }

    @PostMapping("/pets/{petId}/appointments")
    @Operation(summary = "Schedule an appointment for a specific pet")
    public ResponseEntity<AppointmentResponse> scheduleAppointment(
            @PathVariable String petId,
            @Valid @RequestBody AppointmentRequest request
    ) {
        AppointmentResponse created = appointmentService.scheduleAppointment(petId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/appointments/{id}")
    @Operation(summary = "Update an appointment's details")
    public AppointmentResponse updateAppointment(
            @PathVariable Long id,
            @Valid @RequestBody AppointmentUpdateRequest request
    ) {
        return appointmentService.updateAppointment(id, request);
    }

    @PatchMapping("/appointments/{id}/status")
    @Operation(summary = "Update only an appointment's status")
    public AppointmentResponse updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody AppointmentStatusUpdateRequest request
    ) {
        return appointmentService.updateStatus(id, request.status());
    }

    @DeleteMapping("/appointments/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete an appointment")
    public void deleteAppointment(@PathVariable Long id) {
        appointmentService.deleteAppointment(id);
    }
}
