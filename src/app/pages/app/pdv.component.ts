import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { PaymentMethod, Sale } from '../../data/types';
import { PosService } from '../../core/services/pos.service';
import { CashService } from '../../core/services/cash.service';
import { AuthService } from '../../core/services/auth.service';
import { UiService } from '../../core/services/ui.service';
import { filterProducts } from '../../data/query';
import { formatCurrency } from '../../lib/format';
import { ProductSearchInputComponent } from '../../components/pos/product-search-input.component';
import { CartLineComponent } from '../../components/pos/cart-line.component';
import { PaymentPanelComponent } from '../../components/pos/payment-panel.component';
import { ReceiptViewComponent } from '../../components/pos/receipt-view.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-pdv-page',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    TranslocoModule,
    ProductSearchInputComponent,
    CartLineComponent,
    PaymentPanelComponent,
    ReceiptViewComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid h-full gap-3 lg:grid-cols-[1fr_400px]" *transloco="let t">
      <!-- LEFT: search + product grid -->
      <div class="flex min-h-0 flex-col gap-3">
        <app-product-search-input (pickProduct)="pos.addToSale($event, 1)" />
        <p class="px-1 text-xs text-muted">{{ t('pdv.shortcutHint') }}</p>

        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            (click)="categoryId.set(null)"
            [class]="chipClass(categoryId() === null)"
          >
            {{ t('common.all') }}
          </button>
          @for (c of pos.categories(); track c.id) {
            <button type="button" (click)="categoryId.set(c.id)" [class]="chipClass(categoryId() === c.id)">
              <span class="h-2 w-2 rounded-full" [style.backgroundColor]="c.color"></span>
              {{ c.name }}
            </button>
          }
        </div>

        <div class="grid flex-1 auto-rows-min grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3 xl:grid-cols-4">
          @for (p of grid(); track p.id) {
            <button
              type="button"
              [disabled]="p.stock === 0"
              (click)="pos.addToSale(p.id, 1)"
              class="surface-card group flex flex-col overflow-hidden rounded-xl border text-left transition hover:border-brand-300 hover:shadow-theme-sm disabled:opacity-40"
            >
              <img [src]="p.image" alt="" class="aspect-square w-full object-cover" />
              <div class="flex flex-1 flex-col p-2.5">
                <p class="line-clamp-2 text-xs font-medium text-heading">{{ p.name }}</p>
                <div class="mt-auto flex items-center justify-between pt-1.5">
                  <span class="text-sm font-bold text-brand-600 dark:text-brand-400">{{ fmt(p.price) }}</span>
                  <span class="text-[10px] text-muted">{{ p.stock }} {{ p.unit }}</span>
                </div>
              </div>
            </button>
          }
        </div>
      </div>

      <!-- RIGHT: cart / payment / receipt -->
      <div class="surface-card flex min-h-0 flex-col rounded-2xl border">
        @if (receipt()) {
          <div class="flex h-full flex-col p-4">
            <app-receipt-view [sale]="receipt()!" (newSale)="receipt.set(null)" />
          </div>
        } @else {
          <div class="flex items-center justify-between border-b border-themed px-4 py-3">
            <h2 class="flex items-center gap-2 font-semibold text-heading">
              <app-icon name="cart" [size]="18" />
              {{ t('pdv.cart') }}
            </h2>
            @if (pos.cart().length > 0) {
              <button type="button" (click)="pos.clearSale()" class="text-xs font-medium text-error-500 hover:text-error-600">
                {{ t('pdv.clear') }}
              </button>
            }
          </div>

          <div class="flex-1 overflow-y-auto px-4">
            @if (pos.cart().length === 0) {
              <div class="flex h-full flex-col items-center justify-center py-10 text-center">
                <span class="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400 dark:bg-gray-800">
                  <app-icon name="cart" [size]="26" />
                </span>
                <p class="mt-4 text-sm font-medium text-heading">{{ t('pdv.emptyCart') }}</p>
                <p class="mt-1 max-w-[16rem] text-xs text-muted">{{ t('pdv.emptyCartDesc') }}</p>
              </div>
            } @else {
              @for (line of pos.cart(); track line.productId) {
                <app-cart-line
                  [line]="line"
                  (qty)="pos.setQty(line.productId, $event)"
                  (remove)="pos.removeFromSale(line.productId)"
                />
              }
            }
          </div>

          @if (pos.cart().length > 0) {
            <div class="space-y-3 border-t border-themed p-4">
              <div class="flex items-center justify-between text-sm">
                <span class="text-muted">{{ t('pdv.subtotal') }} · {{ pos.cartCount() }} {{ itemsLower() }}</span>
                <span class="font-medium text-heading">{{ fmt(pos.cartSubtotal()) }}</span>
              </div>
              <div class="flex items-center justify-between gap-3">
                <label class="text-sm text-muted">{{ t('pdv.discountLabel') }}</label>
                <input
                  type="number"
                  [min]="0"
                  step="0.01"
                  [ngModel]="pos.discount() || null"
                  (ngModelChange)="pos.setDiscount($event || 0)"
                  placeholder="0,00"
                  class="focus-ring h-9 w-28 rounded-lg border border-themed bg-transparent px-2 text-right text-sm text-body"
                />
              </div>

              @if (cashOpen()) {
                <app-payment-panel [total]="pos.cartTotal()" (confirmed)="handleFinalize($event)" />
              } @else {
                <div class="rounded-xl border border-dashed border-warning-300 bg-warning-50 p-4 text-center dark:bg-warning-500/10">
                  <p class="text-sm font-medium text-warning-700 dark:text-warning-500">{{ t('pdv.noCashSession') }}</p>
                  <a routerLink="/app/caixa" class="mt-3 inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600">
                    <app-icon name="banknote" [size]="16" />
                    {{ t('pdv.openCash') }}
                  </a>
                </div>
              }
            </div>
          }
        }
      </div>
    </div>
  `,
})
export class PdvPageComponent {
  pos = inject(PosService);
  private cash = inject(CashService);
  private auth = inject(AuthService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  readonly categoryId = signal<number | null>(null);
  readonly receipt = signal<Sale | null>(null);

  readonly grid = computed(() =>
    filterProducts(this.pos.products(), { categoryId: this.categoryId() })
      .filter((p) => p.active)
      .slice(0, 24)
  );

  readonly cashOpen = computed(() => this.cash.session()?.status === 'open');

  fmt(v: number) {
    return formatCurrency(v, this.transloco.getActiveLang());
  }
  itemsLower() {
    return this.transloco.translate('pdv.items').toLowerCase();
  }

  chipClass(active: boolean) {
    return (
      'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ' +
      (active
        ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400'
        : 'border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800')
    );
  }

  handleFinalize(e: { payment: PaymentMethod; tendered: number }) {
    const operator = this.auth.user()?.name ?? 'Operador';
    const sale = this.pos.finalizeSale(e.payment, e.tendered, operator);
    if (e.payment === 'cash') this.cash.recordSale(sale.total);
    this.receipt.set(sale);
    this.ui.notifySuccess(this.transloco.translate('pdv.saleCompleted'));
  }

  constructor() {
    usePageTitle('pdv.title');
  }
}
