import { ChangeDetectionStrategy, Component, EventEmitter, Output, inject, input } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import type { CartLine } from '../../core/services/pos.service';
import { formatCurrency } from '../../lib/format';
import { QuantityStepperComponent } from '../ui/quantity-stepper.component';
import { IconComponent } from '../ui/icon-base.component';

@Component({
  selector: 'app-cart-line',
  standalone: true,
  imports: [QuantityStepperComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-center gap-3 border-b border-themed py-3 last:border-0">
      <div class="min-w-0 flex-1">
        <p class="truncate text-sm font-medium text-heading">{{ line().name }}</p>
        <p class="text-xs text-muted">{{ line().sku }} · {{ fmt(line().price) }}/{{ line().unit }}</p>
      </div>
      <app-quantity-stepper [value]="line().qty" (valueChange)="qty.emit($event)" [max]="line().stock" size="sm" />
      <span class="w-24 text-right text-sm font-semibold text-heading">
        {{ fmt(line().price * line().qty) }}
      </span>
      <button
        type="button"
        (click)="remove.emit()"
        class="text-gray-400 transition hover:text-error-500"
        aria-label="Remover"
      >
        <app-icon name="trash" [size]="16" />
      </button>
    </div>
  `,
})
export class CartLineComponent {
  private transloco = inject(TranslocoService);
  readonly line = input.required<CartLine>();
  @Output() qty = new EventEmitter<number>();
  @Output() remove = new EventEmitter<void>();

  fmt(v: number) {
    return formatCurrency(v, this.transloco.getActiveLang());
  }
}
