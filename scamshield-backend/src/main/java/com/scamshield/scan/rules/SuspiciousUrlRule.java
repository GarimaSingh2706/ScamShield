
package com.scamshield.scan.rules;

import com.scamshield.scan.dto.RiskLevel;
import com.scamshield.scan.dto.ScanFinding;
import com.scamshield.scan.dto.ScanRequest;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Component
public class SuspiciousUrlRule implements DetectionRule {

    private static final Pattern URL_PATTERN = Pattern.compile(
            "(?i)\\b(?:https?://|www\\.)[^\\s<>\"']+"
    );

    private static final List<String> SHORTENERS = List.of(
            "bit.ly",
            "tinyurl.com",
            "t.co",
            "is.gd",
            "cutt.ly",
            "shorturl.at"
    );

    @Override
    public String getRuleCode() {
        return "SUSPICIOUS_URL";
    }

    @Override
    public Optional<ScanFinding> evaluate(ScanRequest request) {

        String content = request.content();
        Matcher matcher = URL_PATTERN.matcher(content);

        while (matcher.find()) {

            String url = matcher.group();
            String normalized = url.toLowerCase(Locale.ROOT);

            if (normalized.startsWith("www.")) {
                normalized = "http://" + normalized;
            }

            if (normalized.endsWith(".") || normalized.endsWith(",")
                    || normalized.endsWith(")") || normalized.endsWith("!")) {
                normalized = normalized.substring(0, normalized.length() - 1);
            }

            String reason = null;

            if (SHORTENERS.stream().anyMatch(normalized::contains)) {
                reason = "The URL uses a shortened link that hides its final destination.";
            } else if (normalized.matches(
                    "^https?://(?:\\d{1,3}\\.){3}\\d{1,3}(?::\\d+)?(?:/.*)?$")) {
                reason = "The URL uses an IP address instead of a recognizable domain name.";
            } else if (normalized.matches(
                    "^https?://[^/]*@.*$")) {
                reason = "The URL contains an @ symbol in its authority section, which can obscure the actual destination.";
            } else if (normalized.startsWith("http://")) {
                reason = "The URL uses unencrypted HTTP rather than HTTPS.";
            }

            if (reason != null) {
                return Optional.of(new ScanFinding(
                        "SUSPICIOUS_URL",
                        "Potentially suspicious URL detected",
                        reason,
                        RiskLevel.HIGH,
                        "Do not open the link. Visit the organisation's official website directly instead."
                ));
            }
        }

        return Optional.empty();
    }
}
