import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { CashService } from '../../core/services/cash.service';
import { formatCurrency, formatDateTime } from '../../lib/format';
import { IconComponent } from '../ui/icon-base.component';

@Component({
  selector: 'app-cash-session-card',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      @if (!session()) {
        <div class="surface-card rounded-2xl border p-6 text-center">
          <span class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-500 dark:bg-gray-800">
            <app-icon name="banknote" [size]="26" />
          </span>
          <h3 class="mt-4 font-semibold text-heading">{{ t('cash.closedTitle') }}</h3>
          <p class="mt-1 text-sm text-muted">{{ t('cash.closedDesc') }}</p>
        </div>
      } @else {
        <div class="surface-card rounded-2xl border p-6">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-success-50 text-success-600 dark:bg-success-500/15">
                <app-icon name="banknote" [size]="22" />
              </span>
              <div>
                <h3 class="font-semibold text-heading">{{ t('cash.sessionTitle') }}</h3>
                <p class="text-xs text-muted">
                  {{ t('cash.openedAt') }} {{ dateTime(session()!.openedAt) }} · {{ session()!.operator }}
                </p>
              </div>
            </div>
            <span class="inline-flex items-center gap-1.5 rounded-full bg-success-50 px-3 py-1 text-xs font-medium text-success-700 dark:bg-success-500/15 dark:text-success-500">
              <span class="h-1.5 w-1.5 rounded-full bg-success-500"></span>
              {{ t('cash.statusOpen') }}
            </span>
          </div>

          <dl class="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div class="rounded-xl bg-gray-50 p-4 dark:bg-gray-800/50">
              <dt class="text-xs text-muted">{{ t('cash.opening') }}</dt>
              <dd class="mt-1 text-lg font-bold text-heading">{{ fmt(session()!.openingAmount) }}</dd>
            </div>
            <div class="rounded-xl bg-gray-50 p-4 dark:bg-gray-800/50">
              <dt class="text-xs text-muted">{{ t('cash.salesTotal') }}</dt>
              <dd class="mt-1 text-lg font-bold text-success-600">{{ fmt(totalSales()) }}</dd>
            </div>
            <div class="rounded-xl bg-gray-50 p-4 dark:bg-gray-800/50">
              <dt class="text-xs text-muted">{{ t('cash.suprimentos') }}</dt>
              <dd class="mt-1 text-lg font-bold text-heading">{{ fmt(suprimentos()) }}</dd>
            </div>
            <div class="rounded-xl bg-gray-50 p-4 dark:bg-gray-800/50">
              <dt class="text-xs text-muted">{{ t('cash.sangrias') }}</dt>
              <dd class="mt-1 text-lg font-bold text-error-500">- {{ fmt(sangrias()) }}</dd>
            </div>
            <div class="rounded-xl bg-gray-50 p-4 dark:bg-gray-800/50">
              <dt class="text-xs text-muted">{{ t('cash.expected') }}</dt>
              <dd class="mt-1 text-lg font-bold text-brand-600">{{ fmt(expected()) }}</dd>
            </div>
          </dl>
        </div>
      }
    </ng-container>
  `,
})
export class CashSessionCardComponent {
  private cash = inject(CashService);
  private transloco = inject(TranslocoService);

  readonly session = this.cash.session;
  readonly expected = computed(() => this.cash.expectedCash());
  readonly totalSales = computed(() => this.cash.totalSales());

  readonly sangrias = computed(() =>
    (this.session()?.movements ?? []).filter((m) => m.type === 'sangria').reduce((s, m) => s + m.amount, 0)
  );
  readonly suprimentos = computed(() =>
    (this.session()?.movements ?? []).filter((m) => m.type === 'suprimento').reduce((s, m) => s + m.amount, 0)
  );

  fmt(v: number) {
    return formatCurrency(v, this.transloco.getActiveLang());
  }
  dateTime(iso: string) {
    return formatDateTime(iso, this.transloco.getActiveLang());
  }
}
