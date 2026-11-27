import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { IconComponent } from '../../components/ui/icon-base.component';
import { usePageTitle } from '../../core/page-title';

const ITEMS = ['pdv', 'stock', 'suppliers', 'cash', 'reports', 'multi'] as const;
const ICONS: Record<string, string> = {
  pdv: 'cash-register',
  stock: 'package',
  suppliers: 'truck',
  cash: 'banknote',
  reports: 'bar-chart',
  multi: 'globe',
};

@Component({
  selector: 'app-features-page',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="mx-auto max-w-2xl text-center">
        <h1 class="text-title-md font-bold text-heading">{{ t('features.title') }}</h1>
        <p class="mt-3 text-muted">{{ t('features.subtitle') }}</p>
      </div>
      <div class="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        @for (key of items; track key) {
          <div class="surface-card rounded-2xl border p-6 transition hover:shadow-theme-md">
            <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <app-icon [name]="icons[key]" [size]="24" />
            </span>
            <h3 class="mt-5 text-lg font-semibold text-heading">{{ t('features.items.' + key + '.title') }}</h3>
            <p class="mt-2 text-sm text-muted">{{ t('features.items.' + key + '.desc') }}</p>
          </div>
        }
      </div>
    </div>
  `,
})
export class FeaturesPageComponent {
  readonly items = ITEMS;
  readonly icons = ICONS;
  constructor() {
    usePageTitle('features.title');
  }
}
