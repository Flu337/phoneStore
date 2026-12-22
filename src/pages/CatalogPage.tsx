import { useDeferredValue, useMemo } from 'react';
import {
  PRICE_CHECKED_LABEL,
  PRICE_REGION,
  PRICE_SELLER,
  PRODUCTS,
} from '../data/products.ts';
import {
  DEFAULT_FILTERS,
  PRICE_RANGES,
  SORT_OPTIONS,
  brandCounts,
  filterProducts,
  pluralize,
  type CartMap,
  type CatalogFilters,
} from '../lib/catalog.ts';
import { ProductCard } from '../components/ProductCard.tsx';
import { IconClose, IconSearch } from '../components/Icons.tsx';

type CatalogPageProps = {
  filters: CatalogFilters;
  cart: CartMap;
  onChange: (patch: Partial<CatalogFilters>) => void;
  onReset: () => void;
  onOpenProduct: (id: string) => void;
  onAddToCart: (id: string) => void;
};

export function CatalogPage({ filters, cart, onChange, onReset, onOpenProduct, onAddToCart }: CatalogPageProps) {
  const deferredQuery = useDeferredValue(filters.query);
  const brands = useMemo(() => brandCounts(PRODUCTS), []);

  const results = useMemo(
    () =>
      filterProducts(PRODUCTS, {
        ...filters,
        query: deferredQuery,
      }),
    [deferredQuery, filters.brand, filters.price, filters.sort],
  );

  const isDirty =
    filters.query.trim() !== '' ||
    filters.brand !== DEFAULT_FILTERS.brand ||
    filters.price !== DEFAULT_FILTERS.price ||
    filters.sort !== DEFAULT_FILTERS.sort;
  const total = PRODUCTS.length;

  return (
    <div className="page container">
      <header className="page-head catalog-head">
        <p className="eyebrow">Каталог · {PRICE_CHECKED_LABEL}</p>
        <h1 className="page-title">Смартфоны в наличии у продавца</h1>
        <p className="page-lead">
          {total} {pluralize(total, ['модель', 'модели', 'моделей'])} от {brands.length}{' '}
          {pluralize(brands.length, ['бренда', 'брендов', 'брендов'])}. Цены — из карточек {PRICE_SELLER} для
          региона «{PRICE_REGION}» на {PRICE_CHECKED_LABEL}. Валюта — российский рубль (RUB).
        </p>
      </header>

      <section className="filter-panel glass-panel" aria-label="Фильтры каталога">
        <div className="filter-top">
          <div className="search-field">
            <IconSearch size={19} />
            <label className="sr-only" htmlFor="catalog-search">
              Поиск по моделям и характеристикам
            </label>
            <input
              id="catalog-search"
              type="search"
              placeholder="Например, iPhone 18 или 7000 мА·ч"
              value={filters.query}
              onChange={(event) => onChange({ query: event.target.value })}
              autoComplete="off"
              enterKeyHint="search"
            />
            {filters.query !== '' && (
              <button
                type="button"
                className="search-clear"
                aria-label="Очистить поиск"
                onClick={() => onChange({ query: '' })}
              >
                <IconClose size={16} />
              </button>
            )}
          </div>

          <div className="sort-field">
            <label htmlFor="catalog-sort">Сортировка</label>
            <div className="select-wrap">
              <select
                id="catalog-sort"
                value={filters.sort}
                onChange={(event) => onChange({ sort: event.target.value as CatalogFilters['sort'] })}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="filter-group">
          <span className="filter-label" id="brand-filter-label">
            Бренд
          </span>
          <div className="chip-scroll" role="group" aria-labelledby="brand-filter-label">
            <button
              type="button"
              className={`chip${filters.brand === 'all' ? ' is-active' : ''}`}
              aria-pressed={filters.brand === 'all'}
              onClick={() => onChange({ brand: 'all' })}
            >
              Все <span className="chip-count">{total}</span>
            </button>
            {brands.map(({ brand, count }) => (
              <button
                key={brand}
                type="button"
                className={`chip${filters.brand === brand ? ' is-active' : ''}`}
                aria-pressed={filters.brand === brand}
                onClick={() => onChange({ brand })}
              >
                {brand} <span className="chip-count">{count}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="filter-group">
          <span className="filter-label" id="price-filter-label">
            Цена
          </span>
          <div className="chip-scroll" role="group" aria-labelledby="price-filter-label">
            {PRICE_RANGES.map((range) => (
              <button
                key={range.id}
                type="button"
                className={`chip${filters.price === range.id ? ' is-active' : ''}`}
                aria-pressed={filters.price === range.id}
                onClick={() => onChange({ price: range.id })}
              >
                {range.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="results-bar">
        <p className="results-count" role="status" aria-live="polite">
          {isDirty && filters.query.trim() !== '' ? (
            <>
              По запросу «{filters.query.trim()}» найдено:{' '}
              <strong>
                {results.length} {pluralize(results.length, ['модель', 'модели', 'моделей'])}
              </strong>
            </>
          ) : (
            <>
              Показано{' '}
              <strong>
                {results.length} {pluralize(results.length, ['модель', 'модели', 'моделей'])}
              </strong>
            </>
          )}
        </p>
        {isDirty && (
          <button type="button" className="link-button" onClick={onReset}>
            Сбросить фильтры <IconClose size={15} />
          </button>
        )}
      </div>

      {results.length > 0 ? (
        <div className="product-grid">
          {results.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              qty={cart[product.id] ?? 0}
              onOpen={onOpenProduct}
              onAdd={onAddToCart}
              eager={index < 3}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state glass-panel">
          <span className="empty-icon" aria-hidden="true">
            <IconSearch size={30} />
          </span>
          <h2>Ничего не нашлось</h2>
          <p>
            {filters.query.trim() !== ''
              ? `По запросу «${filters.query.trim()}» нет товаров с такими параметрами.`
              : 'В выбранном диапазоне цен пока нет моделей.'}{' '}
            Попробуйте изменить запрос или сбросить фильтры.
          </p>
          <button type="button" className="btn btn-primary" onClick={onReset}>
            Сбросить фильтры
          </button>
        </div>
      )}

      <p className="catalog-footnote">
        Цены, наличие и характеристики приведены по данным карточек {PRICE_SELLER} (регион — {PRICE_REGION}) на{' '}
        {PRICE_CHECKED_LABEL} и не являются публичной офертой. Перед покупкой проверьте актуальную цену и наличие по
        ссылке рядом с товаром.
      </p>
    </div>
  );
}
