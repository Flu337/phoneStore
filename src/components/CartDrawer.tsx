import { useEffect, useRef, useState, type FormEvent } from 'react';
import { MAX_QTY, formatPrice, pluralize } from '../lib/catalog.ts';
import { trapFocusInDialog } from '../lib/focus.ts';
import { PRICE_CHECKED_LABEL, type Product } from '../data/products.ts';
import type { Order, User } from '../lib/storage.ts';
import {
  IconArrowRight,
  IconBag,
  IconCheck,
  IconClose,
  IconMinus,
  IconPlus,
  IconTrash,
} from './Icons.tsx';

export type CartLine = { product: Product; qty: number };

type CartDrawerProps = {
  items: CartLine[];
  count: number;
  total: number;
  user: User | null;
  onClose: () => void;
  onSetQty: (id: string, qty: number) => void;
  onRemove: (id: string) => void;
  onCheckout: (customer: { name: string; phone: string }) => Order;
  onNavigate: (route: 'catalog' | 'profile') => void;
};

type Step = 'cart' | 'checkout' | 'success';

export function CartDrawer({
  items,
  count,
  total,
  user,
  onClose,
  onSetQty,
  onRemove,
  onCheckout,
  onNavigate,
}: CartDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef(onClose);
  const [step, setStep] = useState<Step>('cart');
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [placed, setPlaced] = useState<Order | null>(null);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    document.documentElement.classList.add('is-modal-open');
    const handleCancel = (event: Event) => {
      event.preventDefault();
      closeRef.current();
    };
    dialog.addEventListener('cancel', handleCancel);
    const handleKeyDown = (event: KeyboardEvent) => trapFocusInDialog(event, dialog);
    dialog.addEventListener('keydown', handleKeyDown);
    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('keydown', handleKeyDown);
      if (dialog.open) dialog.close();
      document.documentElement.classList.remove('is-modal-open');
    };
  }, []);

  const leaveTo = (route: 'catalog' | 'profile') => {
    onClose();
    onNavigate(route);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: { name?: string; phone?: string } = {};
    const cleanName = name.trim();
    const digits = phone.replace(/\D/g, '');
    if (cleanName.length < 2) nextErrors.name = 'Укажите имя — хотя бы 2 символа.';
    if (digits.length < 10 || digits.length > 15) nextErrors.phone = 'Укажите телефон: от 10 до 15 цифр.';
    setErrors(nextErrors);
    if (nextErrors.name || nextErrors.phone) return;
    const order = onCheckout({ name: cleanName, phone: phone.trim() });
    setPlaced(order);
    setStep('success');
  };

  return (
    <dialog
      ref={dialogRef}
      className="cart-dialog"
      aria-labelledby="cart-title"
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
    >
      <div className="cart-panel glass-solid">
        <header className="cart-header">
          <div className="cart-heading">
            <h2 id="cart-title">
              {step === 'checkout' ? 'Оформление заказа' : step === 'success' ? 'Заказ оформлен' : 'Корзина'}
            </h2>
            {step === 'cart' && count > 0 && (
              <span className="cart-count-pill">
                {count} {pluralize(count, ['товар', 'товара', 'товаров'])}
              </span>
            )}
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Закрыть корзину" autoFocus>
            <IconClose size={20} />
          </button>
        </header>

        {step === 'cart' && (
          <>
            <div className="cart-body">
              {items.length === 0 ? (
                <div className="cart-empty">
                  <span className="empty-icon" aria-hidden="true">
                    <IconBag size={30} />
                  </span>
                  <h3>Корзина пока пуста</h3>
                  <p>Загляните в каталог: выбранные смартфоны появятся здесь и сохранятся в этом браузере.</p>
                  <button type="button" className="btn btn-primary btn-lg" onClick={() => leaveTo('catalog')}>
                    Перейти в каталог <IconArrowRight size={18} />
                  </button>
                </div>
              ) : (
                <ul className="cart-list" aria-label="Товары в корзине">
                  {items.map(({ product, qty }) => (
                    <li className="cart-item" key={product.id}>
                      <img
                        className="cart-thumb"
                        src={product.image}
                        alt={product.imageAlt}
                        width={1000}
                        height={1250}
                        loading="lazy"
                        decoding="async"
                      />
                      <div className="cart-item-info">
                        <p className="cart-item-brand">{product.brand}</p>
                        <h3 className="cart-item-name">
                          {product.name}
                          <span>
                            {product.memory} · {product.color}
                          </span>
                        </h3>
                        <div className="cart-item-bottom">
                          <div className="qty-stepper qty-stepper--small" role="group" aria-label={`Количество: ${product.name}`}>
                            <button
                              type="button"
                              className="qty-button"
                              aria-label={`Уменьшить количество: ${product.name}`}
                              onClick={() => onSetQty(product.id, qty - 1)}
                            >
                              <IconMinus size={14} />
                            </button>
                            <output className="qty-value" aria-label={`В корзине ${qty} шт.`}>
                              {qty}
                            </output>
                            <button
                              type="button"
                              className="qty-button"
                              aria-label={`Увеличить количество: ${product.name}`}
                              disabled={qty >= MAX_QTY}
                              onClick={() => onSetQty(product.id, qty + 1)}
                            >
                              <IconPlus size={14} />
                            </button>
                          </div>
                          <span className="cart-line-price">{formatPrice(product.price * qty)}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="cart-remove"
                        aria-label={`Удалить из корзины: ${product.name}`}
                        onClick={() => onRemove(product.id)}
                      >
                        <IconTrash size={17} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <footer className="cart-footer">
                <div className="cart-summary-row">
                  <span>Товары · {PRICE_CHECKED_LABEL}</span>
                  <span>{formatPrice(total)}</span>
                </div>
                <div className="cart-total-row">
                  <span>Итого</span>
                  <strong>{formatPrice(total)}</strong>
                </div>
                <p className="cart-note">
                  Цены — из карточек Beeline (Москва) на {PRICE_CHECKED_LABEL}. Доставка не рассчитывается: это
                  демонстрационная витрина.
                </p>
                <button type="button" className="btn btn-primary btn-lg btn-block" onClick={() => setStep('checkout')}>
                  Перейти к оформлению <IconArrowRight size={18} />
                </button>
                <button type="button" className="link-button cart-continue" onClick={() => leaveTo('catalog')}>
                  Продолжить покупки
                </button>
              </footer>
            )}
          </>
        )}

        {step === 'checkout' && (
          <>
            <div className="cart-body">
              <button type="button" className="link-button cart-back" onClick={() => setStep('cart')}>
                <IconArrowRight size={16} className="flip-x" /> Назад в корзину
              </button>
              <div className="checkout-summary">
                <span>
                  {count} {pluralize(count, ['товар', 'товара', 'товаров'])} в заказе
                </span>
                <strong>{formatPrice(total)}</strong>
              </div>
              <ul className="checkout-items" aria-label="Состав заказа">
                {items.map(({ product, qty }) => (
                  <li key={product.id}>
                    <span>
                      {product.name} <small>× {qty}</small>
                    </span>
                    <span>{formatPrice(product.price * qty)}</span>
                  </li>
                ))}
              </ul>

              <form className="checkout-form" id="checkout-form" onSubmit={handleSubmit} noValidate>
                <h3>Получатель</h3>
                <div className="field">
                  <label htmlFor="checkout-name">Имя и фамилия</label>
                  <input
                    id="checkout-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Например, Анна Иванова"
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'checkout-name-error' : undefined}
                    required
                  />
                  {errors.name && (
                    <p className="field-error" id="checkout-name-error" role="alert">
                      {errors.name}
                    </p>
                  )}
                </div>
                <div className="field">
                  <label htmlFor="checkout-phone">Телефон</label>
                  <input
                    id="checkout-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="+7 999 000-00-00"
                    value={phone}
                    onChange={(event) => {
                      setPhone(event.target.value);
                      if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                    }}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? 'checkout-phone-error' : undefined}
                    required
                  />
                  {errors.phone && (
                    <p className="field-error" id="checkout-phone-error" role="alert">
                      {errors.phone}
                    </p>
                  )}
                </div>
                <p className="demo-note">
                  Демо-оформление: заказ сохранится только в этом браузере. Оплата и доставка не подключены — не
                  вводите реальные платёжные данные.
                </p>
              </form>
            </div>
            <footer className="cart-footer">
              <button type="submit" form="checkout-form" className="btn btn-primary btn-lg btn-block">
                Подтвердить демо-заказ · {formatPrice(total)}
              </button>
            </footer>
          </>
        )}

        {step === 'success' && placed && (
          <div className="cart-body cart-success">
            <span className="success-icon" aria-hidden="true">
              <IconCheck size={34} />
            </span>
            <h3>Спасибо! Демо-заказ оформлен</h3>
            <p>
              Номер заказа: <strong>{placed.id}</strong>
              <br />
              Сумма: <strong>{formatPrice(placed.total)}</strong>
            </p>
            <p className="demo-note">
              {user
                ? 'Заказ сохранён в этом браузере и появился в вашем профиле. Менеджер не получит уведомление — это демо-режим.'
                : 'Гостевой демо-заказ сохранён в этом браузере и не привязан к профилю. Войдите до оформления, чтобы видеть заказы в истории.'}
            </p>
            <div className="cart-success-actions">
              <button type="button" className="btn btn-primary btn-lg" onClick={() => leaveTo('profile')}>
                Открыть профиль <IconArrowRight size={18} />
              </button>
              <button type="button" className="btn btn-glass btn-lg" onClick={() => leaveTo('catalog')}>
                Вернуться в каталог
              </button>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
