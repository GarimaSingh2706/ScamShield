
package com.scamshield.scan.rules;

import com.scamshield.scan.dto.RiskLevel;
import com.scamshield.scan.dto.ScanFinding;
import com.scamshield.scan.dto.ScanRequest;
import com.scamshield.scan.dto.ScanType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

class SuspiciousUrlRuleTest {

    private SuspiciousUrlRule rule;

    @BeforeEach
    void setUp() {
        rule = new SuspiciousUrlRule();
    }

    @Test
    void shouldDetectShortenedUrl() {
        ScanRequest request = new ScanRequest(
                ScanType.MESSAGE,
                "Click here: https://bit.ly/abc123"
        );

        Optional<ScanFinding> result = rule.evaluate(request);

        assertTrue(result.isPresent());
        assertEquals("SUSPICIOUS_URL", result.get().code());
        assertEquals(RiskLevel.HIGH, result.get().severity());
    }

    @Test
    void shouldDetectIpAddressUrl() {
        ScanRequest request = new ScanRequest(
                ScanType.URL,
                "http://192.168.1.10/login"
        );

        Optional<ScanFinding> result = rule.evaluate(request);

        assertTrue(result.isPresent());
        assertTrue(result.get().description().contains("IP address"));
    }

    @Test
    void shouldDetectAtSymbolInUrlAuthority() {
        ScanRequest request = new ScanRequest(
                ScanType.URL,
                "https://trusted.com@evil.com/login"
        );

        Optional<ScanFinding> result = rule.evaluate(request);

        assertTrue(result.isPresent());
        assertTrue(result.get().description().contains("@ symbol"));
    }

    @Test
    void shouldDetectUnencryptedHttpUrl() {
        ScanRequest request = new ScanRequest(
                ScanType.URL,
                "http://example.com/login"
        );

        Optional<ScanFinding> result = rule.evaluate(request);

        assertTrue(result.isPresent());
        assertTrue(result.get().description().contains("HTTP"));
    }

    @Test
    void shouldDetectWwwUrlUsingHttpNormalization() {
        ScanRequest request = new ScanRequest(
                ScanType.URL,
                "www.example.com/login"
        );

        Optional<ScanFinding> result = rule.evaluate(request);

        assertTrue(result.isPresent());
    }

    @Test
    void shouldIgnoreNormalHttpsUrl() {
        ScanRequest request = new ScanRequest(
                ScanType.URL,
                "https://www.example.com/login"
        );

        Optional<ScanFinding> result = rule.evaluate(request);

        assertFalse(result.isPresent());
    }

    @Test
    void shouldIgnoreTextWithoutUrl() {
        ScanRequest request = new ScanRequest(
                ScanType.MESSAGE,
                "Your account information is up to date."
        );

        Optional<ScanFinding> result = rule.evaluate(request);

        assertFalse(result.isPresent());
    }

    @Test
    void shouldDetectShortenedUrlWithTrailingPunctuation() {
        ScanRequest request = new ScanRequest(
                ScanType.MESSAGE,
                "Please visit https://tinyurl.com/abc123."
        );

        Optional<ScanFinding> result = rule.evaluate(request);

        assertTrue(result.isPresent());
    }
}
