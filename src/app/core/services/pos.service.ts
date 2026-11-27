import { Injectable, computed, effect, signal } from '@angular/core';
import { PRODUCTS, CATEGORIES, SUPPLIERS, SALES } from '../../data/mock';
import type { Product, Category, Supplier, Sale, SaleItem, PaymentMethod } from '../../data/types';

export interface CartLine {
  productId: number;
  name: string;
  sku: string;
  price: number;
  qty: number;
  stock: number;
  unit: string;
}

const STORAGE_KEY = 'po-pos';

interface Persisted {
  products: Product[];
  suppliers: Supplier[];
  sales: Sale[];
  cart: CartLine[];
  discount: number;
}

function load(): Persisted {
  const fallback: Persisted = {
    products: PRODUCTS,
    suppliers: SUPPLIERS,
    sales: SALES,
    cart: [],
    discount: 0,
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: Partial<Persisted> } & Partial<Persisted>;
      const s = parsed.state ?? parsed;
      return { ...fallback, ...s };
    }
  } catch {}
  return fallback;
}

const round = (n: number) => Math.round(n * 100) / 100;

let prodSeq = 1000;
let supSeq = 1000;
let saleSeq = 9000;

@Injectable({ providedIn: 'root' })
export class PosService {
  private initial = load();

  readonly products = signal<Product[]>(this.initial.products);
  readonly categories = signal<Category[]>(CATEGORIES);
  readonly suppliers = signal<Supplier[]>(this.initial.suppliers);
  readonly sales = signal<Sale[]>(this.initial.sales);

  // sale-in-progress (persisted)
  readonly cart = signal<CartLine[]>(this.initial.cart);
  /** absolute discount applied to the whole sale */
  readonly discount = signal<number>(this.initial.discount);
  /** the last finalized sale, kept around to render the receipt */
  readonly lastSale = signal<Sale | null>(null);

  // ---- derived cart values ----
  readonly cartSubtotal = computed(() => round(this.cart().reduce((sum, l) => sum + l.price * l.qty, 0)));
  readonly cartTotal = computed(() => Math.max(0, round(this.cartSubtotal() - this.discount())));
  readonly cartCount = computed(() => this.cart().reduce((sum, l) => sum + l.qty, 0));

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            products: this.products(),
            suppliers: this.suppliers(),
            sales: this.sales(),
            cart: this.cart(),
            discount: this.discount(),
          })
        );
      } catch {}
    });
  }

  // ---- cart actions ----
  addToSale(productId: number, qty = 1) {
    const product = this.products().find((p) => p.id === productId);
    if (!product) return;
    const cart = this.cart();
    const existing = cart.find((l) => l.productId === productId);
    if (existing) {
      const next = Math.min(product.stock, existing.qty + qty);
      this.cart.set(cart.map((l) => (l.productId === productId ? { ...l, qty: next } : l)));
    } else {
      this.cart.set([
        ...cart,
        {
          productId,
          name: product.name,
          sku: product.sku,
          price: product.price,
          qty: Math.min(product.stock, qty) || 1,
          stock: product.stock,
          unit: product.unit,
        },
      ]);
    }
  }

  removeFromSale(productId: number) {
    this.cart.set(this.cart().filter((l) => l.productId !== productId));
  }

  setQty(productId: number, qty: number) {
    this.cart.set(
      this.cart().map((l) =>
        l.productId === productId ? { ...l, qty: Math.max(1, Math.min(l.stock, qty)) } : l
      )
    );
  }

  setDiscount(amount: number) {
    const max = this.cartSubtotal();
    this.discount.set(Math.max(0, Math.min(max, round(amount))));
  }

  clearSale() {
    this.cart.set([]);
    this.discount.set(0);
  }

  finalizeSale(payment: PaymentMethod, tendered: number, operator: string): Sale {
    const cart = this.cart();
    const subtotal = this.cartSubtotal();
    const discount = this.discount();
    const total = this.cartTotal();
    const items: SaleItem[] = cart.map((l) => ({
      productId: l.productId,
      name: l.name,
      sku: l.sku,
      price: l.price,
      qty: l.qty,
    }));
    saleSeq += 1;
    const change = payment === 'cash' ? Math.max(0, round(tendered - total)) : 0;
    const sale: Sale = {
      id: saleSeq,
      code: `V-${String(saleSeq).padStart(6, '0')}`,
      items,
      subtotal,
      discount,
      total,
      payment,
      tendered: payment === 'cash' ? tendered : total,
      change,
      operator,
      status: 'completed',
      createdAt: new Date().toISOString(),
    };
    // decrement stock for each sold product
    const products = this.products().map((p) => {
      const line = cart.find((l) => l.productId === p.id);
      return line ? { ...p, stock: Math.max(0, p.stock - line.qty) } : p;
    });
    this.sales.set([sale, ...this.sales()]);
    this.products.set(products);
    this.cart.set([]);
    this.discount.set(0);
    this.lastSale.set(sale);
    return sale;
  }

  // ---- inventory / catalog actions ----
  adjustStock(productId: number, delta: number) {
    this.products.set(
      this.products().map((p) =>
        p.id === productId ? { ...p, stock: Math.max(0, p.stock + delta) } : p
      )
    );
  }

  setStock(productId: number, value: number) {
    this.products.set(
      this.products().map((p) =>
        p.id === productId ? { ...p, stock: Math.max(0, Math.round(value)) } : p
      )
    );
  }

  addProduct(p: Omit<Product, 'id' | 'image'>): Product {
    const id = ++prodSeq;
    const _ri = ['1567958451986-2de427a4a0be','1556742049-0cfed4f6a45d','1556742044-3c52d6e88c62','1489987707025-afc232f7ea0f','1557804506-669a67965ba0','1556742393-d75f468bfcb0','1580913428735-bd3c269d6a82','1542838132-92c53300491e','1519085360753-af0119f7cbe7','1607082348824-0a96f2a4b9da','1518458028785-8fbcd101ebb9','1521207418485-99c705420785'];
    const product: Product = { ...p, id, image: `https://images.unsplash.com/photo-${_ri[id % _ri.length]}?w=200&h=200&fit=crop&q=70&auto=format` };
    this.products.set([product, ...this.products()]);
    return product;
  }

  updateProduct(id: number, patch: Partial<Product>) {
    this.products.set(this.products().map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }

  // ---- suppliers ----
  addSupplier(s: Omit<Supplier, 'id'>): Supplier {
    const id = ++supSeq;
    const supplier: Supplier = { ...s, id };
    this.suppliers.set([supplier, ...this.suppliers()]);
    return supplier;
  }

  updateSupplier(id: number, patch: Partial<Supplier>) {
    this.suppliers.set(this.suppliers().map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }

  reset() {
    this.products.set(PRODUCTS);
    this.categories.set(CATEGORIES);
    this.suppliers.set(SUPPLIERS);
    this.sales.set(SALES);
    this.cart.set([]);
    this.discount.set(0);
    this.lastSale.set(null);
  }
}
