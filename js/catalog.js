// The rail, the stock grid, the item dialog, saved items and search.
import { CATEGORIES, SIZES } from './data.js';
import { garment } from './garments.js';
import { $, $$, state, icon, plural, escapeHtml, emit, writeStore } from './state.js';
import { products, findProduct, total, level, levelText, variants, stock, updatedText, announceRestocks } from './stock.js';
import { countTo, rearrange, openDialog, closeDialog, flyTo, beat, bump, swing, foldAway, slideMark } from './motion.js';
import { setupDialog } from './ui.js';

const filters = { category: 'all', gender: 'all', size: 'all', status: 'all', query: '' };
const cards = new Map();
let openId = null;
let openSize = null;
let navigate = () => {};

export const picture = product => product.photo
  ? `<img class="photo" src="${escapeHtml(product.photo)}" alt="" loading="lazy">` : garment(product.art);
const sizeName = size => size === 'One Size' ? 'One size' : size;

/* ---- Home ---- */
export function buildRails() {
  $('#home-rail').innerHTML = products.map(product => `<button type="button" class="hang" data-open="${product.id}"><span class="hang-body">${picture(product)}<span class="tag"><b data-total></b><small>${product.label}</small></span></span></button>`).join('');
  $('#gate-rail').innerHTML = ['prod-polo-male', 'prod-necktie', 'prod-pe-shirt'].map(id => `<span class="hang"><span class="hang-body">${picture(findProduct(id))}</span></span>`).join('');
}
export function renderHome() {
  const all = variants();
  const by = name => all.filter(({ quantity }) => level(quantity) === name).length;
  const pieces = all.reduce((sum, { quantity }) => sum + quantity, 0);
  countTo($('#tally-total'), pieces);
  countTo($('#tally-in'), all.length - by('out'));
  countTo($('#tally-low'), by('low'));
  countTo($('#tally-out'), by('out'));
  $('#hero-status').textContent = stock.mode === 'shared'
    ? `${plural(pieces, 'piece')} on the rail right now. ${updatedText()}.`
    : `${plural(pieces, 'piece')} across ${products.length} Proware items, counted size by size.`;
  for (const node of $$('#home-rail .hang')) {
    const product = findProduct(node.dataset.open);
    const left = total(product);
    $('[data-total]', node).textContent = left ? `${left} left` : 'Sold out';
    node.setAttribute('aria-label', `${product.name}, ${product.gender}. ${left ? `${left} left` : 'Sold out'}`);
  }
  const low = products.map(product => ({ product, sizes: Object.entries(product.sizes).filter(([, quantity]) => level(quantity) === 'low').sort((a, b) => a[1] - b[1]) }))
    .filter(entry => entry.sizes.length).sort((a, b) => a.sizes[0][1] - b.sizes[0][1]);
  $('#low-list').innerHTML = low.length ? low.map(({ product, sizes }) => `<li><button type="button" class="low-item" data-open="${product.id}" data-size="${sizes[0][0]}"><span class="thumb ground-${product.ground}">${picture(product)}</span><span class="low-name"><strong>${product.name}</strong><small>${product.gender}</small></span><span class="low-sizes">${sizes.map(([size, quantity]) => `<span><b>${sizeName(size)}</b> ${quantity} left</span>`).join('')}</span>${icon('arrow')}</button></li>`).join('')
    : '<li class="empty">Every size in stock has more than 5 pieces.</li>';
}

/* ---- Stock grid ---- */
const normal = text => text.toLowerCase().replace(/p\.\s*e\.?/g, 'pe').replace(/[^a-z0-9]+/g, ' ').trim();
const SIZE_WORDS = { xs: 'XS', s: 'S', small: 'S', m: 'M', medium: 'M', l: 'L', large: 'L', xl: 'XL', '2xl': '2XL', xxl: '2XL' };
/** "pe shirt xl" means P.E. shirts, in XL. */
function readQuery(query) {
  const words = normal(query).split(' ').filter(word => word && word !== 'size');
  const size = words.map(word => SIZE_WORDS[word]).find(Boolean) || null;
  return { size, words: words.filter(word => !SIZE_WORDS[word]) };
}
function matches(product, { words, size }) {
  const text = ` ${normal(`${product.name} ${product.label} ${product.gender} ${product.category} ${product.words}`)}`;
  return words.every(word => text.includes(` ${word}`) || (word.length > 3 && word.endsWith('s') && text.includes(` ${word.slice(0, -1)}`))) && (!size || size in product.sizes);
}
function passes(product) {
  if (filters.category !== 'all' && product.category !== filters.category) return false;
  if (filters.gender !== 'all' && product.gender !== filters.gender && product.gender !== 'Unisex') return false;
  const query = readQuery(filters.query);
  if (filters.query && !matches(product, query)) return false;
  const size = filters.size !== 'all' ? filters.size : query.size;
  if (size && !(size in product.sizes)) return false;
  if (filters.status === 'all') return true;
  const quantities = size ? [product.sizes[size]] : Object.values(product.sizes);
  if (filters.status === 'in') return quantities.some(quantity => quantity > 0);
  return quantities.some(quantity => level(quantity) === filters.status);
}

function buildGrid() {
  $('#filter-category').innerHTML = CATEGORIES.map(([id, label]) => `<button type="button" data-value="${id}" aria-pressed="${id === 'all'}">${label}</button>`).join('');
  $('#filter-size').innerHTML = ['all', ...SIZES].map(size => `<button type="button" data-value="${size}" aria-pressed="${size === 'all'}">${size === 'all' ? 'Any' : size}</button>`).join('');
  const grid = $('#stock-grid');
  for (const product of products) {
    const card = document.createElement('article');
    card.className = 'card';
    card.innerHTML = `
      <button type="button" class="card-open" data-open="${product.id}" aria-label="${product.name}, ${product.gender}. See sizes"><span class="card-art ground-${product.ground}">${picture(product)}</span></button>
      <button type="button" class="tool heart" data-save="${product.id}">${icon('heart')}</button>
      <div class="card-body"><div class="card-title"><h2>${product.name}</h2><span>${product.gender}</span></div><p class="card-state"></p><ul class="sizes" aria-label="Pieces left per size"></ul></div>`;
    cards.set(product.id, card);
    grid.append(card);
  }
}
const sizeCells = product => Object.entries(product.sizes).map(([size, quantity]) => `<li class="is-${level(quantity)}${filters.size === size ? ' is-mine' : ''}"><b>${sizeName(size)}</b><span>${quantity || '<span aria-hidden="true">–</span><span class="sr-only">sold out</span>'}</span></li>`).join('');

function fillCard(product) {
  const card = cards.get(product.id);
  const quantities = Object.values(product.sizes);
  const available = quantities.filter(Boolean).length;
  const chosen = filters.size !== 'all' && filters.size in product.sizes ? filters.size : null;
  const text = chosen ? `${chosen}: ${levelText(product.sizes[chosen])}`
    : quantities.length === 1 ? levelText(quantities[0])
      : available === quantities.length ? 'Every size in stock' : available ? `${available} of ${quantities.length} sizes in stock` : 'Sold out in every size';
  const state_ = $('.card-state', card);
  state_.textContent = text;
  state_.className = `card-state is-${chosen ? level(product.sizes[chosen]) : available ? 'in' : 'out'}`;
  $('.sizes', card).innerHTML = sizeCells(product);
  const saved = state.saved.includes(product.id);
  const heart = $('.heart', card);
  heart.setAttribute('aria-pressed', String(saved));
  heart.setAttribute('aria-label', `${saved ? 'Remove' : 'Save'} ${product.name}`);
}
export function renderGrid(animate = false) {
  products.forEach(fillCard);
  const shown = products.filter(passes);
  const update = () => {
    products.forEach(product => { cards.get(product.id).hidden = !shown.includes(product); });
    $('#stock-empty').hidden = shown.length > 0;
  };
  if (animate) rearrange([...cards.values()], update); else update();
  const query = filters.query.trim();
  $('#result-count').textContent = `${plural(shown.length, 'item')}${query ? ` for “${query}”` : ''}`;
  $('#filter-reset').hidden = Object.entries(filters).every(([key, value]) => value === (key === 'query' ? '' : 'all'));
  $('#stock-updated').textContent = stock.mode === 'shared' ? `${updatedText()}. Counts change as Proware staff edit them.` : 'Pieces left in each size.';
}

function press(group, value) {
  const buttons = $$('button', group);
  const old = buttons.find(button => button.getAttribute('aria-pressed') === 'true');
  const next = buttons.find(button => button.dataset.value === value);
  if (!next || old === next) return;
  const from = old?.getBoundingClientRect();
  buttons.forEach(button => button.setAttribute('aria-pressed', String(button === next)));
  slideMark(from, next, '::before');
}
export function setFilters(changes, animate = true) {
  Object.assign(filters, changes);
  press($('#filter-category'), filters.category);
  press($('#filter-size'), filters.size);
  $('#filter-gender').value = filters.gender;
  $('#filter-status').value = filters.status;
  if ($('#search-input').value.trim() !== filters.query) $('#search-input').value = filters.query;
  renderGrid(animate);
}
const clearFilters = () => setFilters({ category: 'all', gender: 'all', size: 'all', status: 'all', query: '' });

/* ---- Item dialog ---- */
export function openProduct(id, origin, size) {
  const product = findProduct(id);
  const dialog = $('#product');
  if (!product || dialog.open) return;
  openId = id;
  const sizes = Object.keys(product.sizes);
  openSize = size && sizes.includes(size) ? size : sizes.includes(filters.size) ? filters.size
    : sizes.find(entry => entry === 'M' && product.sizes.M) || sizes.find(entry => product.sizes[entry]) || sizes[0];
  $('#product-stage').className = `product-stage ground-${product.ground}`;
  $('#product-stage').innerHTML = `<span class="stage-swing">${picture(product)}</span>`;
  $('#product-kind').textContent = `${CATEGORIES.find(([key]) => key === product.category)[1]} · ${product.gender}`;
  $('#product-name').textContent = product.name;
  $('#product-desc').textContent = product.desc;
  $('#product-find').hidden = product.category === 'neckties';
  $('#product-sizes').innerHTML = sizes.map(entry => `<button type="button" data-size="${entry}"><b>${sizeName(entry)}</b><span></span></button>`).join('');
  renderProduct();
  openDialog(dialog, origin?.querySelector?.('.garment, .photo') || origin);
  dialog.scrollTop = 0;
}
export function renderProduct() {
  const product = findProduct(openId);
  if (!product) return;
  const quantity = product.sizes[openSize];
  for (const button of $$('#product-sizes button')) {
    const left = product.sizes[button.dataset.size];
    button.className = `is-${level(left)}`;
    button.setAttribute('aria-pressed', String(button.dataset.size === openSize));
    $('span', button).textContent = left ? `${left} left` : 'Sold out';
  }
  const most = Math.max(...Object.values(product.sizes), 1);
  const text = { out: `${sizeName(openSize)} is sold out.`, low: `Only ${plural(quantity, 'piece')} left in ${sizeName(openSize)}.`, in: `${plural(quantity, 'piece')} left in ${sizeName(openSize)}.` }[level(quantity)];
  const hint = { out: stock.mode === 'shared' ? 'Save the item and STIPS will tell you when it comes back.' : 'Ask at the counter when the next batch arrives.', low: 'Go soon. Items cannot be reserved online.', in: 'Buy it at the Proware counter.' }[level(quantity)];
  const box = $('#product-availability');
  if (!box.firstChild) box.innerHTML = '<div class="meter" aria-hidden="true"><i></i></div><strong></strong><span></span>';
  box.className = `availability is-${level(quantity)}`;
  $('i', box).style.scale = `${quantity / most} 1`;
  $('strong', box).textContent = text;
  $('span', box).textContent = hint;
  $('#product-save').setAttribute('aria-pressed', String(state.saved.includes(product.id)));
}

/* ---- Saved items ---- */
export function toggleSaved(id, origin) {
  const product = findProduct(id);
  if (!product) return;
  const saving = !state.saved.includes(id);
  state.saved = saving ? [...state.saved, id] : state.saved.filter(entry => entry !== id);
  writeStore('stips_saved_items', state.saved);
  announceRestocks();
  fillCard(product);
  if (openId) renderProduct();
  const row = origin?.closest('.saved');
  if (row) {
    // Keep the keyboard in the list when the pressed row goes away.
    const next = row.nextElementSibling || row.previousElementSibling;
    (next ? $('[data-save]', next) : $('#saved-button')).focus({ preventScroll: true });
    row.inert = true;
    labelSaved(); showCount();
    foldAway(row).then(() => { if (!state.saved.length) renderSaved(); });
    return;
  }
  // The badge waits for the heart that is on its way to it.
  const flies = saving && !origin?.closest('dialog');
  renderSaved(flies);
  beat(origin, saving);
  if (flies) flyTo(origin, $('#saved-button'), icon('heart')).then(showCount);
}
function showCount() {
  const count = $('#saved-count');
  const before = count.hidden ? 0 : Number(count.textContent);
  const now = state.saved.length;
  if (now) count.textContent = now;
  count.hidden = !now;
  if (now > before) bump(count, !before);
}
const labelSaved = () => $('#saved-button').setAttribute('aria-label', `Saved items, ${state.saved.length}`);
export function renderSaved(keepCount = false) {
  labelSaved();
  if (!keepCount) showCount();
  $('#saved-list').innerHTML = state.saved.length ? state.saved.map(id => {
    const product = findProduct(id);
    const gone = Object.entries(product.sizes).filter(([, quantity]) => !quantity).map(([size]) => sizeName(size));
    return `<li class="saved"><button type="button" class="saved-open" data-open="${id}"><span class="thumb ground-${product.ground}">${picture(product)}</span><span><strong>${product.name}</strong><small>${total(product)} left${gone.length ? ` · ${gone.join(', ')} sold out` : ''}</small></span></button><button type="button" class="tool plain" data-save="${id}" aria-label="Remove ${product.name}">${icon('close')}</button></li>`;
  }).join('') : '<li class="panel-empty">Tap the heart on an item to keep it here.</li>';
}

/* ---- Search ---- */
function setupSearch() {
  const input = $('#search-input');
  const list = $('#search-results');
  let active = -1;
  const close = () => { list.hidden = true; active = -1; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); };
  const pages = [['help', 'Help', 'help hours open payment pay faq'], ['sizes', 'Size finder', 'size sizes fit height weight measurement chart']];
  const show = () => {
    const text = input.value.trim();
    if (!text) { close(); return; }
    const query = readQuery(text);
    const found = query.words.length || query.size ? products.filter(product => matches(product, query)) : [];
    const links = pages.filter(([, , words]) => normal(text).split(' ').some(word => word.length > 2 && words.split(' ').some(entry => entry.startsWith(word))));
    const options = [
      ...found.map((product, index) => {
        const quantity = query.size ? product.sizes[query.size] : total(product);
        return `<div role="option" id="result-${index}" aria-selected="false" data-open="${product.id}"${query.size ? ` data-size="${query.size}"` : ''}><span class="thumb ground-${product.ground}">${picture(product)}</span><span><strong>${product.name}</strong><small>${product.gender}</small></span><em class="is-${level(quantity)}">${query.size ? `${query.size}: ` : ''}${quantity ? `${quantity} left` : 'Sold out'}</em></div>`;
      }),
      ...links.map(([route, label], index) => `<div role="option" id="result-page-${index}" aria-selected="false" data-go="${route}"><strong>${label}</strong>${icon('arrow')}</div>`)
    ];
    list.innerHTML = options.join('') || `<p class="panel-empty">Nothing for “${escapeHtml(text)}”.</p>`;
    list.hidden = false; active = -1;
    input.setAttribute('aria-expanded', 'true');
    input.removeAttribute('aria-activedescendant');
  };
  const choose = option => {
    close();
    if (option.dataset.go) { input.value = ''; navigate(option.dataset.go); } else openProduct(option.dataset.open, input, option.dataset.size);
  };
  input.addEventListener('input', () => {
    show();
    if (state.route === 'stock') setFilters({ query: input.value.trim() });
  });
  input.addEventListener('focus', show);
  input.addEventListener('keydown', event => {
    const options = $$('[role=option]', list);
    if (event.key === 'Escape' && !list.hidden) { event.preventDefault(); close(); return; }
    if (!['ArrowDown', 'ArrowUp'].includes(event.key) || list.hidden || !options.length) return;
    event.preventDefault();
    const step = event.key === 'ArrowDown' ? 1 : -1;
    active = active < 0 ? (step > 0 ? 0 : options.length - 1) : (active + step + options.length) % options.length;
    options.forEach((option, index) => option.setAttribute('aria-selected', String(index === active)));
    input.setAttribute('aria-activedescendant', options[active].id);
    options[active].scrollIntoView({ block: 'nearest' });
  });
  $('#search').addEventListener('submit', event => {
    event.preventDefault();
    const options = $$('[role=option]', list);
    if (!list.hidden && options[active]) { choose(options[active]); return; }
    const query = input.value.trim();
    close();
    if (!query) return;
    clearFiltersFor(query);
    input.blur();
    navigate('stock');
  });
  // Keep focus in the field while a result is pressed.
  list.addEventListener('pointerdown', event => event.preventDefault());
  list.addEventListener('click', event => { const option = event.target.closest('[role=option]'); if (option) choose(option); });
  input.addEventListener('blur', close);
  addEventListener('hashchange', close);
  document.addEventListener('keydown', event => {
    if (event.key === '/' && state.user && !event.ctrlKey && !event.metaKey && !event.target.closest('input, textarea, select, dialog')) { event.preventDefault(); input.focus(); }
  });
}
const clearFiltersFor = query => setFilters({ category: 'all', gender: 'all', size: 'all', status: 'all', query }, false);

export function setupCatalog(go) {
  navigate = go;
  buildRails();
  buildGrid();
  setupSearch();
  renderSaved();
  $('#filter-category').addEventListener('click', event => { const button = event.target.closest('button'); if (button) setFilters({ category: button.dataset.value }); });
  $('#filter-size').addEventListener('click', event => { const button = event.target.closest('button'); if (button) setFilters({ size: button.dataset.value }); });
  $('#filter-gender').addEventListener('change', event => setFilters({ gender: event.target.value }));
  $('#filter-status').addEventListener('change', event => setFilters({ status: event.target.value }));
  $('#filter-reset').addEventListener('click', clearFilters);
  $('[data-reset]').addEventListener('click', clearFilters);

  document.addEventListener('click', event => {
    const save = event.target.closest('[data-save]');
    if (save) { toggleSaved(save.dataset.save, save); return; }
    const open = event.target.closest('button[data-open]');
    if (!open) return;
    if (open.closest('.panel')) $('#saved-panel').hidePopover();
    openProduct(open.dataset.open, open, open.dataset.size);
  });

  // A garment swings when the mouse arrives and finishes even if it leaves.
  document.addEventListener('pointerover', event => {
    if (event.pointerType !== 'mouse') return;
    const item = event.target.closest('.card-open, .low-item, .matches button');
    if (!item || item.contains(event.relatedTarget)) return;
    const hanging = $('.garment', item);
    if (hanging && !hanging.getAnimations().length) swing(hanging);
  });

  const dialog = $('#product');
  setupDialog(dialog, { closeOutside: true });
  $('[data-close]', dialog).addEventListener('click', () => closeDialog(dialog));
  dialog.addEventListener('close', () => { openId = null; });
  $('#product-sizes').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.dataset.size === openSize) return;
    openSize = button.dataset.size;
    renderProduct();
    swing($('.stage-swing'));
  });
  $('#product-save').addEventListener('click', event => { if (openId) toggleSaved(openId, event.currentTarget); });
  $('#product-find').addEventListener('click', () => {
    const product = findProduct(openId);
    emit('find-size', product);
    closeDialog(dialog).then(() => navigate('sizes'));
  });
}
