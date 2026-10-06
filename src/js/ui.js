/** Small DOM helpers: screen switching, toasts, formatting. */

export const $ = (sel) => document.querySelector(sel);
export const $id = (id) => document.getElementById(id);

const SCREENS = ['loading', 'error', 'onboarding', 'game', 'postgame', 'leaderboard'];

export function showScreen(name) {
  SCREENS.forEach((s) => {
    const el = $id('screen-' + s);
    if (el) el.classList.toggle('is-active', s === name);
  });
}

export function showError(message, title = 'Ups') {
  $id('error-title').textContent = title;
  $id('error-message').textContent = message || 'Terjadi kesalahan.';
  showScreen('error');
}

/** Format seconds as M:SS. */
export function fmtTime(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m + ':' + String(r).padStart(2, '0');
}

let toastTimer = null;
export function toast(message) {
  let el = $id('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1800);
}
