
package com.scamshield.scan.entity;

import com.scamshield.scan.dto.RiskLevel;
import jakarta.persistence.*;

import java.util.UUID;

@Entity
@Table(name = "scan_findings")
public class ScanFindingEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "scan_history_id", nullable = false)
    private ScanHistory scanHistory;

    @Column(nullable = false, length = 100)
    private String code;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, length = 1000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private RiskLevel severity;

    @Column(nullable = false, length = 1000)
    private String recommendation;

    protected ScanFindingEntity() {
    }

    public ScanFindingEntity(
            ScanHistory scanHistory,
            String code,
            String title,
            String description,
            RiskLevel severity,
            String recommendation) {

        this.scanHistory = scanHistory;
        this.code = code;
        this.title = title;
        this.description = description;
        this.severity = severity;
        this.recommendation = recommendation;
    }

    public UUID getId() {
        return id;
    }

    public ScanHistory getScanHistory() {
        return scanHistory;
    }

    public String getCode() {
        return code;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public RiskLevel getSeverity() {
        return severity;
    }

    public String getRecommendation() {
        return recommendation;
    }
}
