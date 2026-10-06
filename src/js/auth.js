/**
 * Kompas player login gate — LOGIC mirrored from Berita Kuis.
 *
 * "Logged in" == the Kompas account cookie `kmps_usrid` exists. There is no token
 * exchange here; real authentication lives on account.kompas.com. The player's id
 * (smid) is sent to the backend as a plain parameter, same as Berita Kuis.
 *
 * The Gate PAGE design is owned by another team and is out of scope — this file
 * only implements the gating behaviour.
 *
 * Local dev: so the game is testable without the real SSO cookie, on localhost we
 * fall back to a persistent dev smid instead of redirecting. In production, a
 * missing cookie redirects to the Kompas login.
 */
import { IS_LOCAL } from './config.js';

const LOGIN_URL = 'https://account.kompas.com';
const COOKIE_NAME = 'kmps_usrid';
const DEV_KEY = 'rakit_dev_smid';

function getCookie(name) {
  const parts = ('; ' + document.cookie).split('; ' + name + '=');
  if (parts.length === 2) return parts.pop().split(';').shift();
  return null;
}

function devSmid() {
  let id = null;
  try { id = localStorage.getItem(DEV_KEY); } catch (_) {}
  if (!id) {
    id = 'dev_' + Math.random().toString(36).slice(2, 10);
    try { localStorage.setItem(DEV_KEY, id); } catch (_) {}
  }
  return id;
}

/** The current player's smid, or null if unknown. */
export function getSmid() {
  const c = getCookie(COOKIE_NAME);
  if (c && c !== 'undefined' && c !== 'null') return c;
  if (IS_LOCAL) return devSmid();
  return null;
}

export function isLoggedIn() {
  return getSmid() !== null;
}

/**
 * Ensure the player is logged in. Returns the smid, or redirects to the Kompas
 * login and returns null (production, no cookie).
 */
export function requireLogin() {
  const smid = getSmid();
  if (smid) return smid;
  window.location.href = LOGIN_URL;
  return null;
}

/** Send the player to the Kompas login (leaderboard "login to see rank" CTA). */
export function goToLogin() {
  window.location.href = LOGIN_URL;
}
