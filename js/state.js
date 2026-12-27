// Shared app state and a very small event channel between the page modules.
export const state = { user: null, client: null, route: 'home', saved: [] };

const listeners = new Map();
export function on(name, handler) { listeners.set(name, [...(listeners.get(name) || []), handler]); }
export function emit(name, detail) { (listeners.get(name) || []).forEach(handler => handler(detail)); }

export const canManageStock = () => ['staff', 'admin'].includes(state.user?.role);
export const isAdmin = () => state.user?.role === 'admin';

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ENTITIES[char]);
export const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
export const plural = (count, one, many = `${one}s`) => `${count.toLocaleString()} ${count === 1 ? one : many}`;

/** localStorage can be full, blocked or edited by hand; none of that should break a page. */
export function readStore(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
export function writeStore(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}
