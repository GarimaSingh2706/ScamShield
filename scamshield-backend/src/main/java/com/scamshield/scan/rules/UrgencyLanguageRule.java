
package com.scamshield.scan.rules;

import com.scamshield.scan.dto.RiskLevel;
import com.scamshield.scan.dto.ScanFinding;
import com.scamshield.scan.dto.ScanRequest;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Locale;
import java.util.Optional;

@Component
public class UrgencyLanguageRule implements DetectionRule {

    private static final List<String> URGENCY_PHRASES = List.of(
            "immediately",
            "act now",
            "urgent",
            "within 24 hours",
            "account will be blocked",
            "account has been blocked",
            "account suspended",
            "account will be suspended",
            "limited time",
            "final warning",
            "last chance",
            "verify now",
            "expires today"
    );

    @Override
    public String getRuleCode() {
        return "URGENCY_LANGUAGE";
    }

    @Override
    public Optional<ScanFinding> evaluate(ScanRequest request) {

        String content = request.content().toLowerCase(Locale.ROOT);

        List<String> detectedPhrases = URGENCY_PHRASES.stream()
                .filter(content::contains)
                .toList();

        if (detectedPhrases.isEmpty()) {
            return Optional.empty();
        }

        return Optional.of(new ScanFinding(
                "URGENCY_LANGUAGE",
                "Pressure or urgency language detected",
                "The content uses time pressure or threatening language: "
                        + String.join(", ", detectedPhrases),
                RiskLevel.HIGH,
                "Do not rush. Verify the claim independently through the organisation's official website or app."
        ));
    }
}
