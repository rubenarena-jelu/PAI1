// senateApi.js — fetch senators from SPARQL endpoint or local snapshot
import { normalize, unique } from './utils.js';

const SPARQL_ENDPOINT = 'https://dati.senato.it/sparql';

const SPARQL_QUERY = `
PREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
PREFIX osr: <http://dati.senato.it/osr/>
PREFIX foaf: <http://xmlns.com/foaf/0.1/>
PREFIX ocd: <http://dati.camera.it/ocd/>

SELECT ?sen ?first ?last ?depiction ?regioneLabel ?gruppoLabel WHERE {
  ?sen a osr:Senatore ;
       foaf:firstName ?first ;
       foaf:lastName ?last .
  OPTIONAL { ?sen foaf:depiction ?depiction . }

  # Join to current mandate (with open-ended end date) to get region and group label
  OPTIONAL {
    ?sen osr:mandato ?mandato .
    OPTIONAL {
      ?mandato osr:regioneElezione ?regione .
      ?regione osr:titolo ?regioneLabel .
    }
    OPTIONAL {
      ?mandato ocd:gruppoParlamentare ?grp .
      ?grp osr:denominazione ?den .
      ?den osr:titolo ?gruppoLabel .
    }
  }
} ORDER BY ?last ?first
`;

async function fetchSPARQL() {
  const url = SPARQL_ENDPOINT + '?format=application%2Fsparql-results%2Bjson&query=' + encodeURIComponent(SPARQL_QUERY);
  const res = await fetch(url, { headers: { 'Accept': 'application/sparql-results+json' } });
  if (!res.ok) throw new Error('SPARQL HTTP ' + res.status);
  const data = await res.json();
  const rows = data.results.bindings.map(b => ({
    uri: b.sen?.value,
    firstName: b.first?.value,
    lastName: b.last?.value,
    group: b.gruppoLabel?.value || '',
    region: b.regioneLabel?.value || '',
    photo: b.depiction?.value || ''
  }));
  // Deduplicate by (first+last) in case of multiple mandates
  const seen = new Set();
  return rows.filter(r => {
    const k = normalize(r.firstName + ' ' + r.lastName);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

async function fetchLocal() {
  const res = await fetch('./data/senators.sample.json');
  if (!res.ok) return [];
  return res.json();
}

export async function getSenators() {
  try {
    const rows = await fetchSPARQL();
    return rows;
  } catch (e) {
    console.warn('SPARQL fetch failed (likely CORS). Falling back to local snapshot.', e);
    return await fetchLocal();
  }
}

export function buildFilters(rows) {
  const groups = unique(rows.map(r => r.group).filter(Boolean)).sort();
  const regions = unique(rows.map(r => r.region).filter(Boolean)).sort();
  return { groups, regions };
}
