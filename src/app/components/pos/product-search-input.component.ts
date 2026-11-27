import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Output,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { PosService } from '../../core/services/pos.service';
import { searchProducts, findByCode } from '../../data/query';
import { formatCurrency } from '../../lib/format';
import { IconComponent } from '../ui/icon-base.component';

/**
 * Barcode / name / SKU search for the PDV. Pressing Enter with an exact
 * code match adds the product straight to the sale (scanner-friendly);
 * otherwise an autocomplete list of matches is shown.
 */
@Component({
  selector: 'app-product-search-input',
  standalone: true,
  imports: [FormsModule, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="relative" *transloco="let t">
      <span class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted">
        <app-icon name="barcode" [size]="22" />
      </span>
      <input
        #input
        [ngModel]="query()"
        (ngModelChange)="onInput($event)"
        (focus)="open.set(true)"
        (blur)="onBlur()"
        (keydown)="onKeyDown($event)"
        [placeholder]="t('pdv.searchPlaceholder')"
        class="focus-ring h-14 w-full rounded-xl border border-themed bg-card-bg pl-12 pr-4 text-base text-body surface-card"
        autofocus
      />
      @if (open() && matches().length > 0) {
        <ul class="surface-card absolute z-30 mt-2 max-h-80 w-full overflow-y-auto rounded-xl border py-1 shadow-theme-lg">
          @for (p of matches(); track p.id; let i = $index) {
            <li>
              <button
                type="button"
                (mousedown)="$event.preventDefault()"
                (click)="pick(p.id)"
                (mouseenter)="active.set(i)"
                [disabled]="p.stock === 0"
                [class]="
                  'flex w-full items-center gap-3 px-3 py-2 text-left transition disabled:opacity-40 ' +
                  (i === active() ? 'bg-brand-50 dark:bg-brand-500/10' : 'hover:bg-gray-50 dark:hover:bg-gray-800')
                "
              >
                <img [src]="p.image" alt="" class="h-10 w-10 rounded-lg object-cover" />
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm font-medium text-heading">{{ p.name }}</p>
                  <p class="text-xs text-muted">{{ p.sku }} · {{ p.barcode }}</p>
                </div>
                <span class="text-sm font-semibold text-heading">{{ fmt(p.price) }}</span>
              </button>
            </li>
          }
        </ul>
      }
    </div>
  `,
})
export class ProductSearchInputComponent {
  private pos = inject(PosService);
  private transloco = inject(TranslocoService);
  @ViewChild('input') inputRef?: ElementRef<HTMLInputElement>;

  @Output() pickProduct = new EventEmitter<number>();

  readonly query = signal('');
  readonly open = signal(false);
  readonly active = signal(0);

  readonly matches = computed(() => {
    const q = this.query().trim();
    return q ? searchProducts(this.pos.products(), q).slice(0, 8) : [];
  });

  fmt(v: number) {
    return formatCurrency(v, this.transloco.getActiveLang());
  }

  onInput(value: string) {
    this.query.set(value);
    this.open.set(true);
    this.active.set(0);
  }

  onBlur() {
    setTimeout(() => this.open.set(false), 150);
  }

  pick(id: number) {
    this.pickProduct.emit(id);
    this.query.set('');
    this.open.set(false);
    this.inputRef?.nativeElement.focus();
  }

  onKeyDown(e: KeyboardEvent) {
    const matches = this.matches();
    if (e.key === 'Enter') {
      e.preventDefault();
      const exact = findByCode(this.pos.products(), this.query());
      if (exact) return this.pick(exact.id);
      const m = matches[this.active()];
      if (m) return this.pick(m.id);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      this.active.update((a) => Math.min(matches.length - 1, a + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      this.active.update((a) => Math.max(0, a - 1));
    } else if (e.key === 'Escape') {
      this.open.set(false);
    }
  }

  // global "/" shortcut focuses the search box
  @HostListener('document:keydown', ['$event'])
  onDocKey(e: KeyboardEvent) {
    if (e.key === '/' && (document.activeElement as HTMLElement)?.tagName !== 'INPUT') {
      e.preventDefault();
      this.inputRef?.nativeElement.focus();
    }
  }
}
