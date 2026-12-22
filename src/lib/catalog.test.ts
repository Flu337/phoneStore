import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS } from '../data/products.ts';
import {
  DEFAULT_FILTERS,
  MAX_QTY,
  addToCart,
  cartCount,
  cartTotal,
  filterProducts,
  formatPrice,
  pluralize,
  sanitizeCart,
  setCartQty,
} from './catalog.ts';

test('каталог: 11 моделей, у всех подтверждённая цена в рублях и фото', () => {
  assert.equal(PRODUCTS.length, 11);
  for (const product of PRODUCTS) {
    assert.equal(product.currency, 'RUB');
    assert.ok(product.price > 0);
    assert.match(product.image, /^\/images\/[a-z0-9-]+\.jpg$/);
    assert.match(product.priceUrl, /^https:\/\/moskva\.beeline\.ru\/shop\/details\//);
    assert.equal(product.specs.length, 8);
    assert.ok(product.imageNote === undefined || product.imageNote.length > 0);
  }
  assert.equal(new Set(PRODUCTS.map((product) => product.id)).size, PRODUCTS.length);
});

test('поиск по моделям, бренду и характеристикам без учёта регистра и ё', () => {
  const search = (query: string) =>
    filterProducts(PRODUCTS, { ...DEFAULT_FILTERS, query }).map((p) => p.id);

  assert.deepEqual(search('iphone 18'), ['iphone-18-pro-max', 'iphone-18-pro']);
  assert.equal(search('флагман 2025').includes('iphone-17-pro-max'), true);
  assert.deepEqual(search('ёжик'), []);
  assert.equal(search('dimensity 9500').includes('xiaomi-17t-pro'), true);
  assert.equal(search('snapdragon').length >= 3, true);
  assert.equal(search('iphone 18').includes('iphone-17-pro-max'), false);
  assert.equal(search('нет такого запроса').length, 0);
  assert.equal(search('   ').length, PRODUCTS.length);
});

test('фильтр по бренду и ценовым диапазонам', () => {
  const apple = filterProducts(PRODUCTS, { ...DEFAULT_FILTERS, brand: 'Apple' });
  assert.equal(apple.length, 3);
  assert.deepEqual(apple.map((p) => p.brand), ['Apple', 'Apple', 'Apple']);

  const prices = (price: (typeof import('./catalog.ts'))['PRICE_RANGES'][number]['id']) =>
    filterProducts(PRODUCTS, { ...DEFAULT_FILTERS, price })
      .map((p) => p.price)
      .sort((a, b) => a - b);

  assert.deepEqual(prices('under-70'), [57_999, 69_999]);
  assert.deepEqual(prices('70-100'), [73_999, 76_999, 79_999, 99_999]);
  assert.deepEqual(prices('100-150'), [124_999, 129_999, 139_999]);
  assert.deepEqual(prices('over-150'), [153_999, 169_999]);
  const all = filterProducts(PRODUCTS, DEFAULT_FILTERS);
  assert.equal(all.length, PRODUCTS.length);
});

test('сортировка не мутирует исходный массив', () => {
  const before = PRODUCTS.map((p) => p.id);
  const cheap = filterProducts(PRODUCTS, { ...DEFAULT_FILTERS, sort: 'price-asc' });
  const expensive = filterProducts(PRODUCTS, { ...DEFAULT_FILTERS, sort: 'price-desc' });
  const fresh = filterProducts(PRODUCTS, { ...DEFAULT_FILTERS, sort: 'new' });
  assert.deepEqual(PRODUCTS.map((p) => p.id), before);
  assert.equal(cheap[0].price, 57_999);
  assert.equal(expensive[0].price, 169_999);
  assert.equal(fresh[0].releaseYear, 2026);
  assert.equal(fresh.at(-1)?.releaseYear, 2025);
});

test('корзина: сложение, лимит количества, удаление и итоговая сумма', () => {
  let cart = addToCart({}, 'iphone-17-pro-max');
  cart = addToCart(cart, 'iphone-17-pro-max', 2);
  cart = addToCart(cart, 'xiaomi-17t');
  assert.deepEqual(cart, { 'iphone-17-pro-max': 3, 'xiaomi-17t': 1 });
  assert.equal(cartCount(cart), 4);
  assert.equal(cartTotal(cart, PRODUCTS), 3 * 129_999 + 57_999);

  cart = setCartQty(cart, 'xiaomi-17t', 0);
  assert.equal(cart['xiaomi-17t'], undefined);
  cart = setCartQty(cart, 'iphone-17-pro-max', 500);
  assert.equal(cart['iphone-17-pro-max'], MAX_QTY);
  assert.equal(MAX_QTY, 9);
});

test('корзина: восстановление из localStorage отбрасывает мусор', () => {
  const clean = sanitizeCart(
    { 'iphone-18-pro': 2.9, unknown: 4, 'xiaomi-17t': 0, 'iqoo-15': '3', 'galaxy-s26': -1, 'honor-magic8-pro': 99 },
    PRODUCTS.map((p) => p.id),
  );
  assert.deepEqual(clean, { 'iphone-18-pro': 2, 'honor-magic8-pro': 9 });
  assert.deepEqual(sanitizeCart(null, []), {});
  assert.deepEqual(sanitizeCart([1, 2], []), {});
});

test('форматирование цен и склонений', () => {
  assert.equal(formatPrice(169_999).replace(/\u00A0/g, ' '), '169 999 ₽');
  assert.equal(formatPrice(79_999).replace(/\u00A0/g, ' '), '79 999 ₽');
  assert.equal(pluralize(1, ['модель', 'модели', 'моделей']), 'модель');
  assert.equal(pluralize(2, ['модель', 'модели', 'моделей']), 'модели');
  assert.equal(pluralize(5, ['модель', 'модели', 'моделей']), 'моделей');
  assert.equal(pluralize(11, ['модель', 'модели', 'моделей']), 'моделей');
  assert.equal(pluralize(21, ['модель', 'модели', 'моделей']), 'модель');
});
