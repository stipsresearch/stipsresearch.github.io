// Counter hours and the schedule published by Proware staff.
import { COUNTER, EVENT_TYPES } from './data.js';
import { $, $$, state, icon, canManageStock, plural } from './state.js';
import { toast, confirmAction, setMessage } from './ui.js';
import { reduced, EASE } from './motion.js';

const now = new Date();
const shown = { year: now.getFullYear(), month: now.getMonth() };
let events = [];
let loading = false;
let problem = '';
let request = 0;

const key = (year, month, day) => `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
const typeOf = event => event.event_type in EVENT_TYPES ? event.event_type : 'other';
const localDate = value => { const [year, month, day] = value.split('-').map(Number); return new Date(year, month - 1, day); };

/** The counter keeps Manila time, whatever the device is set to. */
function counterTime() {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: COUNTER.timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short', hour: '2-digit' }).formatToParts(new Date()).map(part => [part.type, part.value]));
  return { date: `${parts.year}-${parts.month}-${parts.day}`, weekday: parts.weekday, hour: Number(parts.hour) };
}
export function renderCounter() {
  const { date, weekday, hour } = counterTime();
  const closure = events.find(event => event.event_date === date && event.event_type === 'closure');
  const weekend = ['Sat', 'Sun'].includes(weekday);
  const open = !closure && !weekend && hour >= COUNTER.opens && hour < COUNTER.closes;
  $('#counter-dot').className = open ? 'is-open' : '';
  $('#counter-state').textContent = open ? 'Counter open now' : 'Counter closed now';
  $('#counter-detail').textContent = closure ? closure.title
    : open ? 'Closes at 5:00 PM'
      : !weekend && hour < COUNTER.opens ? 'Opens at 8:00 AM today'
        : 'Regular hours: Monday to Friday, 8:00 AM to 5:00 PM';
}

export function renderCalendar(direction = 0) {
  const { year, month } = shown;
  $('#calendar-title').textContent = new Date(year, month).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const byDate = Map.groupBy ? Map.groupBy(events, event => event.event_date) : events.reduce((map, event) => map.set(event.event_date, [...(map.get(event.event_date) || []), event]), new Map());
  const today = new Date();
  const cells = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => `<span class="weekday">${day}</span>`);
  cells.push(...Array.from({ length: new Date(year, month, 1).getDay() }, () => '<span></span>'));
  const grid = $('#calendar');
  grid.innerHTML = cells.join('');
  const days = new Date(year, month + 1, 0).getDate();
  for (let day = 1; day <= days; day++) {
    const list = byDate.get(key(year, month, day)) || [];
    const cell = document.createElement('span');
    cell.className = 'day';
    cell.textContent = day;
    if (list.length) {
      cell.classList.add('has-event', `is-${typeOf(list[0])}`);
      cell.title = list.map(event => event.title).join('; ');
      cell.setAttribute('aria-label', `${day}, ${cell.title}`);
      cell.setAttribute('role', 'img');
    }
    if (day === today.getDate() && month === today.getMonth() && year === today.getFullYear()) { cell.classList.add('is-today'); cell.setAttribute('aria-current', 'date'); }
    grid.append(cell);
  }
  if (direction && !reduced()) grid.animate([{ opacity: 0, translate: `${direction * 26}px 0` }, { opacity: 1, translate: '0 0' }], { duration: 320, easing: EASE });

  const inMonth = events.filter(event => event.event_date.startsWith(key(year, month, 1).slice(0, 8)));
  const status = $('#events-status');
  status.textContent = loading ? 'Loading dates.' : problem || (inMonth.length ? plural(inMonth.length, 'date') : 'No dates published this month.');
  status.classList.toggle('is-error', Boolean(problem));
  $('#events').replaceChildren(...inMonth.map(event => {
    const item = document.createElement('li');
    item.className = `event is-${typeOf(event)}`;
    const date = document.createElement('time');
    date.dateTime = event.event_date;
    date.textContent = localDate(event.event_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    const text = document.createElement('div');
    const title = document.createElement('strong'); title.textContent = event.title;
    const type = document.createElement('small'); type.textContent = EVENT_TYPES[typeOf(event)];
    text.append(title, type);
    item.append(date, text);
    if (canManageStock()) {
      const remove = document.createElement('button');
      remove.type = 'button'; remove.className = 'tool plain'; remove.innerHTML = icon('close');
      remove.setAttribute('aria-label', `Remove ${event.title}`);
      remove.addEventListener('click', () => removeEvent(event));
      item.append(remove);
    }
    return item;
  }));
  renderCounter();
}

export async function loadEvents() {
  if (!state.client || !state.user) return;
  const token = ++request;
  loading = true; problem = '';
  renderCalendar();
  const { data, error } = await state.client.from('calendar_events').select('id,event_date,title,event_type,created_at').order('event_date', { ascending: true }).order('created_at', { ascending: true });
  if (token !== request) return;
  loading = false;
  if (error) problem = 'Published dates could not load. Reload to try again.';
  else events = (data || []).filter(event => /^\d{4}-\d{2}-\d{2}$/.test(event.event_date || ''));
  renderCalendar();
}
export function clearEvents() { request++; events = []; loading = false; problem = ''; }

async function publish(event) {
  event.preventDefault();
  const form = event.currentTarget;
  if (!canManageStock()) return;
  const date = $('#event-date').value;
  const title = $('#event-title').value.trim();
  if (!date || !title) { setMessage($('#event-message'), 'Add a date and say what is happening.'); return; }
  const button = $('#event-submit');
  button.disabled = true; button.classList.add('is-busy');
  setMessage($('#event-message'));
  const { error } = await state.client.from('calendar_events').insert({ event_date: date, title, event_type: $('#event-type').value });
  button.disabled = false; button.classList.remove('is-busy');
  if (error) { setMessage($('#event-message'), `The date was not published. ${error.message}`); return; }
  const parts = localDate(date);
  shown.year = parts.getFullYear(); shown.month = parts.getMonth();
  form.reset();
  form.closest('details').open = false;
  toast('Date published for students.', 'success');
  loadEvents();
}
async function removeEvent(event) {
  if (!await confirmAction({ title: 'Remove this date?', text: `“${event.title}” will disappear from every student's calendar.`, yes: 'Remove date' })) return;
  const { error } = await state.client.from('calendar_events').delete().eq('id', event.id);
  if (error) { toast(`The date was not removed. ${error.message}`, 'danger'); return; }
  toast('Date removed.', 'success');
  loadEvents();
}

export function setupCalendar() {
  $$('[data-month]').forEach(button => button.addEventListener('click', () => {
    const step = Number(button.dataset.month);
    const next = new Date(shown.year, shown.month + step);
    shown.year = next.getFullYear(); shown.month = next.getMonth();
    renderCalendar(step);
  }));
  $('#event-form').addEventListener('submit', publish);
  setInterval(renderCounter, 60_000);
}
