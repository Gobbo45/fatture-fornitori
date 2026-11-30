// Restituisce i conteggi giornalieri al programma «Statistiche Leggi Fattura» sul NAS.
// Serve l'intestazione  Authorization: Bearer <STAT_TOKEN>  (segreto del progetto Pages).
// Parametri facoltativi: ?da=AAAA-MM-GG&a=AAAA-MM-GG (predefinito: ultimi 120 giorni).

const json = (dati, stato) =>
  new Response(JSON.stringify(dati), {
    status: stato || 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });

function uguali(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

const data = (s) => (/^\d{4}-\d{2}-\d{2}$/.test(s || '') ? s : '');

// Il segreto incollato a mano può avere spazi o virgolette intorno: si tolgono.
const ripulito = (s) => String(s || '').trim().replace(/^["']+|["']+$/g, '').trim();

export async function onRequestGet({ request, env }) {
  const segreto = ripulito(env.STAT_TOKEN);
  if (segreto.length < 20) return json({ errore: 'token non configurato' }, 503);
  const auth = request.headers.get('Authorization') || '';
  const dato = auth.startsWith('Bearer ') ? ripulito(auth.slice(7)) : '';
  if (!uguali(dato, segreto)) return json({ errore: 'non autorizzato' }, 401);
  if (!env.DB) return json({ errore: 'database non collegato' }, 503);

  const url = new URL(request.url);
  const a = data(url.searchParams.get('a')) || new Date().toISOString().slice(0, 10);
  const da = data(url.searchParams.get('da')) || new Date(Date.now() - 120 * 86400000).toISOString().slice(0, 10);
  try {
    const r = await env.DB.prepare(
      'SELECT giorno, evento, dettaglio, n FROM conteggi WHERE giorno BETWEEN ?1 AND ?2 ORDER BY giorno'
    )
      .bind(da, a)
      .all();
    return json({ da, a, righe: r.results || [] });
  } catch (e) {
    if (/no such table/i.test(String(e && e.message))) return json({ da, a, righe: [] });
    return json({ errore: 'lettura non riuscita' }, 500);
  }
}
