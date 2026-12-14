import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RiskLevel, getRiskColor } from '../../../core/models/scan.models';

@Component({
  selector: 'app-risk-badge',
  imports: [CommonModule],
  template: `
    <span class="risk-badge" [class]="'risk-badge--' + level.toLowerCase()" [style.--badge-color]="color">
      <span class="risk-badge__dot" aria-hidden="true"></span>
      {{ level.replace('_', ' ') }}
    </span>
  `,
  styleUrl: './risk-badge.component.scss',
})
export class RiskBadgeComponent {
  @Input({ required: true }) level!: RiskLevel;

  get color(): string {
    return getRiskColor(this.level);
  }
}
