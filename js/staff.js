// Manage stock (staff) and Accounts (administrators).
import { $, $$, state, icon, isAdmin, plural, escapeHtml } from './state.js';
import { products, findProduct, total, level, variants, setQuantity, resetSample, stock, isSaving, updatedText } from './stock.js';
import { picture } from './catalog.js';
import { countTo, rearrange, slideMark, roll } from './motion.js';
import { toast, confirmAction } from './ui.js';

/* ---- Manage stock ---- */
const rows = new Map();
let attention = false;

function buildManage() {
  for (const product of products) {
    const item = document.createElement('li');
    item.className = 'manage-item';
    item.innerHTML = `<span class="thumb ground-${product.ground}">${picture(product)}</span><div class="manage-name"><h2>${product.name}</h2><span>${product.gender} · <b></b></span></div><div class="steppers">${Object.keys(product.sizes).map(size => `<div class="stepper" data-size="${size}"><label for="q-${product.id}-${size.replace(' ', '')}">${size === 'One Size' ? 'One size' : size}</label><div><button type="button" data-step="-1" aria-label="One less ${product.name}, ${size}">${icon('minus')}</button><input id="q-${product.id}-${size.replace(' ', '')}" type="number" inputmode="numeric" min="0" max="9999" aria-label="${product.name}, ${size}, pieces"><button type="button" data-step="1" aria-label="One more ${product.name}, ${size}">${icon('plus')}</button></div></div>`).join('')}</div>`;
    item.dataset.product = product.id;
    rows.set(product.id, item);
    $('#manage-list').append(item);
  }
}
/** Values change in place, so the field being used keeps its focus. */
export function renderManage(change = {}) {
  for (const product of products) {
    const item = rows.get(product.id);
    $('.manage-name b', item).textContent = plural(total(product), 'piece');
    for (const stepper of $$('.stepper', item)) {
      const quantity = product.sizes[stepper.dataset.size];
      const input = $('input', stepper);
      const before = Number(input.value);
      if (before !== quantity || input.value === '') {
        input.value = quantity;
        if (change.productId === product.id && change.size === stepper.dataset.size) roll(input, quantity > before);
      }
      stepper.className = `stepper is-${level(quantity)}`;
      $('[data-step="-1"]', stepper).disabled = quantity === 0;
    }
  }
  const all = variants();
  countTo($('#kpi-items'), products.length);
  countTo($('#kpi-total'), all.reduce((sum, { quantity }) => sum + quantity, 0));
  countTo($('#kpi-low'), all.filter(({ quantity }) => level(quantity) === 'low').length);
  countTo($('#kpi-out'), all.filter(({ quantity }) => level(quantity) === 'out').length);
  $('#reset-sample').hidden = stock.mode !== 'local';
  renderSaving();
  // Rows leave the restock list only when the list is reopened, never mid-edit.
  if (!change.productId) filterManage(false);
}
function filterManage(animate = true) {
  const needs = product => Object.values(product.sizes).some(quantity => level(quantity) !== 'in');
  const update = () => {
    products.forEach(product => { rows.get(product.id).hidden = attention && !needs(product); });
    $('#manage-empty').hidden = !attention || products.some(needs);
  };
  if (animate) rearrange([...rows.values()], update); else update();
}
export function renderSaving() {
  const status = $('#save-state');
  status.dataset.state = stock.mode === 'shared' ? isSaving() ? 'saving' : 'saved' : 'none';
  $('span', status).textContent = stock.mode === 'shared'
    ? isSaving() ? 'Saving for everyone…' : `Saved for everyone. ${updatedText()}.`
    : stock.mode === 'local' ? 'Saved in this browser only.' : stock.mode === 'loading' ? 'Loading counts…' : 'Not connected to the shared counts.';
}

function reportRows() { return products.map(product => ({ product, cells: Object.entries(product.sizes) })); }
function printReport() {
  const period = $('#report-period').value;
  const sizes = ['XS', 'S', 'M', 'L', 'XL', '2XL', 'One Size'];
  const attentionRows = variants().filter(({ quantity }) => level(quantity) !== 'in').sort((a, b) => a.quantity - b.quantity);
  $('#report').innerHTML = `<h1>${period} stock report</h1><p>STI Ortigas-Cainta Proware. Printed ${escapeHtml(new Date().toLocaleString([], { dateStyle: 'long', timeStyle: 'short' }))} by ${escapeHtml(state.user?.name)}.</p>
    <table><thead><tr><th>Item</th><th>Fit</th>${sizes.map(size => `<th>${size}</th>`).join('')}<th>Total</th></tr></thead><tbody>${reportRows().map(({ product }) => `<tr><td>${product.name}</td><td>${product.gender}</td>${sizes.map(size => `<td>${product.sizes[size] ?? ''}</td>`).join('')}<td><b>${total(product)}</b></td></tr>`).join('')}</tbody><tfoot><tr><td colspan="9">Pieces on hand</td><td><b>${products.reduce((sum, product) => sum + total(product), 0)}</b></td></tr></tfoot></table>
    <h2>Needs restock</h2>${attentionRows.length ? `<ul>${attentionRows.map(({ product, size, quantity }) => `<li>${product.name} (${product.gender}), ${size}: ${quantity ? `${quantity} left` : 'sold out'}</li>`).join('')}</ul>` : '<p>Nothing. Every size has more than 5 pieces.</p>'}`;
  window.print();
}
function exportCsv() {
  const lines = [['Item', 'Fit', 'Size', 'Pieces', 'Status'], ...variants().map(({ product, size, quantity }) => [product.name, product.gender, size, quantity, { in: 'In stock', low: 'Low', out: 'Sold out' }[level(quantity)]])];
  const text = lines.map(line => line.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['\ufeff', text], { type: 'text/csv;charset=utf-8' }));
  const day = new Date();
  link.download = `stips-stock-${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

/* ---- Accounts ---- */
let accounts = [];
let accountRequest = 0;
const ROLES = { student: 'Student', staff: 'Proware staff', admin: 'Administrator' };
const select = (name, options, value, disabled) => `<label>${name}<select data-field="${name}"${disabled ? ' disabled' : ''}>${options.map(([key, label]) => `<option value="${key}"${key === value ? ' selected' : ''}>${label}</option>`).join('')}</select></label>`;

export async function loadAccounts() {
  if (!isAdmin()) return;
  const token = ++accountRequest;
  const list = $('#accounts');
  $('#accounts-status').textContent = 'Loading accounts.';
  $('#accounts-status').classList.remove('is-error');
  list.setAttribute('aria-busy', 'true');
  if (!accounts.length) list.innerHTML = '<li class="skeleton" aria-hidden="true"><i></i><i></i></li>'.repeat(5);
  const { data, error } = await state.client.from('profiles').select('id,email,full_name,student_id,role,is_active').order('created_at', { ascending: false });
  if (token !== accountRequest) return;
  list.setAttribute('aria-busy', 'false');
  if (error) {
    accounts = []; list.replaceChildren();
    $('#accounts-status').textContent = `Accounts could not load. ${error.message}`;
    $('#accounts-status').classList.add('is-error');
    return;
  }
  accounts = data || [];
  renderAccounts();
}
export function clearAccounts() { accountRequest++; accounts = []; $('#accounts').replaceChildren(); $('#accounts-search').value = ''; }

function renderAccounts() {
  const query = $('#accounts-search').value.trim().toLowerCase();
  const found = accounts.filter(account => `${account.full_name} ${account.email} ${account.student_id}`.toLowerCase().includes(query));
  $('#accounts-status').textContent = query ? `${found.length} of ${plural(accounts.length, 'account')}` : plural(accounts.length, 'account');
  $('#accounts').innerHTML = found.length ? found.map(account => {
    const self = account.id === state.user.authId;
    return `<li class="account${account.is_active ? '' : ' is-suspended'}" data-id="${escapeHtml(account.id)}"><div class="account-who"><strong>${escapeHtml(account.full_name || 'No name')}${self ? ' <em>You</em>' : ''}</strong><span>${escapeHtml(account.email || 'No email')}</span><span>${escapeHtml(account.student_id || 'No student ID')}</span></div>${select('Access', Object.entries(ROLES), account.role, self)}${select('Status', [['true', 'Active'], ['false', 'Suspended']], String(account.is_active), self)}<button class="button primary" type="button" data-save-account disabled>Save</button></li>`;
  }).join('') : `<li class="empty">${query ? 'No account matches that.' : 'No accounts yet.'}</li>`;
}
const values = item => ({ role: $('[data-field=Access]', item).value, active: $('[data-field=Status]', item).value === 'true' });
async function saveAccount(item) {
  const account = accounts.find(entry => entry.id === item.dataset.id);
  const { role, active } = values(item);
  const name = account.full_name || account.email || 'this account';
  if (role === 'admin' && account.role !== 'admin' && !await confirmAction({ title: `Make ${name} an administrator?`, text: 'They will be able to change stock, dates and every account, including yours.', yes: 'Make administrator' })) return;
  if (!active && account.is_active && !await confirmAction({ title: `Suspend ${name}?`, text: 'They will not be able to use STIPS until you restore the account.', yes: 'Suspend account' })) return;
  const button = $('[data-save-account]', item);
  button.disabled = true; button.classList.add('is-busy');
  const { error } = await state.client.rpc('admin_update_profile', { p_target_user_id: account.id, p_role: role, p_is_active: active });
  button.classList.remove('is-busy');
  if (error) { button.disabled = false; toast(`${name} was not changed. ${error.message}`, 'danger'); return; }
  account.role = role; account.is_active = active;
  item.classList.toggle('is-suspended', !active);
  toast(`${name}: ${ROLES[role]}, ${active ? 'active' : 'suspended'}.`, 'success');
}

export function setupStaff() {
  buildManage();
  const list = $('#manage-list');
  list.addEventListener('click', event => {
    const button = event.target.closest('[data-step]');
    if (!button) return;
    const { product } = button.closest('.manage-item').dataset;
    const { size } = button.closest('.stepper').dataset;
    setQuantity(product, size, findProduct(product).sizes[size] + Number(button.dataset.step));
  });
  list.addEventListener('change', event => {
    const { product } = event.target.closest('.manage-item').dataset;
    const { size } = event.target.closest('.stepper').dataset;
    // An emptied field means "never mind", not zero.
    setQuantity(product, size, event.target.value === '' ? findProduct(product).sizes[size] : event.target.value);
  });
  $('#manage-filter').addEventListener('click', event => {
    const next = event.target.closest('button');
    const old = $('#manage-filter [aria-pressed=true]');
    if (!next || next === old) return;
    const from = old.getBoundingClientRect();
    $$('#manage-filter button').forEach(button => button.setAttribute('aria-pressed', String(button === next)));
    slideMark(from, next, '::before');
    attention = next.dataset.show === 'attention';
    filterManage();
  });
  $('#print-report').addEventListener('click', printReport);
  $('#export-csv').addEventListener('click', exportCsv);
  $('#reset-sample').addEventListener('click', async () => {
    if (await confirmAction({ title: 'Reset the sample counts?', text: 'Every count changed in this browser goes back to the starting sample.', yes: 'Reset counts' })) { resetSample(); toast('Sample counts restored.', 'success'); }
  });
  $('#accounts-refresh').addEventListener('click', loadAccounts);
  $('#accounts-search').addEventListener('input', renderAccounts);
  $('#accounts').addEventListener('change', event => {
    const item = event.target.closest('.account');
    const account = accounts.find(entry => entry.id === item.dataset.id);
    const { role, active } = values(item);
    $('[data-save-account]', item).disabled = role === account.role && active === account.is_active;
  });
  $('#accounts').addEventListener('click', event => { const button = event.target.closest('[data-save-account]'); if (button) saveAccount(button.closest('.account')); });
}
