/**
 * Thin fetch wrappers for the Rakit Kata public API.
 * Envelope: { status: true, data } on success, { status: false, error } on error.
 * On a non-ok envelope or HTTP error, these throw an Error with the server message.
 */
import { API_BASE } from './config.js';

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(API_BASE + path, options);
  } catch (e) {
    throw new Error('Tidak dapat terhubung ke server.');
  }

  let body = null;
  try { body = await res.json(); } catch (_) { /* non-JSON */ }

  if (!body || typeof body.status === 'undefined') {
    throw new Error('Respons server tidak valid (' + res.status + ').');
  }
  if (body.status !== true) {
    const err = new Error(body.error || 'Terjadi kesalahan.');
    err.httpStatus = res.status;
    throw err;
  }
  return body.data;
}

export function apiGet(path) {
  return request(path, { method: 'GET' });
}

export function apiPost(path, data = {}) {
  return request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

// ── Endpoint helpers ────────────────────────────────────────────────────────
export const RakitAPI = {
  today:        ()                 => apiGet('today'),
  start:        (smid, levelCount) => apiPost('attempts', { user_identifier: smid, level_count: levelCount }),
  submit:       (token, lid, order)=> apiPost(`attempts/${token}/submit`, { level_id: lid, order }),
  hint:         (token, lid)       => apiPost(`attempts/${token}/hint`, { level_id: lid }),
  complete:     (token)            => apiPost(`attempts/${token}/complete`, {}),
  result:       (token)            => apiGet(`attempts/${token}/result`),
  leaderboard:  (smid)            => apiGet('leaderboard' + (smid ? '/' + encodeURIComponent(smid) : '') + '?limit=5'),
};
