// Jornada completa de compra: cadastro -> login -> busca -> detalhe -> carrinho -> pedido.
import { group } from 'k6';
import { register, login } from '../services/authService.js';
import { searchProducts, getProduct } from '../services/productService.js';
import { addItem, getCart } from '../services/cartService.js';
import { createOrder, getOrder } from '../services/orderService.js';
import { generateUser } from '../utils/dataFactory.js';
import { searchFilters, randomItem } from '../utils/testData.js';
import { thinkTime } from '../utils/thinkTime.js';

export function purchaseJourney(setupData) {
  // Dados únicos gerados dinamicamente a cada iteração
  const user = generateUser();
  let token;

  group('01. Cadastro e autenticação', () => {
    register(user);
    thinkTime();
    // Token gerado aqui é reaproveitado em todas as requisições seguintes
    token = login(user.email, user.password);
  });
  if (!token) return;
  thinkTime();

  let productId;
  group('02. Busca de produto (data driven)', () => {
    const filter = randomItem(searchFilters);
    const items = searchProducts({ q: filter.term, minPrice: filter.minPrice, maxPrice: filter.maxPrice, limit: 10 });
    thinkTime();
    // Reaproveita o id retornado pela busca para consultar o detalhe do produto
    if (items.length > 0) {
      productId = randomItem(items).id;
      getProduct(productId);
    }
  });
  thinkTime();

  group('03. Carrinho e checkout', () => {
    // Produto criado no setup() com estoque alto: garante que o checkout não falhe por falta de estoque
    addItem(token, setupData.productId, 1);
    thinkTime(0.5, 1.5);
    getCart(token);
    thinkTime();
    const order = createOrder(token);
    if (order && order.id) {
      thinkTime(0.5, 1.5);
      // Reaproveita o id do pedido criado na request anterior
      getOrder(token, order.id);
    }
  });
  thinkTime();
}
