import { Injectable, InjectionToken, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ScanRequest, ScanResponse, ScanStats, ScanSummary, HealthStatus } from '../models/scan.models';

export const SCAN_SERVICE = new InjectionToken<ScanService>('SCAN_SERVICE');

export abstract class ScanService {
  abstract submitScan(request: ScanRequest): Observable<ScanResponse>;
  abstract getScanById(id: string): Observable<ScanResponse>;
  abstract getStats(): Observable<ScanStats>;
  abstract getHistory(): Observable<ScanSummary[]>;
  abstract getHealth(): Observable<HealthStatus>;
  abstract clearHistory(): Observable<void>;
}
