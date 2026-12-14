import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { MobileNavigationComponent } from '../mobile-navigation/mobile-navigation.component';

@Component({
  selector: 'app-app-shell',
  imports: [RouterOutlet, SidebarComponent, MobileNavigationComponent],
  template: `
    <div class="app-layout">
      <app-sidebar class="app-layout__sidebar" />
      <main class="app-layout__main">
        <router-outlet />
      </main>
      <app-mobile-navigation class="app-layout__mobile-nav" />
    </div>
  `,
  styleUrl: './app-shell.component.scss',
})
export class AppShellComponent {}
