// MÉTRICAS CUSTOMIZADAS.
// Trend   -> distribuição de valores (min, max, médias, percentis)
// Counter -> soma acumulada
// Rate    -> percentual de valores verdadeiros
import { Counter, Rate, Trend } from 'k6/metrics';

export const loginDuration = new Trend('login_duration', true);
export const searchDuration = new Trend('search_duration', true);
export const checkoutDuration = new Trend('checkout_duration', true);

export const registeredUsers = new Counter('registered_users');
export const ordersCreated = new Counter('orders_created');
export const productsViewed = new Counter('products_viewed');

export const checkoutSuccessRate = new Rate('checkout_success_rate');
export const searchResultsFound = new Rate('search_results_found');
