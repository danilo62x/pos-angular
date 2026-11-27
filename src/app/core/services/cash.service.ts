import { Injectable, effect, signal } from '@angular/core';
import { CASH_SESSION } from '../../data/mock';
import type { CashSession, CashMovement, CashMovementType } from '../../data/types';

const STORAGE_KEY = 'po-cash';

interface Persisted {
  session: CashSession | null;
  history: CashSession[];
}

function load(): Persisted {
  const fallback: Persisted = { session: CASH_SESSION, history: [] };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: Partial<Persisted> } & Partial<Persisted>;
      const s = parsed.state ?? parsed;
      return { session: s.session !== undefined ? s.session : fallback.session, history: s.history ?? [] };
    }
  } catch {}
  return fallback;
}

const round = (n: number) => Math.round(n * 100) / 100;
let moveSeq = 1000;
let sessionSeq = 100;

@Injectable({ providedIn: 'root' })
export class CashService {
  private initial = load();

  readonly session = signal<CashSession | null>(this.initial.session);
  /** archived (closed) sessions */
  readonly history = signal<CashSession[]>(this.initial.history);

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ session: this.session(), history: this.history() })
        );
      } catch {}
    });
  }

  openSession(openingAmount: number, operator: string) {
    if (this.session()?.status === 'open') return;
    this.session.set({
      id: ++sessionSeq,
      openingAmount: round(openingAmount),
      openedAt: new Date().toISOString(),
      closedAt: null,
      operator,
      movements: [],
      status: 'open',
      closingAmount: null,
    });
  }

  closeSession(closingAmount: number) {
    const session = this.session();
    if (!session || session.status !== 'open') return;
    const closed: CashSession = {
      ...session,
      status: 'closed',
      closedAt: new Date().toISOString(),
      closingAmount: round(closingAmount),
    };
    this.session.set(null);
    this.history.set([closed, ...this.history()]);
  }

  addMovement(type: Exclude<CashMovementType, 'sale'>, amount: number, note: string) {
    const session = this.session();
    if (!session || session.status !== 'open') return;
    const movement: CashMovement = {
      id: ++moveSeq,
      type,
      amount: round(amount),
      note,
      createdAt: new Date().toISOString(),
    };
    this.session.set({ ...session, movements: [...session.movements, movement] });
  }

  /** record a completed sale's cash impact (called from the PDV finalize flow) */
  recordSale(amount: number) {
    const session = this.session();
    if (!session || session.status !== 'open') return;
    const movement: CashMovement = {
      id: ++moveSeq,
      type: 'sale',
      amount: round(amount),
      note: '',
      createdAt: new Date().toISOString(),
    };
    this.session.set({ ...session, movements: [...session.movements, movement] });
  }

  /** expected cash in drawer = opening + suprimentos + cash sales − sangrias */
  expectedCash(): number {
    const session = this.session();
    if (!session) return 0;
    return round(
      session.openingAmount +
        session.movements.reduce((sum, m) => {
          if (m.type === 'sangria') return sum - m.amount;
          return sum + m.amount; // sale + suprimento add
        }, 0)
    );
  }

  totalSales(): number {
    const session = this.session();
    if (!session) return 0;
    return round(session.movements.filter((m) => m.type === 'sale').reduce((s, m) => s + m.amount, 0));
  }

  reset() {
    this.session.set(CASH_SESSION);
    this.history.set([]);
  }
}
