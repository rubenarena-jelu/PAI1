// utils.js
export const fmt = new Intl.DateTimeFormat('it-IT', { dateStyle: 'long', timeStyle: 'short' });
export function html(strings, ...vals) {
  return strings.map((s, i) => s + (vals[i] ?? '')).join('');
}
export function normalize(s) {
  return (s || '').toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
}
export function unique(arr) { return [...new Set(arr.filter(Boolean))]; }
