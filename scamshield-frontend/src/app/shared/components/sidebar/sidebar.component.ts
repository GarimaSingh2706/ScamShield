import { Component, inject } from '@angular/core';
import { IconComponent } from '../icon/icon.component';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { ShieldCheck, LayoutDashboard, ScanSearch, History, BookOpen, Settings } from 'lucide-angular';

interface NavItem {
  label: string;
  route: string;
  icon: typeof LayoutDashboard;
}

@Component({
  selector: 'app-sidebar',
  imports: [IconComponent, RouterLink, RouterLinkActive
  ],
  template: `
    <aside class="sidebar" role="navigation" aria-label="Primary navigation">
      <div class="sidebar__header">
        <app-icon [data]="shieldIcon" class="sidebar__logo" aria-hidden="true" />
        <span class="sidebar__brand">ScamShield</span>
      </div>

      <nav class="sidebar__nav">
        @for (item of navItems; track item.route) {
          <a
            [routerLink]="item.route"
            routerLinkActive="sidebar__link--active"
            class="sidebar__link"
            [attr.aria-current]="isActive(item.route) ? 'page' : null"
          >
            <app-icon [data]="item.icon" class="sidebar__icon" aria-hidden="true" />
            <span>{{ item.label }}</span>
          </a>
        }
      </nav>

      <div class="sidebar__footer">
        <div class="sidebar__version">
          <span class="sidebar__version-label">Version</span>
          <span class="sidebar__version-value">{{ version }}</span>
        </div>
        <p class="sidebar__disclaimer">
          Risk indicators, not guarantees. Always verify independently.
        </p>
      </div>
    </aside>
  `,
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent {
  shieldIcon = ShieldCheck;
  version = '1.0.0-mvp';

  navItems: NavItem[] = [
    { label: 'Dashboard', route: '/dashboard', icon: LayoutDashboard },
    { label: 'Scanner', route: '/scan', icon: ScanSearch },
    { label: 'History', route: '/history', icon: History },
    { label: 'Safety Guide', route: '/safety-guide', icon: BookOpen },
    { label: 'Settings', route: '/settings', icon: Settings }
  ];

  private router = inject(Router);

  isActive(route: string): boolean {
    return this.router.url === route || this.router.url.startsWith(route + '/');
  }
}
