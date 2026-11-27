import { AfterViewInit, ChangeDetectionStrategy, Component, TemplateRef, ViewChild, computed, inject, signal } from '@angular/core';
import { FormsModule, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { Product } from '../../data/types';
import { PosService } from '../../core/services/pos.service';
import { UiService } from '../../core/services/ui.service';
import { filterProducts, categoryName } from '../../data/query';
import { formatCurrency } from '../../lib/format';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { DataTableComponent, DataColumn } from '../../components/ui/data-table.component';
import { ModalComponent } from '../../components/ui/modal.component';
import { FilterBarComponent } from '../../components/ui/filter-bar.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { StockBadgeComponent } from '../../components/pos/stock-badge.component';
import { FormFieldComponent } from '../../components/ui/form-field.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-products-page',
  standalone: true,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    PageHeaderComponent,
    DataTableComponent,
    ModalComponent,
    FilterBarComponent,
    EmptyStateComponent,
    StockBadgeComponent,
    FormFieldComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t">
      <app-page-header [title]="t('products.title')" [subtitle]="t('products.subtitle')" [hasAction]="true">
        <button type="button" (click)="openNew()" class="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
          <app-icon name="plus" [size]="18" />
          {{ t('products.new') }}
        </button>
      </app-page-header>

      <app-filter-bar [search]="query()" (searchChange)="query.set($event)" [searchPlaceholder]="t('common.search')">
        <label class="flex items-center gap-2 text-sm text-muted">
          <span class="whitespace-nowrap">{{ t('products.category') }}</span>
          <select [ngModel]="categoryId()" (ngModelChange)="categoryId.set($event)" class="focus-ring rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body">
            <option value="">{{ t('common.all') }}</option>
            @for (c of pos.categories(); track c.id) {
              <option [value]="c.id">{{ c.name }}</option>
            }
          </select>
        </label>
        <label class="flex cursor-pointer items-center gap-2 text-sm text-body">
          <input type="checkbox" [ngModel]="lowOnly()" (ngModelChange)="lowOnly.set($event)" class="h-4 w-4 rounded border-themed accent-brand-500" />
          {{ t('products.lowStockOnly') }}
        </label>
      </app-filter-bar>

      @if (filtered().length > 0) {
        <app-data-table [columns]="columns()" [data]="filtered()" [pageSize]="10" [searchable]="false" />
      } @else {
        <div class="surface-card rounded-xl border">
          <app-empty-state icon="package" [title]="t('products.empty')" />
        </div>
      }

      <!-- Create / edit modal -->
      <app-modal [open]="modalOpen()" (closed)="modalOpen.set(false)" [title]="editing() ? t('products.edit') : t('products.new')" size="lg">
        <form [formGroup]="form" (ngSubmit)="save()" class="space-y-4">
          <app-form-field [control]="fc('name')" name="name" [label]="t('products.name')" />
          <div class="grid gap-4 sm:grid-cols-2">
            <app-form-field [control]="fc('sku')" name="sku" [label]="t('products.sku')" />
            <app-form-field [control]="fc('barcode')" name="barcode" [label]="t('products.barcode')" />
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <app-form-field [control]="fc('categoryId')" name="categoryId" [label]="t('products.category')" control-type="select">
              @for (c of pos.categories(); track c.id) {
                <option [value]="c.id">{{ c.name }}</option>
              }
            </app-form-field>
            <app-form-field [control]="fc('unit')" name="unit" [label]="t('products.unit')" />
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <app-form-field [control]="fc('price')" name="price" type="number" [label]="t('products.price')" />
            <app-form-field [control]="fc('cost')" name="cost" type="number" [label]="t('products.cost')" />
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <app-form-field [control]="fc('stock')" name="stock" type="number" [label]="t('products.stock')" />
            <app-form-field [control]="fc('minStock')" name="minStock" type="number" [label]="t('products.minStock')" />
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" (click)="modalOpen.set(false)" class="rounded-lg border border-themed px-4 py-2.5 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
              {{ t('common.cancel') }}
            </button>
            <button type="submit" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600">
              {{ t('common.save') }}
            </button>
          </div>
        </form>
      </app-modal>

      <!-- Adjust stock modal -->
      <app-modal
        [open]="adjusting() !== null"
        (closed)="adjusting.set(null)"
        [title]="t('products.adjustStock')"
        [subtitle]="adjusting()?.name"
        size="sm"
        [hasFooter]="true"
      >
        <p class="mb-3 text-sm text-muted">{{ t('products.adjustHint') }}</p>
        <input
          type="number"
          [ngModel]="adjustValue()"
          (ngModelChange)="adjustValue.set($event)"
          placeholder="0"
          class="focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
        />
        <ng-container modalFooter>
          <button type="button" (click)="adjusting.set(null)" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
            {{ t('common.cancel') }}
          </button>
          <button type="button" (click)="confirmAdjust()" class="rounded-lg bg-brand-500 px-5 py-2 text-sm font-medium text-white transition hover:bg-brand-600">
            {{ t('common.confirm') }}
          </button>
        </ng-container>
      </app-modal>
    </div>

    <ng-template #nameCell let-p>
      <div class="flex items-center gap-3">
        <img [src]="p.image" alt="" class="h-9 w-9 rounded-lg object-cover" />
        <div>
          <p class="font-medium text-heading">{{ p.name }}</p>
          <p class="text-xs text-muted">{{ p.sku }} · {{ p.barcode }}</p>
        </div>
      </div>
    </ng-template>
    <ng-template #categoryCell let-p>
      <span class="text-muted">{{ catName(p.categoryId) }}</span>
    </ng-template>
    <ng-template #priceCell let-p>
      <span class="font-medium text-heading">{{ fmt(p.price) }}</span>
    </ng-template>
    <ng-template #stockCell let-p>
      <app-stock-badge [product]="p" />
    </ng-template>
    <ng-template #actionsCell let-p>
      <div class="flex items-center justify-end gap-1">
        <button type="button" (click)="openAdjust(p)" class="flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-600" [title]="adjustTitle()">
          <app-icon name="box" [size]="15" />
        </button>
        <button type="button" (click)="openEdit(p)" class="flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-600" [title]="editTitle()">
          <app-icon name="edit" [size]="15" />
        </button>
      </div>
    </ng-template>
  `,
})
export class ProductsPageComponent implements AfterViewInit {
  pos = inject(PosService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);
  private fb = inject(FormBuilder);

  @ViewChild('nameCell', { static: true }) nameCell!: TemplateRef<{ $implicit: Product }>;
  @ViewChild('categoryCell', { static: true }) categoryCell!: TemplateRef<{ $implicit: Product }>;
  @ViewChild('priceCell', { static: true }) priceCell!: TemplateRef<{ $implicit: Product }>;
  @ViewChild('stockCell', { static: true }) stockCell!: TemplateRef<{ $implicit: Product }>;
  @ViewChild('actionsCell', { static: true }) actionsCell!: TemplateRef<{ $implicit: Product }>;

  readonly query = signal('');
  readonly categoryId = signal<string>('');
  readonly lowOnly = signal(false);
  readonly editing = signal<Product | null>(null);
  readonly modalOpen = signal(false);
  readonly adjusting = signal<Product | null>(null);
  readonly adjustValue = signal<string>('');
  private templatesReady = signal(false);

  form: FormGroup = this.fb.group({
    name: ['', Validators.required],
    sku: ['', Validators.required],
    barcode: ['', Validators.required],
    categoryId: [1],
    unit: ['un'],
    price: [0, [Validators.required, Validators.min(0)]],
    cost: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    minStock: [0, [Validators.required, Validators.min(0)]],
  });

  readonly filtered = computed(() =>
    filterProducts(this.pos.products(), {
      query: this.query(),
      categoryId: this.categoryId() ? Number(this.categoryId()) : null,
      lowStockOnly: this.lowOnly(),
    })
  );

  readonly columns = computed<DataColumn<Product>[]>(() => {
    this.templatesReady();
    const t = (k: string) => this.transloco.translate(k);
    return [
      { key: 'name', header: t('products.name'), cell: this.nameCell },
      { key: 'categoryId', header: t('products.category'), cell: this.categoryCell },
      { key: 'price', header: t('products.price'), cell: this.priceCell },
      { key: 'stock', header: t('products.stock'), accessor: (r) => r.stock, cell: this.stockCell },
      { key: 'actions', header: '', sortable: false, cell: this.actionsCell },
    ];
  });

  constructor() {
    usePageTitle('products.title');
  }

  ngAfterViewInit() {
    this.templatesReady.set(true);
  }

  fc(name: string) {
    return this.form.get(name) as any;
  }
  catName(id: number) {
    return categoryName(this.pos.categories(), id);
  }
  fmt(v: number) {
    return formatCurrency(v, this.transloco.getActiveLang());
  }
  adjustTitle() {
    return this.transloco.translate('products.adjustStock');
  }
  editTitle() {
    return this.transloco.translate('common.edit');
  }

  openNew() {
    this.editing.set(null);
    this.form.reset({
      name: '',
      sku: '',
      barcode: '',
      categoryId: this.pos.categories()[0]?.id ?? 1,
      unit: 'un',
      price: 0,
      cost: 0,
      stock: 0,
      minStock: 0,
    });
    this.modalOpen.set(true);
  }

  openEdit(p: Product) {
    this.editing.set(p);
    this.form.reset({
      name: p.name,
      sku: p.sku,
      barcode: p.barcode,
      categoryId: p.categoryId,
      unit: p.unit,
      price: p.price,
      cost: p.cost,
      stock: p.stock,
      minStock: p.minStock,
    });
    this.modalOpen.set(true);
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.value;
    const patch = {
      name: v.name,
      sku: v.sku,
      barcode: v.barcode,
      categoryId: Number(v.categoryId),
      unit: v.unit,
      price: Number(v.price),
      cost: Number(v.cost),
      stock: Number(v.stock),
      minStock: Number(v.minStock),
    };
    const editing = this.editing();
    if (editing) {
      this.pos.updateProduct(editing.id, patch);
    } else {
      this.pos.addProduct({ ...patch, active: true });
    }
    this.ui.notifySuccess(this.transloco.translate('products.saved'));
    this.modalOpen.set(false);
  }

  openAdjust(p: Product) {
    this.adjusting.set(p);
    this.adjustValue.set('');
  }

  confirmAdjust() {
    const p = this.adjusting();
    if (!p) return;
    this.pos.adjustStock(p.id, Math.round(Number(this.adjustValue()) || 0));
    this.ui.notifySuccess(this.transloco.translate('products.stockAdjusted'));
    this.adjusting.set(null);
    this.adjustValue.set('');
  }
}
