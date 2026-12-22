import { useEffect, useRef, useState } from 'react';
import { MAX_QTY, formatPrice } from '../lib/catalog.ts';
import { trapFocusInDialog } from '../lib/focus.ts';
import {
  PHOTO_CREDITS,
  PRICE_CHECKED_LABEL,
  PRICE_REGION,
  PRICE_SELLER,
  type Product,
} from '../data/products.ts';
import { IconArrowRight, IconArrowUpRight, IconCheck, IconClose, IconMinus, IconPlus } from './Icons.tsx';

type ProductModalProps = {
  product: Product;
  qty: number;
  onClose: () => void;
  onAdd: (id: string, qty: number) => void;
  onOpenCart: () => void;
};

export function ProductModal({ product, qty, onClose, onAdd, onOpenCart }: ProductModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef(onClose);
  const [amount, setAmount] = useState(1);
  const [message, setMessage] = useState('');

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

  useEffect(() => {
    setAmount(1);
    setMessage('');
  }, [product.id]);

  const credit = PHOTO_CREDITS[product.id];
  const left = Math.max(0, MAX_QTY - qty);
  const canAdd = left > 0;
  const safeAmount = Math.min(amount, Math.max(1, left));

  const handleAdd = () => {
    if (!canAdd) return;
    onAdd(product.id, safeAmount);
    const nextQty = Math.min(MAX_QTY, qty + safeAmount);
    setMessage(`Добавлено ${safeAmount} шт. В корзине — ${nextQty} шт.`);
    setAmount(1);
  };

  return (
    <dialog
      ref={dialogRef}
      className="product-dialog"
      aria-labelledby="product-modal-title"
      aria-describedby="product-modal-desc"
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
    >
      <div className="modal-panel glass-solid">
        <button type="button" className="modal-close icon-button" onClick={onClose} aria-label="Закрыть окно товара">
          <IconClose size={20} />
        </button>

        <div className="modal-media">
          <img src={product.image} alt={product.imageAlt} width={1000} height={1250} decoding="async" />
          <div className="card-badges modal-badges">
            {product.badges.map((badge) => (
              <span className="badge" key={badge}>
                {badge}
              </span>
            ))}
          </div>
        </div>

        <div className="modal-info">
          <p className="modal-brand">{product.brand}</p>
          <h2 id="product-modal-title" className="modal-title">
            {product.name}
          </h2>
          <p className="modal-meta">
            {product.memory} · {product.color} · {product.releaseYear} год
          </p>

          <div className="modal-price-block">
            <div className="modal-price-row">
              <span className="modal-price">{formatPrice(product.price)}</span>
              <span className="stock-pill">
                <span className="stock-dot" aria-hidden="true" />В наличии у продавца
              </span>
            </div>
            <a className="price-source price-source--modal" href={product.priceUrl} target="_blank" rel="noopener noreferrer">
              Цена: {PRICE_SELLER}, {PRICE_REGION} · RUB · проверено {PRICE_CHECKED_LABEL}
              <IconArrowUpRight size={13} />
            </a>
            <p className="seller-note">
              {product.sellerSku}
              {product.sellerNote ? ` · ${product.sellerNote}` : ''}. Цена и наличие могут измениться — сверьтесь с
              карточкой продавца.
            </p>
          </div>

          <p id="product-modal-desc" className="modal-desc">
            {product.description}
          </p>

          <dl className="spec-grid" aria-label="Основные характеристики">
            {product.specs.map((spec) => (
              <div className="spec-item" key={spec.label}>
                <dt>{spec.label}</dt>
                <dd>{spec.value}</dd>
              </div>
            ))}
          </dl>

          {product.imageNote && <p className="image-note">{product.imageNote}</p>}

          {credit && (
            <p className="photo-credit">
              Фото:{' '}
              <a href={credit.sourceUrl} target="_blank" rel="noopener noreferrer">
                {credit.author}
              </a>{' '}
              ·{' '}
              <a href={credit.licenseUrl} target="_blank" rel="noopener noreferrer">
                {credit.license}
              </a>{' '}
              · Wikimedia Commons
            </p>
          )}

          <div className="modal-actions">
            <div className="qty-stepper" role="group" aria-label="Количество для добавления">
              <button
                type="button"
                className="qty-button"
                aria-label="Уменьшить количество"
                disabled={safeAmount <= 1 || !canAdd}
                onClick={() => setAmount((value) => Math.max(1, value - 1))}
              >
                <IconMinus size={16} />
              </button>
              <output className="qty-value" aria-label={`Количество: ${safeAmount}`}>
                {safeAmount}
              </output>
              <button
                type="button"
                className="qty-button"
                aria-label="Увеличить количество"
                disabled={safeAmount >= left || !canAdd}
                onClick={() => setAmount((value) => Math.min(left, value + 1))}
              >
                <IconPlus size={16} />
              </button>
            </div>

            <button type="button" className="btn btn-primary btn-lg modal-add" onClick={handleAdd} disabled={!canAdd}>
              {canAdd ? (
                <>
                  <IconPlus size={18} />
                  В корзину · {formatPrice(product.price * safeAmount)}
                </>
              ) : (
                'В корзине максимум 9 шт.'
              )}
            </button>
          </div>

          <div className="modal-feedback" aria-live="polite">
            {message && (
              <p className="added-message">
                <IconCheck size={16} /> {message}
              </p>
            )}
            {qty > 0 && (
              <button type="button" className="link-button modal-go-cart" onClick={onOpenCart}>
                Перейти в корзину · {qty} шт. <IconArrowRight size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}
