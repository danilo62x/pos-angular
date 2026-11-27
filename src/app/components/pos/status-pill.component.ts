import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import type { SaleStatus, PaymentMethod } from '../../data/types';

const STATUS_CLS: Record<SaleStatus, string> = {
  completed: 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500',
  refunded: 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500',
};

@Component({
  selector: 'app-sale-status-pill',
  standalone: true,
  imports: [TranslocoModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      *transloco="let t"
      [class]="'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ' + statusCls()"
    >
      {{ t('sales.status.' + status()) }}
    </span>
  `,
})
export class SaleStatusPillComponent {
  readonly status = input.required<SaleStatus>();
  statusCls() {
    return STATUS_CLS[this.status()];
  }
}

@Component({
  selector: 'app-payment-pill',
  standalone: true,
  imports: [TranslocoModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      *transloco="let t"
      class="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300"
    >
      {{ t('payment.' + payment()) }}
    </span>
  `,
})
export class PaymentPillComponent {
  readonly payment = input.required<PaymentMethod>();
}

export const PAYMENT_ICON: Record<PaymentMethod, string> = {
  cash: 'banknote',
  card: 'credit-card',
  pix: 'pix',
};
