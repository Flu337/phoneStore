import { useCallback, useEffect, useMemo, useState } from 'react';
import { Header } from './components/Header.tsx';
import { Footer } from './components/Footer.tsx';
import { ProductModal } from './components/ProductModal.tsx';
import { CartDrawer, type CartLine } from './components/CartDrawer.tsx';
import { IconCheck } from './components/Icons.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { CatalogPage } from './pages/CatalogPage.tsx';
import { ProfilePage } from './pages/ProfilePage.tsx';
import { PRODUCTS, type Brand } from './data/products.ts';
import {
  DEFAULT_FILTERS,
  MAX_QTY,
  addToCart,
  cartCount,
  cartTotal,
  sanitizeCart,
  setCartQty,
  type CartMap,
  type CatalogFilters,
} from './lib/catalog.ts';
import { isUser, loadJson, sanitizeOrders, saveJson, type Order, type User } from './lib/storage.ts';
import type { Route } from './types.ts';

const PRODUCT_IDS = PRODUCTS.map((product) => product.id);
const TITLES: Record<Route, string> = {
  home: 'Мобильник — смартфоны с проверенными ценами',
  catalog: 'Каталог смартфонов — Мобильник',
  profile: 'Профиль покупателя — Мобильник',
};

function routeFromHash(): Route {
  const hash = window.location.hash.replace(/^#\/?/, '').split('?')[0];
  if (hash === 'catalog') return 'catalog';
  if (hash === 'profile') return 'profile';
  return 'home';
}

export default function App() {
  const [route, setRoute] = useState<Route>(() => routeFromHash());
  const [filters, setFilters] = useState<CatalogFilters>(DEFAULT_FILTERS);
  const [cart, setCart] = useState<CartMap>(() => sanitizeCart(loadJson('cart', {}), PRODUCT_IDS));
  const [user, setUser] = useState<User | null>(() => {
    const stored = loadJson<unknown>('user', null);
    return isUser(stored) ? stored : null;
  });
  const [orders, setOrders] = useState<Order[]>(() => sanitizeOrders(loadJson('orders', [])));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);

  useEffect(() => {
    const handleHash = () => setRoute(routeFromHash());
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  useEffect(() => {
    saveJson('cart', cart);
  }, [cart]);

  useEffect(() => {
    saveJson('user', user);
  }, [user]);

  useEffect(() => {
    saveJson('orders', orders);
  }, [orders]);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = TITLES[route];
  }, [route]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const navigate = useCallback((next: Route) => {
    const target = next === 'home' ? '#/' : `#/${next}`;
    if (window.location.hash !== target) window.location.hash = target;
    setRoute(next);
  }, []);

  const showToast = useCallback((text: string) => {
    setToast({ id: Date.now(), text });
  }, []);

  const handleQueryChange = useCallback((query: string) => {
    setFilters((prev) => ({ ...prev, query }));
  }, []);

  const handleFiltersChange = useCallback((patch: Partial<CatalogFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleResetFilters = useCallback(() => setFilters(DEFAULT_FILTERS), []);

  const handlePickBrand = useCallback(
    (brand: Brand) => {
      setFilters({ ...DEFAULT_FILTERS, brand });
      navigate('catalog');
    },
    [navigate],
  );

  const handleAdd = useCallback(
    (id: string, qty = 1) => {
      const product = PRODUCTS.find((item) => item.id === id);
      if (!product) return;
      const current = cart[id] ?? 0;
      const nextQty = Math.min(MAX_QTY, current + qty);
      if (nextQty === current) {
        showToast(`Максимум ${MAX_QTY} шт. одной модели — больше в корзину не добавить`);
        return;
      }
      setCart(addToCart(cart, id, qty));
      showToast(`${product.name} — в корзине ${nextQty} шт.`);
    },
    [cart, showToast],
  );

  const handleSetQty = useCallback((id: string, qty: number) => {
    setCart((prev) => setCartQty(prev, id, qty));
  }, []);

  const handleRemove = useCallback(
    (id: string) => {
      const product = PRODUCTS.find((item) => item.id === id);
      setCart((prev) => setCartQty(prev, id, 0));
      showToast(`${product?.name ?? 'Товар'} удалён из корзины`);
    },
    [showToast],
  );

  const handleOpenCart = useCallback(() => {
    setSelectedId(null);
    setCartOpen(true);
  }, []);

  const handleCheckout = useCallback(
    (customer: { name: string; phone: string }): Order => {
      const order: Order = {
        id: `MB-${String(Date.now()).slice(-6)}-${Math.floor(10 + Math.random() * 90)}`,
        createdAt: new Date().toISOString(),
        customer,
        items: PRODUCTS.filter((product) => cart[product.id]).map((product) => ({
          id: product.id,
          name: `${product.brand} ${product.name} · ${product.memory}`,
          price: product.price,
          qty: cart[product.id],
        })),
        total: cartTotal(cart, PRODUCTS),
        email: user?.email ?? null,
      };
      setOrders((prev) => [order, ...prev]);
      setCart({});
      return order;
    },
    [cart, user],
  );

  const handleLogin = useCallback((nextUser: User) => {
    setUser(nextUser);
    showToast(`Вы вошли как ${nextUser.name}`);
  }, [showToast]);

  const handleLogout = useCallback(() => {
    setUser(null);
    showToast('Вы вышли из профиля');
  }, [showToast]);

  const count = useMemo(() => cartCount(cart), [cart]);
  const total = useMemo(() => cartTotal(cart, PRODUCTS), [cart]);
  const cartLines = useMemo<CartLine[]>(
    () =>
      PRODUCTS.filter((product) => cart[product.id]).map((product) => ({
        product,
        qty: cart[product.id],
      })),
    [cart],
  );
  const selectedProduct = selectedId ? PRODUCTS.find((product) => product.id === selectedId) ?? null : null;

  return (
    <>
      <a className="skip-link" href="#main-content">
        Перейти к содержимому
      </a>
      <div className="app-bg" aria-hidden="true" />

      <Header
        route={route}
        query={filters.query}
        onQueryChange={handleQueryChange}
        cartCount={count}
        user={user}
        onNavigate={navigate}
        onOpenCart={handleOpenCart}
      />

      <main id="main-content" tabIndex={-1}>
        {route === 'home' && (
          <HomePage
            cart={cart}
            onOpenProduct={setSelectedId}
            onAddToCart={handleAdd}
            onPickBrand={handlePickBrand}
          />
        )}
        {route === 'catalog' && (
          <CatalogPage
            filters={filters}
            cart={cart}
            onChange={handleFiltersChange}
            onReset={handleResetFilters}
            onOpenProduct={setSelectedId}
            onAddToCart={handleAdd}
          />
        )}
        {route === 'profile' && (
          <ProfilePage
            user={user}
            orders={orders}
            cartCount={count}
            cartTotal={total}
            onLogin={handleLogin}
            onLogout={handleLogout}
            onOpenCart={handleOpenCart}
          />
        )}
      </main>

      <Footer onNavigate={navigate} />

      {selectedProduct && (
        <ProductModal
          key={selectedProduct.id}
          product={selectedProduct}
          qty={cart[selectedProduct.id] ?? 0}
          onClose={() => setSelectedId(null)}
          onAdd={handleAdd}
          onOpenCart={handleOpenCart}
        />
      )}

      {cartOpen && (
        <CartDrawer
          items={cartLines}
          count={count}
          total={total}
          user={user}
          onClose={() => setCartOpen(false)}
          onSetQty={handleSetQty}
          onRemove={handleRemove}
          onCheckout={handleCheckout}
          onNavigate={navigate}
        />
      )}

      <div className="toast-region" aria-live="polite" aria-atomic="true">
        {toast && (
          <div className="toast glass-solid" key={toast.id}>
            <span className="toast-icon" aria-hidden="true">
              <IconCheck size={16} />
            </span>
            {toast.text}
          </div>
        )}
      </div>
    </>
  );
}
