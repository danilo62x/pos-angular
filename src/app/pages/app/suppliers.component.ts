import { AfterViewInit, ChangeDetectionStrategy, Component, TemplateRef, ViewChild, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { Supplier } from '../../data/types';
import { PosService } from '../../core/services/pos.service';
import { UiService } from '../../core/services/ui.service';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { DataTableComponent, DataColumn } from '../../components/ui/data-table.component';
import { ModalComponent } from '../../components/ui/modal.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { BadgeComponent } from '../../components/ui/badge.component';
import { FormFieldComponent } from '../../components/ui/form-field.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-suppliers-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslocoModule,
    PageHeaderComponent,
    DataTableComponent,
    ModalComponent,
    EmptyStateComponent,
    BadgeComponent,
    FormFieldComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t">
      <app-page-header [title]="t('suppliers.title')" [subtitle]="t('suppliers.subtitle')" [hasAction]="true">
        <button type="button" (click)="openNew()" class="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
          <app-icon name="plus" [size]="18" />
          {{ t('suppliers.new') }}
        </button>
      </app-page-header>

      @if (pos.suppliers().length > 0) {
        <app-data-table [columns]="columns()" [data]="pos.suppliers()" [pageSize]="10" />
      } @else {
        <div class="surface-card rounded-xl border">
          <app-empty-state icon="truck" [title]="t('suppliers.empty')" />
        </div>
      }

      <app-modal [open]="open()" (closed)="open.set(false)" [title]="editing() ? t('suppliers.edit') : t('suppliers.new')" size="md">
        <form [formGroup]="form" (ngSubmit)="save()" class="space-y-4">
          <app-form-field [control]="fc('name')" name="name" [label]="t('suppliers.name')" />
          <div class="grid gap-4 sm:grid-cols-2">
            <app-form-field [control]="fc('contact')" name="contact" [label]="t('suppliers.contact')" />
            <app-form-field [control]="fc('phone')" name="phone" [label]="t('suppliers.phone')" />
          </div>
          <app-form-field [control]="fc('email')" name="email" type="email" [label]="t('suppliers.email')" />
          <div class="grid gap-4 sm:grid-cols-2">
            <app-form-field [control]="fc('city')" name="city" [label]="t('suppliers.city')" />
            <app-form-field [control]="fc('products')" name="products" type="number" [label]="t('suppliers.products')" />
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" (click)="open.set(false)" class="rounded-lg border border-themed px-4 py-2.5 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
              {{ t('common.cancel') }}
            </button>
            <button type="submit" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600">
              {{ t('common.save') }}
            </button>
          </div>
        </form>
      </app-modal>
    </div>

    <ng-template #nameCell let-s>
      <div class="flex items-center gap-3">
        <span class="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
          <app-icon name="truck" [size]="18" />
        </span>
        <span class="font-medium text-heading">{{ s.name }}</span>
      </div>
    </ng-template>
    <ng-template #mutedCell let-value>
      <span class="text-muted">{{ value }}</span>
    </ng-template>
    <ng-template #emailCell let-s><span class="text-muted">{{ s.email }}</span></ng-template>
    <ng-template #phoneCell let-s><span class="text-muted">{{ s.phone }}</span></ng-template>
    <ng-template #cityCell let-s><span class="text-muted">{{ s.city }}</span></ng-template>
    <ng-template #productsCell let-s>
      <app-badge color="gray">{{ s.products }}</app-badge>
    </ng-template>
    <ng-template #actionsCell let-s>
      <button type="button" (click)="openEdit(s)" class="flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-600" [title]="editTitle()">
        <app-icon name="edit" [size]="15" />
      </button>
    </ng-template>
  `,
})
export class SuppliersPageComponent implements AfterViewInit {
  pos = inject(PosService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);
  private fb = inject(FormBuilder);

  @ViewChild('nameCell', { static: true }) nameCell!: TemplateRef<{ $implicit: Supplier }>;
  @ViewChild('emailCell', { static: true }) emailCell!: TemplateRef<{ $implicit: Supplier }>;
  @ViewChild('phoneCell', { static: true }) phoneCell!: TemplateRef<{ $implicit: Supplier }>;
  @ViewChild('cityCell', { static: true }) cityCell!: TemplateRef<{ $implicit: Supplier }>;
  @ViewChild('productsCell', { static: true }) productsCell!: TemplateRef<{ $implicit: Supplier }>;
  @ViewChild('actionsCell', { static: true }) actionsCell!: TemplateRef<{ $implicit: Supplier }>;

  readonly editing = signal<Supplier | null>(null);
  readonly open = signal(false);
  private templatesReady = signal(false);

  form: FormGroup = this.fb.group({
    name: ['', Validators.required],
    contact: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    city: [''],
    products: [0],
  });

  readonly columns = computed<DataColumn<Supplier>[]>(() => {
    this.templatesReady();
    const t = (k: string) => this.transloco.translate(k);
    return [
      { key: 'name', header: t('suppliers.name'), cell: this.nameCell },
      { key: 'contact', header: t('suppliers.contact') },
      { key: 'email', header: t('suppliers.email'), cell: this.emailCell },
      { key: 'phone', header: t('suppliers.phone'), cell: this.phoneCell },
      { key: 'city', header: t('suppliers.city'), cell: this.cityCell },
      { key: 'products', header: t('suppliers.products'), cell: this.productsCell },
      { key: 'actions', header: '', sortable: false, cell: this.actionsCell },
    ];
  });

  constructor() {
    usePageTitle('suppliers.title');
  }

  ngAfterViewInit() {
    this.templatesReady.set(true);
  }

  fc(name: string) {
    return this.form.get(name) as any;
  }
  editTitle() {
    return this.transloco.translate('common.edit');
  }

  openNew() {
    this.editing.set(null);
    this.form.reset({ name: '', contact: '', email: '', phone: '', city: '', products: 0 });
    this.open.set(true);
  }

  openEdit(s: Supplier) {
    this.editing.set(s);
    this.form.reset({ name: s.name, contact: s.contact, email: s.email, phone: s.phone, city: s.city, products: s.products });
    this.open.set(true);
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.value;
    const data = {
      name: v.name,
      contact: v.contact,
      email: v.email,
      phone: v.phone,
      city: v.city,
      products: Number(v.products),
    };
    const editing = this.editing();
    if (editing) this.pos.updateSupplier(editing.id, data);
    else this.pos.addSupplier(data);
    this.ui.notifySuccess(this.transloco.translate('suppliers.saved'));
    this.open.set(false);
  }
}
