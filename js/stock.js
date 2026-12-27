// Stock counts. `stock_levels` in Supabase is the shared source; every signed-in
// person reads it and Proware staff write it. Until that table exists the app
// falls back to counts kept in this browser and says so on screen.
import { PRODUCTS, LOW_STOCK } from './data.js';
import { state, emit, readStore, writeStore, canManageStock } from './state.js';

const LOCAL_KEY = 'stips_inventory_sizes';
const CACHE_KEY = 'stips_stock_cache';
const SNAPSHOT_KEY = 'stips_saved_snapshot';

export const products = PRODUCTS.map(product => ({ ...product, sizes: { ...product.sizes } }));
export const findProduct = id => products.find(product => product.id === id);
/** mode: loading | shared | local | stale */
export const stock = { mode: 'loading', updatedAt: null, saving: 0 };

export const total = product => Object.values(product.sizes).reduce((sum, quantity) => sum + quantity, 0);
export const level = quantity => quantity <= 0 ? 'out' : quantity <= LOW_STOCK ? 'low' : 'in';
export const levelText = quantity => ({ out: 'Sold out', low: `Only ${quantity} left`, in: 'In stock' })[level(quantity)];
export const variants = () => products.flatMap(product => Object.entries(product.sizes).map(([size, quantity]) => ({ product, size, quantity })));

const label = (product, size) => size === 'One Size' ? product.name : `${product.name} (${product.gender}), size ${size}`;
const cleanQuantity = value => Math.min(9999, Math.max(0, Math.trunc(Number(value)) || 0));

function apply(counts) {
  for (const product of products) for (const size of Object.keys(product.sizes)) {
    const value = counts?.[product.id]?.[size];
    if (value !== undefined && !pending.has(`${product.id}|${size}`)) product.sizes[size] = cleanQuantity(value);
  }
}
const snapshot = () => Object.fromEntries(products.map(product => [product.id, { ...product.sizes }]));
const resetCounts = () => apply(Object.fromEntries(PRODUCTS.map(product => [product.id, product.sizes])));

const pending = new Map();   // key -> timer or 'saving'
const confirmed = new Map(); // key -> last quantity the server accepted
let channel = null;

const tableMissing = error => ['PGRST205', '42P01', 'PGRST204'].includes(error?.code) || error?.status === 404;

export async function loadStock() {
  const { client } = state;
  if (!client || !state.user) return;
  const { data, error } = await client.from('stock_levels').select('product_id,size,quantity,updated_at');
  if (!state.user) return;
  if (error || !data?.length) {
    if (!error || tableMissing(error)) {
      stock.mode = 'local';
      apply(readStore(LOCAL_KEY, null));
    } else {
      stock.mode = 'stale';
      const cache = readStore(CACHE_KEY, null);
      if (cache?.counts) { apply(cache.counts); stock.updatedAt = cache.updatedAt; }
    }
    emit('stock', {});
    return;
  }
  const counts = {};
  for (const row of data) {
    (counts[row.product_id] ||= {})[row.size] = row.quantity;
    confirmed.set(`${row.product_id}|${row.size}`, row.quantity);
  }
  apply(counts);
  stock.mode = 'shared';
  stock.updatedAt = data.reduce((latest, row) => row.updated_at > latest ? row.updated_at : latest, '') || null;
  remember();
  emit('stock', {});
  announceRestocks();
  listen();
}

function remember() { writeStore(CACHE_KEY, { counts: snapshot(), updatedAt: stock.updatedAt }); }

/** Other people's changes arrive while the page is open. */
function listen() {
  if (channel || !state.client.channel) return;
  channel = state.client.channel('stock-levels')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'stock_levels' }, ({ new: row }) => {
      const product = row && findProduct(row.product_id);
      if (!product || !(row.size in product.sizes)) return;
      const key = `${row.product_id}|${row.size}`;
      confirmed.set(key, row.quantity);
      stock.updatedAt = row.updated_at;
      if (pending.has(key) || product.sizes[row.size] === row.quantity) return;
      product.sizes[row.size] = cleanQuantity(row.quantity);
      remember();
      emit('stock', { productId: product.id, size: row.size });
      announceRestocks();
    }).subscribe();
}

export function closeStock() {
  if (channel) state.client?.removeChannel(channel);
  channel = null;
  pending.forEach(timer => clearTimeout(timer));
  pending.clear();
  confirmed.clear();
  resetCounts();
  stock.mode = 'loading';
  stock.updatedAt = null;
  stock.saving = 0;
}

/** Set one size. The screen changes at once; the shared save follows a pause. */
export function setQuantity(productId, size, value) {
  const product = findProduct(productId);
  if (!product || !(size in product.sizes) || !canManageStock()) return;
  const before = product.sizes[size];
  const quantity = cleanQuantity(value);
  if (before === quantity) { emit('stock', { productId, size }); return; }
  product.sizes[size] = quantity;
  emit('stock', { productId, size });
  if (level(before) !== level(quantity) && level(quantity) !== 'in') {
    emit('note', { text: `${label(product, size)}: ${quantity ? `only ${quantity} left` : 'sold out'}.` });
  }
  if (stock.mode !== 'shared') {
    if (!writeStore(LOCAL_KEY, snapshot())) emit('toast', { text: 'This browser blocked saving. The change will be lost when you close the page.', type: 'danger' });
    return;
  }
  const key = `${productId}|${size}`;
  clearTimeout(pending.get(key));
  pending.set(key, setTimeout(() => save(key, product, size), 500));
  emit('saving');
}

async function save(key, product, size) {
  const quantity = product.sizes[size];
  stock.saving += 1;
  emit('saving');
  const timer = pending.get(key);
  let error;
  try {
    ({ error } = await state.client.from('stock_levels').upsert({ product_id: product.id, size, quantity }, { onConflict: 'product_id,size' }));
  } catch (problem) { error = problem; }
  stock.saving = Math.max(0, stock.saving - 1);
  // A newer edit of the same size is already queued; let that one finish.
  if (pending.get(key) !== timer) { emit('saving'); return; }
  pending.delete(key);
  if (error) {
    if (confirmed.has(key)) product.sizes[size] = confirmed.get(key);
    emit('stock', { productId: product.id, size });
    emit('toast', { text: `${label(product, size)} was not saved, so the last shared count is back. ${error.message || ''}`.trim(), type: 'danger' });
  } else {
    confirmed.set(key, quantity);
    stock.updatedAt = new Date().toISOString();
    remember();
  }
  emit('saving');
}
export const isSaving = () => pending.size > 0 || stock.saving > 0;

export function resetSample() {
  if (stock.mode !== 'local') return;
  try { localStorage.removeItem(LOCAL_KEY); } catch { /* Nothing was stored. */ }
  resetCounts();
  emit('stock', {});
}

/** Tell people when a sold-out size of something they saved comes back. */
export function announceRestocks() {
  if (stock.mode !== 'shared') return;
  const seen = readStore(SNAPSHOT_KEY, {});
  for (const id of state.saved) {
    const product = findProduct(id);
    if (!product || !seen[id]) continue;
    const back = Object.entries(product.sizes).filter(([size, quantity]) => quantity > 0 && seen[id][size] === 0).map(([size]) => size);
    if (back.length) emit('note', { text: `${product.name} is back in ${back.join(', ')}.`, urgent: true });
  }
  writeStore(SNAPSHOT_KEY, Object.fromEntries(state.saved.map(id => [id, { ...findProduct(id)?.sizes }])));
}

export function updatedText() {
  if (!stock.updatedAt) return '';
  const date = new Date(stock.updatedAt);
  if (Number.isNaN(date.getTime())) return '';
  const today = date.toDateString() === new Date().toDateString();
  return `Updated ${today ? 'today' : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}, ${date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
}
