/**
 * Rakit Kata (Susun Kata) — app controller (PD design).
 * Chip/drop-zone word-arrangement wired to the rakit public API.
 */
import { RakitAPI } from './api.js';
import { IS_LOCAL } from './config.js';
import { getSmid, goToLogin } from './auth.js?v=2';
import {
  RULES, getTier, isGuest, isMember, setDevTier,
  hasPlaysLeftToday, recordPlay, canPlayLevel, unlockedLevelCount,
} from './membership.js';
import { Countdown } from './timer.js';

const $ = (id) => document.getElementById(id);
const SCREENS = ['loading', 'error', 'onboarding', 'game', 'leaderboard'];
const MODALS = ['modal-complete', 'modal-cara', 'modal-exit', 'modal-login', 'modal-subscribe'];

const game = {
  smid: null,
  puzzle: null,
  token: null,
  levels: [],
  levelIndex: 0,
  tiles: [],       // {uid, word, used}
  placed: [],      // {uid, word, locked, state?}
  revealed: [],    // revealed correct words by position (from hints)
  wordCount: 0,
  hintsUsed: 0,
  hintLimit: 0,
  countdown: null,
  completed: false,
  lastResult: null,
};

/* ---------- helpers ---------- */
function fmtClock(sec) { sec = Math.max(0, Math.floor(sec || 0)); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); }
function fmtTimer(sec) { sec = Math.max(0, Math.floor(sec || 0)); return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'); }

function showScreen(name) {
  game.view = name;
  SCREENS.forEach((s) => $('screen-' + s).classList.toggle('is-active', s === name));
}
function openModal(id) { $(id).hidden = false; }
function closeModal(id) { $(id).hidden = true; }
function closeAllModals() { MODALS.forEach((m) => ($(m).hidden = true)); }
function showError(msg, title) { $('error-title').textContent = title || 'Ups'; $('error-message').textContent = msg; showScreen('error'); }

let toastTimer = null;
function toast(msg) {
  let t = $('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
}

/* ---------- boot ---------- */
async function init() {
  initTheme();
  showScreen('loading');
  game.smid = getSmid();
  try {
    game.puzzle = await RakitAPI.today();
  } catch (e) {
    if (e.httpStatus === 404) showError('Belum ada level untuk hari ini. Cek lagi nanti ya!', 'Belum Ada Level');
    else showError(e.message);
    return;
  }
  game.allLevels = game.puzzle.levels || [];  // full catalogue (drives the grid)
  game.levels = game.allLevels;               // the set the engine plays (sliced per tier at start)
  game.hintLimit = game.puzzle.hint_limit || 0;
  if (!game.allLevels.length) { showError('Level hari ini belum berisi soal.', 'Belum Ada Level'); return; }
  refreshLanding();
  startCountdown();
  mountDevSwitcher();
  showScreen('onboarding');
}

/* Landing state depends on the current tier + daily quota — recompute on changes. */
function refreshLanding() {
  $('level-teaser').textContent = 'Level ' + game.allLevels.length + ', Telah Hadir!';
  const cta = document.querySelector('.play-cta');
  const free = !isMember() && !isGuest();
  const noPlays = free && !hasPlaysLeftToday(game.smid);
  if (cta) {
    cta.classList.toggle('is-locked', noPlays);
    cta.textContent = noPlays ? 'Sudah main hari ini' : 'Main Sekarang';
  }
  renderLevelCards();
}

/* Countdown to end-of-day (when today's puzzle availability ends). */
function startCountdown() {
  const el = $('countdown');
  if (!el) return;
  const tick = () => {
    const now = new Date();
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
    let s = Math.max(0, Math.floor((end - now) / 1000));
    const h = Math.floor(s / 3600); s -= h * 3600;
    const m = Math.floor(s / 60); const sec = s - m * 60;
    el.textContent = h + 'j ' + String(m).padStart(2, '0') + 'm ' + String(sec).padStart(2, '0') + 'd';
  };
  tick();
  clearInterval(game._cdTimer);
  game._cdTimer = setInterval(tick, 1000);
}

/* "Level lainnya" cards on the onboarding index (latest level first).
 * For free users only the newest level is unlocked; older levels are member-only
 * and open the subscribe modal ("Ingin main level sebelumnya?"). */
function renderLevelCards() {
  const wrap = $('level-cards');
  if (!wrap) return;
  wrap.innerHTML = '';
  const lockSvg = '<svg class="lock-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 10V8a6 6 0 0 1 12 0v2h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h1zm2 0h8V8a4 4 0 0 0-8 0v2z" fill="currentColor"/></svg>';
  for (let i = 1; i <= game.allLevels.length; i++) {
    const idx = i - 1;
    const locked = !canPlayLevel(idx);
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'level-card' + (locked ? ' locked' : '');
    card.innerHTML =
      '<span class="stars"><span class="off">★</span><span class="off">★</span><span class="off">★</span></span>' +
      '<span class="lbl">' + (locked ? lockSvg : '') + 'Level ' + i + '</span>';
    card.addEventListener('click', () => (locked ? openSubscribe('level') : requestPlay()));
    wrap.appendChild(card);
  }
}

/* ---------- access gate ---------- */
/* Everything that starts a play goes through here: login → daily quota → start. */
function requestPlay() {
  closeAllModals(); // close any open modal (e.g. the complete modal when restarting via its X)
  if (RULES.loginRequiredToPlay && isGuest()) { openModal('modal-login'); return; }
  if (!isMember() && !hasPlaysLeftToday(game.smid)) { openSubscribe('limit'); return; }
  startGame();
}

function openSubscribe(reason) {
  if (reason === 'limit') {
    $('sub-pill').textContent = 'Batas main harian';
    $('sub-title').textContent = 'Sudah main hari ini';
    $('sub-text').textContent = 'User gratis bisa main ' + RULES.freePlaysPerDay +
      'x per hari. Gabung Kompas.com+ MAX untuk main sepuasnya tanpa batas.';
  } else {
    $('sub-pill').textContent = 'Batas level khusus member';
    $('sub-title').textContent = 'Ingin main level sebelumnya?';
    $('sub-text').textContent = 'Gabung membership Kompas.com+ MAX untuk memainkan semua level game Kompas PLAY.';
  }
  $('sub-price').textContent = RULES.priceLabel;
  openModal('modal-subscribe');
}

/* ---------- start / levels ---------- */
async function startGame() {
  // Free users play only their unlocked slice; members play the full set.
  const playCount = unlockedLevelCount(game.allLevels.length);
  try {
    const res = await RakitAPI.start(game.smid, playCount); // BE snapshots this as total_levels
    game.token = res.attempt_token;
  } catch (e) { showError(e.message); return; }
  recordPlay(game.smid); // consume one of today's free plays (BE should also enforce)
  game.levels = game.allLevels.slice(0, playCount);
  game.levelIndex = 0;
  game.hintsUsed = 0;
  game.completed = false;
  showScreen('game');
  renderLevel();
  game.countdown = new Countdown(
    game.puzzle.timer_seconds || 240,
    (s) => { $('timer-text').textContent = fmtTimer(s); $('timer').classList.toggle('low', s <= 30); },
    () => { toast('Waktu habis!'); finish(); }
  );
  game.countdown.start();
}

function currentLevel() { return game.levels[game.levelIndex]; }

function renderLevel() {
  const lvl = currentLevel();
  game.wordCount = lvl.word_count;
  game.tiles = (lvl.tiles || []).map((t) => ({ uid: t.uid, word: t.word, used: false }));
  game.placed = [];
  game.revealed = [];
  $('level-badge').textContent = 'Level ' + (game.levelIndex + 1);
  $('hint-count').textContent = (game.hintLimit - game.hintsUsed) + 'x';
  document.querySelector('[data-action="hint"]').disabled = game.hintsUsed >= game.hintLimit;
  clearFeedback();
  render();
}

function tileByUid(uid) { return game.tiles.find((t) => t.uid === uid); }

function render() {
  const dz = $('dropzone');
  const bank = $('bank');
  dz.innerHTML = '';
  bank.innerHTML = '';

  if (game.placed.length === 0) {
    dz.classList.add('empty');
    const hint = document.createElement('span');
    hint.className = 'dropzone-hint';
    hint.textContent = 'Letakan dan susun kata disini';
    dz.appendChild(hint);
  } else {
    dz.classList.remove('empty');
    game.placed.forEach((p, i) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip' + (p.state ? ' ' + p.state : '') + (p.locked ? ' locked' : '');
      chip.innerHTML = '<span class="grip" aria-hidden="true">⠿</span>' + escapeHtml(p.word);
      if (!p.locked) chip.addEventListener('click', () => removePlaced(i));
      dz.appendChild(chip);
    });
  }

  game.tiles.forEach((t) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip' + (t.used ? ' used' : '');
    chip.disabled = t.used;
    chip.innerHTML = '<span class="grip" aria-hidden="true">⠿</span>' + escapeHtml(t.word);
    if (!t.used) chip.addEventListener('click', () => placeTile(t.uid));
    bank.appendChild(chip);
  });
}

function escapeHtml(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

function placeTile(uid) {
  if (game.placed.length >= game.wordCount) return;
  const tile = tileByUid(uid);
  if (!tile || tile.used) return;
  tile.used = true;
  game.placed.push({ uid, word: tile.word, locked: false });
  clearFeedback();
  render();
  if (game.placed.length === game.wordCount) checkAnswer();
}

function removePlaced(i) {
  const p = game.placed[i];
  if (!p || p.locked) return;
  const tile = tileByUid(p.uid);
  if (tile) tile.used = false;
  game.placed.splice(i, 1);
  clearFeedback();
  render();
}

function resetBoard() {
  game.placed = game.placed.filter((p) => {
    if (p.locked) return true;
    const t = tileByUid(p.uid); if (t) t.used = false;
    return false;
  });
  clearFeedback();
  render();
}

function clearFeedback() { $('feedback').innerHTML = ''; $('dropzone').classList.remove('ok'); game.placed.forEach((p) => delete p.state); }

async function checkAnswer() {
  const order = game.placed.map((p) => p.word);
  let res;
  try { res = await RakitAPI.submit(game.token, currentLevel().level_id, order); }
  catch (e) { toast(e.message); return; }

  const correct = new Set(res.correct_positions || []);
  game.placed.forEach((p, i) => { p.state = correct.has(i) ? 'ok' : 'bad'; });
  render();

  const dz = $('dropzone');
  const fb = $('feedback');
  if (res.is_correct) {
    game.placed.forEach((p) => { p.locked = true; });
    dz.classList.add('ok');
    fb.innerHTML = '<span class="badge-benar">✓ Benar</span>'; // centered feedback
    setTimeout(advance, 1000);
  } else {
    dz.classList.remove('ok');
    fb.innerHTML = '<span class="toast-bad">✕ Belum tepat. Coba susun lagi.</span>';
  }
}

async function useHint() {
  if (game.hintsUsed >= game.hintLimit) return;
  let res;
  try { res = await RakitAPI.hint(game.token, currentLevel().level_id); }
  catch (e) { toast(e.message); return; }

  game.revealed[res.position] = res.word;
  game.hintsUsed = res.hints_used;
  game.hintLimit = res.hint_limit;

  // Rebuild a correct locked prefix from all revealed words.
  game.placed.forEach((p) => { const t = tileByUid(p.uid); if (t) t.used = false; });
  game.placed = [];
  for (let pos = 0; pos < game.revealed.length; pos++) {
    const w = game.revealed[pos];
    if (w === undefined) break;
    const tile = game.tiles.find((t) => t.word === w && !t.used);
    if (tile) { tile.used = true; game.placed.push({ uid: tile.uid, word: w, locked: true }); }
  }
  $('hint-count').textContent = (game.hintLimit - game.hintsUsed) + 'x';
  document.querySelector('[data-action="hint"]').disabled = game.hintsUsed >= game.hintLimit;
  clearFeedback();
  render();
  if (game.placed.length === game.wordCount) checkAnswer();
}

function advance() {
  if (game.levelIndex < game.levels.length - 1) { game.levelIndex += 1; renderLevel(); }
  else finish();
}

/* ---------- finish + leaderboard ---------- */
async function finish() {
  if (game.completed) return;
  game.completed = true;
  if (game.countdown) game.countdown.stop();
  let res;
  try { res = await RakitAPI.complete(game.token); } catch (e) { showError(e.message); return; }
  game.lastResult = res;
  $('mc-sub').textContent = 'Kamu telah menyelesaikan Rakit Kata';
  $('mc-time').textContent = fmtClock(res.duration_seconds);
  $('mc-hint').textContent = (res.hints_used || 0) + 'x';
  openModal('modal-complete');
}

async function openLeaderboard() {
  closeAllModals();
  showScreen('leaderboard');
  const r = game.lastResult || {};
  $('lb-sub').textContent = 'Kamu telah menyelesaikan Rakit Kata';
  $('lb-time').textContent = fmtClock(r.duration_seconds);
  $('lb-hint').textContent = (r.hints_used || 0) + 'x';

  const loggedIn = !isGuest();
  $('lb-gate').hidden = loggedIn;
  $('lb-list').classList.toggle('blurred', !loggedIn);
  $('lb-note').hidden = !loggedIn;

  $('lb-list').innerHTML = '<li class="muted" style="text-align:center;padding:14px">Memuat…</li>';
  let data;
  try { data = await RakitAPI.leaderboard(loggedIn ? game.smid : null); }
  catch (e) { $('lb-list').innerHTML = '<li class="muted" style="text-align:center;padding:14px">' + e.message + '</li>'; return; }

  // Keep the hero "Waktu kamu" in sync with the player's row on the board (their
  // best time this month — the value the leaderboard actually ranks on).
  if (loggedIn && data.my_rank) {
    $('lb-time').textContent = fmtClock(data.my_rank.time_taken);
    $('lb-hint').textContent = (data.my_rank.hints || 0) + 'x';
  }

  const rows = data.leaderboard || [];
  $('lb-list').innerHTML = '';
  rows.forEach((row) => $('lb-list').appendChild(lbItem(row, !!row.user_identifier && row.user_identifier === game.smid)));

  // Show the player's own row (with skeleton gaps) if they're outside the shown list.
  const meInList = rows.some((row) => row.user_identifier && row.user_identifier === game.smid);
  if (loggedIn && data.my_rank && !meInList) {
    $('lb-list').appendChild(skelRow());
    $('lb-list').appendChild(lbItem(data.my_rank, true));
    $('lb-list').appendChild(skelRow());
  }
  if (!rows.length && loggedIn && !data.my_rank) $('lb-list').innerHTML = '<li class="muted" style="text-align:center;padding:14px">Belum ada peringkat. Jadilah yang pertama!</li>';
}

function skelRow() {
  const li = document.createElement('li');
  li.className = 'lb-skel';
  li.innerHTML = '<span class="lb-skel-dot"></span><span class="lb-skel-av"></span><span class="lb-skel-bar"></span>';
  return li;
}

const AVCOL = ['#ef4444', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6', '#10b981'];
function lbItem(r, isMe) {
  const li = document.createElement('li');
  li.className = 'lb-item' + (isMe ? ' me' : '');
  const name = r.display_name || '—';
  const rankHtml = (r.rank_position >= 1 && r.rank_position <= 3)
    ? '<img class="lb-medal" src="assets/images/leaderboard/' + r.rank_position + '.svg" alt="#' + r.rank_position + '" />'
    : '<span class="lb-rank">' + r.rank_position + '</span>';
  li.innerHTML =
    rankHtml +
    '<span class="lb-av" style="background:' + AVCOL[(r.rank_position - 1) % AVCOL.length] + '">' + name.slice(0, 2).toUpperCase() + '</span>' +
    '<span class="lb-name">' + (isMe ? 'Kamu' : escapeHtml(name)) + '</span>' +
    '<span class="lb-stat"><small>Waktu</small><b>' + fmtClock(r.time_taken) + '</b></span>';
  return li;
}

/* ---------- theme ---------- */
const THEME_KEY = 'rakit_theme';
function applyTheme(t) { document.documentElement.setAttribute('data-theme', t); try { localStorage.setItem(THEME_KEY, t); } catch (e) {} }
function initTheme() {
  let t = null; try { t = localStorage.getItem(THEME_KEY); } catch (e) {}
  if (!t) t = (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
  applyTheme(t);
}

/* ---------- actions ---------- */
const actions = {
  play: requestPlay,
  how: () => openModal('modal-cara'),
  'close-cara': () => closeModal('modal-cara'),
  back: () => { if (game.view === 'game') openModal('modal-exit'); else backToOnboarding(); },
  stay: () => closeModal('modal-exit'),
  'confirm-exit': () => { closeAllModals(); backToOnboarding(); },
  reset: resetBoard,
  hint: useHint,
  'toggle-theme': () => applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'),
  'to-leaderboard': openLeaderboard,
  'to-onboarding': backToOnboarding,
  'play-again': requestPlay,
  login: goToLogin,
  'close-login': () => closeModal('modal-login'),
  join: () => { window.location.href = RULES.membershipUrl; },
  'close-subscribe': () => closeModal('modal-subscribe'),
  retry: () => location.reload(),
};

function backToOnboarding() { closeAllModals(); refreshLanding(); showScreen('onboarding'); }
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-action]');
  if (!t) return;
  const fn = actions[t.dataset.action];
  if (fn) fn();
});
['modal-exit', 'modal-cara', 'modal-login', 'modal-subscribe'].forEach((id) => $(id).addEventListener('click', (e) => { if (e.target.id === id) closeModal(id); }));

/* Dev-only tier switcher so all three access states are testable on localhost. */
function mountDevSwitcher() {
  if (!IS_LOCAL || document.getElementById('dev-tier')) return;
  const bar = document.createElement('div');
  bar.id = 'dev-tier';
  bar.className = 'dev-tier';
  bar.innerHTML = '<span>DEV</span>';
  ['guest', 'free', 'member'].forEach((tier) => {
    const b = document.createElement('button');
    b.textContent = tier;
    b.className = getTier() === tier ? 'on' : '';
    b.addEventListener('click', () => {
      setDevTier(tier);
      [...bar.querySelectorAll('button')].forEach((x) => x.classList.toggle('on', x.textContent === tier));
      refreshLanding();
    });
    bar.appendChild(b);
  });
  document.body.appendChild(bar);
}

init();
window.__rakit = { game, startGame, finish, openLeaderboard };
