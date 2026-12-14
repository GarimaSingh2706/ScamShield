import { Component, Input } from '@angular/core';
import { IconComponent } from '../icon/icon.component';
import { Info } from 'lucide-angular';

@Component({
  selector: 'app-disclaimer',
  imports: [IconComponent],
  template: `
    <div class="disclaimer" role="note">
      <app-icon [data]="infoIcon" class="disclaimer__icon" aria-hidden="true" />
      <p class="disclaimer__text"><ng-content /></p>
    </div>
  `,
  styleUrl: './disclaimer.component.scss',
})
export class DisclaimerComponent {
  infoIcon = Info;
}
