import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { UiService } from '../../core/services/ui.service';
import { IconComponent } from '../../components/ui/icon-base.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-contact-page',
  standalone: true,
  imports: [FormsModule, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" class="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="text-center">
        <h1 class="text-title-md font-bold text-heading">{{ t('contact.title') }}</h1>
        <p class="mt-3 text-muted">{{ t('contact.subtitle') }}</p>
      </div>

      <div class="mt-12 grid gap-8 lg:grid-cols-3">
        <div class="space-y-4 lg:col-span-1">
          @for (i of info; track i.icon) {
            <div class="surface-card flex items-center gap-3 rounded-xl border p-4">
              <span class="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <app-icon [name]="i.icon" [size]="18" />
              </span>
              <span class="text-sm text-body">{{ t('contact.info.' + i.key) }}</span>
            </div>
          }
        </div>

        <form (ngSubmit)="submit()" class="surface-card space-y-4 rounded-2xl border p-6 lg:col-span-2">
          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('contact.name') }}</label>
              <input required [(ngModel)]="form.name" name="name" [class]="input" />
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('contact.email') }}</label>
              <input required type="email" [(ngModel)]="form.email" name="email" [class]="input" />
            </div>
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('contact.subject') }}</label>
            <input [(ngModel)]="form.subject" name="subject" [class]="input" />
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('contact.message') }}</label>
            <textarea
              required
              rows="5"
              [(ngModel)]="form.message"
              name="message"
              class="w-full rounded-lg border border-themed bg-card-bg px-3 py-2.5 text-sm text-body outline-none focus:border-brand-300 focus-ring surface-card"
            ></textarea>
          </div>
          <button
            type="submit"
            class="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <app-icon name="mail" [size]="16" />
            {{ t('contact.send') }}
          </button>
        </form>
      </div>
    </div>
  `,
})
export class ContactPageComponent {
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  readonly input =
    'h-11 w-full rounded-lg border border-themed bg-card-bg px-3 text-sm text-body outline-none focus:border-brand-300 focus-ring surface-card';

  readonly info = [
    { icon: 'mail', key: 'email' },
    { icon: 'phone', key: 'phone' },
    { icon: 'map-pin', key: 'address' },
  ];

  form = { name: '', email: '', subject: '', message: '' };

  constructor() {
    usePageTitle('contact.title');
  }

  submit() {
    this.ui.notifySuccess(this.transloco.translate('contact.sent'));
    this.form = { name: '', email: '', subject: '', message: '' };
  }
}
