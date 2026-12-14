
package com.scamshield.scan.rules;

import com.scamshield.scan.dto.RiskLevel;
import com.scamshield.scan.dto.ScanFinding;
import com.scamshield.scan.dto.ScanRequest;
import org.springframework.stereotype.Component;

import java.util.Locale;
import java.util.Optional;

@Component
public class OtpRequestRule implements DetectionRule {

    @Override
    public String getRuleCode() {
        return "OTP_REQUEST";
    }

    @Override
    public Optional<ScanFinding> evaluate(ScanRequest request) {

        String content = request.content().toLowerCase(Locale.ROOT);

        boolean mentionsOtp =
                content.matches("(?s).*\\botp\\b.*")
                || content.contains("one-time password")
                || content.contains("one time password")
                || content.contains("verification code");

        boolean requestsSharing =
                content.contains("share")
                || content.contains("send")
                || content.contains("provide")
                || content.contains("tell us")
                || content.contains("enter");

        if (mentionsOtp && requestsSharing) {

            return Optional.of(new ScanFinding(
                    "OTP_REQUEST",
                    "Sensitive verification code requested",
                    "The content mentions an OTP or verification code and appears to request it. Sharing such codes can allow unauthorized access to your account.",
                    RiskLevel.VERY_HIGH,
                    "Never share an OTP or verification code with another person. Verify requests through the official service."
            ));
        }

        return Optional.empty();
    }
}
