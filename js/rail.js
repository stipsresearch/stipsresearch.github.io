// The clothes rail. Each garment slides along the rail on a spring and hangs
// from it as a pendulum, so pulling, brushing or scrolling makes it swing.
// The loop runs only while something is moving and the rail is on screen.
import { reduced } from './motion.js';

const SLIDE = 58;       // spring pulling a hanger to its place on the rail
const SLIDE_DAMP = 11;
const GRAVITY = 46;     // how quickly a garment swings back
const DRAG = 1.7;       // air resistance
const PULL = .011;      // how much moving the hanger swings the garment
const MAX_ANGLE = 34;

export function hang(rail) {
  if (!rail || rail.dataset.hung) return () => {};
  rail.dataset.hung = '';
  if (reduced()) return () => {};
  const items = [...rail.querySelectorAll('.hang')].map((node, index) => ({
    node, body: node.querySelector('.hang-body'), x: 0, v: 0, angle: 0, spin: 0, wait: 0, index
  }));
  let held = null; let pull = 0; let pivot = null; let dragged = false;
  let frame = 0; let last = 0; let onScreen = true; let lastScroll = rail.scrollLeft;

  const draw = item => { item.body.style.transform = `translateX(${item.x.toFixed(2)}px) rotate(${item.angle.toFixed(3)}deg)`; };
  const tick = now => {
    frame = 0;
    const time = Math.min(.05, (now - last) / 1000 || .016);
    const steps = Math.max(1, Math.round(time * 120));
    const step = time / steps;
    last = now;
    let moving = false;
    for (let count = 0; count < steps; count++) for (const item of items) {
      if (item.wait > 0) { item.wait -= step; continue; }
      const push = -SLIDE * item.x - SLIDE_DAMP * item.v;
      item.v += push * step; item.x += item.v * step;
      item.spin += (-GRAVITY * item.angle - DRAG * item.spin - push * PULL * GRAVITY * .16) * step;
      if (item === held && dragged) { item.spin += ((pull - item.angle) * 420 - item.spin * 26) * step; }
      item.angle += item.spin * step;
      if (Math.abs(item.angle) > MAX_ANGLE) { item.angle = Math.sign(item.angle) * MAX_ANGLE; item.spin *= -.2; }
    }
    for (const item of items) {
      if (item.wait > 0 || Math.abs(item.x) + Math.abs(item.v) * .1 + Math.abs(item.angle) + Math.abs(item.spin) * .1 > .06) moving = true;
      else { item.x = item.v = item.angle = item.spin = 0; }
      draw(item);
    }
    if ((moving || held) && onScreen) frame = requestAnimationFrame(tick);
  };
  const wake = () => { if (!frame && onScreen) { last = performance.now(); frame = requestAnimationFrame(tick); } };
  const shove = (item, amount) => { item.spin = Math.max(-260, Math.min(260, item.spin + amount)); wake(); };

  /** Everything comes in from the right, first piece first. */
  const arrive = () => {
    items.forEach((item, index) => { item.x = innerWidth * .9 + index * 40; item.v = 0; item.angle = 0; item.spin = 0; item.wait = .12 + index * .075; draw(item); });
    wake();
  };

  // A mouse can take hold of a garment and let it go. A real press still opens it.
  rail.addEventListener('pointerdown', event => {
    dragged = false;
    if (event.pointerType === 'touch' || event.button) return;
    const node = event.target.closest('button.hang');
    if (!node) return;
    const box = node.getBoundingClientRect();
    held = items.find(entry => entry.node === node);
    pivot = { x: box.left + box.width / 2, y: box.top + box.height * .05, start: event.clientX };
    pull = 0;
  });
  addEventListener('pointermove', event => {
    if (!held) return;
    if (Math.abs(event.clientX - pivot.start) > 6) { dragged = true; held.node.classList.add('is-held'); }
    if (!dragged) return;
    const reach = Math.atan2(event.clientX - pivot.x, Math.max(40, event.clientY - pivot.y)) - Math.atan2(pivot.start - pivot.x, Math.max(40, event.clientY - pivot.y));
    pull = Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, -reach * 57.3));
    wake();
  }, { passive: true });
  const release = () => { held?.node.classList.remove('is-held'); held = null; };
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
  addEventListener('blur', release);
  rail.addEventListener('click', event => { if (dragged) { dragged = false; event.stopPropagation(); event.preventDefault(); } }, true);
  rail.addEventListener('dragstart', event => event.preventDefault());

  rail.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || held) return;
    const node = event.target.closest('.hang');
    const item = node && items.find(entry => entry.node === node);
    if (item && event.movementX) {
      shove(item, -event.movementX * 2.1);
      // Neighbours feel the brush too.
      for (const side of [-1, 1]) if (items[item.index + side]) shove(items[item.index + side], -event.movementX * .35);
    }
  }, { passive: true });
  rail.addEventListener('focusin', event => {
    const item = items.find(entry => entry.node === event.target);
    if (item && event.target.matches(':focus-visible')) shove(item, 70);
  });
  rail.addEventListener('scroll', () => {
    const moved = rail.scrollLeft - lastScroll;
    lastScroll = rail.scrollLeft;
    items.forEach(item => shove(item, moved * .9));
  }, { passive: true });
  new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; if (onScreen) wake(); }).observe(rail);
  arrive();
  return arrive;
}
