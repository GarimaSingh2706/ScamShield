import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { ScannerComponent } from './scanner.component';
import { SCAN_SERVICE } from '../../core/services/scan.service';
import { MockScanService } from '../../core/services/mock-scan.service';
import { provideRouter } from '@angular/router';
import { routes } from '../../app.routes';

describe('ScannerComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ScannerComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter(routes),
        { provide: SCAN_SERVICE, useClass: MockScanService },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ScannerComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should start with MESSAGE tab active', () => {
    const fixture = TestBed.createComponent(ScannerComponent);
    expect(fixture.componentInstance.activeTab()).toBe('MESSAGE');
  });

  it('should start in idle status', () => {
    const fixture = TestBed.createComponent(ScannerComponent);
    expect(fixture.componentInstance.status()).toBe('idle');
  });

  it('should not allow scanning empty content', () => {
    const fixture = TestBed.createComponent(ScannerComponent);
    fixture.componentInstance.content.set('');
    expect(fixture.componentInstance.canScan()).toBe(false);
  });

  it('should not allow scanning whitespace-only content', () => {
    const fixture = TestBed.createComponent(ScannerComponent);
    fixture.componentInstance.content.set('   ');
    expect(fixture.componentInstance.canScan()).toBe(false);
  });

  it('should allow scanning with valid content', () => {
    const fixture = TestBed.createComponent(ScannerComponent);
    fixture.componentInstance.content.set('Urgent: verify your account now!');
    expect(fixture.componentInstance.canScan()).toBe(true);
  });

  it('should detect over-limit content', () => {
    const fixture = TestBed.createComponent(ScannerComponent);
    const longText = 'a'.repeat(2001);
    fixture.componentInstance.content.set(longText);
    expect(fixture.componentInstance.isOverLimit()).toBe(true);
    expect(fixture.componentInstance.canScan()).toBe(false);
  });

  it('should switch tabs and reset state', () => {
    const fixture = TestBed.createComponent(ScannerComponent);
    fixture.componentInstance.content.set('some content');
    fixture.componentInstance.status.set('success');
    fixture.componentInstance.setTab('URL');
    expect(fixture.componentInstance.activeTab()).toBe('URL');
    expect(fixture.componentInstance.content()).toBe('');
    expect(fixture.componentInstance.status()).toBe('idle');
  });

  it('should reset all state on reset()', () => {
    const fixture = TestBed.createComponent(ScannerComponent);
    fixture.componentInstance.content.set('test');
    fixture.componentInstance.status.set('success');
    fixture.componentInstance.result.set({
      scanId: 'test',
      riskScore: 50,
      riskLevel: 'HIGH',
      findings: [],
      recommendation: 'test',
      scannedAt: new Date().toISOString(),
    });
    fixture.componentInstance.reset();
    expect(fixture.componentInstance.content()).toBe('');
    expect(fixture.componentInstance.status()).toBe('idle');
    expect(fixture.componentInstance.result()).toBeNull();
  });

  it('should have correct max length for URL tab', () => {
    const fixture = TestBed.createComponent(ScannerComponent);
    fixture.componentInstance.setTab('URL');
    expect(fixture.componentInstance.maxLength()).toBe(500);
  });

  it('should have correct max length for MESSAGE tab', () => {
    const fixture = TestBed.createComponent(ScannerComponent);
    fixture.componentInstance.setTab('MESSAGE');
    expect(fixture.componentInstance.maxLength()).toBe(2000);
  });
});
