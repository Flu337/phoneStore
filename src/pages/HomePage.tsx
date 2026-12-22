import { PRICE_CHECKED_LABEL, PRODUCTS, type Brand } from '../data/products.ts';
import { brandCounts, formatPrice, pluralize, type CartMap } from '../lib/catalog.ts';
import { ProductCard } from '../components/ProductCard.tsx';
import {
  IconArrowRight,
  IconArrowUpRight,
  IconPin,
  IconShield,
  IconTag,
} from '../components/Icons.tsx';

type HomePageProps = {
  cart: CartMap;
  onOpenProduct: (id: string) => void;
  onAddToCart: (id: string) => void;
  onPickBrand: (brand: Brand) => void;
};

const HERO_PRODUCT_ID = 'iphone-17-pro-max';

export function HomePage({ cart, onOpenProduct, onAddToCart, onPickBrand }: HomePageProps) {
  const hero = PRODUCTS.find((product) => product.id === HERO_PRODUCT_ID) ?? PRODUCTS[0];
  const brands = brandCounts(PRODUCTS);
  const featured = PRODUCTS.filter((product) => product.featured).sort((a, b) => a.order - b.order);
  const count = PRODUCTS.length;

  return (
    <>
      <section className="hero container" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            Витрина смартфонов · Россия
          </p>
          <h1 id="hero-title" className="hero-title">
            Смартфон, который хочется держать в руке.
          </h1>
          <p className="hero-lead">
            «Мобильник» собрал актуальные флагманы и сбалансированные модели в одном месте. Цена, наличие и
            характеристики — из карточки продавца. Без выдуманных скидок и переписанных спецификаций.
          </p>
          <div className="hero-actions">
            <a className="btn btn-primary btn-lg" href="#/catalog">
              Перейти в каталог <IconArrowRight size={19} />
            </a>
            <button type="button" className="btn btn-glass btn-lg" onClick={() => onOpenProduct('galaxy-s26-ultra')}>
              Смотреть Galaxy S26 Ultra
            </button>
          </div>
          <dl className="hero-facts">
            <div>
              <dt>{count}</dt>
              <dd>{pluralize(count, ['модель', 'модели', 'моделей'])} в каталоге</dd>
            </div>
            <div>
              <dt>{brands.length}</dt>
              <dd>{pluralize(brands.length, ['бренд', 'бренда', 'брендов'])}</dd>
            </div>
            <div>
              <dt>22.12.2026</dt>
              <dd>цены проверены</dd>
            </div>
          </dl>
        </div>

        <div className="hero-stage">
          <div className="hero-glow hero-glow--one" aria-hidden="true" />
          <div className="hero-glow hero-glow--two" aria-hidden="true" />
          <button
            type="button"
            className="hero-showcase"
            onClick={() => onOpenProduct(hero.id)}
            aria-label={`Открыть карточку ${hero.name}: ${formatPrice(hero.price)}`}
          >
            <span className="showcase-topline">
              <span className="showcase-live">
                <span className="stock-dot" aria-hidden="true" />
                В наличии у продавца
              </span>
              <span className="showcase-hint">Открыть карточку</span>
            </span>
            <img
              className="showcase-img"
              src={hero.image}
              alt={hero.imageAlt}
              width={1000}
              height={1250}
              fetchPriority="high"
              decoding="async"
            />
            <span className="showcase-caption">
              <span className="showcase-text">
                <span className="showcase-name">{hero.name}</span>
                <span className="showcase-meta">
                  {hero.memory} · {hero.color}
                </span>
              </span>
              <span className="showcase-price-block">
                <span className="showcase-price">{formatPrice(hero.price)}</span>
                <span className="showcase-source">Beeline · RUB · {PRICE_CHECKED_LABEL}</span>
              </span>
            </span>
          </button>

          <div className="hero-chip hero-chip--top glass" aria-hidden="true">
            <span className="hero-chip-value">6.9″</span>
            <span className="hero-chip-label">Super Retina XDR · 120 Гц</span>
          </div>
          <div className="hero-chip hero-chip--bottom glass" aria-hidden="true">
            <IconShield size={18} />
            <span>
              <strong>A19 Pro</strong>
              <small>тройная камера 48 Мп</small>
            </span>
          </div>
        </div>
      </section>

      <section className="brand-rail container" aria-labelledby="brands-title">
        <div className="rail-head">
          <h2 id="brands-title">Бренды в каталоге</h2>
          <p>Нажмите на бренд — откроем каталог с готовым фильтром.</p>
        </div>
        <div className="brand-buttons">
          {brands.map(({ brand, count: brandCount }) => (
            <button type="button" className="brand-pill glass" key={brand} onClick={() => onPickBrand(brand)}>
              {brand}
              <span>{brandCount}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="section container" id="vitrine" aria-labelledby="featured-title">
        <div className="section-head">
          <div>
            <p className="eyebrow">Витрина недели</p>
            <h2 id="featured-title" className="section-title">
              С чего начать выбор
            </h2>
            <p className="section-lead">
              Четыре модели, которые показывают разный характер: яркий флагман, камерофон, долгожитель и складной
              экран.
            </p>
          </div>
          <a className="btn btn-glass section-link" href="#/catalog">
            Весь каталог <IconArrowRight size={17} />
          </a>
        </div>
        <div className="product-grid product-grid--featured">
          {featured.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              qty={cart[product.id] ?? 0}
              onOpen={onOpenProduct}
              onAdd={onAddToCart}
            />
          ))}
        </div>
      </section>

      <section className="section container" id="prices" aria-labelledby="prices-title">
        <div className="prices-panel glass-panel">
          <div className="prices-copy">
            <p className="eyebrow">Прозрачные цены</p>
            <h2 id="prices-title" className="section-title">
              Цена — из карточки продавца. Без «сюрпризов» в корзине.
            </h2>
            <p className="section-lead">
              Мы не придумываем стоимость и не подгоняем характеристики. Каждая цена на витрине — это сумма в
              рублях из карточки Beeline на дату проверки, а рядом всегда есть ссылка на источник.
            </p>
            <a className="btn btn-primary" href="#/catalog">
              Выбрать смартфон <IconArrowRight size={18} />
            </a>
          </div>
          <ul className="prices-list">
            <li>
              <span className="prices-icon" aria-hidden="true">
                <IconTag size={21} />
              </span>
              <div>
                <h3>Валюта и сумма</h3>
                <p>
                  Российский рубль, ₽ (RUB). Указана цена продавца на {PRICE_CHECKED_LABEL}; скидки и промокоды
                  продавца могут менять итог.
                </p>
              </div>
            </li>
            <li>
              <span className="prices-icon" aria-hidden="true">
                <IconPin size={21} />
              </span>
              <div>
                <h3>Регион проверки</h3>
                <p>
                  Москва, Россия. В другом городе наличие и стоимость могут отличаться — проверяйте их в карточке
                  продавца.
                </p>
              </div>
            </li>
            <li>
              <span className="prices-icon" aria-hidden="true">
                <IconShield size={21} />
              </span>
              <div>
                <h3>Витрина, а не оферта</h3>
                <p>
                  «Мобильник» показывает данные и помогает выбрать. Покупка происходит у продавца — по ссылке из
                  цены.
                </p>
              </div>
            </li>
          </ul>
        </div>
      </section>

      <section className="section container home-outro" aria-label="Переход в каталог">
        <div className="outro-banner">
          <div>
            <h2>Осталось выбрать свой.</h2>
            <p>
              {count} {pluralize(count, ['модель', 'модели', 'моделей'])} с ценами и характеристиками — уже в
              каталоге.
            </p>
          </div>
          <a className="btn btn-light btn-lg" href="#/catalog">
            Открыть каталог <IconArrowUpRight size={19} />
          </a>
        </div>
      </section>
    </>
  );
}
