
package com.mobileshop.controller;

import com.mobileshop.service.ReportService;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    // Overall business report
    @GetMapping("/overall")
    public ResponseEntity<Map<String, Object>> getOverallReport() {

        return ResponseEntity.ok(
                reportService.getOverallReport());
    }

    // Inventory report
    @GetMapping("/inventory")
    public ResponseEntity<Map<String, Object>> getInventoryReport() {

        return ResponseEntity.ok(
                reportService.getInventoryReport());
    }

    // Sales report
    @GetMapping("/sales")
    public ResponseEntity<Map<String, Object>> getSalesReport(
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate) {

        return ResponseEntity.ok(
                reportService.getSalesReport(startDate, endDate));
    }

    // Purchase report
    @GetMapping("/purchases")
    public ResponseEntity<Map<String, Object>> getPurchaseReport(
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate) {

        return ResponseEntity.ok(
                reportService.getPurchaseReport(startDate, endDate));
    }

    // Monthly sales versus purchases
    @GetMapping("/monthly")
    public ResponseEntity<Map<String, Object>> getMonthlyReport(
            @RequestParam(defaultValue = "2026") int year) {

        return ResponseEntity.ok(
                reportService.getMonthlyReport(year));
    }
}
