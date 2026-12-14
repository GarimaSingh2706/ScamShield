import { Component, Input, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { getRiskBand } from '../../../core/models/scan.models';

@Component({
  selector: 'app-risk-score',
  imports: [CommonModule],
  template: `
    <div class="risk-score" role="img" [attr.aria-label]="'Risk score: ' + score + ' out of 100, ' + band().label">
      <div class="risk-score__gauge">
        <svg viewBox="0 0 200 120" class="risk-score__svg" aria-hidden="true">
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="#2a3a52"
            stroke-width="14"
            stroke-linecap="round"
          />
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            [attr.stroke]="band().color"
            stroke-width="14"
            stroke-linecap="round"
            [attr.stroke-dasharray]="circumference"
            [attr.stroke-dashoffset]="dashOffset()"
            class="risk-score__arc"
          />
        </svg>
        <div class="risk-score__center">
          <span class="risk-score__value" [style.color]="band().color">{{ score }}</span>
          <span class="risk-score__max">/ 100</span>
        </div>
      </div>
      <div class="risk-score__info">
        <span class="risk-score__label" [style.color]="band().color">{{ band().label }}</span>
        <span class="risk-score__desc">{{ band().description }}</span>
      </div>
    </div>
  `,
  styleUrl: './risk-score.component.scss',
})
export class RiskScoreComponent {
  private _score = signal(0);

  @Input({ required: true })
  set score(value: number) {
    this._score.set(Math.max(0, Math.min(100, value)));
  }
  get score(): number {
    return this._score();
  }

  readonly circumference = 251.327;

  band = computed(() => getRiskBand(this._score()));

  dashOffset = computed(() => {
    const pct = this._score() / 100;
    return this.circumference * (1 - pct);
  });
}
