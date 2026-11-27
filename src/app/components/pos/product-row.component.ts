import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import type { Product } from '../../data/types';
import { formatCurrency } from '../../lib/format';
import { StockBadgeComponent } from './stock-badge.component';

/** Compact product row used in low-stock alerts and list views. */
@Component({
  selector: 'app-product-row',
  standalone: true,
  imports: [StockBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-center gap-3 py-3">
      <img [src]="product().image" alt="" class="h-11 w-11 shrink-0 rounded-lg object-cover" />
      <div class="min-w-0 flex-1">
        <p class="truncate text-sm font-medium text-heading">{{ product().name }}</p>
        <p class="text-xs text-muted">{{ product().sku }}</p>
      </div>
      <div class="hidden sm:block">
        <app-stock-badge [product]="product()" />
      </div>
      <span class="w-20 text-right text-sm font-semibold text-heading">
        {{ fmt(product().price) }}
      </span>
      <ng-content />
    </div>
  `,
})
export class ProductRowComponent {
  private transloco = inject(TranslocoService);
  readonly product = input.required<Product>();

  fmt(v: number) {
    return formatCurrency(v, this.transloco.getActiveLang());
  }
}
