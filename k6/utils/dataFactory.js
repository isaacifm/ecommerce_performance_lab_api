// GERAÇÃO DINÂMICA DE DADOS ÚNICOS.
// A API rejeita e-mails repetidos (HTTP 409), então cada cadastro precisa de um e-mail inédito.
// A combinação de VU + iteração (únicos dentro da execução) + timestamp (único entre execuções)
// + sufixo aleatório garante que nenhum valor se repita.

function randomString(length) {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let out = '';
  for (let i = 0; i < length; i++) out += chars.charAt(Math.floor(Math.random() * chars.length));
  return out;
}

export function uniqueId() {
  // __ITER não existe no contexto do setup(), por isso o fallback
  const iteration = typeof __ITER !== 'undefined' ? __ITER : 'setup';
  return `${__VU}-${iteration}-${Date.now()}-${randomString(6)}`;
}

export function generateUser() {
  const id = uniqueId();
  return {
    name: `Usuario Perf ${id}`,
    email: `perf.${id}@k6.test`,
    password: `Senha@${randomString(8)}`,
  };
}

export function generateProduct(categoryId) {
  const id = uniqueId();
  return {
    name: `Produto K6 ${id}`,
    description: `Produto criado dinamicamente pelo teste de performance (${id})`,
    categoryId,
    price: Number((Math.random() * 1000 + 10).toFixed(2)),
    stock: 1000000, // estoque alto para não esgotar durante o teste
  };
}
