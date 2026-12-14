# ScamShield — Scam & Phishing Detection Platform

ScamShield is a full-stack web application that analyzes suspicious messages and URLs to identify potential scam and phishing indicators. It uses a rule-based detection engine to evaluate submitted content, calculate a risk score, and provide actionable safety recommendations.

The platform combines an Angular frontend with a Java Spring Boot backend and PostgreSQL database to provide scanning, risk analysis, and scan history management.

> **Disclaimer:** ScamShield provides heuristic risk assessments for awareness purposes. Its results are not definitive security verdicts and should not replace independent verification.

## Features

- **Message Analysis:** Detects suspicious language patterns, OTP requests, and urgency-based social engineering indicators.
- **URL Analysis:** Identifies potentially suspicious URL patterns, including known URL shorteners.
- **Risk Scoring:** Assigns a risk score from 0 to 100 and classifies results into LOW, MEDIUM, HIGH, and VERY_HIGH levels.
- **Detection Findings:** Explains identified risk indicators with descriptions and recommendations.
- **Dashboard:** Displays scan statistics and recent activity.
- **Scan History:** Stores and displays previous scan results.
- **Scan Details:** Provides detailed findings and safety recommendations.
- **Safety Guide:** Offers guidance on recognizing and avoiding common scams.
- **REST API:** Exposes backend endpoints for scanning and retrieving scan data.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Angular 21, TypeScript, HTML, SCSS |
| Backend | Java 21, Spring Boot 4 |
| Database | PostgreSQL |
| ORM | Spring Data JPA, Hibernate |
| API | REST |
| Build Tools | Maven, npm |
| Version Control | Git, GitHub |

## Architecture

```text
                  User
                   |
                   v
          Angular Frontend
                   |
              REST API
                   |
                   v
          Spring Boot Backend
                   |
          Rule-Based Detection
                   |
          +--------+--------+
          |        |        |
          v        v        v
         OTP    Urgency   Suspicious
        Rule     Rule     URL Rule
          |        |        |
          +--------+--------+
                   |
             Risk Scoring
                   |
                   v
              PostgreSQL
```

## Detection Engine

ScamShield currently uses a rule-based detection approach.

| Detection Rule | Purpose |
|---|---|
| `OtpRequestRule` | Identifies requests asking users to share or disclose OTPs and verification codes. |
| `UrgencyLanguageRule` | Detects urgency-driven language commonly used in social engineering attempts. |
| `SuspiciousUrlRule` | Identifies potentially suspicious URL patterns, including supported URL-shortening services. |

### Risk Scoring

Each detection rule contributes a predefined weight to the overall risk score.

| Risk Level | Score Contribution |
|---|---:|
| LOW | 10 |
| MEDIUM | 15 |
| HIGH | 25 |
| VERY_HIGH | 40 |

The total score is capped at 100.

| Final Score | Classification |
|---|---|
| 0–19 | LOW |
| 20–39 | MEDIUM |
| 40–69 | HIGH |
| 70–100 | VERY_HIGH |

The final classification is based on the combined findings from the detection engine.

## API Endpoints

Base URL: `/api/v1`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/scans` | Analyze a message or URL |
| GET | `/scans/{id}` | Retrieve scan details |
| GET | `/scans/stats` | Retrieve dashboard statistics |
| GET | `/scans/history` | Retrieve scan history |
| GET | `/scans/history/{id}` | Retrieve a historical scan |
| DELETE | `/scans` | Clear scan history |

Health endpoint:

```http
GET /api/health
```

### Sample Scan Request

```json
{
  "type": "MESSAGE",
  "content": "Your account is blocked. Share your OTP immediately to restore access."
}
```

The API returns a structured response containing the scan ID, risk score, risk level, summary, findings, recommendations, and timestamp.

## Testing

Backend tests:

```powershell
.\mvnw.cmd clean test
```

Frontend tests:

```bash
npm test
```

The backend includes unit tests for the detection rules, covering OTP requests, urgency language, and suspicious URLs.

## Security and Privacy Considerations

- Database credentials are supplied through environment variables.
- Secrets and environment-specific files are excluded through `.gitignore`.
- Submitted messages and full URLs are not stored by default in the scan history design.
- Detection results are heuristic indicators and may produce false positives or miss unknown scam patterns.
- Users should independently verify suspicious communications before taking action.

## Current Limitations

- Detection is based on predefined rules rather than a trained machine learning model.
- Unknown scam patterns may not be detected.
- URL analysis is heuristic and does not currently provide a comprehensive reputation or domain-intelligence check.
- Risk classifications should be treated as guidance, not proof of malicious activity.

## Future Enhancements

- Expand the detection engine with additional scam and phishing patterns.
- Integrate domain reputation and threat intelligence sources.
- Add configurable detection rules.
- Improve URL analysis and phishing-domain detection.
- Introduce more comprehensive automated integration tests.
- Explore machine learning-based classification.
- Add Docker-based deployment and container orchestration.

## Author

**Garima Singh**

- GitHub: [GarimaSingh2706](https://github.com/GarimaSingh2706)
- Project Repository: [ScamShield](https://github.com/GarimaSingh2706/ScamShield)

---

**ScamShield** — Analyze suspicious messages. Identify potential risks. Make safer digital decisions.
