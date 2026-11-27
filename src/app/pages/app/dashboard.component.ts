import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { ApexOptions } from 'apexcharts';
import { PosService } from '../../core/services/pos.service';
import { computeMetrics, bestSellers, salesSeries, lowStock } from '../../data/query';
import { formatCurrency, formatTime, formatNumber } from '../../lib/format';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { KpiCardComponent } from '../../components/pos/kpi-card.component';
import { ProductRowComponent } from '../../components/pos/product-row.component';
import { ApexChartComponent } from '../../components/ui/apex-chart.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { PaymentPillComponent } from '../../components/pos/status-pill.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    RouterLink,
    TranslocoModule,
    PageHeaderComponent,
    KpiCardComponent,
    ProductRowComponent,
    ApexChartComponent,
    EmptyStateComponent,
    PaymentPillComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t">
      <app-page-header [title]="t('dashboard.title')" [subtitle]="t('dashboard.subtitle')" [hasAction]="true">
        <a routerLink="/app/pdv" class="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
          <app-icon name="cash-register" [size]="18" />
          {{ t('appNav.pdv') }}
        </a>
      </app-page-header>

      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <app-kpi-card [title]="t('dashboard.kpi.daySales')" [value]="fmt(metrics().daySales)" icon="banknote" accent="brand" trend="up" trendValue="12%" />
        <app-kpi-card [title]="t('dashboard.kpi.avgTicket')" [value]="fmt(metrics().avgTicket)" icon="receipt" accent="success" trend="up" trendValue="4%" />
        <app-kpi-card [title]="t('dashboard.kpi.saleCount')" [value]="num(metrics().saleCount)" icon="cart" accent="info" />
        <app-kpi-card [title]="t('dashboard.kpi.itemsSold')" [value]="num(metrics().itemsSold)" icon="box" accent="warning" />
      </div>

      <div class="mt-6 grid gap-6 lg:grid-cols-3">
        <div class="surface-card rounded-2xl border p-5 lg:col-span-2">
          <div class="mb-4 flex items-center justify-between">
            <div>
              <h3 class="font-semibold text-heading">{{ t('dashboard.salesChart') }}</h3>
              <p class="text-xs text-muted">{{ t('dashboard.salesChartSub') }}</p>
            </div>
          </div>
          <app-apex-chart type="area" [series]="areaSeries()" [options]="areaOptions()" [height]="300" />
        </div>

        <div class="surface-card rounded-2xl border p-5">
          <div class="mb-4">
            <h3 class="font-semibold text-heading">{{ t('dashboard.bestSellers') }}</h3>
            <p class="text-xs text-muted">{{ t('dashboard.bestSellersSub') }}</p>
          </div>
          @if (top().length > 0) {
            <app-apex-chart type="bar" [series]="barSeries()" [options]="barOptions()" [height]="300" />
          } @else {
            <app-empty-state icon="bar-chart" [title]="t('common.noResults')" />
          }
        </div>
      </div>

      <div class="mt-6 grid gap-6 lg:grid-cols-2">
        <!-- Low stock -->
        <div class="surface-card rounded-2xl border p-5">
          <div class="mb-2 flex items-center justify-between">
            <h3 class="font-semibold text-heading">{{ t('dashboard.lowStock') }}</h3>
            <a routerLink="/app/produtos" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('dashboard.viewAll') }}</a>
          </div>
          <p class="mb-2 text-xs text-muted">{{ t('dashboard.lowStockSub') }}</p>
          @if (low().length > 0) {
            <div class="divide-y divide-themed">
              @for (p of low(); track p.id) {
                <app-product-row [product]="p" />
              }
            </div>
          } @else {
            <app-empty-state icon="check-circle" [title]="t('dashboard.allGood')" [description]="t('dashboard.allGoodDesc')" />
          }
        </div>

        <!-- Recent sales -->
        <div class="surface-card rounded-2xl border p-5">
          <div class="mb-4 flex items-center justify-between">
            <h3 class="font-semibold text-heading">{{ t('dashboard.recentSales') }}</h3>
            <a routerLink="/app/vendas" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('dashboard.viewAll') }}</a>
          </div>
          <div class="divide-y divide-themed">
            @for (s of recent(); track s.id) {
              <div class="flex items-center gap-3 py-3">
                <span class="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                  <app-icon name="receipt" [size]="18" />
                </span>
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm font-medium text-heading">{{ s.code }}</p>
                  <p class="text-xs text-muted">{{ time(s.createdAt) }} · {{ s.operator }}</p>
                </div>
                <app-payment-pill [payment]="s.payment" />
                <span class="w-24 text-right text-sm font-semibold text-heading">{{ fmt(s.total) }}</span>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
})
export class DashboardPageComponent {
  private pos = inject(PosService);
  private transloco = inject(TranslocoService);

  private get lang() {
    return this.transloco.getActiveLang();
  }

  readonly metrics = computed(() => computeMetrics(this.pos.sales()));
  readonly series = computed(() => salesSeries(this.pos.sales(), 14));
  readonly top = computed(() => bestSellers(this.pos.sales(), 5));
  readonly low = computed(() => lowStock(this.pos.products()).slice(0, 5));
  readonly recent = computed(() => this.pos.sales().slice(0, 6));

  readonly areaSeries = computed(() => [
    { name: this.transloco.translate('dashboard.kpi.daySales'), data: this.series().map((p) => p.total) },
  ]);
  readonly barSeries = computed(() => [
    { name: this.transloco.translate('reports.qty'), data: this.top().map((b) => b.qty) },
  ]);

  readonly areaOptions = computed<ApexOptions>(() => ({
    chart: { sparkline: { enabled: false } },
    xaxis: {
      categories: this.series().map((p) => p.date.slice(5)),
      labels: { rotate: 0, hideOverlappingLabels: true },
      tooltip: { enabled: false },
    },
    yaxis: { labels: { formatter: (v: number) => formatCurrency(v, this.lang) } },
    fill: { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 0.4, opacityTo: 0.05 } },
    tooltip: { y: { formatter: (v: number) => formatCurrency(v, this.lang) } },
  }));

  readonly barOptions = computed<ApexOptions>(() => ({
    plotOptions: { bar: { horizontal: true, borderRadius: 6, barHeight: '60%' } },
    xaxis: { categories: this.top().map((b) => b.name) },
    colors: ['#465fff'],
    tooltip: { y: { formatter: (v: number) => `${formatNumber(v, this.lang)}` } },
  }));

  constructor() {
    usePageTitle('dashboard.title');
  }

  fmt(v: number) {
    return formatCurrency(v, this.lang);
  }
  num(v: number) {
    return formatNumber(v, this.lang);
  }
  time(iso: string) {
    return formatTime(iso, this.lang);
  }
}
