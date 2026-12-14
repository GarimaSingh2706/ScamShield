
package com.scamshield.scan.dto;

import java.time.LocalDateTime;
import java.util.UUID;

public record ScanHistoryResponse(
        UUID id,
        ScanType scanType,
        int riskScore,
        RiskLevel riskLevel,
        String summary,
        LocalDateTime scannedAt
) {
}
