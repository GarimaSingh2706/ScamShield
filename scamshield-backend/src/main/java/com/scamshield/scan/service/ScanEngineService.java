
package com.scamshield.scan.service;

import com.scamshield.scan.dto.RiskLevel;
import com.scamshield.scan.dto.ScanFinding;
import com.scamshield.scan.dto.ScanRequest;
import com.scamshield.scan.dto.ScanResponse;
import com.scamshield.scan.entity.ScanFindingEntity;
import com.scamshield.scan.entity.ScanHistory;
import com.scamshield.scan.repository.ScanFindingRepository;
import com.scamshield.scan.repository.ScanHistoryRepository;
import com.scamshield.scan.rules.DetectionRule;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ScanEngineService {

    private final List<DetectionRule> detectionRules;
    private final ScanHistoryRepository scanHistoryRepository;
    private final ScanFindingRepository scanFindingRepository;

    public ScanEngineService(
            List<DetectionRule> detectionRules,
            ScanHistoryRepository scanHistoryRepository,
            ScanFindingRepository scanFindingRepository) {

        this.detectionRules = detectionRules;
        this.scanHistoryRepository = scanHistoryRepository;
        this.scanFindingRepository = scanFindingRepository;
    }

    @Transactional
    public ScanResponse analyze(ScanRequest request) {

        List<ScanFinding> findings = detectionRules.stream()
                .map(rule -> rule.evaluate(request))
                .flatMap(java.util.Optional::stream)
                .toList();

        int riskScore = calculateRiskScore(findings);
        RiskLevel riskLevel = determineRiskLevel(riskScore);

        List<String> recommendations = findings.stream()
                .map(ScanFinding::recommendation)
                .distinct()
                .toList();

        if (recommendations.isEmpty()) {
            recommendations = List.of(
                    "No configured warning patterns were detected.",
                    "This does not guarantee that the content is safe.",
                    "Verify unexpected requests through official channels."
            );
        }

        String summary = findings.isEmpty()
                ? "No configured suspicious patterns were detected."
                : findings.size() + " suspicious indicator(s) detected. Review the findings before taking action.";

        LocalDateTime scannedAt = LocalDateTime.now();

        // Save scan metadata without storing the original message or URL.
        ScanHistory history = new ScanHistory(
                request.type(),
                riskScore,
                riskLevel,
                summary,
                scannedAt
        );

        ScanHistory savedHistory = scanHistoryRepository.save(history);

        // Save findings and link them to the saved scan.
        List<ScanFindingEntity> findingEntities = findings.stream()
                .map(finding -> new ScanFindingEntity(
                        savedHistory,
                        finding.code(),
                        finding.title(),
                        finding.description(),
                        finding.severity(),
                        finding.recommendation()
                ))
                .toList();

        scanFindingRepository.saveAll(findingEntities);

        return new ScanResponse(
                savedHistory.getId(),
                riskScore,
                riskLevel,
                summary,
                findings,
                recommendations,
                scannedAt
        );
    }

    private int calculateRiskScore(List<ScanFinding> findings) {

        int score = 0;

        for (ScanFinding finding : findings) {
            score += switch (finding.severity()) {
                case LOW -> 10;
                case MEDIUM -> 15;
                case HIGH -> 25;
                case VERY_HIGH -> 40;
            };
        }

        return Math.min(score, 100);
    }

    private RiskLevel determineRiskLevel(int score) {

        if (score >= 70) {
            return RiskLevel.VERY_HIGH;
        }

        if (score >= 40) {
            return RiskLevel.HIGH;
        }

        if (score >= 20) {
            return RiskLevel.MEDIUM;
        }

        return RiskLevel.LOW;
    }
}
