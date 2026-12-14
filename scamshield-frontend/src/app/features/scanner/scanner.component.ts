import { Component, inject, signal, computed } from '@angular/core';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ScanSearch,
  Link2,
  MessageSquareText,
  ShieldAlert,
  RotateCcw,
  Lightbulb,
  AlertTriangle,
  Lock,
  ArrowRight, } from 'lucide-angular';
import { SCAN_SERVICE } from '../../core/services/scan.service';
import { ScanRequest, ScanResponse, ScanType } from '../../core/models/scan.models';
import { environment } from '../../../environments/environment';
import { RiskScoreComponent } from '../../shared/components/risk-score/risk-score.component';
import { RiskBadgeComponent } from '../../shared/components/risk-badge/risk-badge.component';
import { FindingCardComponent } from '../../shared/components/finding-card/finding-card.component';
import { DisclaimerComponent } from '../../shared/components/disclaimer/disclaimer.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';

type ScanTab = 'MESSAGE' | 'URL';
type ScanStatus = 'idle' | 'loading' | 'success' | 'error';

const MAX_MESSAGE_LENGTH = 2000;
const MAX_URL_LENGTH = 500;

@Component({
  selector: 'app-scanner',
  imports: [IconComponent,
    CommonModule,
    FormsModule,
    RouterLink,
    RiskScoreComponent,
    RiskBadgeComponent,
    FindingCardComponent,
    DisclaimerComponent,
    PageHeaderComponent
  ],
  templateUrl: './scanner.component.html',
  styleUrl: './scanner.component.scss',
})
export class ScannerComponent {
  private scanService = inject(SCAN_SERVICE);

  activeTab = signal<ScanTab>('MESSAGE');
  content = signal('');
  status = signal<ScanStatus>('idle');
  result = signal<ScanResponse | null>(null);
  errorMessage = signal('');

  readonly maxMessageLength = MAX_MESSAGE_LENGTH;
  readonly maxUrlLength = MAX_URL_LENGTH;
  readonly isMock = environment.useMockApi;

  scanSearchIcon = ScanSearch;
  messageIcon = MessageSquareText;
  linkIcon = Link2;
  shieldAlertIcon = ShieldAlert;
  rotateIcon = RotateCcw;
  lightbulbIcon = Lightbulb;
  alertTriangleIcon = AlertTriangle;
  lockIcon = Lock;
  arrowRightIcon = ArrowRight;

  maxLength = computed(() => (this.activeTab() === 'MESSAGE' ? MAX_MESSAGE_LENGTH : MAX_URL_LENGTH));
  charCount = computed(() => this.content().length);
  isOverLimit = computed(() => this.charCount() > this.maxLength());
  canScan = computed(
    () => this.content().trim().length > 0 && !this.isOverLimit() && this.status() !== 'loading',
  );

  setTab(tab: ScanTab) {
    if (tab === this.activeTab()) return;
    this.activeTab.set(tab);
    this.content.set('');
    this.status.set('idle');
    this.result.set(null);
    this.errorMessage.set('');
  }

  onContentInput(value: string) {
    this.content.set(value);
  }

  scan(_form: NgForm) {
    if (!this.canScan()) return;

    const request: ScanRequest = {
      type: this.activeTab(),
      content: this.content().trim(),
    };

    this.status.set('loading');
    this.errorMessage.set('');
    this.result.set(null);

    this.scanService.submitScan(request).subscribe({
      next: (response) => {
        this.result.set(response);
        this.status.set('success');
      },
      error: (err) => {
        this.errorMessage.set(err?.userMessage ?? 'Unable to complete the scan. Please try again.');
        this.status.set('error');
      },
    });
  }

  reset() {
    this.content.set('');
    this.result.set(null);
    this.status.set('idle');
    this.errorMessage.set('');
  }
}
