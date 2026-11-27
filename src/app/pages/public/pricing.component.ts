import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { IconComponent } from '../../components/ui/icon-base.component';
import { usePageTitle } from '../../core/page-title';

const PLANS = [
  { id: 'starter', popular: false },
  { id: 'pro', popular: true },
  { id: 'business', popular: false },
] as const;

@Component({
  selector: 'app-pricing-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="mx-auto max-w-2xl text-center">
        <h1 class="text-title-md font-bold text-heading">{{ t('pricing.title') }}</h1>
        <p class="mt-3 text-muted">{{ t('pricing.subtitle') }}</p>
      </div>

      <div class="mx-auto mt-12 grid max-w-5xl gap-6 lg:grid-cols-3">
        @for (plan of plans; track plan.id) {
          <div
            [class]="
              'surface-card relative flex flex-col rounded-2xl border p-7 ' +
              (plan.popular ? 'border-brand-500 shadow-theme-lg ring-1 ring-brand-500' : '')
            "
          >
            @if (plan.popular) {
              <span class="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-500 px-3 py-1 text-xs font-semibold text-white">
                {{ t('pricing.popular') }}
              </span>
            }
            <h3 class="text-lg font-semibold text-heading">{{ t('pricing.plans.' + plan.id + '.name') }}</h3>
            <p class="mt-1 text-sm text-muted">{{ t('pricing.plans.' + plan.id + '.desc') }}</p>
            <div class="mt-5 flex items-baseline gap-1">
              <span class="text-title-sm font-bold text-heading">{{ t('pricing.plans.' + plan.id + '.price') }}</span>
              <span class="text-sm text-muted">{{ t('pricing.monthly') }}</span>
            </div>
            <ul class="mt-6 flex-1 space-y-3">
              @for (f of features(plan.id); track f) {
                <li class="flex items-start gap-2 text-sm text-body">
                  <app-icon name="check-circle" [size]="18" class="mt-0.5 shrink-0 text-success-500" />
                  {{ f }}
                </li>
              }
            </ul>
            <a
              routerLink="/registro"
              [class]="
                'mt-7 flex h-11 items-center justify-center rounded-lg text-sm font-medium transition ' +
                (plan.popular
                  ? 'bg-brand-500 text-white hover:bg-brand-600'
                  : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800')
              "
            >
              {{ t('pricing.cta') }}
            </a>
          </div>
        }
      </div>
    </div>
  `,
})
export class PricingPageComponent {
  private transloco = inject(TranslocoService);
  readonly plans = PLANS;

  constructor() {
    usePageTitle('pricing.title');
  }

  features(id: string): string[] {
    return (this.transloco.translate(`pricing.plans.${id}.features`) as unknown as string[]) ?? [];
  }
}
