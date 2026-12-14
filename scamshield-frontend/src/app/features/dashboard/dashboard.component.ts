import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ScanSearch,
  ShieldCheck,
  AlertTriangle,
  TrendingUp,
  Clock,
  Lightbulb,
  ArrowRight,
  Activity, } from 'lucide-angular';
import { SCAN_SERVICE } from '../../core/services/scan.service';
import { ScanStats, ScanSummary } from '../../core/models/scan.models';
import { environment } from '../../../environments/environment';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { ScanHistoryTableComponent } from '../../shared/components/scan-history-table/scan-history-table.component';
import { DisclaimerComponent } from '../../shared/components/disclaimer/disclaimer.component';
import { LoadingStateComponent } from '../../shared/components/loading-state/loading-state.component';
import { ErrorStateComponent } from '../../shared/components/error-state/error-state.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';

interface StatCard {
  label: string;
  value: number;
  icon: typeof ScanSearch;
  color: string;
}

@Component({
  selector: 'app-dashboard',
  imports: [IconComponent,
    CommonModule,
    RouterLink,
    PageHeaderComponent,
    ScanHistoryTableComponent,
    DisclaimerComponent,
    LoadingStateComponent,
    ErrorStateComponent,
    EmptyStateComponent
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  private scanService = inject(SCAN_SERVICE);

  stats = signal<ScanStats | null>(null);
  loading = signal(true);
  error = signal(false);
  errorMessage = signal('');

  readonly isMock = environment.useMockApi;

  scanSearchIcon = ScanSearch;
  shieldCheckIcon = ShieldCheck;
  alertTriangleIcon = AlertTriangle;
  trendingIcon = TrendingUp;
  clockIcon = Clock;
  lightbulbIcon = Lightbulb;
  arrowRightIcon = ArrowRight;
  activityIcon = Activity;

  statCards = computed<StatCard[]>(() => {
    const s = this.stats();
    if (!s) return [];
    return [
      { label: 'Total scans', value: s.totalScans, icon: Activity, color: '#86c4da' },
      { label: 'High-risk findings', value: s.highRiskCount, icon: AlertTriangle, color: '#f87171' },
      { label: 'Medium-risk', value: s.mediumRiskCount, icon: TrendingUp, color: '#fbbf24' },
      { label: 'Low-risk', value: s.lowRiskCount, icon: ShieldCheck, color: '#4fd1c5' }
  ];
  });

  recentScans = computed<ScanSummary[]>(() => this.stats()?.recentScans ?? []);



  private safetyTips = [
    'Never share an OTP or verification code with anyone — legitimate organisations will never ask for it.',
    'If a message creates urgency, slow down. Scammers use time pressure to stop you from thinking clearly.',
    'Type a known website address directly into your browser instead of clicking links in messages.',
    'Job offers that require an upfront fee are almost always scams. Real employers do not charge you to work.',
    'Verify unexpected delivery notifications by checking your order on the original website or app.',
    'A lock icon or HTTPS does not guarantee a site is legitimate. Scammers use HTTPS too.',
    'If an offer seems too good to be true, verify independently before responding or sharing any details.'
  ];
  readonly safetyTip = this.getDailySafetyTip()
  ngOnInit() {
    this.loadStats();
  }

  loadStats() {
    this.loading.set(true);
    this.error.set(false);
    this.scanService.getStats().subscribe({
      next: (data) => {
        this.stats.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err?.userMessage ?? 'Unable to load statistics.');
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }

  private getDailySafetyTip(): string {
    const dayIndex = new Date().getDay();
    return this.safetyTips[dayIndex % this.safetyTips.length];
  }
}
