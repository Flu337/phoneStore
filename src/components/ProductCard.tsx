import { MAX_QTY, formatPrice } from '../lib/catalog.ts';
import { PRICE_CHECKED_LABEL, PRICE_SELLER, type Product } from '../data/products.ts';
import { IconArrowUpRight, IconPlus } from './Icons.tsx';

type ProductCardProps = {
  product: Product;
  qty: number;
  onOpen: (id: string) => void;
  onAdd: (id: string) => void;
  eager?: boolean;
};

export function ProductCard({ product, qty, onOpen, onAdd, eager = false }: ProductCardProps) {
  const limitReached = qty >= MAX_QTY;
  return (
    <article className="product-card">
      <button
        type="button"
        className="card-main"
        onClick={() => onOpen(product.id)}
        aria-label={`Открыть карточку: ${product.brand} ${product.name}, ${product.memory}`}
      >
        <span className="card-media">
          <img
            src={product.image}
            alt=""
            width={1000}
            height={1250}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
          />
          <span className="card-badges">
            {product.badges.slice(0, 2).map((badge) => (
              <span className="badge" key={badge}>
                {badge}
              </span>
            ))}
          </span>
        </span>
        <span className="card-heading">
          <span className="card-brand">{product.brand}</span>
          <span className="card-title">{product.name}</span>
          <span className="card-meta">
            {product.memory} · {product.color}
          </span>
        </span>
      </button>

      <div className="card-body">
        <ul className="card-highlights" aria-label="Краткие характеристики">
          {product.highlights.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <div className="card-price-block">
          <span className="price">{formatPrice(product.price)}</span>
          <a
            className="price-source"
            href={product.priceUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Источник цены: ${PRICE_SELLER}, валюта RUB, проверено ${PRICE_CHECKED_LABEL}. Откроется в новой вкладке`}
          >
            {PRICE_SELLER} · RUB · {PRICE_CHECKED_LABEL}
            <IconArrowUpRight size={12} />
          </a>
        </div>

        <button
          type="button"
          className={`btn btn-primary btn-block card-add${qty > 0 ? ' is-added' : ''}`}
          onClick={() => onAdd(product.id)}
          disabled={limitReached}
          title={limitReached ? `Максимум ${MAX_QTY} шт. одной модели` : undefined}
        >
          {qty > 0 ? (
            <>
              В корзине · {qty} шт. {!limitReached && <IconPlus size={16} />}
            </>
          ) : (
            <>
              В корзину <IconPlus size={16} />
            </>
          )}
        </button>
      </div>
    </article>
  );
}
