
package com.scamshield.scan.repository;

import com.scamshield.scan.dto.RiskLevel;
import com.scamshield.scan.dto.ScanType;
import com.scamshield.scan.entity.ScanHistory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.UUID;

public interface ScanHistoryRepository
        extends JpaRepository<ScanHistory, UUID> {

    @Query("""
            SELECT s FROM ScanHistory s
            WHERE (:scanType IS NULL OR s.scanType = :scanType)
            AND (:riskLevel IS NULL OR s.riskLevel = :riskLevel)
            """)
    Page<ScanHistory> findByFilters(
            @Param("scanType") ScanType scanType,
            @Param("riskLevel") RiskLevel riskLevel,
            Pageable pageable
    );

    long countByRiskLevel(RiskLevel riskLevel);
}
