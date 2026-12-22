# Мобильник — магазин смартфонов

Полноценная адаптивная витрина магазина смартфонов на **React 19 + Vite 8 + TypeScript**.
Бело-зелёный интерфейс в духе премиальной экосистемы Apple: много воздуха, системная типографика с крупным
дисплейным кеглем, мягкие скругления, тонкие границы, лёгкие тени и полупрозрачные glass-панели.
Это не статичный макет: работают каталог с поиском и фильтрами, карточка товара в модальном окне, корзина
с пересчётом суммы, демо-оформление заказа и демо-профиль покупателя с сохранением в `localStorage`.

**Опубликованная версия (GitHub Pages):** [https://flu337.github.io/phoneStore/](https://flu337.github.io/phoneStore/)

Сборка использует относительные пути (`base: './'`), поэтому работает и в корне домена, и в подпапке `/phoneStore/`.

> «Мобильник» — демонстрационная витрина. Он не связан с Apple, Samsung, Xiaomi, HONOR, HUAWEI, iQOO или
> Beeline; оплата и доставка не подключены. Цены и наличие меняются — перед покупкой сверяйтесь с карточкой
> продавца по ссылке рядом с ценой.

## Скриншоты

![Главная страница на компьютере](docs/screenshots/desktop-home.jpg)

| Каталог | Карточка товара | Корзина |
| --- | --- | --- |
| ![Каталог](docs/screenshots/desktop-catalog.jpg) | ![Модальное окно товара](docs/screenshots/desktop-modal.jpg) | ![Корзина](docs/screenshots/desktop-cart.jpg) |

| Телефон: главная | Каталог | Карточка товара | Корзина | Профиль |
| --- | --- | --- | --- | --- |
| ![Мобильная главная](docs/screenshots/mobile-home.jpg) | ![Мобильный каталог](docs/screenshots/mobile-catalog.jpg) | ![Мобильная карточка товара](docs/screenshots/mobile-modal.jpg) | ![Мобильная корзина](docs/screenshots/mobile-cart.jpg) | ![Мобильный профиль](docs/screenshots/mobile-profile.jpg) |

Планшет (820 px): [docs/screenshots/tablet-home.jpg](docs/screenshots/tablet-home.jpg).
Профиль на компьютере: [docs/screenshots/desktop-profile.jpg](docs/screenshots/desktop-profile.jpg).

## Что реализовано

- **Шапка** с логотипом «Мобильник», навигацией («Главная», «Каталог», «Профиль»), поиском по моделям,
  входом в профиль и кнопкой корзины со счётчиком. На телефоне поиск раскрывается по иконке, навигация
  остаётся в шапке.
- **Главная**: hero с представлением магазина и кнопкой перехода в каталог, кликабельная витринная карточка
  iPhone 17 Pro Max, быстрый выбор бренда, «Витрина недели» из 4 моделей, блок «Прозрачные цены» и финальный
  призыв в каталог.
- **Каталог**: 11 реальных моделей, поиск по названию, бренду, памяти, цвету, бейджам и кратким
  характеристикам; фильтр по бренду и цене; сортировка (рекомендуемые, дешевле, дороже, новинки); сброс
  фильтров; пустое состояние с действием.
- **Карточка смартфона**: открывается поверх страницы в нативном `<dialog>`; крупное изображение, цена,
  продавец, регион, валюта, дата проверки, ссылка на источник, описание, 8 характеристик, фотоавтор и
  лицензия, выбор количества и добавление в корзину. Закрывается кнопкой, кликом по подложке и `Escape`;
  фокус замыкается внутри окна, фон блокируется от прокрутки.
- **Корзина**: выбранные товары, количество (1–9 шт. на модель), удаление, пересчёт итога, сохранение между
  визитами, пустое состояние, демо-оформление с валидацией имени и телефона и экран подтверждения.
- **Профиль**: демо-вход и регистрация без реальной аутентификации, данные профиля, корзина и история
  демо-заказов в `localStorage`; пароль не проверяется и не сохраняется.
- **Адаптивность**: проверены 1440×1000, 820×1180 и 390×844; сетка карточек перестраивается с 4 до 2 и 1
  колонки, модальное окно на узких экранах становится вертикальным, корзина — боковой панелью.
- **Доступность и комфорт**: семантические ориентиры, skip-link, подписи полей, `aria-live` для счётчика и
  тостов, видимый `focus-visible`, 44+ px цели, поддержка `prefers-reduced-motion`,
  `prefers-reduced-transparency` и `prefers-contrast: more`.

## Стек и команды запуска

Требуется Node.js `^20.19.0` или `>=22.12.0` (проверено на Node 24.22.1).

```bash
npm install
npm run dev        # http://127.0.0.1:5173
npm run build      # tsc --noEmit && vite build → dist/
npm run preview    # http://127.0.0.1:4173
npm test           # юнит-проверки каталога и корзины (node src/lib/catalog.test.ts)
```

Можно использовать и `pnpm`: `pnpm install`, `pnpm dev`, `pnpm build`, `pnpm test`. В `.npmrc` закреплён
`node-linker=hoisted`, чтобы Vite 8 корректно находил `rolldown` на Windows.

Зависимости:

- runtime: `react@19.3.1`, `react-dom@19.3.1` — других библиотек в сборке нет;
- dev: `vite@8.4.5`, `@vitejs/plugin-react@6.3.1`, `typescript@5.9.3`, `@types/react`, `@types/react-dom`.

TypeScript 5.9 выбран намеренно: установленная в реестре 7.1.2 требует отдельный нативный пакет под
платформу, который не подхватился в изолированном `node_modules` на Windows. Для портируемости и
предсказуемой сборки зафиксирована стабильная 5.9.

## Цены, регион и источники

**Параметры проверки**

| Параметр | Значение |
| --- | --- |
| Продавец-источник | интернет-магазин Beeline, `moskva.beeline.ru` |
| Регион | Москва, Россия |
| Дата проверки | 22.12.2026 |
| Валюта | российский рубль, ₽ (RUB) |
| Тип цены | подтверждённая цена из `Product.offers.price` (JSON-LD) карточки товара; не «ориентировочно» |
| Наличие | `schema.org/InStock` в карточке на дату проверки |

Все цены и наличие взяты из структурированных данных карточек продавца. Характеристики — из блока
`detailedSplitted` той же карточки (дисплей, процессор, память, камера, аккумулятор, ОС, защита, вес).
Цены не являются публичной офертой; в другом городе и в другой день они могут отличаться.

| № | Модель | Конфигурация | Цена, ₽ | Наличие | Карточка-источник |
| --- | --- | --- | ---: | --- | --- |
| 1 | Apple iPhone 18 Pro Max | 256 ГБ, бордовый | 169 999 | В наличии | [Beeline, арт. 3700020820](https://moskva.beeline.ru/shop/details/smartfon-apple-iphone-18-pro-max-256-gb-mjxq4qna-bordovyi-nanosim-plusesim-bez-rustore/) |
| 2 | Apple iPhone 18 Pro | 256 ГБ, чёрный | 153 999 | В наличии | [Beeline, арт. 3700020200](https://moskva.beeline.ru/shop/details/smartfon-apple-iphone-18-pro-256-gb-mjrp4zaa-chrnyi/) |
| 3 | Apple iPhone 17 Pro Max | 256 ГБ, космический оранжевый | 129 999 | В наличии | [Beeline, арт. 3700018800](https://moskva.beeline.ru/shop/details/smartfon-apple-iphone-17-pro-max-256gb-cosmic-orange-bez-rustore/) |
| 4 | Samsung Galaxy S26 Ultra | 12/256 ГБ, фиолетовый | 124 999 | В наличии | [Beeline, арт. 1400024830](https://moskva.beeline.ru/shop/details/smartfon-samsung-galaxy-s26-ultra-12256gb-fioletovyi/) |
| 5 | Samsung Galaxy S26 | 12/256 ГБ, белый | 79 999 | В наличии | [Beeline, арт. 1400024670](https://moskva.beeline.ru/shop/details/smartfon-samsung-galaxy-s26-12256gb-belyi/) |
| 6 | Samsung Galaxy Z Fold7 | 12/512 ГБ, серый | 139 999 | В наличии | [Beeline, арт. 1400023120](https://moskva.beeline.ru/shop/details/smartfon-samsung-galaxy-z-fold7-5g-12512gb-seryi/) |
| 7 | Xiaomi 17T Pro | 12/256 ГБ, чёрный | 73 999 | В наличии | [Beeline, арт. 7600010500](https://moskva.beeline.ru/shop/details/smartfon-xiaomi-17t-pro-12256-gb-chrnyi/) |
| 8 | Xiaomi 17T | 12/256 ГБ, чёрный | 57 999 | В наличии | [Beeline, арт. 7600010590](https://moskva.beeline.ru/shop/details/smartfon-xiaomi-17t-12256-gb-chrnyi/) |
| 9 | HONOR Magic8 Pro | 12/512 ГБ, чёрный | 99 999 | В наличии | [Beeline, арт. 4000006040](https://moskva.beeline.ru/shop/details/smartfon-honor-magic8-pro-12512gb-chrnyi/) |
| 10 | HUAWEI Pura 80 Pro | 12/512 ГБ, глянцевый чёрный | 69 999 | В наличии | [Beeline, арт. 4000005830](https://moskva.beeline.ru/shop/details/smartfon-huawei-pura-80-pro-12512gb-glyancevyi-chrnyi/) |
| 11 | iQOO 15 | 16/512 ГБ, вулканический серый | 76 999 | В наличии | [Beeline, арт. 0900048260](https://moskva.beeline.ru/shop/details/smartfon-iqoo-15-16512gb-vulkanicheskii-seryi/) |

**Важные оговорки, которые также показаны в интерфейсе:**

- iPhone 18 Pro Max, iPhone 18 Pro и iPhone 17 Pro Max продаются в версиях **без RuStore** — это часть
  названия и характеристик в карточке продавца.
- В карточке HUAWEI Pura 80 Pro продавец не указывает марку процессора — в интерфейсе честно написано
  «8 ядер (марка в карточке продавца не указана)»; также указаны поддерживаемые сети 4G/3G.
- Для iPhone 17 Pro Max в характеристиках продавца нет строки об аккумуляторе и ОЗУ, поэтому эти параметры
  не добавлены в описание модели.
- Блок «Витрина недели» — редакционная подборка из четырёх товаров каталога, а не рейтинг продаж.

## Изображения и лицензии

Все 11 фотографий товаров найдены через поиск по Wikimedia Commons, проверены по API (`extmetadata`) и
скачаны в оригинальном разрешении, после чего обработаны и сохранены в `public/images/` как JPEG
1000×1250. В интерфейсе фото не являются SVG-заглушками; SVG используется только для `favicon.svg` и
простых иконок интерфейса.

**Обработка:** EXIF-поворот → обрезка до фокуса на смартфоне (убраны ценники, провода и посторонние
надписи, где это позволял кадр) → размещение на размытом фоне из того же снимка для единой пропорции 4:5.
Производные изображения распространяются на тех же условиях, что и оригиналы (CC0, CC BY 4.0 или
CC BY-SA 4.0). Атрибуция опубликована в модальном окне товара и в раскрывающемся блоке
«Изображения и лицензии» в футере.

| Файл в `public/images/` | Модель | Оригинал на Wikimedia Commons | Автор | Лицензия |
| --- | --- | --- | --- | --- |
| `iphone-18-pro-max.jpg` | Apple iPhone 18 Pro Max | [IPhone 18 Pro Max rear.jpg](https://commons.wikimedia.org/wiki/File:IPhone_18_Pro_Max_rear.jpg) | 茅野ふたば | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `iphone-18-pro.jpg` | Apple iPhone 18 Pro | [Apple iPhone 18 Pro (2026-11-13) 2.jpg](https://commons.wikimedia.org/wiki/File:Apple_iPhone_18_Pro_(2026-11-13)_2.jpg) | Olgierd Rudak | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `iphone-17-pro-max.jpg` | Apple iPhone 17 Pro Max | [Cosmic Orange iPhone 17 Pro Max.jpg](https://commons.wikimedia.org/wiki/File:Cosmic_Orange_iPhone_17_Pro_Max.jpg) | Ahmad Ali Karim | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `galaxy-s26-ultra.jpg` | Samsung Galaxy S26 Ultra | [Galaxy S26 Ultra lavender.jpg](https://commons.wikimedia.org/wiki/File:Galaxy_S26_Ultra_lavender.jpg) | เวียร์ | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `galaxy-s26.jpg` | Samsung Galaxy S26 | [Samsung Galaxy S26 rear.jpg](https://commons.wikimedia.org/wiki/File:Samsung_Galaxy_S26_rear.jpg) | 茅野ふたば | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `galaxy-z-fold7.jpg` | Samsung Galaxy Z Fold7 | [Samsung Galaxy Z Fold 7 Unfolded.jpg](https://commons.wikimedia.org/wiki/File:Samsung_Galaxy_Z_Fold_7_Unfolded.jpg) | Matabalt | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `xiaomi-17t-pro.jpg` | Xiaomi 17T Pro | [Xiaomi 17T Pro rear.jpg](https://commons.wikimedia.org/wiki/File:Xiaomi_17T_Pro_rear.jpg) | 茅野ふたば | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `xiaomi-17t.jpg` | Xiaomi 17T | [Xiaomi 17T rear.jpg](https://commons.wikimedia.org/wiki/File:Xiaomi_17T_rear.jpg) | 茅野ふたば | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `honor-magic8-pro.jpg` | HONOR Magic8 Pro | [The back of the Honor Magic8 Pro.jpg](https://commons.wikimedia.org/wiki/File:The_back_of_the_Honor_Magic8_Pro.jpg) | X-SHLIED | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `huawei-pura-80-pro.jpg` | HUAWEI Pura 80 Pro | [Huawei Pura 80 Pro backside.jpg](https://commons.wikimedia.org/wiki/File:Huawei_Pura_80_Pro_backside.jpg) | 茅野ふたば | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `iqoo-15.jpg` | iQOO 15 | [Vivo iQOO 15 "Lingyun" Back Panel.jpg](https://commons.wikimedia.org/wiki/File:Vivo_iQOO_15_%22Lingyun%22_Back_Panel.jpg) | X-SHLIED | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

**Честные ограничения по фотографиям:**

- Это реальные любительские и магазинные снимки с Commons, а не официальные студийные рендеры
  производителей. На части кадров видны руки, защитные тросы и витринные подставки; кадры обрезаны, чтобы
  сфокусироваться на устройстве. Для коммерческого запуска такие фото лучше заменить собственной
  предметной съёмкой или официальными пресс-материалами с полученным разрешением.
- У четырёх моделей цвет на фото отличается от конфигурации в карточке продавца; в модальном окне об этом
  выводится предупреждение:
  - iPhone 18 Pro — на фото светлый вариант, в карточке чёрный;
  - Xiaomi 17T — на фото светлый вариант, в карточке чёрный;
  - HONOR Magic8 Pro — на фото светлый вариант, в карточке чёрный;
  - HUAWEI Pura 80 Pro — на фото светлый вариант, в карточке глянцевый чёрный.
- Изображения товаров с сайта продавца не использовались: их лицензия не является свободной. Поэтому
  фото взяты из Commons под CC0 / CC BY / CC BY-SA, а не с CDN магазина.

## Структура проекта

```text
.
├── public/
│   ├── favicon.svg
│   └── images/                 # 11 обработанных фото 1000×1250
├── src/
│   ├── main.tsx                # точка входа React
│   ├── App.tsx                 # hash-роутинг, корзина, профиль, заказы, тосты
│   ├── styles.css              # дизайн-токены, компоненты, адаптив, a11y-режимы
│   ├── types.ts
│   ├── data/
│   │   └── products.ts         # 11 товаров, цены, характеристики, PHOTO_CREDITS
│   ├── lib/
│   │   ├── catalog.ts          # поиск, фильтры, сортировка, корзина, форматирование
│   │   ├── catalog.test.ts     # 7 юнит-тестов (node:test)
│   │   ├── focus.ts            # замыкание Tab внутри <dialog>
│   │   └── storage.ts          # безопасная работа с localStorage, типы User/Order
│   ├── components/
│   │   ├── Header.tsx
│   │   ├── Footer.tsx          # атрибуция изображений и лицензий
│   │   ├── Icons.tsx           # простые inline-SVG иконки
│   │   ├── ProductCard.tsx
│   │   ├── ProductModal.tsx    # нативный <dialog>
│   │   └── CartDrawer.tsx      # корзина + демо-оформление
│   └── pages/
│       ├── HomePage.tsx
│       ├── CatalogPage.tsx
│       └── ProfilePage.tsx
├── docs/screenshots/           # скриншоты для документации
├── index.html
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
├── vite.config.ts
└── .npmrc
```

## Дизайн-решения

- **Палитра:** молочно-белый фон `#F1F6F2` и `#F6FAF7`, чернильно-зелёный текст `#0F2319`, глубокий
  изумрудный `#0E6B49` / `#0A5238` для действий, мятные поверхности `#DFF2E6` / `#EEF8F1`, точечный
  лаймовый акцент `#C9F27A` только для счётчика корзины и тоста.
- **Типографика:** системный стек SF Pro / Segoe UI / system-ui без внешних шрифтов; дисплейный кегль
  `clamp(2.6rem, 5.4vw, 4.85rem)`, плотный трекинг `-0.042em`, короткая строка заголовка; тело — 16 px,
  межстрочный 1,55–1,64; цены — табличные цифры.
- **Компоновка:** асимметричный hero 7/5 с плавающей glass-карточкой товара; ниже — спокойная сетка
  витрины, крупный воздушный блок о ценах и тёмно-зелёный финальный баннер. Один акцентный объект —
  витринная карточка с оранжевым iPhone на мятном свечении.
- **Материалы:** полупрозрачная шапка, стеклянные чипы и панели с `backdrop-filter`; на диалогах —
  затемнение и размытие фона; появление модалки и корзины анимируется вместе с масштабом и прозрачностью.
- **Навыки:** `apple-design` (материалы, типографика, отклик, reduced-motion/transparency, доступность),
  `frontend-design` (выразительная композиция и типографика без шаблонных приёмов), `vercel-react-best-practices`
  (производное состояние, `useDeferredValue` для поиска, мемоизация вычислений, стабильные ключи),
  `vite` и `image-hunt`. Новые навыки не устанавливались.

## Проверка

Проверено 22.12.2026 на production-сборке (`vite build` + `vite preview`):

| Проверка | Результат |
| --- | --- |
| `tsc --noEmit` | без ошибок |
| `vite build` | успешно; 28 модулей, JS ≈ 292,6 КБ (≈ 86,7 КБ gzip), CSS ≈ 45,3 КБ (≈ 10,1 КБ gzip) |
| `node src/lib/catalog.test.ts` | 7 из 7 тестов: данные, поиск, фильтры, сортировки, корзина, восстановление из localStorage, форматирование |
| Сквозные сценарии в headless Chromium | 105 проверок, 0 ошибок консоли, страницы и сетевых запросов |

Сквозные сценарии выполнялись локальным Playwright 1.63 (Chromium 1255) на трёх размерах:

- **1440×1000:** главная; каталог; поиск «iphone», «нет такого», «honor»; фильтры Apple и 100–150 тыс.;
  сортировки; сброс; модалка (цена 129 999 ₽, 8 характеристик, ссылка на источник, focus trap, закрытие
  кнопкой, подложкой и `Escape`); добавление 2 шт. и пересчёт до 389 997 ₽; удаление и повторное
  добавление; регистрация «Анна Иванова»; проверка, что пароль не попал в `localStorage`; перезагрузка;
  валидация телефона в оформлении; демо-заказ MB-…; появление заказа в профиле; повторный вход.
- **820×1180:** главная и каталог без горизонтального переполнения.
- **390×844 (touch):** главная; раскрытие поиска в шапке; переход в каталог по вводу; фильтр Samsung;
  модалка и корзина в пределах экрана; демо-вход; профиль без переполнения.
- **Дополнительно:** у всех видимых кнопок и ссылок есть доступное имя, у всех полей — подпись; атрибуции
  всех 11 фото раскрываются в футере; при `prefers-reduced-motion: reduce` модалка открывается и
  закрывается.

Скрипт сквозной проверки был вспомогательным инструментом разработки и не входит в зависимости проекта;
воспроизводимые юнит-тесты лежат в `src/lib/catalog.test.ts`. Скриншоты из `docs/screenshots/` сделаны в
ходе этой же проверки.

## Публикация

- Репозиторий: [github.com/Flu337/phoneStore](https://github.com/Flu337/phoneStore).
- GitHub Pages обслуживает ветку `gh-pages`: в неё публикуется содержимое `dist/` и пустой файл `.nojekyll`.
- После изменений в коде: `npm run build`, затем обновить ветку `gh-pages` содержимым `dist/`. Ветка `main`
  содержит исходники.

## Ограничения демо-режима

- Нет бэкенда, базы данных, оплаты и доставки: оформление создаёт демо-заказ только в `localStorage`
  браузера. Менеджер не получает уведомлений.
- Вход и регистрация демонстрационные: подходит любой пароль от 4 символов; пароль не проверяется и не
  сохраняется. Почта, имя и телефон хранятся только в этом браузере (ключи `mobilnik:v1:*`).
- Наличие и цены зафиксированы на 22.12.2026 по региону Москва; это не публичная оферта и не
  автоматическое обновление с сайта продавца.
- Фотографии — любительские снимки с Wikimedia Commons под свободными лицензиями, а не официальные
  рендеры; часть цветов не совпадает с конфигурацией продавца (см. раздел об изображениях).
