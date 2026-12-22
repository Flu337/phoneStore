import type { Brand, Product } from '../data/products.ts';

export type BrandFilter = Brand | 'all';
export type PriceRangeId = 'all' | 'under-70' | '70-100' | '100-150' | 'over-150';
export type SortId = 'recommended' | 'price-asc' | 'price-desc' | 'new';

export type CatalogFilters = {
  query: string;
  brand: BrandFilter;
  price: PriceRangeId;
  sort: SortId;
};

export const DEFAULT_FILTERS: CatalogFilters = {
  query: '',
  brand: 'all',
  price: 'all',
  sort: 'recommended',
};

export const PRICE_RANGES: { id: PriceRangeId; label: string; min: number; max: number }[] = [
  { id: 'all', label: 'Любая цена', min: 0, max: Number.POSITIVE_INFINITY },
  { id: 'under-70', label: 'до 70 000 ₽', min: 0, max: 70_000 },
  { id: '70-100', label: '70 000–100 000 ₽', min: 70_000, max: 100_000 },
  { id: '100-150', label: '100 000–150 000 ₽', min: 100_000, max: 150_000 },
  { id: 'over-150', label: 'от 150 000 ₽', min: 150_000, max: Number.POSITIVE_INFINITY },
];

export const SORT_OPTIONS: { id: SortId; label: string }[] = [
  { id: 'recommended', label: 'Рекомендуемые' },
  { id: 'price-asc', label: 'Сначала дешевле' },
  { id: 'price-desc', label: 'Сначала дороже' },
  { id: 'new', label: 'Сначала новинки' },
];

export const MAX_QTY = 9;

export function formatNumber(value: number): string {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
}

export function formatPrice(value: number): string {
  return `${formatNumber(value)}\u00A0₽`;
}

export function pluralize(n: number, forms: [string, string, string]): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
  return forms[2];
}

export function normalizeText(value: string): string {
  return value.toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
}

function haystack(product: Product): string {
  return normalizeText(
    [
      product.brand,
      product.name,
      product.memory,
      product.color,
      String(product.releaseYear),
      product.tagline,
      ...product.badges,
      ...product.highlights,
    ].join(' '),
  );
}

export function filterProducts(products: Product[], filters: CatalogFilters): Product[] {
  const tokens = normalizeText(filters.query).split(' ').filter(Boolean);
  const range = PRICE_RANGES.find((item) => item.id === filters.price) ?? PRICE_RANGES[0];

  const result = products.filter((product) => {
    if (filters.brand !== 'all' && product.brand !== filters.brand) return false;
    if (product.price < range.min || product.price >= range.max) return false;
    if (tokens.length === 0) return true;
    const text = haystack(product);
    return tokens.every((token) => text.includes(token));
  });

  return result.sort((a, b) => {
    switch (filters.sort) {
      case 'price-asc':
        return a.price - b.price || a.order - b.order;
      case 'price-desc':
        return b.price - a.price || a.order - b.order;
      case 'new':
        return b.releaseYear - a.releaseYear || a.order - b.order;
      default:
        return a.order - b.order;
    }
  });
}

export function brandCounts(products: Product[]): { brand: Brand; count: number }[] {
  const counts = new Map<Brand, number>();
  for (const product of products) {
    counts.set(product.brand, (counts.get(product.brand) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([brand, count]) => ({ brand, count }))
    .sort((a, b) => a.brand.localeCompare(b.brand, 'ru'));
}

export type CartMap = Record<string, number>;

export function sanitizeCart(raw: unknown, validIds: Iterable<string>): CartMap {
  const valid = new Set(validIds);
  const result: CartMap = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return result;
  for (const [id, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!valid.has(id) || typeof value !== 'number' || !Number.isFinite(value)) continue;
    const qty = Math.min(MAX_QTY, Math.floor(value));
    if (qty >= 1) result[id] = qty;
  }
  return result;
}

export function setCartQty(cart: CartMap, id: string, qty: number): CartMap {
  const next = { ...cart };
  const safe = Math.min(MAX_QTY, Math.floor(qty));
  if (safe <= 0) delete next[id];
  else next[id] = safe;
  return next;
}

export function addToCart(cart: CartMap, id: string, delta = 1): CartMap {
  return setCartQty(cart, id, (cart[id] ?? 0) + delta);
}

export function cartCount(cart: CartMap): number {
  return Object.values(cart).reduce((sum, qty) => sum + qty, 0);
}

export function cartTotal(cart: CartMap, products: Product[]): number {
  const byId = new Map(products.map((product) => [product.id, product]));
  return Object.entries(cart).reduce((sum, [id, qty]) => {
    const product = byId.get(id);
    return product ? sum + product.price * qty : sum;
  }, 0);
}
