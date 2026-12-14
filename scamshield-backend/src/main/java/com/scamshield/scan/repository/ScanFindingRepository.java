
package com.scamshield.scan.repository;

import com.scamshield.scan.entity.ScanFindingEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ScanFindingRepository
        extends JpaRepository<ScanFindingEntity, UUID> {

    List<ScanFindingEntity> findAllByScanHistory_Id(UUID scanHistoryId);
}
