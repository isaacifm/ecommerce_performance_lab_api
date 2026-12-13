// Configurações centralizadas lidas de VARIÁVEIS DE AMBIENTE (__ENV).
// Todas possuem valor padrão para que os testes rodem sem nenhuma configuração extra.
// Exemplo: k6 run -e BASE_URL=http://localhost:3000 -e VUS=10 k6/tests/closed-model.test.js

const num = (value, fallback) => (value !== undefined && value !== '' ? Number(value) : fallback);

export const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export const ADMIN_CREDENTIALS = {
  email: __ENV.ADMIN_EMAIL || 'admin@ecommerce.local',
  password: __ENV.ADMIN_PASSWORD || '123456',
};

export const THINK_TIME = {
  min: num(__ENV.THINK_TIME_MIN, 1),
  max: num(__ENV.THINK_TIME_MAX, 3),
};

// Modelo fechado (quantidade de VUs)
export const CLOSED_MODEL = {
  vus: num(__ENV.VUS, 5),
  rampUp: __ENV.RAMP_UP || '30s',
  steady: __ENV.STEADY || '1m',
  rampDown: __ENV.RAMP_DOWN || '30s',
};

// Modelo aberto (throughput = iterações por unidade de tempo)
export const OPEN_MODEL = {
  rate: num(__ENV.RATE, 5),
  timeUnit: __ENV.TIME_UNIT || '1s',
  duration: __ENV.DURATION || '1m',
  preAllocatedVUs: num(__ENV.PRE_ALLOCATED_VUS, 20),
  maxVUs: num(__ENV.MAX_VUS, 50),
};

// Teste misto: throughput menor para a navegação, pois roda em paralelo com a jornada de compra.
// Obs.: a API injeta 90% de erros (503) em POST /orders quando recebe mais de 10 req/s no total.
// Com 5 VUs na compra (~3 req/s) + 1 iteração/s de navegação (3 req/s) a média fica em ~6 req/s,
// deixando margem para picos. Com 2 iterações/s a média sobe para ~9 req/s e os picos passam de 10.
export const MIXED_MODEL = {
  browseRate: num(__ENV.MIXED_RATE, 1),
};
