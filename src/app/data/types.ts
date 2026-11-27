// Domain model for the POS / retail template. Human-readable labels (payment
// methods, statuses) render via i18n keys; raw values (names, SKUs, numbers)
// live in the mock data and stores directly.

export interface Category {
  id: number;
  /** i18n key suffix under `categories.<key>` — also used as display fallback */
  key: string;
  name: string;
  color: string;
}

export interface Product {
  id: number;
  name: string;
  sku: string;
  barcode: string;
  categoryId: number;
  /** sale price (BRL) */
  price: number;
  /** unit cost (BRL) */
  cost: number;
  stock: number;
  minStock: number;
  /** un, kg, cx, etc. */
  unit: string;
  image: string;
  active: boolean;
}

export interface Supplier {
  id: number;
  name: string;
  contact: string;
  email: string;
  phone: string;
  /** number of distinct products supplied */
  products: number;
  city: string;
}

export type PaymentMethod = 'cash' | 'card' | 'pix';
export type SaleStatus = 'completed' | 'refunded';

export interface SaleItem {
  productId: number;
  name: string;
  sku: string;
  price: number;
  qty: number;
}

export interface Sale {
  id: number;
  /** human code, e.g. "V-001042" */
  code: string;
  items: SaleItem[];
  /** sum of item.price * item.qty before discount */
  subtotal: number;
  /** absolute discount amount applied to the whole sale */
  discount: number;
  total: number;
  payment: PaymentMethod;
  /** amount tendered (cash) — used to compute change */
  tendered: number;
  change: number;
  operator: string;
  status: SaleStatus;
  /** ISO timestamp */
  createdAt: string;
}

export type CashMovementType = 'sale' | 'sangria' | 'suprimento';

export interface CashMovement {
  id: number;
  type: CashMovementType;
  amount: number;
  note: string;
  createdAt: string;
}

export interface CashSession {
  id: number;
  /** opening float */
  openingAmount: number;
  openedAt: string;
  closedAt: string | null;
  operator: string;
  movements: CashMovement[];
  status: 'open' | 'closed';
  /** declared count at close (null while open) */
  closingAmount: number | null;
}

export interface BestSeller {
  productId: number;
  name: string;
  qty: number;
  revenue: number;
}

export interface SeriesPoint {
  /** ISO date (day) */
  date: string;
  total: number;
  count: number;
}
