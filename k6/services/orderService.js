import http from 'k6/http';
import { check } from 'k6';
import { url, jsonParams, safeJson } from '../utils/http.js';
import { ordersCreated, checkoutSuccessRate, checkoutDuration } from '../utils/metrics.js';

export function createOrder(token) {
  const res = http.post(url('/orders'), null, jsonParams('create_order', token));
  checkoutDuration.add(res.timings.duration);
  const ok = check(res, {
    'create order: status 201': (r) => r.status === 201,
    'create order: status inicial PENDING': (r) => safeJson(r, 'status') === 'PENDING',
    'create order: total maior que zero': (r) => safeJson(r, 'total') > 0,
  });
  checkoutSuccessRate.add(ok);
  if (ok) ordersCreated.add(1);
  else console.warn(`Falha no checkout: status=${res.status} body=${res.body}`);
  return safeJson(res);
}

export function getOrder(token, id) {
  const res = http.get(url(`/orders/${id}`), { ...jsonParams('get_order', token), tags: { endpoint: 'get_order', name: '/orders/:id' } });
  check(res, {
    'get order: status 200': (r) => r.status === 200,
    'get order: id corresponde ao pedido criado': (r) => safeJson(r, 'id') === id,
  });
  return res;
}
