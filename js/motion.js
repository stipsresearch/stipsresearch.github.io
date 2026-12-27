// Motion that needs a measured starting point. CSS owns simple entrances.
// Every helper leaves the finished state in place when motion is reduced.
const reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');
export const reduced = () => reducedQuery.matches;
export const EASE = 'cubic-bezier(.22,.8,.3,1)';
export const SPRING = CSS.supports('transition-timing-function', 'linear(0, 1)')
  ? 'linear(0, .009, .035 2.1%, .141, .281 6.7%, .723 12.9%, .938 16.7%, 1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163, 1.161, 1.154 29.9%, 1.129 32.8%, 1.051 39.6%, 1.017 43.1%, .991, .977 51%, .974 53.8%, .975 57.1%, .997 69.8%, 1.003 76.9%, 1.004 83.8%, 1)'
  : 'cubic-bezier(.3,1.5,.5,1)';

/** Move the highlight of a tab row from the old choice to the new one. */
export function slideMark(from, to, pseudoElement = '::after') {
  if (reduced() || !from?.width || !to?.animate) return;
  const next = to.getBoundingClientRect();
  if (!next.width || Math.abs(from.left - next.left) + Math.abs(from.top - next.top) < 1) return;
  try {
    to.animate([
      { transform: `translate(${from.left - next.left}px, ${from.top - next.top}px) scaleX(${from.width / next.width})` },
      { transform: 'none' }
    ], { duration: 420, easing: EASE, pseudoElement });
  } catch { /* Older browsers place the highlight immediately. */ }
}

/** Count from one number to another. The final text is always exact. */
const counting = new WeakMap();
export function countTo(node, value, format = number => number.toLocaleString()) {
  const from = counting.get(node) ?? 0;
  counting.set(node, value);
  if (reduced() || document.hidden || from === value || !node.getClientRects().length) { node.textContent = format(value); return; }
  const started = performance.now();
  const step = now => {
    if (counting.get(node) !== value) return;
    const progress = Math.min(1, Math.max(0, (now - started) / 700));
    node.textContent = format(Math.round(from + (value - from) * (1 - (1 - progress) ** 3)));
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  setTimeout(() => { if (counting.get(node) === value) node.textContent = format(value); }, 800);
}

/** Change a grid; survivors glide to their new cell and newcomers rise in. */
export function rearrange(nodes, update) {
  if (reduced() || document.hidden) { update(); return; }
  const before = new Map(nodes.filter(node => node.getClientRects().length).map(node => [node, node.getBoundingClientRect()]));
  update();
  let arriving = 0;
  for (const node of nodes) {
    if (!node.getClientRects().length) continue;
    node.getAnimations().forEach(animation => { if (animation.id === 'arrange') animation.cancel(); });
    const box = node.getBoundingClientRect();
    if (box.top > innerHeight + 200 || box.bottom < -200) continue;
    const old = before.get(node);
    if (!old) {
      node.animate([{ opacity: 0, translate: '0 26px', scale: .94 }, { opacity: 1, translate: '0 0', scale: 1 }], { id: 'arrange', duration: 460, delay: Math.min(arriving++, 7) * 45, easing: EASE, fill: 'backwards' });
    } else if (Math.abs(old.left - box.left) + Math.abs(old.top - box.top) > 1) {
      node.animate([{ translate: `${old.left - box.left}px ${old.top - box.top}px` }, { translate: '0 0' }], { id: 'arrange', duration: 520, easing: EASE });
    }
  }
}

/** Open a dialog out of the thing that was pressed. */
export function growFrom(dialog, origin) {
  if (reduced() || !origin?.isConnected) return;
  const from = origin.getBoundingClientRect();
  const to = dialog.getBoundingClientRect();
  if (!from.width || !to.width) return;
  const x = from.left + from.width / 2 - to.left - to.width / 2;
  const y = from.top + from.height / 2 - to.top - to.height / 2;
  dialog.animate([{ transform: `translate(${x * .5}px, ${y * .5}px) scale(.78)` }, { transform: 'none' }], { duration: 480, easing: EASE });
}

/** Play a one-off animation class again, even if it is already there. */
export function replay(node, className) {
  if (!node || reduced()) return;
  node.classList.remove(className);
  void node.offsetWidth;
  node.classList.add(className);
  node.addEventListener('animationend', () => node.classList.remove(className), { once: true });
}

/** Swap page content with a directional transition where supported. */
export async function changePage(update, direction) {
  const root = document.documentElement;
  if (reduced() || document.hidden || !document.startViewTransition) { update(); return; }
  root.dataset.direction = direction;
  const transition = document.startViewTransition(update);
  transition.ready.catch(() => {});
  transition.finished.catch(() => {}).then(() => { delete root.dataset.direction; });
  await transition.updateCallbackDone.catch(() => {});
}

/** Send a small heart from an item to the saved button. */
export function flyTo(origin, target, markup) {
  if (reduced() || !origin || !target?.getClientRects().length) return;
  const from = origin.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const node = document.createElement('span');
  node.className = 'flyer';
  node.innerHTML = markup;
  node.style.left = `${from.left + from.width / 2}px`;
  node.style.top = `${from.top + from.height / 2}px`;
  // Inside an open dialog the page is behind the top layer.
  (origin.closest('dialog[open]') || document.body).append(node);
  const x = to.left + to.width / 2 - from.left - from.width / 2;
  const y = to.top + to.height / 2 - from.top - from.height / 2;
  node.animate([
    { transform: 'translate(-50%,-50%) scale(1)' },
    { transform: `translate(calc(-50% + ${x * .45}px), calc(-50% + ${y * .5 - 70}px)) scale(1.5)`, offset: .5 },
    { transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(.5)`, opacity: .6 }
  ], { duration: 640, easing: 'cubic-bezier(.45,0,.4,1)' }).finished.then(() => { node.remove(); replay(target, 'is-bumped'); }, () => node.remove());
}
