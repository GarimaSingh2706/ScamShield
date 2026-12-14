
package com.scamshield.scan.rules;

import com.scamshield.scan.dto.RiskLevel;
import com.scamshield.scan.dto.ScanFinding;
import com.scamshield.scan.dto.ScanRequest;
import com.scamshield.scan.dto.ScanType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

class OtpRequestRuleTest {

    private OtpRequestRule otpRequestRule;

    @BeforeEach
    void setUp() {
        otpRequestRule = new OtpRequestRule();
    }

    @Test
    void shouldDetectOtpSharingRequest() {

        ScanRequest request = new ScanRequest(
                ScanType.MESSAGE,
                "Your account is blocked. Share your OTP immediately."
        );

        Optional<ScanFinding> result =
                otpRequestRule.evaluate(request);

        assertTrue(result.isPresent());
        assertEquals("OTP_REQUEST", result.get().code());
        assertEquals(RiskLevel.VERY_HIGH, result.get().severity());
    }

    @Test
    void shouldDetectVerificationCodeRequest() {

        ScanRequest request = new ScanRequest(
                ScanType.MESSAGE,
                "Please send your verification code to us."
        );

        Optional<ScanFinding> result =
                otpRequestRule.evaluate(request);

        assertTrue(result.isPresent());
        assertEquals("OTP_REQUEST", result.get().code());
    }

    @Test
    void shouldDetectOneTimePasswordRequest() {

        ScanRequest request = new ScanRequest(
                ScanType.MESSAGE,
                "Provide your one-time password to continue."
        );

        Optional<ScanFinding> result =
                otpRequestRule.evaluate(request);

        assertTrue(result.isPresent());
    }

    @Test
    void shouldIgnoreOtpMentionWithoutSharingRequest() {

        ScanRequest request = new ScanRequest(
                ScanType.MESSAGE,
                "Your OTP has been generated successfully."
        );

        Optional<ScanFinding> result =
                otpRequestRule.evaluate(request);

        assertFalse(result.isPresent());
    }

    @Test
    void shouldIgnoreSharingRequestWithoutOtpMention() {

        ScanRequest request = new ScanRequest(
                ScanType.MESSAGE,
                "Please share your account details."
        );

        Optional<ScanFinding> result =
                otpRequestRule.evaluate(request);

        assertFalse(result.isPresent());
    }

    @Test
    void shouldDetectOtpRequestRegardlessOfLetterCase() {

        ScanRequest request = new ScanRequest(
                ScanType.MESSAGE,
                "SEND YOUR OTP NOW."
        );

        Optional<ScanFinding> result =
                otpRequestRule.evaluate(request);

        assertTrue(result.isPresent());
    }
}
