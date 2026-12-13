// Lógica compartilhada da função setup(): executada UMA vez, antes dos VUs iniciarem.
import { login, me } from '../services/authService.js';
import { createProduct } from '../services/productService.js';
import { generateProduct } from '../utils/dataFactory.js';
import { ADMIN_CREDENTIALS } from '../config/config.js';

export function prepareTestData() {
  const adminToken = login(ADMIN_CREDENTIALS.email, ADMIN_CREDENTIALS.password);
  if (!adminToken) throw new Error('Falha ao autenticar o administrador no setup(). A API está no ar?');
  me(adminToken);

  // Token do admin reaproveitado para criar um produto exclusivo do teste
  const product = createProduct(adminToken, generateProduct(1));
  if (!product || !product.id) throw new Error('Falha ao criar o produto de teste no setup().');

  // O retorno do setup() é repassado como parâmetro para a função executada pelos VUs
  return { productId: product.id };
}
