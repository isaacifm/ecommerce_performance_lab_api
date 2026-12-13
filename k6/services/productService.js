import http from 'k6/http';
import { check } from 'k6';
import { url, jsonParams, toQuery, safeJson } from '../utils/http.js';
import { searchDuration, searchResultsFound, productsViewed } from '../utils/metrics.js';

export function listProducts(filters = {}) {
  const res = http.get(url(`/products?${toQuery(filters)}`), jsonParams('list_products'));
  check(res, {
    'list products: status 200': (r) => r.status === 200,
    'list products: retorna lista paginada': (r) => Array.isArray(safeJson(r, 'items')),
  });
  return res;
}

export function searchProducts(filters = {}) {
  const res = http.get(url(`/search/products?${toQuery(filters)}`), jsonParams('search_products'));
  searchDuration.add(res.timings.duration);
  check(res, {
    'search: status 200': (r) => r.status === 200,
    'search: retorna lista de itens': (r) => Array.isArray(safeJson(r, 'items')),
  });
  const items = safeJson(res, 'items') || [];
  searchResultsFound.add(items.length > 0);
  return items;
}

export function getProduct(id) {
  const res = http.get(url(`/products/${id}`), { ...jsonParams('get_product'), tags: { endpoint: 'get_product', name: '/products/:id' } });
  const ok = check(res, {
    'get product: status 200': (r) => r.status === 200,
    'get product: id corresponde ao solicitado': (r) => safeJson(r, 'id') === id,
  });
  if (ok) productsViewed.add(1);
  return safeJson(res);
}

export function createProduct(token, product) {
  const res = http.post(url('/products'), JSON.stringify(product), jsonParams('create_product', token));
  check(res, {
    'create product: status 201': (r) => r.status === 201,
    'create product: retorna id': (r) => safeJson(r, 'id') !== undefined,
  });
  return safeJson(res);
}
