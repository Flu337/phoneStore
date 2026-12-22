import { PHOTO_CREDITS, PRODUCTS } from '../data/products.ts';
import { IconArrowUpRight } from './Icons.tsx';

type FooterProps = {
  onNavigate: (route: 'home' | 'catalog' | 'profile') => void;
};

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <a className="logo" href="#/" aria-label="Мобильник — на главную" onClick={() => onNavigate('home')}>
            <img src="/favicon.svg" alt="" width="36" height="36" />
            <span className="logo-word">Мобильник</span>
          </a>
          <p>
            Витрина смартфонов с прозрачными ценами. Цены, наличие и характеристики сверяются с карточками продавца,
            фотографии — с Wikimedia Commons.
          </p>
        </div>

        <nav className="footer-nav" aria-label="Разделы сайта">
          <h2>Разделы</h2>
          <a href="#/" onClick={() => onNavigate('home')}>
            Главная
          </a>
          <a href="#/catalog" onClick={() => onNavigate('catalog')}>
            Каталог
          </a>
          <a href="#/profile" onClick={() => onNavigate('profile')}>
            Профиль покупателя
          </a>
        </nav>

        <div className="footer-nav">
          <h2>Цены и регион</h2>
          <p className="footer-text">
            Проверка: 22.12.2026
            <br />
            Москва, Россия · рубли (RUB)
            <br />
            Источник цен — карточки Beeline
          </p>
          <a className="footer-link" href="https://moskva.beeline.ru/shop/" target="_blank" rel="noopener noreferrer">
            Перейти на сайт продавца <IconArrowUpRight size={14} />
          </a>
        </div>
      </div>

      <div className="container footer-bottom">
        <details className="credits">
          <summary>Изображения и лицензии</summary>
          <p className="credits-note">
            Фотографии взяты с Wikimedia Commons, обрезаны и дополнены размытым фоном для единого формата карточек.
            Производные изображения распространяются на тех же условиях, что и оригиналы (CC0, CC BY 4.0 или
            CC BY-SA 4.0).
          </p>
          <ul className="credits-list">
            {PRODUCTS.map((product) => {
              const credit = PHOTO_CREDITS[product.id];
              if (!credit) return null;
              return (
                <li key={product.id}>
                  <strong>{product.name}</strong> — фото:{' '}
                  <a href={credit.sourceUrl} target="_blank" rel="noopener noreferrer">
                    {credit.file}
                  </a>
                  , автор {credit.author}, лицензия{' '}
                  <a href={credit.licenseUrl} target="_blank" rel="noopener noreferrer">
                    {credit.license}
                  </a>
                  .
                </li>
              );
            })}
          </ul>
        </details>

        <p className="footer-legal">
          © 2026 «Мобильник» — демонстрационная витрина. Оплата, доставка и личный кабинет работают в демо-режиме;
          цены не являются публичной офертой. Названия и логотипы производителей принадлежат их правообладателям.
        </p>
      </div>
    </footer>
  );
}
