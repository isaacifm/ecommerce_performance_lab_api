// Navegação anônima pelo catálogo: listagem por categoria -> busca -> detalhe do produto.
import { group } from 'k6';
import { listProducts, searchProducts, getProduct } from '../services/productService.js';
import { searchFilters, categories, itemByIteration, randomItem } from '../utils/testData.js';
import { thinkTime } from '../utils/thinkTime.js';

export function catalogBrowsing() {
  group('Listagem por categoria (data driven)', () => {
    const category = itemByIteration(categories);
    listProducts({ category: category.name, page: 1, limit: 20 });
  });
  thinkTime(0.5, 1.5);

  let items = [];
  group('Busca de produtos (data driven)', () => {
    const filter = itemByIteration(searchFilters);
    items = searchProducts({ q: filter.term, minPrice: filter.minPrice, maxPrice: filter.maxPrice, limit: 20 });
  });
  thinkTime(0.5, 1.5);

  if (items.length > 0) {
    group('Detalhe do produto', () => {
      // Reaproveita um id retornado pela busca anterior
      getProduct(randomItem(items).id);
    });
  }
}
