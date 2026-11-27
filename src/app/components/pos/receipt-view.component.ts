import { ChangeDetectionStrategy, Component, EventEmitter, Output, inject, input } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { Sale } from '../../data/types';
import { formatCurrency, formatDateTime } from '../../lib/format';
import { IconComponent } from '../ui/icon-base.component';

@Component({
  selector: 'app-receipt-view',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex h-full flex-col" *transloco="let t">
      <div class="flex flex-1 flex-col items-center overflow-y-auto px-2 py-4">
        <span class="flex h-14 w-14 items-center justify-center rounded-full bg-success-50 text-success-600 dark:bg-success-500/15">
          <app-icon name="check-circle" [size]="30" />
        </span>
        <h3 class="mt-4 text-lg font-semibold text-heading">{{ t('pdv.saleCompleted') }}</h3>
        <p class="text-sm text-muted">{{ sale().code }}</p>

        <div class="mt-5 w-full max-w-sm rounded-xl border border-dashed border-themed bg-gray-50/60 p-4 text-sm dark:bg-gray-900/40">
          <div class="mb-3 flex items-center justify-between text-xs text-muted">
            <span>{{ dateTime(sale().createdAt) }}</span>
            <span>{{ sale().operator }}</span>
          </div>
          <div class="space-y-1.5 border-y border-themed py-3">
            @for (it of sale().items; track it.productId) {
              <div class="flex justify-between gap-2">
                <span class="truncate text-body">{{ it.qty }}× {{ it.name }}</span>
                <span class="shrink-0 font-medium text-heading">{{ fmt(it.price * it.qty) }}</span>
              </div>
            }
          </div>
          <div class="mt-3 space-y-1">
            <div class="flex justify-between text-muted">
              <span>{{ t('pdv.subtotal') }}</span>
              <span class="text-body">{{ fmt(sale().subtotal) }}</span>
            </div>
            @if (sale().discount > 0) {
              <div class="flex justify-between text-muted">
                <span>{{ t('pdv.discount') }}</span>
                <span class="text-body">- {{ fmt(sale().discount) }}</span>
              </div>
            }
            <div class="flex justify-between pt-1 text-base font-bold text-heading">
              <span>{{ t('pdv.total') }}</span>
              <span>{{ fmt(sale().total) }}</span>
            </div>
            <div class="flex justify-between text-muted">
              <span>{{ t('payment.' + sale().payment) }}</span>
              <span class="text-body">{{ fmt(sale().tendered) }}</span>
            </div>
            @if (sale().payment === 'cash') {
              <div class="flex justify-between text-muted">
                <span>{{ t('pdv.change') }}</span>
                <span class="text-body">{{ fmt(sale().change) }}</span>
              </div>
            }
          </div>
        </div>
      </div>

      <div class="flex gap-2 border-t border-themed pt-4">
        <button
          type="button"
          (click)="print()"
          class="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-themed text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          <app-icon name="printer" [size]="16" />
          {{ t('pdv.print') }}
        </button>
        <button
          type="button"
          (click)="newSale.emit()"
          class="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <app-icon name="plus" [size]="16" />
          {{ t('pdv.newSale') }}
        </button>
      </div>
    </div>
  `,
})
export class ReceiptViewComponent {
  private transloco = inject(TranslocoService);
  readonly sale = input.required<Sale>();
  @Output() newSale = new EventEmitter<void>();

  fmt(v: number) {
    return formatCurrency(v, this.transloco.getActiveLang());
  }
  dateTime(iso: string) {
    return formatDateTime(iso, this.transloco.getActiveLang());
  }
  print() {
    window.print();
  }
}
