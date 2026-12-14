import { Routes } from '@angular/router';
import { AppShellComponent } from './shared/components/app-shell/app-shell.component';

export const routes: Routes = [
  {
    path: '',
    component: AppShellComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
        title: 'Dashboard — ScamShield',
      },
      {
        path: 'scan',
        loadComponent: () =>
          import('./features/scanner/scanner.component').then((m) => m.ScannerComponent),
        title: 'Scanner — ScamShield',
      },
      {
        path: 'history',
        loadComponent: () =>
          import('./features/history/history.component').then((m) => m.HistoryComponent),
        title: 'Scan History — ScamShield',
      },
      {
        path: 'history/:id',
        loadComponent: () =>
          import('./features/scan-details/scan-details.component').then((m) => m.ScanDetailsComponent),
        title: 'Scan Details — ScamShield',
      },
      {
        path: 'safety-guide',
        loadComponent: () =>
          import('./features/safety-guide/safety-guide.component').then((m) => m.SafetyGuideComponent),
        title: 'Safety Guide — ScamShield',
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./features/settings/settings.component').then((m) => m.SettingsComponent),
        title: 'Settings — ScamShield',
      },
      {
        path: 'not-found',
        loadComponent: () =>
          import('./features/not-found/not-found.component').then((m) => m.NotFoundComponent),
        title: 'Page Not Found — ScamShield',
      },
    ],
  },
  { path: '**', redirectTo: 'not-found' },
];
