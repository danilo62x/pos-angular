import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { PaymentMethod } from '../../data/types';
import { formatCurrency } from '../../lib/format';
import { IconComponent } from '../ui/icon-base.component';

const METHODS: { id: PaymentMethod; icon: string; labelKey: string }[] = [
  { id: 'cash', icon: 'banknote', labelKey: 'payment.cash' },
  { id: 'card', icon: 'credit-card', labelKey: 'payment.card' },
  { id: 'pix', icon: 'pix', labelKey: 'payment.pix' },
];

const QUICK = [0, 50, 100, 200];

@Component({
  selector: 'app-payment-panel',
  standalone: true,
  imports: [FormsModule, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-4" *transloco="let t">
      <div class="grid grid-cols-3 gap-2">
        @for (m of methods; track m.id) {
          <button
            type="button"
            (click)="method.set(m.id)"
            [class]="
              'flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-xs font-medium transition ' +
              (method() === m.id
                ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400'
                : 'border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800')
            "
          >
            <app-icon [name]="m.icon" [size]="22" />
            {{ t(m.labelKey) }}
          </button>
        }
      </div>

      @if (method() === 'cash') {
        <div class="space-y-2">
          <label class="block text-xs font-medium text-muted">{{ t('pdv.amountReceived') }}</label>
          <input
            type="number"
            inputmode="decimal"
            [min]="0"
            step="0.01"
            [ngModel]="tendered()"
            (ngModelChange)="tendered.set($event)"
            [placeholder]="fmt(total)"
            class="focus-ring h-12 w-full rounded-lg border border-themed bg-transparent px-3 text-right text-lg font-semibold text-heading"
          />
          <div class="flex flex-wrap gap-2">
            @for (q of quick; track q) {
              <button
                type="button"
                (click)="tendered.set(q === 0 ? total : q)"
                class="rounded-lg border border-themed px-3 py-1.5 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                {{ q === 0 ? t('pdv.exact') : fmt(q) }}
              </button>
            }
          </div>
        </div>
      }

      <div class="rounded-xl bg-gray-50 p-4 dark:bg-gray-800/50">
        <div class="flex items-center justify-between text-sm">
          <span class="text-muted">{{ t('pdv.total') }}</span>
          <span class="text-xl font-bold text-heading">{{ fmt(total) }}</span>
        </div>
        @if (method() === 'cash') {
          <div class="mt-2 flex items-center justify-between text-sm">
            <span class="text-muted">{{ t('pdv.change') }}</span>
            <span [class]="'font-semibold ' + (insufficient() ? 'text-error-500' : 'text-success-600')">
              {{ fmt(change()) }}
            </span>
          </div>
        }
      </div>

      <button
        type="button"
        (click)="confirm()"
        [disabled]="disabled || insufficient()"
        class="focus-ring flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <app-icon name="check-circle" [size]="18" />
        {{ t('pdv.finalize') }}
      </button>
    </div>
  `,
})
export class PaymentPanelComponent {
  private transloco = inject(TranslocoService);

  private _total = signal(0);
  @Input({ required: true }) set total(v: number) {
    this._total.set(v);
    this.tendered.set(null);
  }
  get total() {
    return this._total();
  }

  @Input() disabled = false;
  @Output() confirmed = new EventEmitter<{ payment: PaymentMethod; tendered: number }>();

  readonly methods = METHODS;
  readonly quick = QUICK;
  readonly method = signal<PaymentMethod>('cash');
  readonly tendered = signal<number | null>(null);

  private tenderedNum = computed(() => Number(this.tendered() ?? 0) || 0);
  readonly change = computed(() => (this.method() === 'cash' ? Math.max(0, this.tenderedNum() - this.total) : 0));
  readonly insufficient = computed(
    () => this.method() === 'cash' && this.tenderedNum() > 0 && this.tenderedNum() < this.total
  );

  fmt(v: number) {
    return formatCurrency(v, this.transloco.getActiveLang());
  }

  confirm() {
    if (this.disabled) return;
    const value = this.method() === 'cash' ? (this.tenderedNum() >= this.total ? this.tenderedNum() : this.total) : this.total;
    this.confirmed.emit({ payment: this.method(), tendered: value });
  }
}
