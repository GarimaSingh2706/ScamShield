
package com.scamshield.scan.dto;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public record ScanResponse(
        UUID id,
        int riskScore,
        RiskLevel riskLevel,
        String summary,
        List<ScanFinding> findings,
        List<String> recommendations,
        LocalDateTime scannedAt
) {
}
