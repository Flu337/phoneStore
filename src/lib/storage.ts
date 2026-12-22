export type User = {
  name: string;
  email: string;
  phone?: string;
};

export type OrderItem = {
  id: string;
  name: string;
  price: number;
  qty: number;
};

export type Order = {
  id: string;
  createdAt: string;
  customer: { name: string; phone: string };
  items: OrderItem[];
  total: number;
  email: string | null;
};

const PREFIX = 'mobilnik:v1:';

export function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function saveJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Хранилище недоступно (приватный режим, квота) — витрина продолжает работать без сохранения.
  }
}

export function isUser(value: unknown): value is User {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.name === 'string' &&
    candidate.name.trim().length > 0 &&
    typeof candidate.email === 'string' &&
    candidate.email.includes('@')
  );
}

export function sanitizeOrders(raw: unknown): Order[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is Order => {
    if (!item || typeof item !== 'object') return false;
    const order = item as Record<string, unknown>;
    return (
      typeof order.id === 'string' &&
      typeof order.createdAt === 'string' &&
      typeof order.total === 'number' &&
      Array.isArray(order.items) &&
      !!order.customer &&
      typeof order.customer === 'object'
    );
  });
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

export function formatOrderDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(date);
}
