// Toasts, the notification list and the confirm dialog.
import { $, icon, on, readStore, writeStore } from './state.js';

const NOTES_KEY = 'stips_notifications';
const WELCOME = { at: Date.now(), text: 'Welcome to STIPS. Tap the heart on an item to keep it close.', read: false };
let notes = [];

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
    node.classList.add('is-leaving');
    setTimeout(() => { node.remove(); if (!holder.children.length && holder.matches(':popover-open')) holder.hidePopover(); }, 220);
  };
  const wait = () => { clearTimeout(timer); timer = setTimeout(leave, type === 'danger' ? 9000 : 4500); };
  close.addEventListener('click', leave);
  node.addEventListener('pointerenter', () => clearTimeout(timer));
  node.addEventListener('pointerleave', wait);
  node.addEventListener('focusin', () => clearTimeout(timer));
  node.addEventListener('focusout', wait);

  while (holder.children.length > 2) holder.firstElementChild.remove();
  holder.append(node);
  // Reopening puts messages above a dialog that opened after them.
  if (holder.showPopover) { if (holder.matches(':popover-open')) holder.hidePopover(); holder.showPopover(); }
  wait();
}

export function confirmAction({ title, text, yes }) {
  const dialog = $('#confirm');
  $('#confirm-title').textContent = title;
  $('#confirm-text').textContent = text;
  $('#confirm-yes').textContent = yes;
  dialog.returnValue = 'no';
  dialog.showModal();
  return new Promise(resolve => dialog.addEventListener('close', () => resolve(dialog.returnValue === 'yes'), { once: true }));
}

/** Clicking outside a dialog closes it; a drag that merely ends outside does not. */
export function closeOnBackdrop(dialog) {
  let outside = false;
  const isOutside = event => {
    const box = dialog.getBoundingClientRect();
    return event.target === dialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom);
  };
  dialog.addEventListener('pointerdown', event => { outside = isOutside(event); });
  dialog.addEventListener('click', event => { if (outside && isOutside(event)) dialog.close(); });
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
  $('#notes-clear').addEventListener('click', () => { notes = []; keepNotes(); });
  $('#notes-panel').addEventListener('toggle', event => {
    // Marked read on closing, so the unread dots can still be seen while open.
    if (event.newState === 'closed' && notes.some(note => !note.read)) { notes = notes.map(note => ({ ...note, read: true })); keepNotes(); }
  });
}
