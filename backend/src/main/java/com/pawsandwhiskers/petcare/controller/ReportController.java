package com.pawsandwhiskers.petcare.controller;

import com.pawsandwhiskers.petcare.dto.DashboardReportResponse;
import com.pawsandwhiskers.petcare.dto.OverdueVetReportResponse;
import com.pawsandwhiskers.petcare.dto.UpcomingAppointmentReportResponse;
import com.pawsandwhiskers.petcare.service.ReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/reports")
@Tag(name = "Reports", description = "Dashboard metrics, upcoming appointments, and overdue vet visit reports")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/dashboard")
    @Operation(summary = "Get KPI summary and overview lists for the dashboard")
    public DashboardReportResponse getDashboard() {
        return reportService.getDashboard();
    }

    @GetMapping("/upcoming")
    @Operation(summary = "Get scheduled appointments within the next N days (default 7)")
    public UpcomingAppointmentReportResponse getUpcomingReport(
            @RequestParam(defaultValue = "7") int days
    ) {
        return reportService.getUpcomingReport(days);
    }

    @GetMapping("/overdue-vet")
    @Operation(summary = "Get pets with no non-cancelled vet visit in the last N months (default 6)")
    public OverdueVetReportResponse getOverdueVetReport(
            @RequestParam(defaultValue = "6") int months
    ) {
        return reportService.getOverdueVetReport(months);
    }
}
