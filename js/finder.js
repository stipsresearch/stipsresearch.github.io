// The size finder: two measurements in, one size and its live stock out.
import { SIZE_CHART, SIZES } from './data.js';
import { $, $$, icon, on } from './state.js';
import { products, level, levelText } from './stock.js';
import { picture } from './catalog.js';
import { replay, slideMark, swing } from './motion.js';

const ITEMS = [['uniforms', 'Polo / blouse'], ['pants', 'Slacks / skirt'], ['shirts', 'Washday shirt'], ['pe-shirts', 'P.E. shirt'], ['pe-pants', 'P.E. joggers']];
let last = null;

/** Highest chart row whose minimum the measurement reaches. */
const row = (key, value) => Math.max(0, SIZE_CHART.findLastIndex(entry => value >= entry[key]));

export function recommend(height, weight, fit) {
  const tall = row('height', height);
  const heavy = row('weight', weight);
  // The roomier size wins on weight; extra height alone meets in the middle.
  const base = heavy > tall ? heavy : Math.round((tall + heavy) / 2);
  const index = Math.min(SIZES.length - 1, base + (fit === 'loose' ? 1 : 0));
  let reason;
  if (tall === heavy) reason = `Your height and weight both point to ${SIZES[tall]}.`;
  else if (heavy > tall) reason = `Your height points to ${SIZES[tall]} and your weight to ${SIZES[heavy]}, so this is the roomier one.`;
  else reason = `Your height points to ${SIZES[tall]} and your weight to ${SIZES[heavy]}, so this sits between them.`;
  if (index > base) reason += ' One size up for a relaxed fit.';
  return { size: SIZES[index], index, reason };
}

const choice = name => $(`#finder input[name=${name}]:checked`).value;

export function renderFinder() {
  const height = Number($('#height').value);
  const weight = Number($('#weight').value);
  const [item, gender, fit] = [choice('item'), choice('gender'), choice('fit')];
  const { size, index, reason } = recommend(height, weight, fit);
  const inches = Math.round(height / 2.54);
  $('#height-feet').textContent = `${Math.floor(inches / 12)}'${inches % 12}"`;
  $('#weight-pounds').textContent = `${Math.round(weight * 2.2046)} lb`;
  for (const id of ['height', 'weight']) { const input = $(`#${id}`); input.style.setProperty('--fill', `${(input.value - input.min) / (input.max - input.min) * 100}%`); }

  const found = products.filter(product => product.category === item && (product.gender === 'Unisex' || product.gender === gender));
  const mirror = $('#mirror');
  if (mirror.dataset.product !== found[0].id) { mirror.dataset.product = found[0].id; mirror.innerHTML = picture(found[0]); }
  mirror.style.setProperty('--size', .7 + index * .06);
  $('#mirror-size').textContent = size;
  $('#size-track').style.setProperty('--at', index);
  $$('#size-track li').forEach((node, position) => node.classList.toggle('is-on', position === index));
  $$('#chart tbody tr').forEach((node, position) => node.classList.toggle('is-on', position === index));
  if (size !== last) { if (last) { replay($('#mirror-size'), 'is-popped'); swing($('.garment', mirror)); } last = size; }
  const heading = `You're likely a ${size}`.replace(/a (XS|S|M|L|XL)$/, (_, letter) => `an ${letter}`);
  if ($('#finder-heading').textContent !== heading) $('#finder-heading').textContent = heading;
  $('#finder-reason').textContent = reason;
  $('#finder-matches').innerHTML = found.map(product => {
    const quantity = product.sizes[size] ?? 0;
    const near = [SIZES[index - 1], SIZES[index + 1]].filter(entry => product.sizes[entry]);
    return `<li><button type="button" data-open="${product.id}" data-size="${size}"><span class="thumb ground-${product.ground}">${picture(product)}</span><span><strong>${product.name}</strong><small>${quantity ? `${quantity} left in ${size}` : `${size} is sold out${near.length ? `. ${near.join(' and ')} in stock` : ''}`}</small></span><em class="is-${level(quantity)}">${levelText(quantity)}</em>${icon('arrow')}</button></li>`;
  }).join('');
}

export function setupFinder() {
  $('#finder-item').innerHTML = ITEMS.map(([value, label], index) => `<label><input type="radio" name="item" value="${value}"${index ? '' : ' checked'}><span>${label}</span></label>`).join('');
  $('#size-track').innerHTML = SIZES.map(size => `<li>${size}</li>`).join('');
  $('#chart').innerHTML = `<thead><tr><th scope="col">Size</th><th scope="col">Height</th><th scope="col">Weight</th><th scope="col">Chest</th><th scope="col">Waist</th></tr></thead><tbody>${SIZE_CHART.map(entry => `<tr><th scope="row">${entry.size}</th><td>${entry.heightText}<small>${entry.feet}</small></td><td>${entry.weightText}</td><td>${entry.chest}</td><td>${entry.waist}</td></tr>`).join('')}</tbody>`;
  const form = $('#finder');
  form.addEventListener('submit', event => event.preventDefault());
  const marks = new Map();
  for (const input of $$('.segmented input:checked', form)) marks.set(input.name, input.nextElementSibling);
  form.addEventListener('input', event => {
    const { id, value, name } = event.target;
    if (marks.has(name)) {
      const mark = event.target.nextElementSibling;
      slideMark(marks.get(name).getBoundingClientRect(), mark, '::before');
      marks.set(name, mark);
    }
    if (id === 'height' || id === 'weight') $(`#${id}-number`).value = value;
    if (id.endsWith('-number')) {
      const range = $(`#${id.replace('-number', '')}`);
      // Half-typed numbers wait until they are a real measurement.
      if (value === '' || Number(value) < range.min || Number(value) > range.max) return;
      range.value = value;
    }
    renderFinder();
  });
  form.addEventListener('focusout', event => {
    if (event.target.id.endsWith('-number')) {
      const range = $(`#${event.target.id.replace('-number', '')}`);
      if (event.target.value !== '') range.value = event.target.value;
      event.target.value = range.value;
      renderFinder();
    }
  });
  on('find-size', product => {
    $(`#finder input[name=item][value="${product.category}"]`).checked = true;
    if (product.gender !== 'Unisex') $(`#finder input[name=gender][value="${product.gender}"]`).checked = true;
    marks.set('gender', $('#finder input[name=gender]:checked').nextElementSibling);
    renderFinder();
  });
  renderFinder();
}
