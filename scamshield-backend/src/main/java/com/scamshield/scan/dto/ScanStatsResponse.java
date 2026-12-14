
package com.scamshield.scan.dto;

import java.util.List;

public record ScanStatsResponse(
        long totalScans,
        long highRiskCount,
        long mediumRiskCount,
        long lowRiskCount,
        List<ScanHistoryResponse> recentScans
) {}
