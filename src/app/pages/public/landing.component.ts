import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { IconComponent } from '../../components/ui/icon-base.component';
import { usePageTitle } from '../../core/page-title';

const FEATURE_KEYS = ['pdv', 'stock', 'cash', 'payments', 'reports', 'offline'] as const;
const FEATURE_ICONS: Record<string, string> = {
  pdv: 'cash-register',
  stock: 'package',
  cash: 'banknote',
  payments: 'credit-card',
  reports: 'bar-chart',
  offline: 'globe',
};

const STATS = [
  { key: 'sales', value: '4,8M+' },
  { key: 'stores', value: '12k' },
  { key: 'uptime', value: '99,9%' },
  { key: 'rating', value: '4,9/5' },
];

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t">
      <!-- Hero -->
      <section class="relative overflow-hidden">
        <div class="absolute inset-0 -z-10">
          <div class="absolute -top-40 left-1/2 h-[480px] w-[480px] -translate-x-1/2 rounded-full bg-brand-200/40 blur-3xl dark:bg-brand-500/10"></div>
        </div>
        <div class="mx-auto max-w-7xl px-4 pt-16 pb-12 sm:px-6 lg:px-8 lg:pt-24">
          <div class="mx-auto max-w-3xl text-center">
            <span class="inline-flex items-center gap-2 rounded-full border border-themed bg-card-bg px-4 py-1.5 text-xs font-medium text-brand-600 surface-card dark:text-brand-400">
              <app-icon name="cash-register" [size]="14" />
              {{ t('landing.hero.badge') }}
            </span>
            <h1 class="mt-6 text-title-md font-bold tracking-tight text-heading sm:text-title-lg">
              {{ t('landing.hero.title') }}
            </h1>
            <p class="mx-auto mt-5 max-w-2xl text-lg text-muted">{{ t('landing.hero.subtitle') }}</p>
            <div class="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a routerLink="/registro" class="flex h-12 items-center gap-2 rounded-xl bg-brand-500 px-7 text-sm font-semibold text-white shadow-theme-md transition hover:bg-brand-600">
                {{ t('landing.hero.ctaPrimary') }}
                <app-icon name="arrow-right" [size]="18" />
              </a>
              <a routerLink="/recursos" class="flex h-12 items-center gap-2 rounded-xl border border-themed px-7 text-sm font-semibold text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
                {{ t('landing.hero.ctaSecondary') }}
              </a>
            </div>
            <p class="mt-4 text-xs text-muted">{{ t('landing.hero.note') }}</p>
          </div>

          <!-- mock dashboard preview -->
          <div class="mx-auto mt-14 max-w-5xl">
            <div class="surface-card overflow-hidden rounded-2xl border shadow-theme-xl">
              <div class="flex items-center gap-1.5 border-b border-themed px-4 py-3">
                <span class="h-3 w-3 rounded-full bg-error-400"></span>
                <span class="h-3 w-3 rounded-full bg-warning-400"></span>
                <span class="h-3 w-3 rounded-full bg-success-400"></span>
              </div>
              <img src="https://images.unsplash.com/photo-1567958451986-2de427a4a0be?w=1200&h=640&fit=crop&q=70&auto=format" alt="PDV preview" class="aspect-[1200/640] w-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      <!-- Stats -->
      <section class="border-y border-themed bg-card-bg surface-card">
        <div class="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
          @for (s of stats; track s.key) {
            <div class="text-center">
              <p class="text-title-sm font-bold text-heading">{{ s.value }}</p>
              <p class="mt-1 text-sm text-muted">{{ t('landing.stats.' + s.key) }}</p>
            </div>
          }
        </div>
      </section>

      <!-- Features -->
      <section class="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div class="mx-auto max-w-2xl text-center">
          <h2 class="text-title-sm font-bold text-heading">{{ t('landing.features.title') }}</h2>
          <p class="mt-3 text-muted">{{ t('landing.features.subtitle') }}</p>
        </div>
        <div class="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          @for (key of featureKeys; track key) {
            <div class="surface-card rounded-2xl border p-6 transition hover:shadow-theme-md">
              <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <app-icon [name]="featureIcons[key]" [size]="24" />
              </span>
              <h3 class="mt-5 text-lg font-semibold text-heading">{{ t('landing.features.' + key + '.title') }}</h3>
              <p class="mt-2 text-sm text-muted">{{ t('landing.features.' + key + '.desc') }}</p>
            </div>
          }
        </div>
      </section>

      <!-- How it works -->
      <section class="border-t border-themed bg-card-bg surface-card">
        <div class="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div class="mx-auto max-w-2xl text-center">
            <h2 class="text-title-sm font-bold text-heading">{{ t('landing.how.title') }}</h2>
          </div>
          <div class="mt-12 grid gap-8 md:grid-cols-3">
            @for (step of steps; track step; let i = $index) {
              <div class="relative">
                <span class="flex h-12 w-12 items-center justify-center rounded-full bg-brand-500 text-lg font-bold text-white">{{ i + 1 }}</span>
                <h3 class="mt-5 text-lg font-semibold text-heading">{{ t('landing.how.' + step + '.title') }}</h3>
                <p class="mt-2 text-sm text-muted">{{ t('landing.how.' + step + '.desc') }}</p>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- CTA -->
      <section class="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div class="overflow-hidden rounded-3xl bg-brand-500 px-6 py-14 text-center shadow-theme-xl sm:px-12">
          <h2 class="text-title-sm font-bold text-white">{{ t('landing.cta.title') }}</h2>
          <p class="mx-auto mt-3 max-w-xl text-brand-100">{{ t('landing.cta.subtitle') }}</p>
          <a routerLink="/registro" class="mt-8 inline-flex h-12 items-center gap-2 rounded-xl bg-white px-7 text-sm font-semibold text-brand-600 transition hover:bg-brand-50">
            {{ t('landing.cta.button') }}
            <app-icon name="arrow-right" [size]="18" />
          </a>
        </div>
      </section>
    </div>
  `,
})
export class LandingPageComponent {
  readonly featureKeys = FEATURE_KEYS;
  readonly featureIcons = FEATURE_ICONS;
  readonly stats = STATS;
  readonly steps = ['step1', 'step2', 'step3'];

  constructor() {
    usePageTitle();
  }
}
