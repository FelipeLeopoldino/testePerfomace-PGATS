import http from 'k6/http';
import { check } from 'k6';
import { config, searchMass } from './config.js';
import { apiErrors, createdUsers, requestDuration } from './metrics.js';
import { authHeaders } from './auth.js';

function record(response, operation, predicate) {
  const ok = check(response, { [`${operation} returns 2xx`]: predicate });
  apiErrors.add(!ok, { operation });
  return ok;
}

export function listProducts() {
  const started = Date.now();
  const response = http.get(`${config.baseUrl}${config.productsPath}?page=1&limit=10`, { tags: { name: 'list_products' } });
  requestDuration.add(Date.now() - started, { operation: 'list_products' });
  record(response, 'list_products', (r) => r.status >= 200 && r.status < 300);
}

export function searchProducts() {
  const terms = searchMass[Math.floor(Math.random() * searchMass.length)];
  const query = Object.entries(terms).map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`).join('&');
  const started = Date.now();
  const response = http.get(`${config.baseUrl}${config.searchPath}?${query}`, { tags: { name: 'search_products' } });
  requestDuration.add(Date.now() - started, { operation: 'search_products' });
  record(response, 'search_products', (r) => r.status >= 200 && r.status < 300);
}

export function getCart(token) {
  const started = Date.now();
  const response = http.get(`${config.baseUrl}/cart`, authHeaders(token));
  requestDuration.add(Date.now() - started, { operation: 'get_cart' });
  record(response, 'get_cart', (r) => r.status >= 200 && r.status < 300);
}

export function registerUser() {
  const unique = `${Date.now()}-${__VU}-${__ITER}-${Math.random().toString(16).slice(2)}`;
  const payload = { name: `k6-${unique}`, email: `k6-${unique}@example.test`, password: `K6-${unique}-Aa1!` };
  const started = Date.now();
  const response = http.post(`${config.baseUrl}${config.registerPath}`, JSON.stringify(payload), {
    headers: { 'Content-Type': 'application/json' }, tags: { name: 'register_user' },
  });
  requestDuration.add(Date.now() - started, { operation: 'register_user' });
  const ok = record(response, 'register_user', (r) => r.status >= 200 && r.status < 300);
  if (ok) createdUsers.add(1);
}
