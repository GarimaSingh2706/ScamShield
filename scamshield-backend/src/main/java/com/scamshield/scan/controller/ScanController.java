
package com.scamshield.scan.controller;

import com.scamshield.scan.dto.ScanRequest;
import com.scamshield.scan.dto.ScanResponse;
import com.scamshield.scan.service.ScanEngineService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/scans")
public class ScanController {

    private final ScanEngineService scanEngineService;

    public ScanController(ScanEngineService scanEngineService) {
        this.scanEngineService = scanEngineService;
    }

    @PostMapping
    public ResponseEntity<ScanResponse> scan(
            @Valid @RequestBody ScanRequest request) {

        ScanResponse response = scanEngineService.analyze(request);

        return ResponseEntity.ok(response);
    }
}
