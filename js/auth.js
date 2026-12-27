// Sign in, sign up, password reset and the session.
import { $, $$, state, emit } from './state.js';
import { setMessage } from './ui.js';
import { replay, nudge, slideMark } from './motion.js';

const COPY = {
  signin: ['Welcome back', 'Sign in to check stock and sizes.', 'Sign in'],
  signup: ['Create your account', 'Use your student ID so Proware can recognize you.', 'Create account'],
  forgot: ['Reset your password', "Enter your email and we'll send you a reset link.", 'Send reset link'],
  recovery: ['Choose a new password', 'You came from a reset link. Set a new password to continue.', 'Save password']
};
let mode = 'signin';
let recovering = false;

const message = (text, isError = true) => {
  setMessage($('#auth-message'), text, isError);
  if (text && isError) nudge($('#auth-message'));
};

export function setAuthMode(next, focus = false) {
  mode = next;
  const [heading, description, submit] = COPY[mode];
  $('#auth-heading').textContent = heading;
  $('#auth-description').textContent = description;
  $('#auth-submit').textContent = submit;
  $('#auth-tabs').hidden = mode === 'recovery';
  const tab = $(`#auth-tabs [data-auth=${mode === 'signup' ? 'signup' : 'signin'}]`);
  const oldTab = $('#auth-tabs [aria-pressed=true]');
  const from = oldTab?.getBoundingClientRect();
  $$('#auth-tabs button').forEach(button => button.setAttribute('aria-pressed', String(button === tab)));
  if (oldTab && oldTab !== tab) slideMark(from, tab, '::before');
  $$('#auth-form [data-for]').forEach(node => { node.hidden = !node.dataset.for.split(' ').includes(mode); });
  $('#auth-password').autocomplete = mode === 'signin' ? 'current-password' : 'new-password';
  $$('#auth-form [aria-invalid]').forEach(input => input.removeAttribute('aria-invalid'));
  message('');
  $('#gate').dataset.mode = mode;
  replay($('.gate-card'), 'is-switching');
  if (focus) $$('#auth-form input').find(input => input.getClientRects().length)?.focus();
}

function invalid(selector, text) {
  const input = $(selector);
  input.setAttribute('aria-invalid', 'true');
  input.focus();
  message(text);
  return false;
}
function validate() {
  $$('#auth-form [aria-invalid]').forEach(input => input.removeAttribute('aria-invalid'));
  if (mode === 'signup' && !$('#auth-name').value.trim()) return invalid('#auth-name', 'Enter your full name.');
  if (mode === 'signup' && !$('#auth-student-id').value.trim()) return invalid('#auth-student-id', 'Enter your student ID.');
  if (mode !== 'recovery') {
    const email = $('#auth-email');
    if (!email.value.trim() || !email.validity.valid) return invalid('#auth-email', 'Enter a full email address, like you@example.com.');
  }
  if (mode === 'forgot') return true;
  const password = $('#auth-password').value;
  if (!password) return invalid('#auth-password', 'Enter your password.');
  if (mode !== 'signin' && password.length < 8) return invalid('#auth-password', 'Use at least 8 characters.');
  if (mode !== 'signin' && password !== $('#auth-confirm').value) return invalid('#auth-confirm', 'The two passwords are different.');
  return true;
}

function explain(error) {
  const text = error?.message || '';
  if (/invalid login credentials/i.test(text)) return "That email and password don't match an account.";
  if (/email not confirmed/i.test(text)) return 'Confirm your email first. The link is in your inbox.';
  if (/already registered/i.test(text)) return 'That email already has an account. Sign in instead.';
  if (/database error saving new user/i.test(text)) return 'The account could not be created. That student ID may already be registered. If it is yours, ask the Proware administrator for help.';
  if (/failed to fetch|network|load failed/i.test(text)) return 'No connection. Check your internet and try again.';
  return text || 'Something went wrong. Try again.';
}

async function submit(event) {
  event.preventDefault();
  if (!validate()) return;
  if (!state.client) { message('Sign-in could not load. Check your internet and reload the page.'); return; }
  const button = $('#auth-submit');
  button.disabled = true; button.classList.add('is-busy');
  message('');
  const { auth } = state.client;
  const email = $('#auth-email').value.trim();
  const password = $('#auth-password').value;
  try {
    if (mode === 'forgot') {
      const { error } = await auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
      if (error) throw error;
      message('If that email has an account, a reset link is on its way.', false);
    } else if (mode === 'recovery') {
      const { data, error } = await auth.updateUser({ password });
      if (error) throw error;
      recovering = false;
      await openSession(data.user);
      emit('toast', { text: 'Password changed.', type: 'success' });
    } else if (mode === 'signup') {
      const { data, error } = await auth.signUp({
        email, password,
        options: { data: { full_name: $('#auth-name').value.trim(), student_id: $('#auth-student-id').value.trim() }, emailRedirectTo: location.origin + location.pathname }
      });
      if (error) throw error;
      if (data.session) await openSession(data.user);
      else { setAuthMode('signin'); message('Account created. Open the link in your email, then sign in.', false); }
    } else {
      const { data, error } = await auth.signInWithPassword({ email, password });
      if (error) throw error;
      await openSession(data.user);
    }
  } catch (error) {
    message(explain(error));
  } finally {
    button.disabled = false; button.classList.remove('is-busy');
  }
}

async function openSession(authUser) {
  const { data: profile, error } = await state.client.from('profiles')
    .select('id,email,full_name,student_id,role,is_active').eq('id', authUser.id).maybeSingle();
  let problem = '';
  if (error) problem = `Your profile could not be loaded. ${explain(error)}`;
  else if (!profile) problem = 'Your account has no profile yet. Ask the Proware administrator to finish the setup.';
  else if (!profile.is_active) problem = 'This account is suspended. Ask the Proware administrator about it.';
  if (problem) {
    // A connection problem should not cost someone their session.
    if (!error) await state.client.auth.signOut();
    throw new Error(problem);
  }
  state.user = {
    authId: profile.id,
    email: profile.email || authUser.email || '',
    name: (profile.full_name || '').trim() || 'STIPS user',
    studentId: profile.student_id || '',
    role: profile.role
  };
  $('#auth-form').reset();
  emit('signed-in');
}

async function microsoft() {
  if (!state.client) { message('Sign-in could not load. Check your internet and reload the page.'); return; }
  const { error } = await state.client.auth.signInWithOAuth({ provider: 'azure', options: { scopes: 'email', redirectTo: location.origin + location.pathname } });
  if (error) message(explain(error));
}

export async function signOut() {
  const { error } = await state.client.auth.signOut();
  if (error) emit('toast', { text: `You are still signed in. ${explain(error)}`, type: 'danger' });
}

export async function startAuth() {
  $$('[data-auth]').forEach(button => button.addEventListener('click', () => setAuthMode(button.dataset.auth, true)));
  $('#auth-form').addEventListener('submit', submit);
  $('#auth-form').addEventListener('input', event => event.target.removeAttribute('aria-invalid'));
  $('#microsoft').addEventListener('click', microsoft);
  $('#sign-out').addEventListener('click', signOut);
  $('#password-toggle').addEventListener('click', event => {
    const input = $('#auth-password');
    const shown = input.type === 'text';
    input.type = shown ? 'password' : 'text';
    event.currentTarget.setAttribute('aria-pressed', String(!shown));
    event.currentTarget.setAttribute('aria-label', shown ? 'Show password' : 'Hide password');
  });
  setAuthMode('signin');

  const config = window.STIPS_SUPABASE_CONFIG || {};
  if (!window.supabase || !config.url || !config.anonKey) {
    message('Sign-in could not load. Check your internet and reload the page.');
    return;
  }
  // Links from email and Microsoft come back with their result in the address.
  const returned = new URLSearchParams(location.hash.replace(/^#\/?/, '') || location.search);
  recovering = returned.get('type') === 'recovery';
  const problem = returned.get('error_description');
  try {
    state.client = window.supabase.createClient(config.url, config.anonKey);
    state.client.auth.onAuthStateChange(event => {
      if (event === 'PASSWORD_RECOVERY') { recovering = true; setAuthMode('recovery'); }
      if (event === 'SIGNED_OUT' && state.user) { state.user = null; emit('signed-out'); }
    });
    const { data, error } = await state.client.auth.getSession();
    if (error) throw error;
    if (data.session && recovering) setAuthMode('recovery');
    else if (data.session) await openSession(data.session.user);
    else if (problem) { history.replaceState(null, '', location.pathname); message(problem); }
  } catch (error) { message(explain(error)); }
}
