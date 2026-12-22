package com.pawsandwhiskers.petcare.controller;

import com.pawsandwhiskers.petcare.dto.ExportBackupResponse;
import com.pawsandwhiskers.petcare.service.ExportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/v1/export")
@Tag(name = "Export", description = "Download JSON backup of all pet and appointment records")
public class ExportController {

    private final ExportService exportService;

    public ExportController(ExportService exportService) {
        this.exportService = exportService;
    }

    @GetMapping(value = "/json", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Export all pets and appointments as a downloadable JSON backup")
    public ResponseEntity<ExportBackupResponse> exportJson() {
        ExportBackupResponse backup = exportService.buildJsonBackup();
        String filename = "petcare-backup-" + LocalDate.now() + ".json";
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .body(backup);
    }
}
