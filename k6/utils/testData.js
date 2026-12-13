// DATA DRIVEN TEST com SharedArray.
// O arquivo é lido UMA única vez (no init context) e compartilhado em memória entre todos os VUs,
// evitando que cada VU mantenha a sua própria cópia da massa de dados.
import { SharedArray } from 'k6/data';

export const searchFilters = new SharedArray('search-filters', function () {
  return JSON.parse(open('../data/search-filters.json'));
});

export const categories = new SharedArray('categories', function () {
  return JSON.parse(open('../data/categories.json'));
});

export function randomItem(list) {
  return list[Math.floor(Math.random() * list.length)];
}

// Distribui a massa entre as iterações de forma sequencial/circular.
export function itemByIteration(list) {
  return list[(__VU + __ITER) % list.length];
}
