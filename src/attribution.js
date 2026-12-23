// Remembers which tagged link brought a visitor, for the worker registration form.
// Kept for the browser tab session only.
const KEYS = ['utm_source', 'utm_medium', 'utm_campaign'];
const STORE = 'attribution';
let memory = {};

export function captureAttribution() {
  const params = new URLSearchParams(window.location.search);
  if (!params.get('utm_source')) return;
  memory = Object.fromEntries(
    KEYS.map((k) => [k, (params.get(k) || '').slice(0, 100) || null])
  );
  try { sessionStorage.setItem(STORE, JSON.stringify(memory)); } catch { /* storage blocked */ }
}

export function getAttribution() {
  try {
    return JSON.parse(sessionStorage.getItem(STORE)) || memory;
  } catch {
    return memory;
  }
}
