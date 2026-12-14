import { Component, Input, Output, EventEmitter } from '@angular/core';
import { IconComponent } from '../icon/icon.component';
import { AlertCircle, RefreshCw } from 'lucide-angular';

@Component({
  selector: 'app-error-state',
  imports: [IconComponent],
  template: `
    <div class="error-state" role="alert" aria-live="assertive">
      <div class="error-state__icon" aria-hidden="true">
        <app-icon [data]="alertIcon" />
      </div>
      <h3 class="error-state__title">{{ title }}</h3>
      <p class="error-state__message">{{ message }}</p>
      @if (showRetry) {
        <button class="btn btn-secondary" (click)="onRetry.emit()">
          <app-icon [data]="refreshIcon" aria-hidden="true" />
          Try again
        </button>
      }
    </div>
  `,
  styleUrl: './error-state.component.scss',
})
export class ErrorStateComponent {
  @Input({ required: true }) title!: string;
  @Input({ required: true }) message!: string;
  @Input() showRetry = false;
  @Output() onRetry = new EventEmitter<void>();

  alertIcon = AlertCircle;
  refreshIcon = RefreshCw;
}
