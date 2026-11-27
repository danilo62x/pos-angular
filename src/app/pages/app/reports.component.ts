import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { ApexOptions } from 'apexcharts';
import { PosService } from '../../core/services/pos.service';
import { salesSeries, byCategory, byPayment, bestSellers } from '../../data/query';
import { formatCurrency, formatNumber } from '../../lib/format';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { KpiCardComponent } from '../../components/pos/kpi-card.component';
import { ApexChartComponent } from '../../components/ui/apex-chart.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-reports-page',
  standalone: true,
  imports: [TranslocoModule, PageHeaderComponent, KpiCardComponent, ApexChartComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t">
      <app-page-header [title]="t('reports.title')" [subtitle]="t('reports.subtitle')" />

      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <app-kpi-card [title]="t('reports.totalRevenue')" [value]="fmt(totalRevenue())" icon="banknote" accent="brand" />
        <app-kpi-card [title]="t('reports.totalSales')" [value]="num(completed().length)" icon="receipt" accent="success" />
        <app-kpi-card [title]="t('reports.avgTicket')" [value]="fmt(avgTicket())" icon="cart" accent="info" />
        <app-kpi-card [title]="t('reports.itemsSold')" [value]="num(itemsSold())" icon="box" accent="warning" />
      </div>

      <div class="mt-6 surface-card rounded-2xl border p-5">
        <h3 class="mb-4 font-semibold text-heading">{{ t('reports.salesByDay') }}</h3>
        <app-apex-chart type="bar" [series]="daySeries()" [options]="dayOptions()" [height]="320" />
      </div>

      <div class="mt-6 grid gap-6 lg:grid-cols-2">
        <div class="surface-card rounded-2xl border p-5">
          <h3 class="mb-4 font-semibold text-heading">{{ t('reports.salesByCategory') }}</h3>
          <app-apex-chart type="donut" [series]="catSeries()" [options]="catOptions()" [height]="320" />
        </div>
        <div class="surface-card rounded-2xl border p-5">
          <h3 class="mb-4 font-semibold text-heading">{{ t('reports.salesByPayment') }}</h3>
          <app-apex-chart type="donut" [series]="paySeries()" [options]="payOptions()" [height]="320" />
        </div>
      </div>

      <div class="mt-6 surface-card overflow-hidden rounded-2xl border">
        <h3 class="border-b border-themed p-5 font-semibold text-heading">{{ t('reports.topProducts') }}</h3>
        <table class="w-full text-left text-sm">
          <thead>
            <tr class="border-b border-themed text-muted">
              <th class="px-5 py-3 font-medium">{{ t('reports.product') }}</th>
              <th class="px-5 py-3 text-right font-medium">{{ t('reports.qty') }}</th>
              <th class="px-5 py-3 text-right font-medium">{{ t('reports.revenue') }}</th>
            </tr>
          </thead>
          <tbody>
            @for (b of top(); track b.productId; let i = $index) {
              <tr class="border-b border-themed last:border-0">
                <td class="px-5 py-3">
                  <span class="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">{{ i + 1 }}</span>
                  <span class="font-medium text-heading">{{ b.name }}</span>
                </td>
                <td class="px-5 py-3 text-right text-body">{{ num(b.qty) }}</td>
                <td class="px-5 py-3 text-right font-semibold text-heading">{{ fmt(b.revenue) }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class ReportsPageComponent {
  private pos = inject(PosService);
  private transloco = inject(TranslocoService);

  private get lang() {
    return this.transloco.getActiveLang();
  }

  readonly completed = computed(() => this.pos.sales().filter((s) => s.status === 'completed'));
  readonly series = computed(() => salesSeries(this.pos.sales(), 14));
  readonly cats = computed(() => byCategory(this.pos.sales(), this.pos.products(), this.pos.categories()));
  readonly payments = computed(() => byPayment(this.pos.sales()));
  readonly top = computed(() => bestSellers(this.pos.sales(), 8));

  readonly totalRevenue = computed(() => this.completed().reduce((s, x) => s + x.total, 0));
  readonly itemsSold = computed(() => this.completed().reduce((s, x) => s + x.items.reduce((q, i) => q + i.qty, 0), 0));
  readonly avgTicket = computed(() => (this.completed().length ? this.totalRevenue() / this.completed().length : 0));

  readonly daySeries = computed(() => [{ name: this.transloco.translate('reports.revenue'), data: this.series().map((p) => p.total) }]);
  readonly catSeries = computed(() => this.cats().map((c) => c.total));
  readonly paySeries = computed(() => this.payments().map((p) => p.total));

  readonly dayOptions = computed<ApexOptions>(() => ({
    chart: { stacked: false },
    xaxis: { categories: this.series().map((p) => p.date.slice(5)) },
    yaxis: { labels: { formatter: (v: number) => formatCurrency(v, this.lang) } },
    plotOptions: { bar: { borderRadius: 5, columnWidth: '55%' } },
    tooltip: { y: { formatter: (v: number) => formatCurrency(v, this.lang) } },
  }));

  readonly catOptions = computed<ApexOptions>(() => ({
    labels: this.cats().map((c) => c.category.name),
    colors: this.cats().map((c) => c.category.color),
    legend: { position: 'bottom' },
    tooltip: { y: { formatter: (v: number) => formatCurrency(v, this.lang) } },
  }));

  readonly payOptions = computed<ApexOptions>(() => ({
    labels: this.payments().map((p) => this.transloco.translate(`payment.${p.payment}`)),
    colors: ['#12b76a', '#465fff', '#f79009'],
    legend: { position: 'bottom' },
    plotOptions: { pie: { donut: { size: '62%' } } },
    tooltip: { y: { formatter: (v: number) => formatCurrency(v, this.lang) } },
  }));

  constructor() {
    usePageTitle('reports.title');
  }

  fmt(v: number) {
    return formatCurrency(v, this.lang);
  }
  num(v: number) {
    return formatNumber(v, this.lang);
  }
}
