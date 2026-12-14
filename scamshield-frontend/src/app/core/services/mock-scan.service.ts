import { Injectable } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';
import { ScanRequest, ScanResponse, ScanStats, ScanSummary, HealthStatus } from '../models/scan.models';
import { ScanService } from './scan.service';
import { analyzeContent, buildRecommendation } from './scan-analyzer';

const HISTORY_KEY = 'scamshield_scan_history';
const SEED_KEY = 'scamshield_seeded';
const MOCK_DELAY = 600;

interface StoredScan extends ScanResponse {
  type: ScanRequest['type'];
  summary: string;
}

function buildSeedScans(): StoredScan[] {
  const seeds: { type: ScanRequest['type']; content: string; minutesAgo: number }[] = [
    {
      type: 'MESSAGE',
      content:
        'URGENT: Your bank account has been suspended. Verify your password and OTP immediately or your funds will be locked forever.',
      minutesAgo: 15,
    },
    {
      type: 'URL',
      content: 'http://amazom-secure-login.com/account/verify?id=9921',
      minutesAgo: 85,
    },
    {
      type: 'MESSAGE',
      content:
        'Congratulations! You have been selected for a $500/week work-from-home job. Pay a $50 registration fee to start today.',
      minutesAgo: 240,
    },
    {
      type: 'URL',
      content: 'https://bit.ly/claim-prize-now',
      minutesAgo: 420,
    },
    {
      type: 'MESSAGE',
      content:
        'DHL: Your package is on hold due to customs. Pay $12 shipping fee at dhl-delivery-portal.com to release it.',
      minutesAgo: 720,
    },
    {
      type: 'URL',
      content: 'http://192.168.1.5/login',
      minutesAgo: 1440,
    },
    {
      type: 'MESSAGE',
      content: 'Hi, just wanted to check if you are still coming to the meeting tomorrow at 10am?',
      minutesAgo: 2880,
    },
  ];

  return seeds.map((seed, index) => {
    const { findings, riskScore, riskLevel } = analyzeContent(seed.type, seed.content);
    const scannedAt = new Date(Date.now() - seed.minutesAgo * 60_000).toISOString();
    let summary: string;
    if (seed.type === 'URL') {
      try {
        const url = seed.content.startsWith('http') ? seed.content : `https://${seed.content}`;
        summary = new URL(url).hostname;
      } catch {
        summary = seed.content.slice(0, 40);
      }
    } else {
      const trimmed = seed.content.trim().replace(/\s+/g, ' ');
      summary = trimmed.length > 60 ? `${trimmed.slice(0, 60)}…` : trimmed;
    }

    return {
      scanId: `seed_${index}_${Date.now()}`,
      riskScore,
      riskLevel,
      findings,
      recommendation: buildRecommendation(riskLevel, seed.type),
      scannedAt,
      type: seed.type,
      summary,
    };
  });
}

@Injectable({ providedIn: 'root' })
export class MockScanService extends ScanService {
  private getHistoryStore(): StoredScan[] {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      return raw ? (JSON.parse(raw) as StoredScan[]) : [];
    } catch {
      return [];
    }
  }

  private saveHistoryStore(scans: StoredScan[]): void {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(scans.slice(0, 50)));
    } catch {
      // Storage may be unavailable; silently ignore
    }
  }

  private ensureSeed(): void {
    try {
      const seeded = localStorage.getItem(SEED_KEY);
      if (!seeded) {
        const seeds = buildSeedScans();
        this.saveHistoryStore(seeds);
        localStorage.setItem(SEED_KEY, 'true');
      }
    } catch {
      // ignore
    }
  }

  private generateId(): string {
    return `scan_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  }

  private buildSummary(content: string, type: ScanRequest['type']): string {
    if (type === 'URL') {
      try {
        const url = content.startsWith('http') ? content : `https://${content}`;
        const hostname = new URL(url).hostname;
        return hostname;
      } catch {
        return content.slice(0, 40);
      }
    }
    const trimmed = content.trim().replace(/\s+/g, ' ');
    return trimmed.length > 60 ? `${trimmed.slice(0, 60)}…` : trimmed;
  }

  submitScan(request: ScanRequest): Observable<ScanResponse> {
    if (!request.content || request.content.trim().length === 0) {
      return throwError(() => ({ userMessage: 'Please provide content to scan.' })).pipe(delay(MOCK_DELAY));
    }

    const { findings, riskScore, riskLevel } = analyzeContent(request.type, request.content);
    const scanId = this.generateId();
    const scannedAt = new Date().toISOString();

    const response: ScanResponse = {
      scanId,
      riskScore,
      riskLevel,
      findings,
      recommendation: buildRecommendation(riskLevel, request.type),
      scannedAt,
    };

    const stored: StoredScan = {
      ...response,
      type: request.type,
      summary: this.buildSummary(request.content, request.type),
    };

    const history = this.getHistoryStore();
    history.unshift(stored);
    this.saveHistoryStore(history);

    return of(response).pipe(delay(MOCK_DELAY));
  }

  getScanById(id: string): Observable<ScanResponse> {
    const scan = this.getHistoryStore().find((s) => s.scanId === id);
    if (!scan) {
      return throwError(() => ({ userMessage: 'Scan not found. It may have been cleared from history.' })).pipe(delay(MOCK_DELAY));
    }
    const { type, summary, ...response } = scan;
    return of(response).pipe(delay(MOCK_DELAY));
  }

  getStats(): Observable<ScanStats> {
    this.ensureSeed();
    const history = this.getHistoryStore();
    const totalScans = history.length;
    const highRiskCount = history.filter((s) => s.riskLevel === 'HIGH' || s.riskLevel === 'VERY_HIGH').length;
    const mediumRiskCount = history.filter((s) => s.riskLevel === 'MEDIUM').length;
    const lowRiskCount = history.filter((s) => s.riskLevel === 'LOW').length;

    const recentScans: ScanSummary[] = history.slice(0, 8).map((s) => ({
      scanId: s.scanId,
      type: s.type,
      riskScore: s.riskScore,
      riskLevel: s.riskLevel,
      findingsCount: s.findings.length,
      scannedAt: s.scannedAt,
      summary: s.summary,
    }));

    return of({ totalScans, highRiskCount, mediumRiskCount, lowRiskCount, recentScans }).pipe(delay(MOCK_DELAY));
  }

  getHistory(): Observable<ScanSummary[]> {
    this.ensureSeed();
    const history = this.getHistoryStore();
    const summaries: ScanSummary[] = history.map((s) => ({
      scanId: s.scanId,
      type: s.type,
      riskScore: s.riskScore,
      riskLevel: s.riskLevel,
      findingsCount: s.findings.length,
      scannedAt: s.scannedAt,
      summary: s.summary,
    }));
    return of(summaries).pipe(delay(MOCK_DELAY));
  }

  getHealth(): Observable<HealthStatus> {
    return of<HealthStatus>({ status: 'UP', version: 'mock-1.0.0' }).pipe(delay(200));
  }

  clearHistory(): Observable<void> {
    try {
      localStorage.removeItem(HISTORY_KEY);
      localStorage.removeItem(SEED_KEY);
    } catch {
      // ignore
    }
    return of(void 0).pipe(delay(200));
  }
}
