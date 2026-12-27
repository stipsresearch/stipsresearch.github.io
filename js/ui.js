// Toasts, the notification list and the confirm dialog.
import { $, icon, on, readStore, writeStore } from './state.js';
import { reduced, EASE, openDialog, closeDialog } from './motion.js';

const NOTES_KEY = 'stips_notifications';
const WELCOME = { at: Date.now(), text: 'Welcome to STIPS. Tap the heart on an item to keep it close.', read: false };
let notes = [];

/** Change the stack of messages; the ones that stay slide to their new place. */
function restack(holder, change) {
  const before = new Map([...holder.children].map(node => [node, node.getBoundingClientRect().top]));
  change();
  if (reduced()) return;
  for (const node of holder.children) {
    const old = before.get(node);
    const moved = old === undefined ? 0 : old - node.getBoundingClientRect().top;
    if (old === undefined) node.animate([{ opacity: 0, translate: '0 16px', scale: .97 }, { opacity: 1, translate: '0 0', scale: 1 }], { duration: 320, easing: EASE });
    else if (Math.abs(moved) > 1) node.animate([{ translate: `0 ${moved}px` }, { translate: '0 0' }], { duration: 280, easing: EASE });
  }
}

export function toast(text, type = 'info', action) {
  const holder = $('#toasts');
  const node = document.createElement('div');
  node.className = `toast is-${type}`;
  node.setAttribute('role', type === 'danger' ? 'alert' : 'status');
  node.innerHTML = `${icon(type === 'success' ? 'check' : type === 'info' ? 'info' : 'alert')}<span></span>`;
  node.querySelector('span').textContent = text;
  if (action) {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'text-button'; button.textContent = action.label;
    button.addEventListener('click', () => { action.run(); leave(); });
    node.append(button);
  }
  const close = document.createElement('button');
  close.type = 'button'; close.className = 'toast-close'; close.setAttribute('aria-label', 'Dismiss'); close.innerHTML = icon('close');
  node.append(close);

  let timer; let gone = false;
  const leave = () => {
    if (gone) return; gone = true; clearTimeout(timer);
    const remove = () => {
      if (!node.isConnected) return;
      restack(holder, () => node.remove());
      if (!holder.children.length && holder.matches(':popover-open')) holder.hidePopover();
    };
    if (reduced() || document.hidden) remove();
    else node.animate([{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 8px' }], { duration: 170, easing: 'ease-in', fill: 'forwards' }).finished.then(remove, remove);
  };
  const wait = () => { clearTimeout(timer); timer = setTimeout(leave, type === 'danger' ? 9000 : 4500); };
  close.addEventListener('click', leave);
  node.addEventListener('pointerenter', () => clearTimeout(timer));
  node.addEventListener('pointerleave', wait);
  node.addEventListener('focusin', () => clearTimeout(timer));
  node.addEventListener('focusout', wait);

  restack(holder, () => {
    while (holder.children.length > 2) holder.firstElementChild.remove();
    holder.append(node);
    // Reopening puts messages above a dialog that opened after them.
    if (holder.showPopover) { if (holder.matches(':popover-open')) holder.hidePopover(); holder.showPopover(); }
  });
  wait();
}

export function confirmAction({ title, text, yes }) {
  const dialog = $('#confirm');
  $('#confirm-title').textContent = title;
  $('#confirm-text').textContent = text;
  $('#confirm-yes').textContent = yes;
  dialog.returnValue = 'no';
  openDialog(dialog);
  return new Promise(resolve => dialog.addEventListener('close', () => resolve(dialog.returnValue === 'yes'), { once: true }));
}

/** Every way out of a dialog plays the same exit. */
export function setupDialog(dialog, { closeOutside = false } = {}) {
  let outside = false;
  const isOutside = ({ target }, { clientX, clientY }) => {
    const box = dialog.getBoundingClientRect();
    return target === dialog && (clientX < box.left || clientX > box.right || clientY < box.top || clientY > box.bottom);
  };
  dialog.addEventListener('cancel', event => { if (event.target === dialog) { event.preventDefault(); closeDialog(dialog); } });
  dialog.addEventListener('submit', event => { event.preventDefault(); closeDialog(dialog, event.submitter?.value); });
  if (closeOutside) {
    // A drag that merely ends outside does not close it.
    dialog.addEventListener('pointerdown', event => { outside = isOutside(event, event); });
    dialog.addEventListener('click', event => { if (outside && isOutside(event, event)) closeDialog(dialog); });
  }
  // The page behind stays still, without hiding its scrollbar and shifting everything.
  const holdPage = event => {
    if (event.ctrlKey || event.touches?.length > 1) return;
    if (isOutside(event, event.touches?.[0] || event) || dialog.scrollHeight <= dialog.clientHeight + 1) event.preventDefault();
  };
  dialog.addEventListener('wheel', holdPage, { passive: false });
  dialog.addEventListener('touchmove', holdPage, { passive: false });
}

export function setMessage(node, text = '', isError = true) {
  node.textContent = text;
  node.hidden = !text;
  node.classList.toggle('is-error', isError);
}

function when(note) {
  if (!note.at) return note.date || '';
  const date = new Date(note.at);
  const time = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  return date.toDateString() === new Date().toDateString() ? `Today, ${time}` : `${date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}, ${time}`;
}

function renderNotes() {
  const unread = notes.filter(note => !note.read).length;
  const count = $('#notes-count');
  count.textContent = unread > 9 ? '9+' : unread;
  count.hidden = !unread;
  $('#notes-button').setAttribute('aria-label', unread ? `Notifications, ${unread} unread` : 'Notifications');
  $('#notes-clear').hidden = !notes.length;
  $('#notes-list').replaceChildren(...(notes.length ? notes.map(note => {
    const item = document.createElement('li');
    item.className = note.read ? 'note' : 'note is-unread';
    const text = document.createElement('p'); text.textContent = note.text;
    const time = document.createElement('time'); time.textContent = when(note);
    item.append(text, time);
    return item;
  }) : [Object.assign(document.createElement('li'), { className: 'panel-empty', textContent: "You're all caught up." })]));
}
const keepNotes = () => { writeStore(NOTES_KEY, notes); renderNotes(); };

export function setupUi() {
  const stored = readStore(NOTES_KEY, null);
  notes = Array.isArray(stored) ? stored.filter(note => typeof note?.text === 'string').slice(0, 12) : [WELCOME];
  renderNotes();
  on('toast', ({ text, type }) => toast(text, type));
  on('note', ({ text, urgent }) => {
    notes = [{ at: Date.now(), text, read: false }, ...notes].slice(0, 12);
    keepNotes();
    if (urgent) toast(text, 'success');
  });
  setupDialog($('#confirm'));
  // Rows rise when a panel opens, not every time its list changes.
  for (const panel of document.querySelectorAll('.panel')) {
    panel.addEventListener('beforetoggle', event => {
      panel.classList.toggle('is-opening', event.newState === 'open');
      if (event.newState === 'open') setTimeout(() => panel.classList.remove('is-opening'), 700);
    });
  }
  $('#notes-clear').addEventListener('click', () => { notes = []; keepNotes(); });
  $('#notes-panel').addEventListener('toggle', event => {
    // Marked read on closing, so the unread dots can still be seen while open.
    if (event.newState === 'closed' && notes.some(note => !note.read)) { notes = notes.map(note => ({ ...note, read: true })); keepNotes(); }
  });
}
