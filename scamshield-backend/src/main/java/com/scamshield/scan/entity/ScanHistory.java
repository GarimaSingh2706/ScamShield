
package com.scamshield.scan.entity;

import com.scamshield.scan.dto.RiskLevel;
import com.scamshield.scan.dto.ScanType;
import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "scan_history")
public class ScanHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ScanType scanType;

    @Column(nullable = false)
    private int riskScore;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private RiskLevel riskLevel;

    @Column(nullable = false, length = 500)
    private String summary;

    @Column(nullable = false)
    private LocalDateTime scannedAt;

    protected ScanHistory() {
    }

    public ScanHistory(
            ScanType scanType,
            int riskScore,
            RiskLevel riskLevel,
            String summary,
            LocalDateTime scannedAt) {

        this.scanType = scanType;
        this.riskScore = riskScore;
        this.riskLevel = riskLevel;
        this.summary = summary;
        this.scannedAt = scannedAt;
    }

    public UUID getId() {
        return id;
    }

    public ScanType getScanType() {
        return scanType;
    }

    public int getRiskScore() {
        return riskScore;
    }

    public RiskLevel getRiskLevel() {
        return riskLevel;
    }

    public String getSummary() {
        return summary;
    }

    public LocalDateTime getScannedAt() {
        return scannedAt;
    }
}
