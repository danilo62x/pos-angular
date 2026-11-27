import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { AuthService } from '../../core/services/auth.service';
import { UiService } from '../../core/services/ui.service';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { TabsComponent } from '../../components/ui/tabs.component';
import { SwitchToggleComponent } from '../../components/ui/switch-toggle.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [FormsModule, TranslocoModule, PageHeaderComponent, TabsComponent, SwitchToggleComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t">
      <app-page-header [title]="t('settings.title')" [subtitle]="t('settings.subtitle')" />
      <div class="surface-card rounded-2xl border p-5 md:p-6">
        <app-tabs
          [tabs]="[
            { label: t('settings.tabs.profile'), icon: 'user' },
            { label: t('settings.tabs.store'), icon: 'store' },
            { label: t('settings.tabs.fiscal'), icon: 'printer' },
            { label: t('settings.tabs.notifications'), icon: 'bell' }
          ]"
          [value]="tab()"
          (onChange)="tab.set($event)"
        >
          @switch (tab()) {
            @case (0) {
              <div class="max-w-xl space-y-4">
                <h3 class="font-semibold text-heading">{{ t('settings.profile.title') }}</h3>
                <div>
                  <label [class]="labelCls">{{ t('settings.profile.name') }}</label>
                  <input [(ngModel)]="name" [class]="input" />
                </div>
                <div>
                  <label [class]="labelCls">{{ t('settings.profile.email') }}</label>
                  <input type="email" [(ngModel)]="email" [class]="input" />
                </div>
                <div>
                  <label [class]="labelCls">{{ t('settings.profile.role') }}</label>
                  <input [(ngModel)]="role" [class]="input" />
                </div>
                <button type="button" (click)="saveProfile()" [class]="saveBtn">{{ t('common.save') }}</button>
              </div>
            }
            @case (1) {
              <div class="max-w-xl space-y-4">
                <h3 class="font-semibold text-heading">{{ t('settings.store.title') }}</h3>
                <div>
                  <label [class]="labelCls">{{ t('settings.store.name') }}</label>
                  <input [(ngModel)]="store.name" [class]="input" />
                </div>
                <div class="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label [class]="labelCls">{{ t('settings.store.cnpj') }}</label>
                    <input [(ngModel)]="store.cnpj" [class]="input" />
                  </div>
                  <div>
                    <label [class]="labelCls">{{ t('settings.store.phone') }}</label>
                    <input [(ngModel)]="store.phone" [class]="input" />
                  </div>
                </div>
                <div>
                  <label [class]="labelCls">{{ t('settings.store.address') }}</label>
                  <input [(ngModel)]="store.address" [class]="input" />
                </div>
                <div>
                  <label [class]="labelCls">{{ t('settings.store.currency') }}</label>
                  <select [(ngModel)]="store.currency" [class]="input">
                    <option value="BRL">BRL — Real</option>
                    <option value="USD">USD — Dollar</option>
                    <option value="EUR">EUR — Euro</option>
                  </select>
                </div>
                <button type="button" (click)="notify('settings.store.saved')" [class]="saveBtn">{{ t('common.save') }}</button>
              </div>
            }
            @case (2) {
              <div class="max-w-xl space-y-5">
                <h3 class="font-semibold text-heading">{{ t('settings.fiscal.title') }}</h3>
                <div class="flex items-start justify-between gap-4 rounded-xl border border-themed p-4">
                  <div>
                    <p class="text-sm font-medium text-heading">{{ t('settings.fiscal.printer') }}</p>
                    <p class="mt-0.5 text-xs text-muted">{{ t('settings.fiscal.printerDesc') }}</p>
                  </div>
                  <app-switch-toggle [checked]="printer()" (changed)="printer.set($event)" />
                </div>
                <div class="flex items-start justify-between gap-4 rounded-xl border border-themed p-4">
                  <div>
                    <p class="text-sm font-medium text-heading">{{ t('settings.fiscal.fiscalNote') }}</p>
                    <p class="mt-0.5 text-xs text-muted">{{ t('settings.fiscal.fiscalNoteDesc') }}</p>
                  </div>
                  <app-switch-toggle [checked]="fiscal()" (changed)="fiscal.set($event)" />
                </div>
                <div>
                  <label [class]="labelCls">{{ t('settings.fiscal.footer') }}</label>
                  <input [(ngModel)]="footer" [class]="input" />
                </div>
                <button type="button" (click)="notify('settings.saved')" [class]="saveBtn">{{ t('common.save') }}</button>
              </div>
            }
            @case (3) {
              <div class="max-w-xl space-y-5">
                <h3 class="font-semibold text-heading">{{ t('settings.notifications.title') }}</h3>
                <div class="flex items-start justify-between gap-4 rounded-xl border border-themed p-4">
                  <div>
                    <p class="text-sm font-medium text-heading">{{ t('settings.notifications.lowStock') }}</p>
                    <p class="mt-0.5 text-xs text-muted">{{ t('settings.notifications.lowStockDesc') }}</p>
                  </div>
                  <app-switch-toggle [checked]="lowStock()" (changed)="lowStock.set($event)" />
                </div>
                <div class="flex items-start justify-between gap-4 rounded-xl border border-themed p-4">
                  <div>
                    <p class="text-sm font-medium text-heading">{{ t('settings.notifications.dailySummary') }}</p>
                    <p class="mt-0.5 text-xs text-muted">{{ t('settings.notifications.dailySummaryDesc') }}</p>
                  </div>
                  <app-switch-toggle [checked]="daily()" (changed)="daily.set($event)" />
                </div>
                <button type="button" (click)="notify('settings.saved')" [class]="saveBtn">{{ t('common.save') }}</button>
              </div>
            }
          }
        </app-tabs>
      </div>
    </div>
  `,
})
export class SettingsPageComponent {
  private auth = inject(AuthService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  readonly input = 'focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body';
  readonly labelCls = 'mb-1.5 block text-sm font-medium text-heading';
  readonly saveBtn = 'rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600';

  readonly tab = signal(0);

  name = this.auth.user()?.name ?? '';
  email = this.auth.user()?.email ?? '';
  role = this.auth.user()?.role ?? '';

  store = { name: 'Loja Centro', cnpj: '12.345.678/0001-90', phone: '(11) 4002-8922', address: 'Av. Paulista, 1000', currency: 'BRL' };

  readonly printer = signal(true);
  readonly fiscal = signal(false);
  footer = 'Obrigado pela preferência!';
  readonly lowStock = signal(true);
  readonly daily = signal(true);

  constructor() {
    usePageTitle('settings.title');
  }

  saveProfile() {
    this.auth.updateProfile({ name: this.name, email: this.email, role: this.role });
    this.ui.notifySuccess(this.transloco.translate('settings.profile.saved'));
  }

  notify(key: string) {
    this.ui.notifySuccess(this.transloco.translate(key));
  }
}
