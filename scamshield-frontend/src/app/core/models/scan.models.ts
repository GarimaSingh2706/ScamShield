export type ScanType = 'MESSAGE' | 'URL';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'VERY_HIGH';

export type Severity = 'LOW' | 'MEDIUM' | 'HIGH';

export interface Finding {
  ruleCode: string;
  title: string;
  severity: Severity;
  description: string;
}

export interface ScanRequest {
  type: ScanType;
  content: string;
}

export interface ScanResponse {
  scanId: string;
  riskScore: number;
  riskLevel: RiskLevel;
  findings: Finding[];
  recommendation: string;
  scannedAt: string;
}

export interface ScanSummary {
  scanId: string;
  type: ScanType;
  riskScore: number;
  riskLevel: RiskLevel;
  findingsCount: number;
  scannedAt: string;
  summary: string;
}

export interface ScanStats {
  totalScans: number;
  highRiskCount: number;
  mediumRiskCount: number;
  lowRiskCount: number;
  recentScans: ScanSummary[];
}

export interface HealthStatus {
  status: 'UP' | 'DOWN';
  version?: string;
}

export interface RiskBand {
  min: number;
  max: number;
  level: RiskLevel;
  label: string;
  color: string;
  description: string;
}

export const RISK_BANDS: RiskBand[] = [
  {
    min: 0,
    max: 24,
    level: 'LOW',
    label: 'Low risk indicators',
    color: '#4fd1c5',
    description: 'Few warning signs detected. A low result does not prove safety.',
  },
  {
    min: 25,
    max: 49,
    level: 'MEDIUM',
    label: 'Medium risk indicators',
    color: '#fbbf24',
    description: 'Some warning signs present. Proceed with caution and verify independently.',
  },
  {
    min: 50,
    max: 74,
    level: 'HIGH',
    label: 'High risk indicators',
    color: '#f87171',
    description: 'Multiple warning signs detected. Do not act on this message without independent verification.',
  },
  {
    min: 75,
    max: 100,
    level: 'VERY_HIGH',
    label: 'Very high risk indicators',
    color: '#ef4444',
    description: 'Strong indicators of a scam. Do not respond, click links, or share information.',
  },
];

export function getRiskBand(score: number): RiskBand {
  return RISK_BANDS.find((b) => score >= b.min && score <= b.max) ?? RISK_BANDS[0];
}

export function getRiskColor(level: RiskLevel): string {
  const band = RISK_BANDS.find((b) => b.level === level);
  return band?.color ?? '#86c4da';
}
