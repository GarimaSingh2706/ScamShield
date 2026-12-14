import { Component, inject, signal } from '@angular/core';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { CommonModule } from '@angular/common';
import { Settings as SettingsIcon,
  Moon,
  Sun,
  Trash2,
  Info,
  Shield,
  Database,
  CheckCircle2,
  AlertTriangle, } from 'lucide-angular';
import { SCAN_SERVICE } from '../../core/services/scan.service';
import { environment } from '../../../environments/environment';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { DisclaimerComponent } from '../../shared/components/disclaimer/disclaimer.component';

type ThemePreference = 'dark' | 'dark-contrast';

@Component({
  selector: 'app-settings',
  imports: [IconComponent,
    CommonModule,
    PageHeaderComponent,
    DisclaimerComponent
  ],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss',
})
export class SettingsComponent {
  private scanService = inject(SCAN_SERVICE);

  theme = signal<ThemePreference>('dark');
  clearing = signal(false);
  cleared = signal(false);
  clearError = signal(false);

  readonly appVersion = environment.appVersion;
  readonly isMock = environment.useMockApi;
  readonly apiBaseUrl = environment.apiBaseUrl;

  settingsIcon = SettingsIcon;
  moonIcon = Moon;
  sunIcon = Sun;
  trashIcon = Trash2;
  infoIcon = Info;
  shieldIcon = Shield;
  databaseIcon = Database;
  checkIcon = CheckCircle2;
  alertIcon = AlertTriangle;

  setTheme(theme: ThemePreference) {
    this.theme.set(theme);
  }

  clearHistory() {
    this.clearing.set(true);
    this.cleared.set(false);
    this.clearError.set(false);
    this.scanService.clearHistory().subscribe({
      next: () => {
        this.clearing.set(false);
        this.cleared.set(true);
        setTimeout(() => this.cleared.set(false), 3000);
      },
      error: () => {
        this.clearing.set(false);
        this.clearError.set(true);
      },
    });
  }
}
