import http from 'k6/http';
import { check } from 'k6';
import { url, jsonParams, safeJson } from '../utils/http.js';

export function addItem(token, productId, quantity = 1) {
  const res = http.post(url('/cart/items'), JSON.stringify({ productId, quantity }), jsonParams('add_cart_item', token));
  check(res, {
    'add to cart: status 201': (r) => r.status === 201,
    'add to cart: produto está no carrinho': (r) =>
      (safeJson(r, 'items') || []).some((item) => item.productId === productId),
  });
  return res;
}

export function getCart(token) {
  const res = http.get(url('/cart'), jsonParams('get_cart', token));
  check(res, {
    'get cart: status 200': (r) => r.status === 200,
    'get cart: carrinho não está vazio': (r) => (safeJson(r, 'items') || []).length > 0,
  });
  return res;
}
