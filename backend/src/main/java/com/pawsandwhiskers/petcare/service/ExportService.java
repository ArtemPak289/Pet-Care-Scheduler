package com.pawsandwhiskers.petcare.service;

import com.pawsandwhiskers.petcare.dto.ExportBackupResponse;
import com.pawsandwhiskers.petcare.dto.PetDetailResponse;
import com.pawsandwhiskers.petcare.repository.PetRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class ExportService {

    private final PetRepository petRepository;
    private final Clock clock;

    public ExportService(PetRepository petRepository, Clock clock) {
        this.petRepository = petRepository;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public ExportBackupResponse buildJsonBackup() {
        LocalDateTime now = LocalDateTime.now(clock);
        List<PetDetailResponse> pets = petRepository.findAllWithAppointments().stream()
                .map(pet -> PetCareMapper.toPetDetail(pet, now))
                .toList();

        int appointmentCount = pets.stream()
                .mapToInt(p -> p.appointments().size())
                .sum();

        return new ExportBackupResponse(now, "1.0", pets.size(), appointmentCount, pets);
    }
}
