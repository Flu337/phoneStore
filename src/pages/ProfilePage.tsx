import { useState, type FormEvent } from 'react';
import { formatPrice, pluralize } from '../lib/catalog.ts';
import {
  formatOrderDate,
  isValidEmail,
  loadJson,
  saveJson,
  type Order,
  type User,
} from '../lib/storage.ts';
import {
  IconArrowRight,
  IconBag,
  IconBox,
  IconCheck,
  IconLogout,
  IconShield,
} from '../components/Icons.tsx';

type ProfilePageProps = {
  user: User | null;
  orders: Order[];
  cartCount: number;
  cartTotal: number;
  onLogin: (user: User) => void;
  onLogout: () => void;
  onOpenCart: () => void;
};

type Account = { name: string; email: string; phone?: string };
type Mode = 'login' | 'register';

const DEMO_ACCOUNT: Account = {
  name: 'Алексей',
  email: 'alexey@example.com',
  phone: '+7 999 000-00-00',
};

function nameFromEmail(email: string): string {
  const raw = email.split('@')[0].replace(/[._-]+/g, ' ').trim();
  if (!raw) return 'Покупатель';
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export function ProfilePage({ user, orders, cartCount, cartTotal, onLogin, onLogout, onOpenCart }: ProfilePageProps) {
  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const switchMode = (next: Mode) => {
    setMode(next);
    setErrors({});
    setPassword('');
  };

  const handleDemo = () => {
    saveJson('account', DEMO_ACCOUNT);
    onLogin(DEMO_ACCOUNT);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const digits = cleanPhone.replace(/\D/g, '');

    if (!isValidEmail(cleanEmail)) next.email = 'Введите почту в формате name@example.com.';
    if (password.length < 4) next.password = 'Для демо-входа подойдёт пароль от 4 символов.';
    if (mode === 'register') {
      if (cleanName.length < 2) next.name = 'Укажите имя — хотя бы 2 символа.';
      if (cleanPhone !== '' && (digits.length < 10 || digits.length > 15)) {
        next.phone = 'Укажите телефон: от 10 до 15 цифр, или оставьте поле пустым.';
      }
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const saved = loadJson<Account | null>('account', null);
    const savedOk = saved && typeof saved === 'object' && typeof saved.email === 'string' ? saved : null;

    if (mode === 'register') {
      if (savedOk && savedOk.email.toLowerCase() === cleanEmail) {
        setErrors({ email: 'Аккаунт с такой почтой уже сохранён в браузере — войдите в него.' });
        return;
      }
      const account: Account = {
        name: cleanName,
        email: cleanEmail,
        ...(cleanPhone !== '' ? { phone: cleanPhone } : {}),
      };
      saveJson('account', account);
      onLogin(account);
      return;
    }

    if (savedOk && savedOk.email.toLowerCase() === cleanEmail) {
      onLogin(savedOk);
    } else {
      onLogin({ name: nameFromEmail(cleanEmail), email: cleanEmail });
    }
  };

  if (user) {
    const userOrders = orders.filter((order) => order.email === user.email);
    return (
      <div className="page container profile-page">
        <header className="page-head">
          <p className="eyebrow">Профиль покупателя</p>
          <h1 className="page-title">Здравствуйте, {user.name.split(' ')[0]}!</h1>
          <p className="page-lead">
            Здесь хранятся ваша корзина и демо-заказы. Данные не отправляются на сервер — только этот браузер.
          </p>
        </header>

        <section className="profile-card glass-panel" aria-label="Данные профиля">
          <div className="profile-identity">
            <span className="profile-avatar" aria-hidden="true">
              {initials(user.name)}
            </span>
            <div>
              <h2>{user.name}</h2>
              <p>{user.email}</p>
              {user.phone && <p>{user.phone}</p>}
            </div>
          </div>
          <div className="profile-card-actions">
            <span className="demo-pill">Демо-профиль</span>
            <button type="button" className="btn btn-glass" onClick={onLogout}>
              <IconLogout size={18} /> Выйти
            </button>
          </div>
        </section>

        <div className="profile-grid">
          <section className="profile-tile glass-panel" aria-labelledby="profile-cart-title">
            <span className="tile-icon" aria-hidden="true">
              <IconBag size={22} />
            </span>
            <h2 id="profile-cart-title">Корзина</h2>
            <p className="tile-number">
              {cartCount} {pluralize(cartCount, ['товар', 'товара', 'товаров'])}
            </p>
            <p className="tile-text">{cartCount > 0 ? `Сумма: ${formatPrice(cartTotal)}` : 'Пока пусто — самое время выбрать смартфон.'}</p>
            <button type="button" className="link-button" onClick={onOpenCart}>
              Открыть корзину <IconArrowRight size={16} />
            </button>
          </section>

          <section className="profile-tile glass-panel" aria-labelledby="profile-orders-title">
            <span className="tile-icon" aria-hidden="true">
              <IconBox size={22} />
            </span>
            <h2 id="profile-orders-title">Демо-заказы</h2>
            <p className="tile-number">
              {userOrders.length} {pluralize(userOrders.length, ['заказ', 'заказа', 'заказов'])}
            </p>
            <p className="tile-text">Оформление работает в демо-режиме: без оплаты и доставки.</p>
            <a className="link-button" href="#/catalog">
              Перейти в каталог <IconArrowRight size={16} />
            </a>
          </section>
        </div>

        <section className="orders-section" aria-labelledby="orders-history-title">
          <div className="section-head section-head--compact">
            <div>
              <h2 id="orders-history-title" className="section-title section-title--small">
                История заказов
              </h2>
              <p className="section-lead">Заказы, оформленные в этом браузере под почтой {user.email}.</p>
            </div>
          </div>

          {userOrders.length === 0 ? (
            <div className="orders-empty glass-panel">
              <span className="empty-icon" aria-hidden="true">
                <IconBox size={28} />
              </span>
              <h3>Заказов пока нет</h3>
              <p>Добавьте смартфон в корзину и оформите демо-заказ — он сразу появится здесь.</p>
              <a className="btn btn-primary" href="#/catalog">
                Выбрать смартфон <IconArrowRight size={17} />
              </a>
            </div>
          ) : (
            <ul className="orders-list">
              {userOrders.map((order) => (
                <li className="order-card glass-panel" key={order.id}>
                  <div className="order-head">
                    <div>
                      <h3>Заказ {order.id}</h3>
                      <p>{formatOrderDate(order.createdAt)}</p>
                    </div>
                    <span className="order-status">
                      <IconCheck size={14} /> Демо-заказ
                    </span>
                  </div>
                  <ul className="order-items">
                    {order.items.map((item) => (
                      <li key={item.id}>
                        <span>
                          {item.name} <small>× {item.qty}</small>
                        </span>
                        <span>{formatPrice(item.price * item.qty)}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="order-foot">
                    <span>
                      Получатель: {order.customer.name}, {order.customer.phone}
                    </span>
                    <strong>Итого: {formatPrice(order.total)}</strong>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="page container profile-page">
      <div className="auth-layout">
        <section className="auth-intro" aria-labelledby="auth-title">
          <p className="eyebrow">Профиль покупателя</p>
          <h1 id="auth-title" className="page-title">
            Покупки и корзина — в одном месте.
          </h1>
          <p className="page-lead">
            Войдите, чтобы корзина и демо-заказы были привязаны к вашему имени. Это демонстрационный профиль: он
            работает без сервера и не просит платёжные данные.
          </p>
          <ul className="auth-features">
            <li>
              <span className="prices-icon" aria-hidden="true">
                <IconBag size={20} />
              </span>
              <div>
                <h2>Корзина не теряется</h2>
                <p>Выбранные модели сохраняются в браузере до следующего визита.</p>
              </div>
            </li>
            <li>
              <span className="prices-icon" aria-hidden="true">
                <IconBox size={20} />
              </span>
              <div>
                <h2>История демо-заказов</h2>
                <p>Оформленные заказы с составом и суммой появляются в профиле.</p>
              </div>
            </li>
            <li>
              <span className="prices-icon" aria-hidden="true">
                <IconShield size={20} />
              </span>
              <div>
                <h2>Без паролей и платежей</h2>
                <p>Пароль не проверяется и не сохраняется, оплата не подключена.</p>
              </div>
            </li>
          </ul>
        </section>

        <section className="auth-card glass-panel" aria-label="Вход и регистрация">
          <div className="auth-tabs" role="tablist" aria-label="Вход или регистрация">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={mode === 'login' ? 'is-active' : undefined}
              onClick={() => switchMode('login')}
            >
              Вход
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={mode === 'register' ? 'is-active' : undefined}
              onClick={() => switchMode('register')}
            >
              Регистрация
            </button>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate aria-label={mode === 'login' ? 'Форма входа' : 'Форма регистрации'}>
            {mode === 'register' && (
              <div className="field">
                <label htmlFor="auth-name">Имя и фамилия</label>
                <input
                  id="auth-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Например, Анна Иванова"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                  }}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'auth-name-error' : undefined}
                />
                {errors.name && (
                  <p className="field-error" id="auth-name-error" role="alert">
                    {errors.name}
                  </p>
                )}
              </div>
            )}

            <div className="field">
              <label htmlFor="auth-email">Почта</label>
              <input
                id="auth-email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="name@example.com"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                }}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'auth-email-error' : undefined}
              />
              {errors.email && (
                <p className="field-error" id="auth-email-error" role="alert">
                  {errors.email}
                </p>
              )}
            </div>

            {mode === 'register' && (
              <div className="field">
                <label htmlFor="auth-phone">
                  Телефон <span className="label-optional">необязательно</span>
                </label>
                <input
                  id="auth-phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="+7 999 000-00-00"
                  value={phone}
                  onChange={(event) => {
                    setPhone(event.target.value);
                    if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
                  }}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? 'auth-phone-error' : undefined}
                />
                {errors.phone && (
                  <p className="field-error" id="auth-phone-error" role="alert">
                    {errors.phone}
                  </p>
                )}
              </div>
            )}

            <div className="field">
              <label htmlFor="auth-password">Пароль (демо)</label>
              <input
                id="auth-password"
                name="password"
                type="password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                placeholder="Любой пароль от 4 символов"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                }}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'auth-password-error' : 'auth-password-hint'}
              />
              {errors.password ? (
                <p className="field-error" id="auth-password-error" role="alert">
                  {errors.password}
                </p>
              ) : (
                <p className="field-hint" id="auth-password-hint">
                  Пароль не проверяется и не сохраняется — это демо-вход.
                </p>
              )}
            </div>

            <button type="submit" className="btn btn-primary btn-lg btn-block">
              {mode === 'login' ? 'Войти в профиль' : 'Создать демо-профиль'} <IconArrowRight size={18} />
            </button>
          </form>

          <div className="auth-divider">
            <span>или</span>
          </div>

          <button type="button" className="btn btn-glass btn-block" onClick={handleDemo}>
            Войти в демо-профиль <span aria-hidden="true">·</span> Алексей
          </button>
          <p className="demo-note auth-note">
            Демо-режим: почта, имя и телефон сохраняются только в localStorage этого браузера. Не используйте
            реальные пароли и платёжные данные.
          </p>
        </section>
      </div>
    </div>
  );
}
