
package com.scamshield.scan.service;

import com.scamshield.scan.dto.RiskLevel;
import com.scamshield.scan.dto.ScanDetailResponse;
import com.scamshield.scan.dto.ScanFinding;
import com.scamshield.scan.dto.ScanHistoryResponse;
import com.scamshield.scan.dto.ScanStatsResponse;
import com.scamshield.scan.dto.ScanType;
import com.scamshield.scan.entity.ScanFindingEntity;
import com.scamshield.scan.entity.ScanHistory;
import com.scamshield.scan.repository.ScanFindingRepository;
import com.scamshield.scan.repository.ScanHistoryRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class ScanHistoryService {

    private final ScanHistoryRepository scanHistoryRepository;
    private final ScanFindingRepository scanFindingRepository;

    public ScanHistoryService(
            ScanHistoryRepository scanHistoryRepository,
            ScanFindingRepository scanFindingRepository) {

        this.scanHistoryRepository = scanHistoryRepository;
        this.scanFindingRepository = scanFindingRepository;
    }

    public Page<ScanHistoryResponse> getAllScanHistory(
            ScanType scanType,
            RiskLevel riskLevel,
            Pageable pageable) {

        return scanHistoryRepository
                .findByFilters(scanType, riskLevel, pageable)
                .map(this::mapToHistoryResponse);
    }

    @Transactional(readOnly = true)
    public ScanStatsResponse getScanStats() {

        long totalScans = scanHistoryRepository.count();

        long highRiskCount =
                scanHistoryRepository.countByRiskLevel(RiskLevel.HIGH)
                + scanHistoryRepository.countByRiskLevel(RiskLevel.VERY_HIGH);

        long mediumRiskCount =
                scanHistoryRepository.countByRiskLevel(RiskLevel.MEDIUM);

        long lowRiskCount =
                scanHistoryRepository.countByRiskLevel(RiskLevel.LOW);

        Pageable recentPage = PageRequest.of(
                0,
                5,
                Sort.by(Sort.Direction.DESC, "scannedAt")
        );

        List<ScanHistoryResponse> recentScans =
                scanHistoryRepository
                        .findByFilters(null, null, recentPage)
                        .getContent()
                        .stream()
                        .map(this::mapToHistoryResponse)
                        .toList();

        return new ScanStatsResponse(
                totalScans,
                highRiskCount,
                mediumRiskCount,
                lowRiskCount,
                recentScans
        );
    }

    @Transactional(readOnly = true)
    public Optional<ScanDetailResponse> getScanDetails(UUID id) {

        Optional<ScanHistory> historyOptional =
                scanHistoryRepository.findById(id);

        if (historyOptional.isEmpty()) {
            return Optional.empty();
        }

        ScanHistory history = historyOptional.get();

        List<ScanFinding> findings =
                scanFindingRepository.findAllByScanHistory_Id(id)
                        .stream()
                        .map(this::mapToFinding)
                        .toList();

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

        return Optional.of(new ScanDetailResponse(
                history.getId(),
                history.getScanType(),
                history.getRiskScore(),
                history.getRiskLevel(),
                history.getSummary(),
                findings,
                recommendations,
                history.getScannedAt()
        ));
    }

    @Transactional
    public void clearAllScanHistory() {

        // Delete findings first to avoid foreign-key constraint errors.
        scanFindingRepository.deleteAllInBatch();

        // Delete scan history after its associated findings.
        scanHistoryRepository.deleteAllInBatch();
    }

    private ScanHistoryResponse mapToHistoryResponse(ScanHistory history) {

        return new ScanHistoryResponse(
                history.getId(),
                history.getScanType(),
                history.getRiskScore(),
                history.getRiskLevel(),
                history.getSummary(),
                history.getScannedAt()
        );
    }

    private ScanFinding mapToFinding(ScanFindingEntity entity) {

        return new ScanFinding(
                entity.getCode(),
                entity.getTitle(),
                entity.getDescription(),
                entity.getSeverity(),
                entity.getRecommendation()
        );
    }
}
