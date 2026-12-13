import http from 'k6/http';
import { check } from 'k6';
import { url, jsonParams, safeJson } from '../utils/http.js';
import { loginDuration, registeredUsers } from '../utils/metrics.js';

export function register(user) {
  const res = http.post(url('/auth/register'), JSON.stringify(user), jsonParams('register'));
  const ok = check(res, {
    'register: status 201': (r) => r.status === 201,
    'register: retorna id do usuário': (r) => safeJson(r, 'user.id') !== undefined,
    'register: e-mail retornado é o enviado': (r) => safeJson(r, 'user.email') === user.email.toLowerCase(),
  });
  if (ok) registeredUsers.add(1);
  return res;
}

// Retorna o token JWT que será REAPROVEITADO nas próximas requisições autenticadas.
export function login(email, password) {
  const res = http.post(url('/auth/login'), JSON.stringify({ email, password }), jsonParams('login'));
  loginDuration.add(res.timings.duration);
  check(res, {
    'login: status 200': (r) => r.status === 200,
    'login: retorna token JWT': (r) => typeof safeJson(r, 'token') === 'string',
  });
  return safeJson(res, 'token');
}

export function me(token) {
  const res = http.get(url('/auth/me'), jsonParams('me', token));
  check(res, { 'me: status 200': (r) => r.status === 200 });
  return res;
}
