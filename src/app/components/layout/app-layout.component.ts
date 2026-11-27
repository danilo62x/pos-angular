import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { UiService } from '../../core/services/ui.service';
import { AppSidebarComponent } from './app-sidebar.component';
import { AppHeaderComponent } from './app-header.component';
import { AppFooterComponent } from './app-footer.component';
import { ToastStackComponent } from '../ui/toast-stack.component';
import { CookieBannerComponent } from '../ui/cookie-banner.component';

@Component({
  selector: 'app-app-layout',
  standalone: true,
  imports: [RouterOutlet, AppSidebarComponent, AppHeaderComponent, AppFooterComponent, ToastStackComponent, CookieBannerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex h-screen overflow-hidden" style="background-color: var(--tx-body-bg)">
      <app-app-sidebar />

      @if (ui.sidebarMobileOpen()) {
        <div class="fixed inset-0 z-40 bg-gray-900/50 lg:hidden" (click)="ui.toggleSidebarMobile(false)"></div>
      }

      <div class="relative flex flex-1 flex-col overflow-x-hidden overflow-y-auto">
        <app-app-header />
        <main class="flex-1">
          @if (wide()) {
            <div class="h-full p-3 md:p-4">
              <router-outlet />
            </div>
          } @else {
            <div class="mx-auto max-w-screen-2xl p-4 md:p-6 2xl:p-10">
              <router-outlet />
            </div>
          }
        </main>
        @if (!wide()) {
          <app-app-footer />
        }
      </div>

      <app-toast-stack />
      <app-cookie-banner />
    </div>
  `,
})
export class AppLayoutComponent {
  ui = inject(UiService);
  private router = inject(Router);

  // The PDV / point-of-sale screen uses the full width of the viewport.
  readonly wide = signal(this.router.url.split('?')[0] === '/app/pdv');

  constructor() {
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe((e) => {
      const url = (e as NavigationEnd).urlAfterRedirects.split('?')[0];
      this.wide.set(url === '/app/pdv');
    });
  }
}
