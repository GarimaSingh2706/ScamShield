
package com.scamshield.scan.rules;

import com.scamshield.scan.dto.RiskLevel;
import com.scamshield.scan.dto.ScanFinding;
import com.scamshield.scan.dto.ScanRequest;
import com.scamshield.scan.dto.ScanType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

class UrgencyLanguageRuleTest {

    private UrgencyLanguageRule rule;

    @BeforeEach
    void setUp() {
        rule = new UrgencyLanguageRule();
    }

    @Test
    void shouldDetectImmediateActionLanguage() {
        ScanRequest request = new ScanRequest(
                ScanType.MESSAGE,
                "Your account requires action immediately."
        );

        Optional<ScanFinding> result = rule.evaluate(request);

        assertTrue(result.isPresent());
        assertEquals(RiskLevel.HIGH, result.get().severity());
        assertEquals("URGENCY_LANGUAGE", result.get().code());
    }

    @Test
    void shouldDetectMultipleUrgencyPhrases() {
        ScanRequest request = new ScanRequest(
                ScanType.MESSAGE,
                "Urgent! Verify now or your account will be blocked."
        );

        Optional<ScanFinding> result = rule.evaluate(request);

        assertTrue(result.isPresent());
        assertTrue(result.get().description().contains("urgent"));
        assertTrue(result.get().description().contains("verify now"));
        assertTrue(result.get().description().contains("account will be blocked"));
    }

    @Test
    void shouldDetectAccountSuspensionThreat() {
        ScanRequest request = new ScanRequest(
                ScanType.MESSAGE,
                "Your account suspended due to suspicious activity."
        );

        Optional<ScanFinding> result = rule.evaluate(request);

        assertTrue(result.isPresent());
    }

    @Test
    void shouldIgnoreNormalMessage() {
        ScanRequest request = new ScanRequest(
                ScanType.MESSAGE,
                "Thank you for using our service. Have a nice day."
        );

        Optional<ScanFinding> result = rule.evaluate(request);

        assertFalse(result.isPresent());
    }

    @Test
    void shouldBeCaseInsensitive() {
        ScanRequest request = new ScanRequest(
                ScanType.MESSAGE,
                "URGENT! ACT NOW to verify your account."
        );

        Optional<ScanFinding> result = rule.evaluate(request);

        assertTrue(result.isPresent());
    }

    @Test
    void shouldDetectLimitedTimePhrase() {
        ScanRequest request = new ScanRequest(
                ScanType.MESSAGE,
                "This is a limited time offer."
        );

        Optional<ScanFinding> result = rule.evaluate(request);

        assertTrue(result.isPresent());
    }
}
