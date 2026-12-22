package com.pawsandwhiskers.petcare.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.pawsandwhiskers.petcare.repository.PetRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class PetCareApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private PetRepository petRepository;

    @BeforeEach
    void cleanDb() {
        petRepository.deleteAll();
    }

    @Test
    void rootInfoAndMissingResourceReturnCleanResponses() throws Exception {
        mockMvc.perform(get("/"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.webApp").value("http://localhost:5173"));

        mockMvc.perform(get("/favicon.ico"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void fullPetAndAppointmentLifecycleWorksEndToEnd() throws Exception {
        String today = LocalDate.now().toString();

        // 1. Register pet with custom ID
        mockMvc.perform(post("/api/v1/pets")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "id": "DOG-100",
                                  "name": "Buddy",
                                  "species": "Dog",
                                  "breed": "Labrador",
                                  "age": 4,
                                  "ownerName": "Alex Rivera",
                                  "contactInfo": "alex@example.com",
                                  "registrationDate": "%s",
                                  "notes": "Loves peanut butter"
                                }
                                """.formatted(today)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value("DOG-100"))
                .andExpect(jsonPath("$.name").value("Buddy"))
                .andExpect(jsonPath("$.overdueForVet").value(true));

        // 2. Duplicate ID (case-insensitive) returns 409 Conflict
        mockMvc.perform(post("/api/v1/pets")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "id": "dog-100",
                                  "name": "Clone",
                                  "species": "Dog",
                                  "age": 2,
                                  "ownerName": "Sam",
                                  "contactInfo": "555-0000"
                                }
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message", containsString("already registered")));

        // 3. Invalid payload returns 400 with fieldErrors
        mockMvc.perform(post("/api/v1/pets")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": " ",
                                  "species": "Dog",
                                  "age": -3,
                                  "ownerName": "",
                                  "contactInfo": "555-0000"
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.name").exists())
                .andExpect(jsonPath("$.fieldErrors.age").exists())
                .andExpect(jsonPath("$.fieldErrors.ownerName").exists());

        // 4. Register second pet without ID (auto-generated PET-001)
        mockMvc.perform(post("/api/v1/pets")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Mittens",
                                  "species": "Cat",
                                  "breed": "Ragdoll",
                                  "age": 3,
                                  "ownerName": "Chloe Park",
                                  "contactInfo": "555-0199"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value("PET-001"));

        // 5. Schedule appointments: recent vet visit for Buddy, upcoming grooming for Mittens
        String twoMonthsAgo = LocalDateTime.now().minusMonths(2).format(DateTimeFormatter.ISO_LOCAL_DATE_TIME);
        String inThreeDays = LocalDateTime.now().plusDays(3).format(DateTimeFormatter.ISO_LOCAL_DATE_TIME);

        MvcResult apptResult = mockMvc.perform(post("/api/v1/pets/DOG-100/appointments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "type": "VET_VISIT",
                                  "status": "COMPLETED",
                                  "dateTime": "%s",
                                  "notes": "Annual exam passed"
                                }
                                """.formatted(twoMonthsAgo)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.petId").value("DOG-100"))
                .andExpect(jsonPath("$.typeLabel").value("Vet Visit"))
                .andReturn();

        JsonNode createdAppt = objectMapper.readTree(apptResult.getResponse().getContentAsString());
        long apptId = createdAppt.get("id").asLong();

        mockMvc.perform(post("/api/v1/pets/PET-001/appointments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "type": "GROOMING",
                                  "dateTime": "%s",
                                  "notes": "Trim claws"
                                }
                                """.formatted(inThreeDays)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("SCHEDULED"));

        // 6. Search pets and verify overdue report
        mockMvc.perform(get("/api/v1/pets").param("species", "Dog").param("search", "bud"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].overdueForVet").value(false));

        mockMvc.perform(get("/api/v1/reports/overdue-vet").param("months", "6"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalCount").value(1))
                .andExpect(jsonPath("$.items[0].petId").value("PET-001"));

        mockMvc.perform(get("/api/v1/reports/upcoming").param("days", "7"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalCount").value(1))
                .andExpect(jsonPath("$.items[0].petId").value("PET-001"));

        mockMvc.perform(get("/api/v1/reports/dashboard"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalPets").value(2))
                .andExpect(jsonPath("$.upcomingNext7DaysCount").value(1))
                .andExpect(jsonPath("$.overdueVetCount").value(1));

        // 7. Patch appointment status & invalid date range check
        mockMvc.perform(patch("/api/v1/appointments/{id}/status", apptId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "status": "CANCELLED" }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));

        mockMvc.perform(get("/api/v1/appointments")
                        .param("from", "2026-12-31T00:00:00")
                        .param("to", "2026-01-01T00:00:00"))
                .andExpect(status().isBadRequest());

        // 8. Export backup JSON
        mockMvc.perform(get("/api/v1/export/json"))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Disposition", containsString("attachment; filename=\"petcare-backup-")))
                .andExpect(jsonPath("$.petCount").value(2))
                .andExpect(jsonPath("$.appointmentCount").value(2));

        // 9. Delete pet cascades appointments and returns 404 afterward
        mockMvc.perform(delete("/api/v1/pets/DOG-100"))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/pets/DOG-100"))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/v1/appointments/{id}", apptId))
                .andExpect(status().isNotFound());
    }
}
