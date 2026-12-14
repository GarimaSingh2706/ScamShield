
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import {
  ScanRequest,
  ScanResponse,
  ScanStats,
  ScanSummary,
  HealthStatus,
  Finding
} from '../models/scan.models';

import { ScanService } from './scan.service';
import { environment } from '../../../environments/environment';

interface BackendFinding {
  code: string;
  title: string;
  description: string;
  severity: string;
  recommendation: string;
}

interface BackendScanResponse {
  id: string;
  riskScore: number;
  riskLevel: ScanResponse['riskLevel'];
  summary: string;
  findings: BackendFinding[];
  recommendations: string[];
  scannedAt: string;
}

interface BackendHistoryItem {
  id: string;
  scanType: ScanSummary['type'];
  riskScore: number;
  riskLevel: ScanSummary['riskLevel'];
  summary: string;
  scannedAt: string;
}

interface BackendHistoryPage {
  content: BackendHistoryItem[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

interface BackendStats {
  totalScans: number;
  highRiskCount: number;
  mediumRiskCount: number;
  lowRiskCount: number;
  recentScans: BackendHistoryItem[];
}

@Injectable({ providedIn: 'root' })
export class ApiScanService extends ScanService {

  private http = inject(HttpClient);
  private baseUrl = environment.apiBaseUrl;

  private mapFinding(finding: BackendFinding): Finding {
    return {
      ruleCode: finding.code,
      title: finding.title,
      description: finding.description,
      severity: finding.severity as Finding['severity']
    };
  }

  private mapScanResponse(response: BackendScanResponse): ScanResponse {
    return {
      scanId: response.id,
      riskScore: response.riskScore,
      riskLevel: response.riskLevel,
      findings: response.findings.map(finding =>
        this.mapFinding(finding)
      ),
      recommendation: response.recommendations.join(' '),
      scannedAt: response.scannedAt
    };
  }

  private mapHistoryItem(item: BackendHistoryItem): ScanSummary {
    return {
      scanId: item.id,
      type: item.scanType,
      riskScore: item.riskScore,
      riskLevel: item.riskLevel,
      findingsCount: 0,
      scannedAt: item.scannedAt,
      summary: item.summary
    };
  }

  submitScan(request: ScanRequest): Observable<ScanResponse> {
    return this.http
      .post<BackendScanResponse>(`${this.baseUrl}/scans`, request)
      .pipe(
        map(response => this.mapScanResponse(response))
      );
  }

  getScanById(id: string): Observable<ScanResponse> {
    return this.http
      .get<BackendScanResponse>(`${this.baseUrl}/scans/history/${id}`)
      .pipe(
        map(response => this.mapScanResponse(response))
      );
  }

  getStats(): Observable<ScanStats> {
    return this.http
      .get<BackendStats>(`${this.baseUrl}/scans/stats`)
      .pipe(
        map(response => ({
          totalScans: response.totalScans,
          highRiskCount: response.highRiskCount,
          mediumRiskCount: response.mediumRiskCount,
          lowRiskCount: response.lowRiskCount,
          recentScans: response.recentScans.map(item =>
            this.mapHistoryItem(item)
          )
        }))
      );
  }

  getHistory(): Observable<ScanSummary[]> {
    return this.http
      .get<BackendHistoryPage>(`${this.baseUrl}/scans/history`)
      .pipe(
        map(response =>
          response.content.map(item =>
            this.mapHistoryItem(item)
          )
        )
      );
  }

  getHealth(): Observable<HealthStatus> {
    return this.http.get<HealthStatus>(
      `${this.baseUrl.replace('/api/v1', '')}/api/health`
    );
  }

  clearHistory(): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/scans`);
  }
}
