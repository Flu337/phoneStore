import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { User } from '../lib/storage.ts';
import type { Route } from '../types.ts';
import { IconBag, IconSearch, IconUser } from './Icons.tsx';

type HeaderProps = {
  route: Route;
  query: string;
  onQueryChange: (value: string) => void;
  cartCount: number;
  user: User | null;
  onNavigate: (route: Route) => void;
  onOpenCart: () => void;
};

const NAV: { route: Route; label: string }[] = [
  { route: 'home', label: 'Главная' },
  { route: 'catalog', label: 'Каталог' },
  { route: 'profile', label: 'Профиль' },
];

export function Header({ route, query, onQueryChange, cartCount, user, onNavigate, onOpenCart }: HeaderProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  const handleSearch = (value: string) => {
    onQueryChange(value);
    if (route !== 'catalog' && value.trim().length > 0) onNavigate('catalog');
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onNavigate('catalog');
    if (window.matchMedia('(max-width: 900px)').matches) setSearchOpen(false);
    inputRef.current?.blur();
  };

  return (
    <header className={`site-header${searchOpen ? ' search-open' : ''}`}>
      <div className="header-shell container glass">
        <a className="logo" href="#/" aria-label="Мобильник — на главную" onClick={() => onNavigate('home')}>
          <img src="/favicon.svg" alt="" width="36" height="36" />
          <span className="logo-word">Мобильник</span>
          <span className="logo-dot" aria-hidden="true" />
        </a>

        <nav className="main-nav" aria-label="Основная навигация">
          {NAV.map((item) => (
            <a
              key={item.route}
              href={`#/${item.route === 'home' ? '' : item.route}`}
              className={route === item.route ? 'is-active' : undefined}
              aria-current={route === item.route ? 'page' : undefined}
              onClick={() => onNavigate(item.route)}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <form className="header-search" role="search" onSubmit={handleSubmit}>
          <IconSearch size={17} />
          <label className="sr-only" htmlFor="header-search-input">
            Поиск по моделям
          </label>
          <input
            ref={inputRef}
            id="header-search-input"
            type="search"
            placeholder="Поиск по моделям"
            value={query}
            onChange={(event) => handleSearch(event.target.value)}
            autoComplete="off"
            enterKeyHint="search"
          />
        </form>

        <div className="header-actions">
          <button
            type="button"
            className="icon-button header-search-toggle"
            aria-label={searchOpen ? 'Скрыть поиск' : 'Открыть поиск'}
            aria-expanded={searchOpen}
            aria-controls="header-search-input"
            onClick={() => setSearchOpen((open) => !open)}
          >
            <IconSearch size={20} />
          </button>

          <a
            className="profile-link"
            href="#/profile"
            onClick={() => onNavigate('profile')}
            aria-label={user ? `Профиль: ${user.name}` : 'Войти в профиль'}
          >
            <span className="profile-link-avatar" aria-hidden="true">
              {user ? user.name.trim().charAt(0).toUpperCase() : <IconUser size={18} />}
            </span>
            <span className="profile-link-label">{user ? user.name.split(' ')[0] : 'Войти'}</span>
          </a>

          <button
            type="button"
            className="cart-button"
            onClick={onOpenCart}
            aria-label={`Открыть корзину, товаров: ${cartCount}`}
          >
            <IconBag size={20} />
            <span className="cart-button-label">Корзина</span>
            {cartCount > 0 && (
              <span className="cart-badge" aria-hidden="true">
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
