import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { CashMovementType } from '../../data/types';
import { CashService } from '../../core/services/cash.service';
import { AuthService } from '../../core/services/auth.service';
import { UiService } from '../../core/services/ui.service';
import { formatCurrency, formatTime } from '../../lib/format';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { CashSessionCardComponent } from '../../components/pos/cash-session-card.component';
import { ModalComponent } from '../../components/ui/modal.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { usePageTitle } from '../../core/page-title';

const MOVE_ICON: Record<CashMovementType, string> = {
  sale: 'receipt',
  sangria: 'arrow-down',
  suprimento: 'arrow-up',
};

@Component({
  selector: 'app-cash-page',
  standalone: true,
  imports: [
    FormsModule,
    TranslocoModule,
    PageHeaderComponent,
    CashSessionCardComponent,
    ModalComponent,
    EmptyStateComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t">
      <app-page-header [title]="t('cash.title')" [subtitle]="t('cash.subtitle')" [hasAction]="true">
        @if (isOpen()) {
          <div class="flex gap-2">
            <button type="button" (click)="moveModal.set('suprimento')" class="flex h-11 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
              <app-icon name="arrow-up" [size]="16" />
              {{ t('cash.suprimento') }}
            </button>
            <button type="button" (click)="moveModal.set('sangria')" class="flex h-11 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
              <app-icon name="arrow-down" [size]="16" />
              {{ t('cash.sangria') }}
            </button>
            <button type="button" (click)="closeModal.set(true)" class="flex h-11 items-center gap-2 rounded-lg bg-error-500 px-4 text-sm font-medium text-white transition hover:bg-error-600">
              {{ t('cash.closeCta') }}
            </button>
          </div>
        } @else {
          <button type="button" (click)="openModal.set(true)" class="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
            <app-icon name="banknote" [size]="18" />
            {{ t('cash.openCta') }}
          </button>
        }
      </app-page-header>

      <div class="grid gap-6 lg:grid-cols-3">
        <div class="lg:col-span-2">
          <app-cash-session-card />
        </div>

        <div class="surface-card rounded-2xl border p-5">
          <h3 class="mb-4 font-semibold text-heading">{{ t('cash.movements') }}</h3>
          @if (movements().length > 0) {
            <ul class="-my-2 divide-y divide-themed">
              @for (m of movements(); track m.id) {
                <li class="flex items-center gap-3 py-3">
                  <span
                    [class]="
                      'flex h-9 w-9 items-center justify-center rounded-lg ' +
                      (m.type === 'sangria'
                        ? 'bg-error-50 text-error-500 dark:bg-error-500/15'
                        : 'bg-success-50 text-success-600 dark:bg-success-500/15')
                    "
                  >
                    <app-icon [name]="moveIcon(m.type)" [size]="16" />
                  </span>
                  <div class="min-w-0 flex-1">
                    <p class="text-sm font-medium text-heading">{{ t('cash.movementType.' + m.type) }}</p>
                    <p class="text-xs text-muted">{{ time(m.createdAt) }}{{ m.note ? ' · ' + m.note : '' }}</p>
                  </div>
                  <span [class]="'text-sm font-semibold ' + (m.type === 'sangria' ? 'text-error-500' : 'text-success-600')">
                    {{ m.type === 'sangria' ? '- ' : '+ ' }}{{ fmt(m.amount) }}
                  </span>
                </li>
              }
            </ul>
          } @else {
            <app-empty-state icon="banknote" [title]="t('cash.noMovements')" />
          }
        </div>
      </div>

      <!-- Open modal -->
      <app-modal [open]="openModal()" (closed)="openModal.set(false)" [title]="t('cash.openTitle')" size="sm" [hasFooter]="true">
        <label class="mb-2 block text-sm font-medium text-heading">{{ t('cash.openingAmount') }}</label>
        <input type="number" [ngModel]="openingAmount()" (ngModelChange)="openingAmount.set($event)" [class]="input" />
        <ng-container modalFooter>
          <button type="button" (click)="openModal.set(false)" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body">{{ t('common.cancel') }}</button>
          <button type="button" (click)="doOpen()" class="rounded-lg bg-brand-500 px-5 py-2 text-sm font-medium text-white">{{ t('cash.openCta') }}</button>
        </ng-container>
      </app-modal>

      <!-- Close modal -->
      <app-modal [open]="closeModal()" (closed)="closeModal.set(false)" [title]="t('cash.closeTitle')" size="sm" [hasFooter]="true">
        <div class="mb-4 flex items-center justify-between rounded-lg bg-gray-50 px-4 py-3 text-sm dark:bg-gray-800/50">
          <span class="text-muted">{{ t('cash.expected') }}</span>
          <span class="font-semibold text-heading">{{ fmt(expected()) }}</span>
        </div>
        <label class="mb-2 block text-sm font-medium text-heading">{{ t('cash.closingAmount') }}</label>
        <input type="number" [ngModel]="closingAmount()" (ngModelChange)="closingAmount.set($event)" [class]="input" />
        <ng-container modalFooter>
          <button type="button" (click)="closeModal.set(false)" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body">{{ t('common.cancel') }}</button>
          <button type="button" (click)="doClose()" class="rounded-lg bg-error-500 px-5 py-2 text-sm font-medium text-white">{{ t('cash.closeCta') }}</button>
        </ng-container>
      </app-modal>

      <!-- Movement modal -->
      <app-modal
        [open]="moveModal() !== null"
        (closed)="moveModal.set(null)"
        [title]="moveModal() === 'sangria' ? t('cash.sangria') : t('cash.suprimento')"
        size="sm"
        [hasFooter]="true"
      >
        <div class="space-y-3">
          <div>
            <label class="mb-2 block text-sm font-medium text-heading">{{ t('cash.amount') }}</label>
            <input type="number" [ngModel]="moveAmount()" (ngModelChange)="moveAmount.set($event)" [class]="input" />
          </div>
          <div>
            <label class="mb-2 block text-sm font-medium text-heading">{{ t('cash.note') }}</label>
            <input [ngModel]="moveNote()" (ngModelChange)="moveNote.set($event)" [class]="input" />
          </div>
        </div>
        <ng-container modalFooter>
          <button type="button" (click)="moveModal.set(null)" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body">{{ t('common.cancel') }}</button>
          <button type="button" (click)="doMovement()" class="rounded-lg bg-brand-500 px-5 py-2 text-sm font-medium text-white">{{ t('common.confirm') }}</button>
        </ng-container>
      </app-modal>
    </div>
  `,
})
export class CashPageComponent {
  private cash = inject(CashService);
  private auth = inject(AuthService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  readonly input = 'focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body';

  readonly isOpen = computed(() => this.cash.session()?.status === 'open');
  readonly expected = computed(() => this.cash.expectedCash());
  readonly movements = computed(() => [...(this.cash.session()?.movements ?? [])].reverse());

  readonly openModal = signal(false);
  readonly closeModal = signal(false);
  readonly moveModal = signal<Exclude<CashMovementType, 'sale'> | null>(null);

  readonly openingAmount = signal('200');
  readonly closingAmount = signal('');
  readonly moveAmount = signal('');
  readonly moveNote = signal('');

  constructor() {
    usePageTitle('cash.title');
  }

  private get operator() {
    return this.auth.user()?.name ?? 'Operador';
  }

  moveIcon(type: CashMovementType) {
    return MOVE_ICON[type];
  }
  fmt(v: number) {
    return formatCurrency(v, this.transloco.getActiveLang());
  }
  time(iso: string) {
    return formatTime(iso, this.transloco.getActiveLang());
  }

  doOpen() {
    this.cash.openSession(Number(this.openingAmount()) || 0, this.operator);
    this.ui.notifySuccess(this.transloco.translate('cash.opened'));
    this.openModal.set(false);
  }

  doClose() {
    this.cash.closeSession(Number(this.closingAmount()) || 0);
    this.ui.notifySuccess(this.transloco.translate('cash.closed'));
    this.closeModal.set(false);
    this.closingAmount.set('');
  }

  doMovement() {
    const type = this.moveModal();
    if (!type) return;
    this.cash.addMovement(type, Number(this.moveAmount()) || 0, this.moveNote());
    this.ui.notifySuccess(this.transloco.translate('cash.movementAdded'));
    this.moveModal.set(null);
    this.moveAmount.set('');
    this.moveNote.set('');
  }
}
