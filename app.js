// STIPS: stock checker and size finder for the STI Ortigas-Cainta Proware Shop.
// Plain ES modules, no build step. This file starts the app and moves between pages.
import { FAQS } from './js/data.js';
import { $, $$, state, on, icon, readStore, canManageStock, isAdmin } from './js/state.js';
import { stock, loadStock, closeStock, findProduct } from './js/stock.js';
import { changePage, crossFade, slideMark, replay } from './js/motion.js';
import { hang } from './js/rail.js';
import { setupUi, toast } from './js/ui.js';
import { startAuth, setAuthMode } from './js/auth.js';
import { setupCatalog, renderHome, renderGrid, renderProduct, renderSaved } from './js/catalog.js';
import { setupFinder, renderFinder } from './js/finder.js';
import { setupCalendar, renderCalendar, loadEvents, clearEvents } from './js/calendar.js';
import { setupStaff, renderManage, renderSaving, loadAccounts, clearAccounts } from './js/staff.js';

const ROUTES = ['home', 'stock', 'sizes', 'manage', 'accounts', 'help'];
const ROLE_NAMES = { student: 'Student', staff: 'Proware staff', admin: 'Administrator' };
const allowed = route => route === 'manage' ? canManageStock() : route === 'accounts' ? isAdmin() : ROUTES.includes(route);
const routeInAddress = () => location.hash.match(/^#\/([a-z]+)$/)?.[1];

/* ---- Pages ---- */
function markNav(route) {
  for (const nav of $$('.topnav, .tabbar')) {
    const old = $('[aria-current]', nav);
    const next = $(`[data-route=${route}]`, nav);
    const from = old?.getBoundingClientRect();
    old?.removeAttribute('aria-current');
    next.setAttribute('aria-current', 'page');
    if (old && old !== next) slideMark(from, next);
  }
}
let arriveOnRail;
async function showPage(route, { instant = false } = {}) {
  if (!allowed(route)) {
    if (ROUTES.includes(route)) toast('Your account does not have access to that page.', 'danger');
    history.replaceState(null, '', '#/home');
    route = 'home';
  }
  const previous = state.route;
  const changed = previous !== route || instant;
  state.route = route;
  if (!changed) { scrollTo({ top: 0 }); return; }
  const update = () => {
    $$('.page').forEach(page => { page.hidden = page.id !== `page-${route}`; });
    scrollTo({ top: 0, behavior: 'instant' });
    markNav(route);
  };
  document.title = `${$(`#page-${route}`).dataset.title} · STIPS`;
  if (instant) update();
  else await changePage(update, ROUTES.indexOf(route) > ROUTES.indexOf(previous) ? 'forward' : 'back');
  if (state.route !== route) return;
  if (!instant) $('#main').focus({ preventScroll: true });
  if (route === 'home') { renderHome(); if (arriveOnRail) arriveOnRail(); else arriveOnRail = hang($('#home-rail')); }
  if (route === 'stock') renderGrid();
  if (route === 'manage') renderManage();
  if (route === 'accounts') loadAccounts();
}
function go(route) {
  if (routeInAddress() === route) showPage(route);
  else location.hash = `#/${route}`;
}
addEventListener('hashchange', () => { if (state.user) showPage(routeInAddress() || 'home'); });
document.addEventListener('click', event => {
  // Pressing the current tab again goes back to the top of the page.
  const link = event.target.closest('a[href^="#/"]');
  if (link && link.hash === location.hash) { event.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); }
});

/* ---- Session ---- */
function fillProfile() {
  const { user } = state;
  const initials = user ? user.name.split(/\s+/).filter(Boolean).slice(0, 2).map(word => word[0]).join('').toUpperCase() : '';
  $$('.avatar').forEach(node => { node.textContent = initials; });
  $('#profile-name').textContent = user?.name || '';
  $('#profile-email').textContent = user?.email || '';
  $('#profile-id').textContent = user?.studentId || 'Not set';
  $('#profile-role').textContent = ROLE_NAMES[user?.role] || '';
  $$('[data-role=staff]').forEach(node => { node.hidden = !canManageStock(); });
  $$('[data-role=admin]').forEach(node => { node.hidden = !isAdmin(); });
}
function show(view) {
  document.body.dataset.view = view;
  $('#gate').hidden = view !== 'gate';
  $('#portal').hidden = view !== 'portal';
}
on('signed-in', () => {
  fillProfile();
  show('portal');
  const wanted = routeInAddress();
  const route = wanted && allowed(wanted) ? wanted : state.user.role === 'staff' ? 'manage' : 'home';
  if (wanted !== route) history.replaceState(null, '', `#/${route}`);
  showPage(route, { instant: true });
  renderAll();
  loadStock();
  loadEvents();
});
on('signed-out', () => {
  $$('dialog[open]').forEach(dialog => dialog.close());
  $$('.panel:popover-open').forEach(panel => panel.hidePopover());
  closeStock(); clearEvents(); clearAccounts();
  history.replaceState(null, '', location.pathname);
  document.title = 'STIPS · STI Proware stock checker';
  setAuthMode('signin');
  show('gate');
  hang($('#gate-rail'));
  toast('Signed out.');
});

/* ---- Stock on screen ---- */
function renderNotice() {
  const notice = $('#stock-notice');
  const staff = canManageStock();
  notice.hidden = !['local', 'stale'].includes(stock.mode);
  if (notice.hidden) return;
  notice.innerHTML = `${icon('alert')}<span></span>`;
  $('span', notice).textContent = stock.mode === 'stale'
    ? "The latest counts couldn't load, so these may be out of date."
    : staff ? 'Counts are saved in this browser only, so students cannot see your changes yet. To share them, an administrator runs supabase-stock.sql once in Supabase.'
      : 'These are sample counts. Confirm at the counter before you buy.';
  if (stock.mode === 'stale') {
    const retry = Object.assign(document.createElement('button'), { type: 'button', className: 'text-button', textContent: 'Try again' });
    retry.addEventListener('click', loadStock);
    notice.append(retry);
  }
}
function renderAll(change = {}) {
  renderHome(); renderGrid(); renderSaved(); renderProduct(); renderFinder(); renderManage(change); renderNotice();
  if (!change.productId) renderCalendar();
}
on('stock', renderAll);
on('saving', renderSaving);
document.addEventListener('visibilitychange', () => { if (!document.hidden && state.user && stock.mode !== 'local') loadStock(); });

/* ---- Help ---- */
function setupHelp() {
  $('#faqs').innerHTML = FAQS.map(([question, answer]) => `<details name="faq"><summary>${question}${icon('plus')}</summary><p>${answer}</p></details>`).join('');
  $('#faq-search').addEventListener('input', event => {
    const words = event.target.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let shown = 0;
    $$('#faqs details').forEach(item => {
      item.hidden = !words.every(word => item.textContent.toLowerCase().includes(word));
      if (!item.hidden) shown++;
    });
    $('#faq-empty').hidden = shown > 0;
  });
}

/* ---- Theme ---- */
function setupTheme() {
  const button = $('#theme-toggle');
  const root = document.documentElement;
  const label = () => {
    button.setAttribute('aria-label', `Switch to ${root.dataset.theme === 'dark' ? 'light' : 'dark'} theme`);
    $('meta[name=theme-color]').content = root.dataset.theme === 'dark' ? '#0b1a36' : '#0b47a8';
  };
  button.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('stips_theme', next); } catch { /* The choice lasts for this visit. */ }
    crossFade(() => { root.dataset.theme = next; label(); replay(button, 'is-turned'); });
  });
  label();
}

async function start() {
  const saved = readStore('stips_saved_items', []);
  state.saved = Array.isArray(saved) ? saved.filter(id => findProduct(id)) : [];
  setupTheme(); setupUi(); setupCatalog(go); setupFinder(); setupCalendar(); setupStaff(); setupHelp();
  await startAuth();
  if (!state.user) { show('gate'); hang($('#gate-rail')); }
  $('#boot').classList.add('is-done');
  setTimeout(() => $('#boot').remove(), 500);
}
start();
