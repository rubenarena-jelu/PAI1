// rss.js — fetch latest bills from Senate RSS (Ultimi Atti)
import { html } from './utils.js';

const FEED_URL = 'https://www.senato.it/static/bgt/UltimiAtti/feedDDL.xml';

export async function fetchBills(maxItems = 12) {
  try {
    const res = await fetch(FEED_URL);
    const xml = await res.text();
    const doc = new DOMParser().parseFromString(xml, 'text/xml');
    const items = [...doc.querySelectorAll('item')].slice(0, maxItems).map(item => ({
      title: item.querySelector('title')?.textContent?.trim(),
      link: item.querySelector('link')?.textContent?.trim(),
      date: item.querySelector('pubDate')?.textContent?.trim(),
      description: item.querySelector('description')?.textContent?.trim()
    }));
    return items;
  } catch (err) {
    console.warn('RSS fetch failed (likely CORS). Falling back to static empty list.', err);
    return [];
  }
}

export function renderBills(items) {
  const container = document.getElementById('bills');
  if (!items.length) {
    container.innerHTML = html`<div class="text-sm text-slate-500">Nessun elemento da mostrare (o feed bloccato da CORS). Il feed verrà comunque mostrato internamente nella rete JELU o tramite GitHub Action.</div>`;
    return;
  }
  container.innerHTML = items.map(b => html`
    <a href="${b.link}" target="_blank" class="block p-3 border rounded-lg hover:bg-emerald-50/40 transition">
      <div class="text-sm text-emerald-700 font-medium">${b.title}</div>
      <div class="text-xs text-slate-500 mt-1">${b.date || ''}</div>
    </a>
  `).join('');
}
