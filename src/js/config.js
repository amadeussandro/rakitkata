/**
 * Runtime configuration.
 *
 * The backend is the shared CodeIgniter app (kompasplay_BE). On localhost we hit
 * the local XAMPP instance; in production we hit the platform host.
 *
 * NOTE: PROD_BASE is a placeholder — confirm the exact public path for Rakit Kata
 * with the platform/PD team before shipping (see plan "Open items").
 */
const LOCAL_BASE = 'http://localhost/1.kompas/kompasplay_BE/';
const PROD_BASE  = 'https://play.kompas.com/kompas-games/crozword/'; // TODO: confirm path

function isLocalhost() {
  const h = location.hostname;
  return h === 'localhost' || h === '127.0.0.1' || h === '[::1]' || h.endsWith('.localhost');
}

export const IS_LOCAL = isLocalhost();
export const API_BASE = (IS_LOCAL ? LOCAL_BASE : PROD_BASE) + 'api/rakit/';
