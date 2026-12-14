package com.scamshield.scan.rules;

import com.scamshield.scan.dto.ScanFinding;
import com.scamshield.scan.dto.ScanRequest;

import java.util.Optional;

public interface DetectionRule {

    String getRuleCode();

    Optional<ScanFinding> evaluate(ScanRequest request);
}