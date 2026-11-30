import http from 'k6/http';
import { check } from 'k6';
import { config } from './config.js';
import { login } from './auth.js';

export function setup() {
  const health = http.get(`${config.baseUrl}${config.healthPath}`, { tags: { name: 'health_check' } });
  const healthy = check(health, { 'API status responds successfully': (r) => r.status >= 200 && r.status < 300 });
  if (!healthy) throw new Error('API indisponível ou /status não respondeu com sucesso.');
  const token = login();
  if (!token) throw new Error('Não foi possível autenticar. Confira LOGIN_PATH e credenciais.');
  return { token };
}
