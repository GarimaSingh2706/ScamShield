import { Component, Input } from '@angular/core';
import { IconComponent } from '../icon/icon.component';
import { Loader2 } from 'lucide-angular';

@Component({
  selector: 'app-loading-state',
  imports: [IconComponent],
  template: `
    <div class="loading-state" role="status" aria-live="polite">
      <app-icon [data]="loaderIcon" class="loading-state__spinner" aria-hidden="true" />
      @if (message) {
        <p class="loading-state__text">{{ message }}</p>
      }
      <span class="sr-only">Loading…</span>
    </div>
  `,
  styleUrl: './loading-state.component.scss',
})
export class LoadingStateComponent {
  @Input() message = 'Loading…';
  loaderIcon = Loader2;
}
