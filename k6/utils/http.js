import { BASE_URL } from '../config/config.js';

export const url = (path) => `${BASE_URL}${path}`;

export function jsonParams(endpoint, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  // A tag "endpoint" permite thresholds por endpoint, ex.: http_req_duration{endpoint:login}
  return { headers, tags: { endpoint } };
}

export function toQuery(params) {
  return Object.keys(params)
    .filter((key) => params[key] !== undefined && params[key] !== null && params[key] !== '')
    .map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
    .join('&');
}

export function safeJson(res, selector) {
  try {
    return selector === undefined ? res.json() : res.json(selector);
  } catch (e) {
    return undefined;
  }
}
