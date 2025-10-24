// app.js — glue everything together
import { fmt, html, normalize } from './utils.js';
import { fetchBills, renderBills } from './rss.js';
import { getSenators, buildFilters } from './senateApi.js';

const lastUpdatedEl = document.getElementById('lastUpdated');
lastUpdatedEl.textContent = fmt.format(new Date());

(async function init() {
  // Bills
  const bills = await fetchBills(15);
  renderBills(bills);

  // Senators
  const rows = await getSenators();
  hydrateFilters(rows);
  renderSenators(rows);

  // Handlers
  document.getElementById('search').addEventListener('input', () => renderSenators(rows));
  document.getElementById('groupFilter').addEventListener('change', () => renderSenators(rows));
  document.getElementById('regionFilter').addEventListener('change', () => renderSenators(rows));

  // Modal close
  document.getElementById('modalClose').onclick = () => closeModal();
  document.getElementById('modal').onclick = (e) => { if (e.target.id === 'modal') closeModal(); };
})();

function hydrateFilters(rows) {
  const { groups, regions } = buildFilters(rows);
  const gf = document.getElementById('groupFilter');
  const rf = document.getElementById('regionFilter');
  gf.innerHTML = '<option value="">Tutti i gruppi</option>' + groups.map(g => `<option>${g}</option>`).join('');
  rf.innerHTML = '<option value="">Tutte le regioni</option>' + regions.map(r => `<option>${r}</option>`).join('');
}

function renderSenators(rows) {
  const q = normalize(document.getElementById('search').value);
  const g = document.getElementById('groupFilter').value;
  const r = document.getElementById('regionFilter').value;

  const filtered = rows.filter(s => {
    const hay = normalize(`${s.firstName} ${s.lastName} ${s.group} ${s.region}`);
    const okQ = !q || hay.includes(q);
    const okG = !g || s.group === g;
    const okR = !r || s.region === r;
    return okQ && okG && okR;
  });

  document.getElementById('senatorCount').textContent = `${filtered.length} risultati`;

  const grid = document.getElementById('senators');
  if (!filtered.length) {
    grid.innerHTML = `<div class="col-span-full text-sm text-slate-500">Nessun risultato. Prova a cambiare i filtri.</div>`;
    return;
  }

  grid.innerHTML = filtered.map(s => html`
    <button class="text-left p-4 border rounded-2xl hover:border-emerald-400 transition bg-white">
      <div class="flex items-center gap-3">
        <img src="${s.photo || 'https://upload.wikimedia.org/wikipedia/commons/8/89/Portrait_Placeholder.png'}" alt="" class="w-12 h-12 rounded-full object-cover border">
        <div class="flex-1">
          <div class="font-semibold">${s.firstName} ${s.lastName}</div>
          <div class="text-xs text-slate-500">${s.group || '—'}${s.region ? ' · ' + s.region : ''}</div>
        </div>
      </div>
      <div class="mt-3 flex gap-2 flex-wrap">
        ${s.group ? `<span class="chip bg-emerald-100 text-emerald-700">${s.group}</span>` : ''}
        ${s.region ? `<span class="chip bg-slate-100">${s.region}</span>` : ''}
      </div>
    </button>
  `).join('');

  // Bind click to open modal
  [...grid.children].forEach((card, i) => {
    card.addEventListener('click', () => openProfile(filtered[i]));
  });
}

function openProfile(s) {
  document.getElementById('modalTitle').textContent = `${s.firstName} ${s.lastName}`;
  document.getElementById('modalBody').innerHTML = html`
    <div class="flex items-start gap-4">
      <img src="${s.photo || 'https://upload.wikimedia.org/wikipedia/commons/8/89/Portrait_Placeholder.png'}" class="w-24 h-24 rounded-xl object-cover border" alt="">
      <div class="flex-1">
        <div class="text-sm"><span class="font-medium">Gruppo: </span>${s.group || '—'}</div>
        <div class="text-sm"><span class="font-medium">Regione elezione: </span>${s.region || '—'}</div>
        <div class="text-xs text-slate-500 mt-2">Fonte dati: dati.senato.it (SPARQL / snapshot)</div>
      </div>
    </div>
    <div class="mt-4 p-3 bg-emerald-50 rounded-lg text-sm">
      <div class="font-medium mb-1">“Cosa sostiene?” (presto)</div>
      <div class="text-slate-700">Roadmap: sintesi dei temi dagli interventi e dalle iniziative, heatmap delle votazioni, similitudine con il gruppo. Già predisposto a livello dati.</div>
    </div>
  `;
  document.getElementById('modal').classList.remove('hidden');
  document.getElementById('modal').classList.add('flex');
}

function closeModal() {
  document.getElementById('modal').classList.add('hidden');
  document.getElementById('modal').classList.remove('flex');
}
