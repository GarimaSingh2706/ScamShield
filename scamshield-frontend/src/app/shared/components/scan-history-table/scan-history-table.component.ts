import { Component, Input } from '@angular/core';
import { IconComponent } from '../icon/icon.component';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Eye } from 'lucide-angular';
import { RiskBadgeComponent } from '../risk-badge/risk-badge.component';
import { ScanSummary } from '../../../core/models/scan.models';

@Component({
  selector: 'app-scan-history-table',
  imports: [IconComponent, CommonModule, RouterLink, RiskBadgeComponent
  ],
  template: `
    <div class="history-table" role="table" aria-label="Scan history">
      <div class="history-table__head" role="rowgroup">
        <div class="history-table__row history-table__row--head" role="row">
          <div class="history-table__cell" role="columnheader">Summary</div>
          <div class="history-table__cell history-table__cell--type" role="columnheader">Type</div>
          <div class="history-table__cell history-table__cell--score" role="columnheader">Score</div>
          <div class="history-table__cell history-table__cell--risk" role="columnheader">Risk</div>
          <div class="history-table__cell history-table__cell--findings" role="columnheader">Findings</div>
          <div class="history-table__cell history-table__cell--date" role="columnheader">Date</div>
          <div class="history-table__cell history-table__cell--action" role="columnheader"><span class="sr-only">Actions</span></div>
        </div>
      </div>
      <div class="history-table__body" role="rowgroup">
        @for (scan of scans; track scan.scanId) {
          <div class="history-table__row" role="row">
            <div class="history-table__cell" role="cell" [attr.data-label]="'Summary'">
              <span class="history-table__summary">{{ scan.summary }}</span>
            </div>
            <div class="history-table__cell history-table__cell--type" role="cell" [attr.data-label]="'Type'">
              <span class="history-table__type" [class]="'history-table__type--' + scan.type.toLowerCase()">
                {{ scan.type }}
              </span>
            </div>
            <div class="history-table__cell history-table__cell--score" role="cell" [attr.data-label]="'Score'">
              <span class="history-table__score">{{ scan.riskScore }}</span>
            </div>
            <div class="history-table__cell history-table__cell--risk" role="cell" [attr.data-label]="'Risk'">
              <app-risk-badge [level]="scan.riskLevel" />
            </div>
            <div class="history-table__cell history-table__cell--findings" role="cell" [attr.data-label]="'Findings'">
              {{ scan.findingsCount }}
            </div>
            <div class="history-table__cell history-table__cell--date" role="cell" [attr.data-label]="'Date'">
              {{ scan.scannedAt | date: 'medium' }}
            </div>
            <div class="history-table__cell history-table__cell--action" role="cell" [attr.data-label]="'Actions'">
              <a [routerLink]="['/history', scan.scanId]" class="history-table__view" aria-label="View scan details">
                <app-icon [data]="viewIcon" aria-hidden="true" />
                <span class="sr-only">View</span>
              </a>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styleUrl: './scan-history-table.component.scss',
})
export class ScanHistoryTableComponent {
  @Input({ required: true }) scans: ScanSummary[] = [];

  viewIcon = Eye;
}
