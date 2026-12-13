// THRESHOLDS: critérios de aceite do teste. Se algum for violado, o k6 encerra com exit code != 0.

export const commonThresholds = {
  http_req_failed: ['rate<0.01'], // menos de 1% de requisições com erro
  http_req_duration: ['p(95)<800', 'p(99)<1500'], // latência geral
  checks: ['rate>0.99'], // mais de 99% dos checks devem passar
};

export const purchaseJourneyThresholds = {
  ...commonThresholds,
  'http_req_duration{endpoint:login}': ['p(95)<500'],
  'http_req_duration{endpoint:create_order}': ['p(95)<500'],
  // Métricas customizadas (ver k6/utils/metrics.js)
  login_duration: ['p(95)<500'],
  checkout_duration: ['p(95)<1000'],
  checkout_success_rate: ['rate>0.95'],
  registered_users: ['count>0'],
  orders_created: ['count>0'],
};

export const catalogBrowsingThresholds = {
  ...commonThresholds,
  'http_req_duration{endpoint:list_products}': ['p(95)<400'],
  'http_req_duration{endpoint:search_products}': ['p(95)<400'],
  search_duration: ['p(90)<300', 'p(95)<400'],
  search_results_found: ['rate>0.80'],
  products_viewed: ['count>0'],
};
