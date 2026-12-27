// Motion that needs a measured starting point. CSS owns simple entrances.
// Every helper leaves the finished state in place when motion is reduced.
const reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');
export const reduced = () => reducedQuery.matches;
export const EASE = 'cubic-bezier(.22,.8,.3,1)';

/** Move the highlight of a tab row from the old choice to the new one. */
const slides = new WeakMap();
export function slideMark(from, to, pseudoElement = '::after') {
  if (reduced() || !from?.width || !to?.animate) return;
  const next = to.getBoundingClientRect();
  if (!next.width) return;
  const row = to.closest('nav') || to.closest('.segmented, .chips') || to.parentElement;
  // Pressed again mid-slide: carry on from where the highlight is now.
  const running = slides.get(row);
  if (running?.animation.playState === 'running') {
    const progress = running.animation.effect.getComputedTiming().progress ?? 1;
    const at = side => running.from[side] + (running.to[side] - running.from[side]) * progress;
    from = { left: at('left'), top: at('top'), width: at('width') };
  }
  if (Math.abs(from.left - next.left) + Math.abs(from.top - next.top) < 1) return;
  try {
    const animation = to.animate([
      { transformOrigin: '0 50%', transform: `translate(${from.left - next.left}px, ${from.top - next.top}px) scaleX(${from.width / next.width})` },
      { transformOrigin: '0 50%', transform: 'none' }
    ], { duration: 360, easing: EASE, pseudoElement });
    slides.set(row, { animation, from, to: next });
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

/** Something that was just hidden fades where it stood instead of vanishing. */
function fadeAway(node, box) {
  const ghost = node.cloneNode(true);
  ghost.hidden = false;
  ghost.inert = true;
  ghost.setAttribute('aria-hidden', 'true');
  ghost.querySelectorAll('[id]').forEach(part => part.removeAttribute('id'));
  Object.assign(ghost.style, { position: 'fixed', left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px`, margin: 0, pointerEvents: 'none' });
  node.parentElement.append(ghost);
  const remove = () => ghost.remove();
  ghost.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: .96 }], { duration: 150, easing: 'ease-out', fill: 'forwards' }).finished.then(remove, remove);
}

/** Change a grid; survivors glide to their new cell and newcomers rise in. */
export function rearrange(nodes, update) {
  if (reduced() || document.hidden) { update(); return; }
  const before = new Map(nodes.filter(node => node.getClientRects().length).map(node => [node, node.getBoundingClientRect()]));
  update();
  for (const [node, box] of before) if (!node.getClientRects().length && box.bottom > 0 && box.top < innerHeight) fadeAway(node, box);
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

/* Dialogs animate out while they are still open and close at the very end.
   Closing first would drop their layout and position before the exit is seen. */
const sheet = matchMedia('(max-width: 640px)');
const closing = new WeakMap();
const origins = new WeakMap();
function offStage(dialog) {
  // On phones the item is a sheet that belongs to the bottom edge.
  if (sheet.matches && dialog.classList.contains('product')) return { transform: 'translateY(100%)', opacity: 1 };
  const from = origins.get(dialog)?.getClientRects?.()[0];
  if (!from) return { transform: 'translateY(14px) scale(.97)', opacity: 0 };
  const to = dialog.getBoundingClientRect();
  const x = from.left + from.width / 2 - to.left - to.width / 2;
  const y = from.top + from.height / 2 - to.top - to.height / 2;
  return { transform: `translate(${(x * .22).toFixed(1)}px, ${(y * .22).toFixed(1)}px) scale(.9)`, opacity: 0 };
}
const ownAnimations = dialog => dialog.getAnimations({ subtree: true }).filter(animation => animation.effect.target === dialog);

export function openDialog(dialog, origin) {
  closing.delete(dialog);
  origins.set(dialog, origin);
  dialog.showModal();
  if (reduced()) return;
  ownAnimations(dialog).forEach(animation => animation.cancel());
  const isSheet = sheet.matches && dialog.classList.contains('product');
  dialog.animate([offStage(dialog), { transform: 'none', opacity: 1 }], { duration: isSheet ? 440 : 360, easing: EASE });
  dialog.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out', pseudoElement: '::backdrop' });
}

export function closeDialog(dialog, value) {
  if (!dialog.open) return Promise.resolve();
  if (closing.has(dialog)) return closing.get(dialog);
  if (reduced() || document.hidden) { dialog.close(value); return Promise.resolve(); }
  // Start from what is on screen, in case it is still opening.
  const { transform, opacity } = getComputedStyle(dialog);
  const shade = getComputedStyle(dialog, '::backdrop').opacity;
  ownAnimations(dialog).forEach(animation => animation.cancel());
  const isSheet = sheet.matches && dialog.classList.contains('product');
  const timing = { duration: isSheet ? 260 : 190, easing: isSheet ? 'cubic-bezier(.4,0,.9,.6)' : 'cubic-bezier(.35,.15,.75,.6)', fill: 'forwards' };
  const exits = [
    dialog.animate([{ transform, opacity }, offStage(dialog)], timing),
    dialog.animate([{ opacity: shade }, { opacity: 0 }], { ...timing, easing: 'linear', pseudoElement: '::backdrop' })
  ];
  const done = Promise.race([exits[0].finished.catch(() => {}), new Promise(resolve => setTimeout(resolve, timing.duration + 200))]).then(() => {
    if (closing.get(dialog) !== done) return;
    closing.delete(dialog);
    if (dialog.open) dialog.close(value);
    exits.forEach(animation => animation.cancel());
  });
  closing.set(dialog, done);
  return done;
}

/** Play a one-off animation class again, even if it is already there. */
const runs = new WeakMap();
export function replay(node, className) {
  if (!node || reduced()) return;
  node.classList.remove(className);
  void node.offsetWidth;
  node.classList.add(className);
  // The class stays until every animation it started has ended, children included.
  const run = Symbol(className);
  runs.set(node, run);
  const started = node.getAnimations({ subtree: true }).filter(animation => Number.isFinite(animation.effect.getComputedTiming().endTime));
  Promise.allSettled(started.map(animation => animation.finished)).then(() => { if (runs.get(node) === run) node.classList.remove(className); });
}

/** Set a hanging garment swinging. It always finishes, and swings add up. */
export function swing(node, angle = 8) {
  if (!node || reduced()) return;
  const easing = 'ease-in-out';
  node.animate([0, 1, -.68, .38, -.15, 0].map((part, index) => ({ rotate: `${part * angle}deg`, offset: [0, .17, .41, .64, .84, 1][index], easing })), { id: 'swing', duration: 1250, composite: 'add' });
}

/** Shake a message that needs another look. */
export function nudge(node) {
  if (node && !reduced()) node.animate({ translate: ['0 0', '-5px 0', '5px 0', '-3px 0', '0 0'] }, { duration: 340, easing: 'ease-in-out' });
}

/** Fold a list row shut, then remove it. */
export async function foldAway(row) {
  if (!reduced() && row.getClientRects().length) {
    row.style.overflow = 'hidden';
    await row.animate([{ height: `${row.offsetHeight}px`, opacity: 1 }, { opacity: 0, offset: .5 }, { height: 0, opacity: 0 }], { duration: 240, easing: EASE, fill: 'forwards' }).finished.catch(() => {});
  }
  row.remove();
}

/** Cross-fade the whole page, used when the theme changes. */
export function crossFade(update) { return changePage(update, 'fade'); }

/** Swap page content with a directional transition where supported. */
let latest = null;
export async function changePage(update, direction) {
  const root = document.documentElement;
  if (reduced() || document.hidden || !document.startViewTransition) { update(); return; }
  root.dataset.direction = direction;
  const transition = document.startViewTransition(update);
  latest = transition;
  transition.ready.catch(() => {});
  transition.finished.catch(() => {}).then(() => { if (latest === transition) delete root.dataset.direction; });
  await transition.updateCallbackDone.catch(() => {});
}

/** The heart fills with a quick squeeze and a ring; letting go is quieter. */
export function beat(button, saving) {
  const heart = button?.querySelector('.icon');
  if (!heart || reduced()) return;
  heart.getAnimations().forEach(animation => { if (animation.id === 'beat') animation.cancel(); });
  heart.animate(saving ? { scale: [1, .74, 1.24, .95, 1], offset: [0, .2, .52, .78, 1] } : { scale: [1, .82, 1] }, { id: 'beat', duration: saving ? 460 : 220, easing: 'ease-in-out' });
  if (!saving) return;
  const box = heart.getBoundingClientRect();
  const frame = button.getBoundingClientRect();
  const ring = document.createElement('i');
  ring.className = 'save-ring';
  ring.style.left = `${box.left + box.width / 2 - frame.left - button.clientLeft}px`;
  ring.style.top = `${box.top + box.height / 2 - frame.top - button.clientTop}px`;
  button.append(ring);
  const remove = () => ring.remove();
  ring.animate([{ scale: .35, opacity: .9 }, { scale: 1, opacity: 0 }], { duration: 480, delay: 90, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'both' }).finished.then(remove, remove);
}

/** Send a small heart from an item to the saved button. Resolves on landing. */
export async function flyTo(origin, target, markup) {
  if (reduced() || document.hidden || !origin || !target?.getClientRects().length) return;
  const from = origin.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const node = document.createElement('span');
  node.className = 'flyer';
  node.innerHTML = `<span>${markup}</span>`;
  node.style.left = `${from.left + from.width / 2}px`;
  node.style.top = `${from.top + from.height / 2}px`;
  document.body.append(node);
  const x = to.left + to.width / 2 - from.left - from.width / 2;
  const y = to.top + to.height / 2 - from.top - from.height / 2;
  const duration = Math.min(720, 420 + Math.hypot(x, y) * .3);
  // Across and up run on different curves, which draws one smooth arc.
  node.animate({ translate: ['0 0', `${x}px 0`] }, { duration, easing: 'cubic-bezier(.55,0,.75,.65)', fill: 'forwards' });
  const rise = node.firstChild.animate({ translate: ['0 0', `0 ${y}px`] }, { duration, easing: 'cubic-bezier(.25,.6,.4,1)', fill: 'forwards' });
  node.firstChild.animate([{ scale: .6, opacity: 0 }, { scale: 1.1, opacity: 1, offset: .18 }, { scale: .8, opacity: 1, offset: .88 }, { scale: .5, opacity: 0 }], { duration, fill: 'forwards' });
  await rise.finished.catch(() => {});
  node.remove();
}

/** A counter badge acknowledges a new number. */
export function bump(node, isNew) {
  if (!node || reduced()) return;
  node.animate({ scale: isNew ? [0, 1.2, 1] : [1, 1.32, 1] }, { duration: 340, easing: 'ease-out' });
}

/** Roll a number in from the side it changed towards. */
export function roll(node, up) {
  if (!node || reduced()) return;
  node.animate([{ translate: `0 ${up ? 55 : -55}%`, opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 200, easing: EASE });
}
