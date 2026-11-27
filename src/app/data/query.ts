import type {
  Product,
  Sale,
  PaymentMethod,
  BestSeller,
  SeriesPoint,
  Category,
} from './types';

// ---- Products -----------------------------------------------------------

/** Search products by name, SKU or barcode (case-insensitive). */
export function searchProducts(list: Product[], query: string): Product[] {
  const q = query.trim().toLowerCase();
  if (!q) return list;
  return list.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.barcode.includes(q)
  );
}

/** Exact match by barcode or SKU — used by the PDV scanner input. */
export function findByCode(list: Product[], code: string): Product | undefined {
  const c = code.trim().toLowerCase();
  if (!c) return undefined;
  return list.find((p) => p.barcode === c || p.sku.toLowerCase() === c);
}

export interface ProductFilters {
  query?: string;
  categoryId?: number | null;
  lowStockOnly?: boolean;
}

export function filterProducts(list: Product[], f: ProductFilters): Product[] {
  let out = list;
  if (f.query) out = searchProducts(out, f.query);
  if (f.categoryId != null) out = out.filter((p) => p.categoryId === f.categoryId);
  if (f.lowStockOnly) out = out.filter((p) => p.stock <= p.minStock);
  return out;
}

export function isLowStock(p: Product): boolean {
  return p.stock <= p.minStock;
}

export function lowStock(list: Product[]): Product[] {
  return list.filter(isLowStock).sort((a, b) => a.stock - a.minStock - (b.stock - b.minStock));
}

export function categoryName(categories: Category[], id: number): string {
  return categories.find((c) => c.id === id)?.name ?? '—';
}

// ---- Sales filters ------------------------------------------------------

export interface SaleFilters {
  query?: string;
  payment?: PaymentMethod | '';
  operator?: string;
  /** number of days back; 0 / undefined = all */
  days?: number;
}

export function filterSales(list: Sale[], f: SaleFilters): Sale[] {
  let out = list;
  if (f.query) {
    const q = f.query.trim().toLowerCase();
    out = out.filter(
      (s) => s.code.toLowerCase().includes(q) || s.items.some((it) => it.name.toLowerCase().includes(q))
    );
  }
  if (f.payment) out = out.filter((s) => s.payment === f.payment);
  if (f.operator) out = out.filter((s) => s.operator === f.operator);
  if (f.days && f.days > 0) {
    const cutoff = Date.now() - f.days * 86_400_000;
    out = out.filter((s) => +new Date(s.createdAt) >= cutoff);
  }
  return out;
}

export function paginate<T>(list: T[], page: number, pageSize: number): T[] {
  const start = (page - 1) * pageSize;
  return list.slice(start, start + pageSize);
}

// ---- Derived dashboard metrics -----------------------------------------

export function isSameDay(iso: string, ref = new Date()): boolean {
  return new Date(iso).toDateString() === ref.toDateString();
}

export interface DashboardMetrics {
  /** total sales revenue today */
  daySales: number;
  /** number of sales today */
  saleCount: number;
  /** average ticket today */
  avgTicket: number;
  /** total items sold today */
  itemsSold: number;
}

export function computeMetrics(sales: Sale[]): DashboardMetrics {
  const today = sales.filter((s) => s.status === 'completed' && isSameDay(s.createdAt));
  const daySales = today.reduce((sum, s) => sum + s.total, 0);
  const itemsSold = today.reduce((sum, s) => sum + s.items.reduce((q, it) => q + it.qty, 0), 0);
  return {
    daySales,
    saleCount: today.length,
    avgTicket: today.length ? daySales / today.length : 0,
    itemsSold,
  };
}

/** Top selling products across the given sales, ranked by quantity. */
export function bestSellers(sales: Sale[], limit = 5): BestSeller[] {
  const map = new Map<number, BestSeller>();
  for (const s of sales) {
    if (s.status !== 'completed') continue;
    for (const it of s.items) {
      const cur = map.get(it.productId) ?? { productId: it.productId, name: it.name, qty: 0, revenue: 0 };
      cur.qty += it.qty;
      cur.revenue += it.price * it.qty;
      map.set(it.productId, cur);
    }
  }
  return [...map.values()].sort((a, b) => b.qty - a.qty).slice(0, limit);
}

/** Daily sales totals for the last `days` days (oldest → newest). */
export function salesSeries(sales: Sale[], days = 14): SeriesPoint[] {
  const points: SeriesPoint[] = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    d.setHours(0, 0, 0, 0);
    const dayStr = d.toISOString().slice(0, 10);
    const onDay = sales.filter(
      (s) => s.status === 'completed' && s.createdAt.slice(0, 10) === dayStr
    );
    points.push({
      date: dayStr,
      total: Math.round(onDay.reduce((sum, s) => sum + s.total, 0) * 100) / 100,
      count: onDay.length,
    });
  }
  return points;
}

export interface PaymentBreakdown {
  payment: PaymentMethod;
  total: number;
  count: number;
}

export function byPayment(sales: Sale[]): PaymentBreakdown[] {
  const methods: PaymentMethod[] = ['cash', 'card', 'pix'];
  return methods.map((payment) => {
    const matched = sales.filter((s) => s.status === 'completed' && s.payment === payment);
    return {
      payment,
      total: Math.round(matched.reduce((sum, s) => sum + s.total, 0) * 100) / 100,
      count: matched.length,
    };
  });
}

/** Revenue grouped by product category (for reports). */
export function byCategory(sales: Sale[], products: Product[], categories: Category[]) {
  const prodCat = new Map(products.map((p) => [p.id, p.categoryId]));
  const totals = new Map<number, number>();
  for (const s of sales) {
    if (s.status !== 'completed') continue;
    for (const it of s.items) {
      const catId = prodCat.get(it.productId);
      if (catId == null) continue;
      totals.set(catId, (totals.get(catId) ?? 0) + it.price * it.qty);
    }
  }
  return categories
    .map((c) => ({ category: c, total: Math.round((totals.get(c.id) ?? 0) * 100) / 100 }))
    .filter((r) => r.total > 0)
    .sort((a, b) => b.total - a.total);
}
