import type {
  Category,
  Product,
  Supplier,
  Sale,
  SaleItem,
  CashSession,
  PaymentMethod,
} from './types';

// Curated Unsplash set — varejo/retail (mercearia, produtos de loja, prateleiras). IDs verificados.
const IMG_RETAIL = [
  '1567958451986-2de427a4a0be', '1556742049-0cfed4f6a45d', '1556742044-3c52d6e88c62',
  '1489987707025-afc232f7ea0f', '1557804506-669a67965ba0', '1556742393-d75f468bfcb0',
  '1580913428735-bd3c269d6a82', '1542838132-92c53300491e', '1519085360753-af0119f7cbe7',
  '1607082348824-0a96f2a4b9da', '1518458028785-8fbcd101ebb9', '1521207418485-99c705420785',
];
function imgHash(s: string): number { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
function unsplash(id: string, w: number, h: number): string {
  return `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=70&auto=format`;
}
const pic = (seed: string) => unsplash(IMG_RETAIL[imgHash(`pos-${seed}`) % IMG_RETAIL.length], 200, 200);

// ---- Categories ---------------------------------------------------------

export const CATEGORIES: Category[] = [
  { id: 1, key: 'beverages', name: 'Bebidas', color: '#465fff' },
  { id: 2, key: 'grocery', name: 'Mercearia', color: '#12b76a' },
  { id: 3, key: 'bakery', name: 'Padaria', color: '#f79009' },
  { id: 4, key: 'cleaning', name: 'Limpeza', color: '#0ba5ec' },
  { id: 5, key: 'snacks', name: 'Snacks', color: '#f04438' },
  { id: 6, key: 'dairy', name: 'Laticínios', color: '#7592ff' },
  { id: 7, key: 'hygiene', name: 'Higiene', color: '#9333ea' },
  { id: 8, key: 'frozen', name: 'Congelados', color: '#06b6d4' },
];

// ---- Suppliers ----------------------------------------------------------

export const SUPPLIERS: Supplier[] = [
  { id: 1, name: 'Distribuidora Aurora', contact: 'Marcos Lima', email: 'compras@aurora.com.br', phone: '(11) 4002-8922', products: 12, city: 'São Paulo' },
  { id: 2, name: 'Bebidas União', contact: 'Patrícia Souza', email: 'vendas@uniao.com', phone: '(11) 3344-1100', products: 8, city: 'Guarulhos' },
  { id: 3, name: 'Frigorífico Bom Boi', contact: 'Carlos Mendes', email: 'pedidos@bomboi.com.br', phone: '(19) 3211-7788', products: 6, city: 'Campinas' },
  { id: 4, name: 'Higiene & Cia', contact: 'Renata Alves', email: 'contato@higienecia.com', phone: '(21) 2555-0099', products: 9, city: 'Rio de Janeiro' },
  { id: 5, name: 'Padaria Central Atacado', contact: 'João Pereira', email: 'atacado@central.com.br', phone: '(11) 2233-4455', products: 5, city: 'Osasco' },
  { id: 6, name: 'Laticínios Vale Verde', contact: 'Fernanda Dias', email: 'comercial@valeverde.com', phone: '(35) 3622-1010', products: 7, city: 'Pouso Alegre' },
  { id: 7, name: 'Limpa Tudo Distribuição', contact: 'Roberto Nunes', email: 'sac@limpatudo.com', phone: '(11) 4111-2233', products: 10, city: 'Barueri' },
  { id: 8, name: 'Frozen Express', contact: 'Aline Costa', email: 'vendas@frozenexp.com', phone: '(47) 3033-8080', products: 6, city: 'Joinville' },
];

// ---- Products -----------------------------------------------------------

interface Seed {
  name: string;
  cat: number;
  price: number;
  cost: number;
  stock: number;
  min: number;
  unit: string;
}

const SEEDS: Seed[] = [
  // beverages
  { name: 'Refrigerante Cola 2L', cat: 1, price: 9.9, cost: 6.2, stock: 84, min: 24, unit: 'un' },
  { name: 'Água Mineral 500ml', cat: 1, price: 2.5, cost: 1.1, stock: 240, min: 60, unit: 'un' },
  { name: 'Suco de Laranja 1L', cat: 1, price: 8.49, cost: 5.0, stock: 12, min: 18, unit: 'un' },
  { name: 'Cerveja Pilsen Lata 350ml', cat: 1, price: 4.29, cost: 2.6, stock: 320, min: 96, unit: 'un' },
  { name: 'Energético 250ml', cat: 1, price: 7.99, cost: 4.4, stock: 56, min: 24, unit: 'un' },
  { name: 'Café Torrado 500g', cat: 1, price: 16.9, cost: 11.0, stock: 38, min: 12, unit: 'un' },
  // grocery
  { name: 'Arroz Branco 5kg', cat: 2, price: 27.9, cost: 19.5, stock: 64, min: 20, unit: 'un' },
  { name: 'Feijão Carioca 1kg', cat: 2, price: 8.99, cost: 5.5, stock: 90, min: 30, unit: 'un' },
  { name: 'Açúcar Refinado 1kg', cat: 2, price: 4.79, cost: 2.9, stock: 110, min: 40, unit: 'un' },
  { name: 'Óleo de Soja 900ml', cat: 2, price: 7.49, cost: 4.8, stock: 8, min: 24, unit: 'un' },
  { name: 'Macarrão Espaguete 500g', cat: 2, price: 4.29, cost: 2.3, stock: 130, min: 36, unit: 'un' },
  { name: 'Molho de Tomate 340g', cat: 2, price: 3.19, cost: 1.7, stock: 96, min: 24, unit: 'un' },
  { name: 'Sal Refinado 1kg', cat: 2, price: 2.49, cost: 1.0, stock: 75, min: 20, unit: 'un' },
  // bakery
  { name: 'Pão Francês', cat: 3, price: 14.9, cost: 7.0, stock: 20, min: 5, unit: 'kg' },
  { name: 'Pão de Forma 500g', cat: 3, price: 8.49, cost: 4.5, stock: 28, min: 12, unit: 'un' },
  { name: 'Bolo de Fubá 400g', cat: 3, price: 12.9, cost: 6.0, stock: 6, min: 8, unit: 'un' },
  { name: 'Rosca Doce', cat: 3, price: 9.9, cost: 4.2, stock: 14, min: 6, unit: 'un' },
  // cleaning
  { name: 'Detergente Neutro 500ml', cat: 4, price: 2.99, cost: 1.4, stock: 150, min: 48, unit: 'un' },
  { name: 'Água Sanitária 2L', cat: 4, price: 6.49, cost: 3.5, stock: 70, min: 24, unit: 'un' },
  { name: 'Sabão em Pó 1kg', cat: 4, price: 12.9, cost: 8.0, stock: 44, min: 18, unit: 'un' },
  { name: 'Desinfetante 1L', cat: 4, price: 5.49, cost: 2.9, stock: 9, min: 20, unit: 'un' },
  { name: 'Esponja Multiuso (pct 3)', cat: 4, price: 4.19, cost: 2.0, stock: 88, min: 24, unit: 'pct' },
  // snacks
  { name: 'Batata Chips 100g', cat: 5, price: 7.49, cost: 4.0, stock: 120, min: 36, unit: 'un' },
  { name: 'Biscoito Recheado 130g', cat: 5, price: 3.29, cost: 1.6, stock: 200, min: 60, unit: 'un' },
  { name: 'Amendoim Salgado 200g', cat: 5, price: 6.9, cost: 3.4, stock: 54, min: 18, unit: 'un' },
  { name: 'Chocolate ao Leite 90g', cat: 5, price: 5.99, cost: 3.1, stock: 7, min: 24, unit: 'un' },
  { name: 'Salgadinho de Milho 150g', cat: 5, price: 6.49, cost: 3.3, stock: 95, min: 30, unit: 'un' },
  // dairy
  { name: 'Leite Integral 1L', cat: 6, price: 5.29, cost: 3.4, stock: 160, min: 48, unit: 'un' },
  { name: 'Queijo Mussarela 500g', cat: 6, price: 24.9, cost: 17.0, stock: 22, min: 10, unit: 'un' },
  { name: 'Iogurte Natural 170g', cat: 6, price: 3.49, cost: 1.8, stock: 11, min: 24, unit: 'un' },
  { name: 'Manteiga 200g', cat: 6, price: 11.9, cost: 7.5, stock: 40, min: 12, unit: 'un' },
  { name: 'Requeijão 200g', cat: 6, price: 8.99, cost: 5.2, stock: 33, min: 12, unit: 'un' },
  // hygiene
  { name: 'Papel Higiênico (12 rolos)', cat: 7, price: 18.9, cost: 11.5, stock: 60, min: 18, unit: 'pct' },
  { name: 'Sabonete 90g', cat: 7, price: 2.79, cost: 1.2, stock: 140, min: 48, unit: 'un' },
  { name: 'Shampoo 350ml', cat: 7, price: 14.9, cost: 9.0, stock: 35, min: 12, unit: 'un' },
  { name: 'Creme Dental 90g', cat: 7, price: 4.99, cost: 2.4, stock: 5, min: 24, unit: 'un' },
  { name: 'Desodorante Aerosol 150ml', cat: 7, price: 13.9, cost: 8.2, stock: 28, min: 12, unit: 'un' },
  // frozen
  { name: 'Pizza Congelada Mussarela', cat: 8, price: 19.9, cost: 12.0, stock: 26, min: 10, unit: 'un' },
  { name: 'Hambúrguer Bovino (cx 4)', cat: 8, price: 16.9, cost: 10.5, stock: 4, min: 12, unit: 'cx' },
  { name: 'Batata Pré-frita 1kg', cat: 8, price: 13.49, cost: 8.0, stock: 48, min: 18, unit: 'un' },
  { name: 'Sorvete Pote 2L', cat: 8, price: 22.9, cost: 14.0, stock: 18, min: 8, unit: 'un' },
];

export const PRODUCTS: Product[] = SEEDS.map((s, i) => {
  const id = i + 1;
  return {
    id,
    name: s.name,
    sku: `SKU-${String(id).padStart(4, '0')}`,
    barcode: `789${String(100000000 + id * 137).padStart(10, '0')}`,
    categoryId: s.cat,
    price: s.price,
    cost: s.cost,
    stock: s.stock,
    minStock: s.min,
    unit: s.unit,
    image: pic(String(id)),
    active: true,
  };
});

// ---- Past sales (deterministic, ~30 over the last 14 days) --------------

const OPERATORS = ['Ana Souza', 'Bruno Lima', 'Carla Dias'];
const PAYMENTS: PaymentMethod[] = ['cash', 'card', 'pix'];

// tiny seeded PRNG so the mock is stable across reloads
function makeRng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

function buildSales(): Sale[] {
  const rng = makeRng(42);
  const sales: Sale[] = [];
  const now = new Date();
  let code = 1000;
  const COUNT = 32;

  for (let i = 0; i < COUNT; i++) {
    // distribute across the last 14 days, more on recent days
    const dayBack = Math.floor(rng() * 14);
    const d = new Date(now);
    d.setDate(d.getDate() - dayBack);
    d.setHours(8 + Math.floor(rng() * 12), Math.floor(rng() * 60), 0, 0);

    const itemCount = 1 + Math.floor(rng() * 4);
    const items: SaleItem[] = [];
    const used = new Set<number>();
    for (let j = 0; j < itemCount; j++) {
      let p = PRODUCTS[Math.floor(rng() * PRODUCTS.length)];
      let guard = 0;
      while (used.has(p.id) && guard++ < 5) p = PRODUCTS[Math.floor(rng() * PRODUCTS.length)];
      used.add(p.id);
      const qty = 1 + Math.floor(rng() * 4);
      items.push({ productId: p.id, name: p.name, sku: p.sku, price: p.price, qty });
    }

    const subtotal = items.reduce((sum, it) => sum + it.price * it.qty, 0);
    const discount = rng() > 0.7 ? Math.round(subtotal * 0.05 * 100) / 100 : 0;
    const total = Math.round((subtotal - discount) * 100) / 100;
    const payment = PAYMENTS[Math.floor(rng() * PAYMENTS.length)];
    const tendered = payment === 'cash' ? Math.ceil(total / 10) * 10 : total;
    const change = Math.round((tendered - total) * 100) / 100;

    code += 1;
    sales.push({
      id: code,
      code: `V-${String(code).padStart(6, '0')}`,
      items,
      subtotal: Math.round(subtotal * 100) / 100,
      discount,
      total,
      payment,
      tendered,
      change,
      operator: OPERATORS[Math.floor(rng() * OPERATORS.length)],
      status: rng() > 0.95 ? 'refunded' : 'completed',
      createdAt: d.toISOString(),
    });
  }

  return sales.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}

export const SALES: Sale[] = buildSales();

// ---- Cash session (currently open) --------------------------------------

function buildCashSession(): CashSession {
  const opened = new Date();
  opened.setHours(8, 0, 0, 0);
  return {
    id: 1,
    openingAmount: 200,
    openedAt: opened.toISOString(),
    closedAt: null,
    operator: OPERATORS[0],
    status: 'open',
    closingAmount: null,
    movements: [
      { id: 1, type: 'suprimento', amount: 100, note: 'Reforço de troco', createdAt: new Date(opened.getTime() + 2 * 3600_000).toISOString() },
      { id: 2, type: 'sangria', amount: 300, note: 'Retirada para banco', createdAt: new Date(opened.getTime() + 5 * 3600_000).toISOString() },
    ],
  };
}

export const CASH_SESSION: CashSession = buildCashSession();
