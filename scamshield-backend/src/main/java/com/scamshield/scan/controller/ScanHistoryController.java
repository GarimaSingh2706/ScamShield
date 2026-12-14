
package com.scamshield.scan.controller;

import com.scamshield.scan.dto.RiskLevel;
import com.scamshield.scan.dto.ScanDetailResponse;
import com.scamshield.scan.dto.ScanHistoryResponse;
import com.scamshield.scan.dto.ScanStatsResponse;
import com.scamshield.scan.dto.ScanType;
import com.scamshield.scan.service.ScanHistoryService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/scans")
public class ScanHistoryController {

    private final ScanHistoryService scanHistoryService;

    public ScanHistoryController(ScanHistoryService scanHistoryService) {
        this.scanHistoryService = scanHistoryService;
    }

    @GetMapping("/history")
    public ResponseEntity<Page<ScanHistoryResponse>> getScanHistory(
            @RequestParam(required = false) ScanType type,
            @RequestParam(required = false) RiskLevel riskLevel,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "scannedAt") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {

        if (page < 0 || size < 1 || size > 100) {
            return ResponseEntity.badRequest().build();
        }

        if (!sortBy.equals("scannedAt") && !sortBy.equals("riskScore")) {
            return ResponseEntity.badRequest().build();
        }

        Sort.Direction sortDirection;

        try {
            sortDirection = Sort.Direction.fromString(direction);
        } catch (IllegalArgumentException exception) {
            return ResponseEntity.badRequest().build();
        }

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(sortDirection, sortBy)
        );

        Page<ScanHistoryResponse> history =
                scanHistoryService.getAllScanHistory(
                        type,
                        riskLevel,
                        pageable
                );

        return ResponseEntity.ok(history);
    }

    @GetMapping("/history/{id}")
    public ResponseEntity<ScanDetailResponse> getScanDetails(
            @PathVariable UUID id) {

        return scanHistoryService.getScanDetails(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/stats")
    public ResponseEntity<ScanStatsResponse> getScanStats() {
        return ResponseEntity.ok(scanHistoryService.getScanStats());
    }

    @DeleteMapping
    public ResponseEntity<Void> clearScanHistory() {
        scanHistoryService.clearAllScanHistory();
        return ResponseEntity.noContent().build();
    }
}
