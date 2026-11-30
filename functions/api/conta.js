// Conteggio anonimo delle visite e dell'uso di Leggi Fattura.
// Riceve solo il tipo di evento e un dettaglio corto (per esempio «apertura» / «fattura-xml»):
// mai il contenuto o il nome dei file. Non salva indirizzi IP né usa cookie.
// Dal servizio che ospita il sito ricava solo il paese della visita.
// Archivio: database D1 collegato al progetto Pages con il nome «DB».

const EVENTI = new Set(['visita', 'apertura', 'stampa', 'excel', 'copia', 'xml', 'condividi']);
const CREA =
  'CREATE TABLE IF NOT EXISTS conteggi (giorno TEXT NOT NULL, evento TEXT NOT NULL, dettaglio TEXT NOT NULL, ' +
  'n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (giorno, evento, dettaglio))';
const SOMMA =
  'INSERT INTO conteggi (giorno, evento, dettaglio, n) VALUES (?1, ?2, ?3, ?4) ' +
  'ON CONFLICT(giorno, evento, dettaglio) DO UPDATE SET n = n + excluded.n';

let tabellaPronta = false;

const pulito = (v, re, max) => {
  const s = String(v == null ? '' : v).toLowerCase().slice(0, max);
  return re.test(s) ? s : '';
};

function oggiRoma() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Rome' }).format(new Date());
}

const vuota = () => new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });

export async function onRequestPost({ request, env }) {
  try {
    const origine = request.headers.get('Origin');
    if (origine && origine !== new URL(request.url).origin) return vuota();
    if (!env.DB) return vuota();

    const testo = (await request.text()).slice(0, 2000);
    const m = JSON.parse(testo);
    const evento = String(m.e || '');
    if (!EVENTI.has(evento)) return vuota();

    const giorno = oggiRoma();
    const voci = [];
    const aggiungi = (ev, det, n) => {
      if (det && n > 0) voci.push([ev, det, Math.min(Math.floor(n), 500)]);
    };

    if (evento === 'visita') {
      const percorso = pulito(m.d, /^\/[a-z0-9-]{0,80}$/, 81);
      if (!percorso) return vuota();
      aggiungi('visita', percorso, 1);
      aggiungi('provenienza', pulito(m.r, /^[a-z0-9.-]{1,80}$/, 80) || 'diretto', 1);
      aggiungi('dispositivo', m.m === 'telefono' ? 'telefono' : 'computer', 1);
      const paese = request.cf && request.cf.country ? pulito(request.cf.country, /^[a-z]{2}$/, 2) : '';
      aggiungi('paese', paese || 'sconosciuto', 1);
    } else if (evento === 'apertura') {
      const c = m.c && typeof m.c === 'object' ? m.c : {};
      Object.keys(c)
        .slice(0, 12)
        .forEach((k) => aggiungi('apertura', pulito(k, /^[a-z0-9-]{1,30}$/, 30), Number(c[k]) || 0));
    } else {
      aggiungi(evento, pulito(m.d, /^[a-z0-9-]{1,30}$/, 30) || 'si', 1);
    }
    if (!voci.length) return vuota();

    if (!tabellaPronta) {
      await env.DB.prepare(CREA).run();
      tabellaPronta = true;
    }
    await env.DB.batch(voci.map((v) => env.DB.prepare(SOMMA).bind(giorno, v[0], v[1], v[2])));
  } catch (e) {
    // Un conteggio perso non deve mai disturbare chi usa il sito.
  }
  return vuota();
}
