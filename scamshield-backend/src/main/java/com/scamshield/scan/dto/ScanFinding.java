package com.scamshield.scan.dto;

public record ScanFinding(
        String code,
        String title,
        String description,
        RiskLevel severity,
        String recommendation
) {
}