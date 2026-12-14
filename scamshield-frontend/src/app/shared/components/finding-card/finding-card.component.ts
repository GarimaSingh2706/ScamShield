import { Component, Input } from '@angular/core';
import { IconComponent } from '../icon/icon.component';
import { CommonModule } from '@angular/common';
import { AlertTriangle, AlertCircle, Info } from 'lucide-angular';
import { Finding, Severity } from '../../../core/models/scan.models';

@Component({
  selector: 'app-finding-card',
  imports: [IconComponent, CommonModule
  ],
  template: `
    <div class="finding" [class]="'finding--' + finding.severity.toLowerCase()">
      <div class="finding__icon" aria-hidden="true">
        @switch (finding.severity) {
          @case ('HIGH') {
            <app-icon [data]="alertCircleIcon" />
          }
          @case ('MEDIUM') {
            <app-icon [data]="alertTriangleIcon" />
          }
          @default {
            <app-icon [data]="infoIcon" />
          }
        }
      </div>
      <div class="finding__body">
        <div class="finding__header">
          <h4 class="finding__title">{{ finding.title }}</h4>
          <span class="finding__severity" [class]="'finding__severity--' + finding.severity.toLowerCase()">
            {{ finding.severity }}
          </span>
        </div>
        <p class="finding__desc">{{ finding.description }}</p>
        <code class="finding__code">{{ finding.ruleCode }}</code>
      </div>
    </div>
  `,
  styleUrl: './finding-card.component.scss',
})
export class FindingCardComponent {
  @Input({ required: true }) finding!: Finding;

  alertCircleIcon = AlertCircle;
  alertTriangleIcon = AlertTriangle;
  infoIcon = Info;
}
