import { Component, inject } from '@angular/core';
import { IconComponent } from '../icon/icon.component';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { LayoutDashboard, ScanSearch, History, BookOpen, Settings } from 'lucide-angular';

interface NavItem {
  label: string;
  route: string;
  icon: typeof LayoutDashboard;
}

@Component({
  selector: 'app-mobile-navigation',
  imports: [IconComponent, RouterLink, RouterLinkActive
  ],
  template: `
    <nav class="mobile-nav" role="navigation" aria-label="Mobile navigation">
      @for (item of navItems; track item.route) {
        <a
          [routerLink]="item.route"
          routerLinkActive="mobile-nav__item--active"
          class="mobile-nav__item"
          [attr.aria-current]="isActive(item.route) ? 'page' : null"
          [attr.aria-label]="item.label"
        >
          <app-icon [data]="item.icon" class="mobile-nav__icon" aria-hidden="true" />
          <span class="mobile-nav__label">{{ item.label }}</span>
        </a>
      }
    </nav>
  `,
  styleUrl: './mobile-navigation.component.scss',
})
export class MobileNavigationComponent {
  private router = inject(Router);

  navItems: NavItem[] = [
    { label: 'Dashboard', route: '/dashboard', icon: LayoutDashboard },
    { label: 'Scan', route: '/scan', icon: ScanSearch },
    { label: 'History', route: '/history', icon: History },
    { label: 'Guide', route: '/safety-guide', icon: BookOpen },
    { label: 'Settings', route: '/settings', icon: Settings }
  ];

  isActive(route: string): boolean {
    return this.router.url === route || this.router.url.startsWith(route + '/');
  }
}
