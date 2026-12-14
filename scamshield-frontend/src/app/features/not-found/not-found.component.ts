import { Component } from '@angular/core';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { RouterLink } from '@angular/router';
import { ShieldAlert, ArrowLeft } from 'lucide-angular';

@Component({
  selector: 'app-not-found',
  imports: [IconComponent, RouterLink
  ],
  template: `
    <div class="not-found">
      <div class="not-found__icon">
        <app-icon [data]="alertIcon" aria-hidden="true" />
      </div>
      <h1 class="not-found__title">Page not found</h1>
      <p class="not-found__text">
        The page you're looking for doesn't exist or may have been moved.
      </p>
      <a routerLink="/dashboard" class="btn btn-primary">
        <app-icon [data]="arrowIcon" aria-hidden="true" />
        Back to dashboard
      </a>
    </div>
  `,
  styleUrl: './not-found.component.scss',
})
export class NotFoundComponent {
  alertIcon = ShieldAlert;
  arrowIcon = ArrowLeft;
}
