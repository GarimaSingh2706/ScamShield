import { Component, inject, signal, OnInit } from '@angular/core';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { ArrowLeft,
  ShieldAlert,
  Lightbulb,
  Clock,
  FileText,
  Link2, } from 'lucide-angular';
import { SCAN_SERVICE } from '../../core/services/scan.service';
import { ScanResponse } from '../../core/models/scan.models';
import { environment } from '../../../environments/environment';
import { RiskScoreComponent } from '../../shared/components/risk-score/risk-score.component';
import { RiskBadgeComponent } from '../../shared/components/risk-badge/risk-badge.component';
import { FindingCardComponent } from '../../shared/components/finding-card/finding-card.component';
import { DisclaimerComponent } from '../../shared/components/disclaimer/disclaimer.component';
import { LoadingStateComponent } from '../../shared/components/loading-state/loading-state.component';
import { ErrorStateComponent } from '../../shared/components/error-state/error-state.component';

@Component({
  selector: 'app-scan-details',
  imports: [IconComponent,
    CommonModule,
    RouterLink,
    RiskScoreComponent,
    RiskBadgeComponent,
    FindingCardComponent,
    DisclaimerComponent,
    LoadingStateComponent,
    ErrorStateComponent
  ],
  templateUrl: './scan-details.component.html',
  styleUrl: './scan-details.component.scss',
})
export class ScanDetailsComponent implements OnInit {
  private scanService = inject(SCAN_SERVICE);
  private route = inject(ActivatedRoute);

  scan = signal<ScanResponse | null>(null);
  loading = signal(true);
  error = signal(false);
  errorMessage = signal('');

  readonly isMock = environment.useMockApi;

  arrowLeftIcon = ArrowLeft;
  shieldAlertIcon = ShieldAlert;
  lightbulbIcon = Lightbulb;
  clockIcon = Clock;
  fileTextIcon = FileText;
  linkIcon = Link2;

  ngOnInit() {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.loadScan(id);
      } else {
        this.error.set(true);
        this.errorMessage.set('No scan ID was provided.');
        this.loading.set(false);
      }
    });
  }

  loadScan(id: string) {
    this.loading.set(true);
    this.error.set(false);
    this.scanService.getScanById(id).subscribe({
      next: (data) => {
        this.scan.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err?.userMessage ?? 'Unable to load scan details.');
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }
}
