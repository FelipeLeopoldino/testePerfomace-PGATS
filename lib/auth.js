import http from 'k6/http';
import { check } from 'k6';
import { config } from './config.js';
import { apiErrors, requestDuration } from './metrics.js';

export function login() {
  const started = Date.now();
  const response = http.post(`${config.baseUrl}${config.loginPath}`, JSON.stringify({
    email: config.username,
    password: config.password,
  }), { headers: { 'Content-Type': 'application/json' }, tags: { name: 'login' } });
  requestDuration.add(Date.now() - started, { operation: 'login' });

  const ok = check(response, {
    'login status is 2xx': (r) => r.status >= 200 && r.status < 300,
    'login returns token': (r) => Boolean(r.json('token') || r.json('accessToken') || r.json('access_token')),
  });
  apiErrors.add(!ok, { operation: 'login' });

  if (!ok) return null;
  const body = response.json();
  return body.token || body.accessToken || body.access_token;
}

export function authHeaders(token) {
  return { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } };
}
