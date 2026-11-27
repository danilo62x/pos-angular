import { ChangeDetectionStrategy, Component, TemplateRef, ViewChild, computed, inject, signal } from '@angular/core';
import { AfterViewInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { Sale, PaymentMethod } from '../../data/types';
import { PosService } from '../../core/services/pos.service';
import { filterSales } from '../../data/query';
import { formatCurrency, formatDateTime } from '../../lib/format';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { DataTableComponent, DataColumn } from '../../components/ui/data-table.component';
import { DrawerComponent } from '../../components/ui/drawer.component';
import { FilterBarComponent } from '../../components/ui/filter-bar.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { SaleStatusPillComponent, PaymentPillComponent } from '../../components/pos/status-pill.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-sales-page',
  standalone: true,
  imports: [
    FormsModule,
    TranslocoModule,
    PageHeaderComponent,
    DataTableComponent,
    DrawerComponent,
    FilterBarComponent,
    EmptyStateComponent,
    SaleStatusPillComponent,
    PaymentPillComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t">
      <app-page-header [title]="t('sales.title')" [subtitle]="t('sales.subtitle')" />

      <app-filter-bar [search]="query()" (searchChange)="query.set($event)" [searchPlaceholder]="t('common.search')">
        <label class="flex items-center gap-2 text-sm text-muted">
          <span class="whitespace-nowrap">{{ t('sales.filterPayment') }}</span>
          <select [ngModel]="payment()" (ngModelChange)="payment.set($event)" class="focus-ring rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body">
            <option value="">{{ t('common.all') }}</option>
            <option value="cash">{{ t('payment.cash') }}</option>
            <option value="card">{{ t('payment.card') }}</option>
            <option value="pix">{{ t('payment.pix') }}</option>
          </select>
        </label>
        <label class="flex items-center gap-2 text-sm text-muted">
          <span class="whitespace-nowrap">{{ t('sales.filterOperator') }}</span>
          <select [ngModel]="operator()" (ngModelChange)="operator.set($event)" class="focus-ring rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body">
            <option value="">{{ t('common.all') }}</option>
            @for (o of operators(); track o) {
              <option [value]="o">{{ o }}</option>
            }
          </select>
        </label>
        <label class="flex items-center gap-2 text-sm text-muted">
          <span class="whitespace-nowrap">{{ t('sales.filterPeriod') }}</span>
          <select [ngModel]="days()" (ngModelChange)="days.set(+$event)" class="focus-ring rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body">
            <option [value]="0">{{ t('sales.period.all') }}</option>
            <option [value]="1">{{ t('sales.period.today') }}</option>
            <option [value]="7">{{ t('sales.period.week') }}</option>
            <option [value]="30">{{ t('sales.period.month') }}</option>
          </select>
        </label>
      </app-filter-bar>

      @if (filtered().length > 0) {
        <app-data-table [columns]="columns()" [data]="filtered()" [pageSize]="10" [searchable]="false" />
      } @else {
        <div class="surface-card rounded-xl border">
          <app-empty-state icon="receipt" [title]="t('sales.empty')" />
        </div>
      }

      <app-drawer
        [open]="selected() !== null"
        (closed)="selected.set(null)"
        [title]="selected()?.code"
        [subtitle]="selected() ? dateTime(selected()!.createdAt) : ''"
      >
        @if (selected(); as s) {
          <div class="space-y-5">
            <div class="flex items-center gap-2">
              <app-payment-pill [payment]="s.payment" />
              <app-sale-status-pill [status]="s.status" />
              <span class="ml-auto text-xs text-muted">{{ s.operator }}</span>
            </div>

            <div class="divide-y divide-themed rounded-xl border border-themed">
              @for (it of s.items; track it.productId) {
                <div class="flex items-center justify-between gap-2 px-4 py-3">
                  <div class="min-w-0">
                    <p class="truncate text-sm font-medium text-heading">{{ it.name }}</p>
                    <p class="text-xs text-muted">{{ it.qty }} × {{ fmt(it.price) }}</p>
                  </div>
                  <span class="text-sm font-semibold text-heading">{{ fmt(it.price * it.qty) }}</span>
                </div>
              }
            </div>

            <div class="space-y-1.5 text-sm">
              <div class="flex justify-between text-muted"><span>{{ t('sales.subtotal') }}</span><span class="text-body">{{ fmt(s.subtotal) }}</span></div>
              @if (s.discount > 0) {
                <div class="flex justify-between text-muted"><span>{{ t('sales.discount') }}</span><span class="text-body">- {{ fmt(s.discount) }}</span></div>
              }
              <div class="flex justify-between pt-1 text-base font-bold text-heading">
                <span>{{ t('sales.total') }}</span>
                <span>{{ fmt(s.total) }}</span>
              </div>
              @if (s.payment === 'cash') {
                <div class="flex justify-between text-muted"><span>{{ t('sales.tendered') }}</span><span class="text-body">{{ fmt(s.tendered) }}</span></div>
                <div class="flex justify-between text-muted"><span>{{ t('sales.change') }}</span><span class="text-body">{{ fmt(s.change) }}</span></div>
              }
            </div>
          </div>
        }
      </app-drawer>
    </div>

    <!-- Cell templates -->
    <ng-template #codeCell let-s>
      <span class="font-medium text-heading">{{ s.code }}</span>
    </ng-template>
    <ng-template #dateCell let-s>
      <span class="text-muted">{{ dateTime(s.createdAt) }}</span>
    </ng-template>
    <ng-template #itemsCell let-s>
      <span class="text-muted">{{ itemCount(s) }}</span>
    </ng-template>
    <ng-template #paymentCell let-s>
      <app-payment-pill [payment]="s.payment" />
    </ng-template>
    <ng-template #statusCell let-s>
      <app-sale-status-pill [status]="s.status" />
    </ng-template>
    <ng-template #totalCell let-s>
      <span class="font-semibold text-heading">{{ fmt(s.total) }}</span>
    </ng-template>
    <ng-template #actionsCell let-s>
      <button
        type="button"
        (click)="selected.set(s)"
        class="flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-600"
        aria-label="detail"
      >
        <app-icon name="eye" [size]="16" />
      </button>
    </ng-template>
  `,
})
export class SalesPageComponent implements AfterViewInit {
  private pos = inject(PosService);
  private transloco = inject(TranslocoService);

  @ViewChild('codeCell', { static: true }) codeCell!: TemplateRef<{ $implicit: Sale }>;
  @ViewChild('dateCell', { static: true }) dateCell!: TemplateRef<{ $implicit: Sale }>;
  @ViewChild('itemsCell', { static: true }) itemsCell!: TemplateRef<{ $implicit: Sale }>;
  @ViewChild('paymentCell', { static: true }) paymentCell!: TemplateRef<{ $implicit: Sale }>;
  @ViewChild('statusCell', { static: true }) statusCell!: TemplateRef<{ $implicit: Sale }>;
  @ViewChild('totalCell', { static: true }) totalCell!: TemplateRef<{ $implicit: Sale }>;
  @ViewChild('actionsCell', { static: true }) actionsCell!: TemplateRef<{ $implicit: Sale }>;

  readonly query = signal('');
  readonly payment = signal<PaymentMethod | ''>('');
  readonly operator = signal('');
  readonly days = signal(0);
  readonly selected = signal<Sale | null>(null);
  private templatesReady = signal(false);

  readonly operators = computed(() => [...new Set(this.pos.sales().map((s) => s.operator))]);

  readonly filtered = computed(() =>
    filterSales(this.pos.sales(), {
      query: this.query(),
      payment: this.payment(),
      operator: this.operator(),
      days: this.days(),
    })
  );

  readonly columns = computed<DataColumn<Sale>[]>(() => {
    this.templatesReady();
    const t = (k: string) => this.transloco.translate(k);
    return [
      { key: 'code', header: t('sales.code'), cell: this.codeCell },
      { key: 'createdAt', header: t('sales.datetime'), cell: this.dateCell },
      { key: 'operator', header: t('sales.operator') },
      { key: 'items', header: t('sales.items'), accessor: (r) => r.items.reduce((s, i) => s + i.qty, 0), cell: this.itemsCell },
      { key: 'payment', header: t('sales.payment'), cell: this.paymentCell },
      { key: 'status', header: t('sales.status.label'), cell: this.statusCell },
      { key: 'total', header: t('sales.total'), cell: this.totalCell },
      { key: 'actions', header: '', sortable: false, cell: this.actionsCell },
    ];
  });

  constructor() {
    usePageTitle('sales.title');
  }

  ngAfterViewInit() {
    this.templatesReady.set(true);
  }

  itemCount(s: Sale) {
    return s.items.reduce((a, i) => a + i.qty, 0);
  }
  fmt(v: number) {
    return formatCurrency(v, this.transloco.getActiveLang());
  }
  dateTime(iso: string) {
    return formatDateTime(iso, this.transloco.getActiveLang());
  }
}
