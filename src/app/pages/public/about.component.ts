import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { IconComponent } from '../../components/ui/icon-base.component';
import { usePageTitle } from '../../core/page-title';

const VALUES = [
  { key: 'speed', icon: 'zap' },
  { key: 'trust', icon: 'shield-check' },
  { key: 'care', icon: 'star' },
];

@Component({
  selector: 'app-about-page',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" class="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="text-center">
        <h1 class="text-title-md font-bold text-heading">{{ t('about.title') }}</h1>
        <p class="mt-3 text-muted">{{ t('about.subtitle') }}</p>
      </div>

      <div class="mt-10 space-y-4 text-body">
        <p>{{ t('about.body1') }}</p>
        <p>{{ t('about.body2') }}</p>
      </div>

      <div class="mt-12 grid gap-6 sm:grid-cols-3">
        @for (v of values; track v.key) {
          <div class="surface-card rounded-2xl border p-6 text-center">
            <span class="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <app-icon [name]="v.icon" [size]="24" />
            </span>
            <h3 class="mt-4 font-semibold text-heading">{{ t('about.values.' + v.key + '.title') }}</h3>
            <p class="mt-2 text-sm text-muted">{{ t('about.values.' + v.key + '.desc') }}</p>
          </div>
        }
      </div>
    </div>
  `,
})
export class AboutPageComponent {
  readonly values = VALUES;
  constructor() {
    usePageTitle('about.title');
  }
}
