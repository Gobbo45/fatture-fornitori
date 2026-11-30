// Genera le pagine di guida in site/ e la mappa del sito.
// Uso:  node tools/genera-guide.cjs
// Le guide sono pagine statiche: dopo ogni modifica a questo file va rilanciato
// e i file generati vanno salvati insieme. Se cambia il dominio basta cambiare BASE.
const fs = require('fs');
const path = require('path');

const BASE = 'https://leggi-fattura.pages.dev/';
const OGGI = new Date().toISOString().slice(0, 10);
const SITO = path.join(__dirname, '..', 'site');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function tabella(intestazioni, righe) {
  return (
    '<div class="scorri"><table class="tabella"><thead><tr>' +
    intestazioni.map((t) => '<th scope="col">' + esc(t) + '</th>').join('') +
    '</tr></thead><tbody>' +
    righe.map((r) => '<tr><td><span class="sigla mono">' + esc(r[0]) + '</span></td><td>' + esc(r[1]) + '</td></tr>').join('') +
    '</tbody></table></div>'
  );
}

const TD = [
  ['TD01', 'Fattura'], ['TD02', 'Acconto o anticipo su fattura'], ['TD03', 'Acconto o anticipo su parcella'],
  ['TD04', 'Nota di credito'], ['TD05', 'Nota di debito'], ['TD06', 'Parcella'],
  ['TD07', 'Fattura semplificata'], ['TD08', 'Nota di credito semplificata'], ['TD09', 'Nota di debito semplificata'],
  ['TD16', 'Integrazione fattura per inversione contabile interna'],
  ['TD17', 'Integrazione o autofattura per acquisto di servizi dall’estero'],
  ['TD18', 'Integrazione per acquisto di beni intracomunitari'],
  ['TD19', 'Integrazione o autofattura per acquisto di beni da soggetto non residente'],
  ['TD20', 'Autofattura per regolarizzazione e integrazione delle fatture'],
  ['TD21', 'Autofattura per splafonamento'], ['TD22', 'Estrazione di beni da deposito IVA'],
  ['TD23', 'Estrazione di beni da deposito IVA con versamento dell’IVA'],
  ['TD24', 'Fattura differita'], ['TD25', 'Fattura differita (triangolazione interna)'],
  ['TD26', 'Cessione di beni ammortizzabili e passaggi interni'],
  ['TD27', 'Fattura per autoconsumo o cessioni gratuite senza rivalsa'],
  ['TD28', 'Acquisti da San Marino con IVA (fattura cartacea)'],
  ['TD29', 'Comunicazione per omessa o irregolare fatturazione']
];
const RF = [
  ['RF01', 'Ordinario'], ['RF02', 'Contribuenti minimi'], ['RF04', 'Agricoltura, attività connesse e pesca'],
  ['RF11', 'Agenzie di viaggi e turismo'], ['RF12', 'Agriturismo'],
  ['RF14', 'Rivendita di beni usati, oggetti d’arte, antiquariato o da collezione'],
  ['RF16', 'IVA per cassa verso la pubblica amministrazione'], ['RF17', 'IVA per cassa'],
  ['RF18', 'Altro'], ['RF19', 'Regime forfettario'], ['RF20', 'Regime transfrontaliero di franchigia IVA']
];
const NAT = [
  ['N1', 'Escluse dalla base imponibile'], ['N2.1', 'Non soggette a IVA per mancanza del requisito di territorialità'],
  ['N2.2', 'Non soggette, altri casi'], ['N3.1', 'Non imponibili, esportazioni'],
  ['N3.2', 'Non imponibili, cessioni intracomunitarie'], ['N3.3', 'Non imponibili, cessioni verso San Marino'],
  ['N3.4', 'Non imponibili, operazioni assimilate alle esportazioni'],
  ['N3.5', 'Non imponibili, a seguito di dichiarazioni d’intento'],
  ['N3.6', 'Non imponibili, altre operazioni che non concorrono al plafond'],
  ['N4', 'Esenti'], ['N5', 'Regime del margine, IVA non esposta in fattura'],
  ['N6.1', 'Inversione contabile, rottami e altri materiali di recupero'], ['N6.2', 'Inversione contabile, oro e argento'],
  ['N6.3', 'Inversione contabile, subappalto nel settore edile'], ['N6.4', 'Inversione contabile, cessione di fabbricati'],
  ['N6.5', 'Inversione contabile, telefoni cellulari'], ['N6.6', 'Inversione contabile, prodotti elettronici'],
  ['N6.7', 'Inversione contabile, prestazioni del comparto edile e settori connessi'],
  ['N6.8', 'Inversione contabile, settore energetico'], ['N6.9', 'Inversione contabile, altri casi'],
  ['N7', 'IVA assolta in altro Stato UE']
];
const MP = [
  ['MP01', 'Contanti'], ['MP02', 'Assegno'], ['MP03', 'Assegno circolare'], ['MP04', 'Contanti presso Tesoreria'],
  ['MP05', 'Bonifico'], ['MP06', 'Vaglia cambiario'], ['MP07', 'Bollettino bancario'], ['MP08', 'Carta di pagamento'],
  ['MP09', 'RID'], ['MP10', 'RID utenze'], ['MP11', 'RID veloce'], ['MP12', 'RIBA'], ['MP13', 'MAV'],
  ['MP14', 'Quietanza erario'], ['MP15', 'Giroconto su conti di contabilità speciale'],
  ['MP16', 'Domiciliazione bancaria'], ['MP17', 'Domiciliazione postale'],
  ['MP18', 'Bollettino di conto corrente postale'], ['MP19', 'SEPA Direct Debit'],
  ['MP20', 'SEPA Direct Debit CORE'], ['MP21', 'SEPA Direct Debit B2B'],
  ['MP22', 'Trattenuta su somme già riscosse'], ['MP23', 'PagoPA']
];
const RICEVUTE = [
  ['RC', 'Ricevuta di consegna: la fattura è arrivata al destinatario'],
  ['NS', 'Notifica di scarto: la fattura non ha superato i controlli e non risulta emessa'],
  ['MC', 'Notifica di mancata consegna: la fattura è valida ma non è stato possibile recapitarla'],
  ['NE', 'Notifica di esito: la pubblica amministrazione ha accettato o rifiutato la fattura'],
  ['DT', 'Notifica di decorrenza dei termini: la pubblica amministrazione non ha risposto entro 15 giorni'],
  ['AT', 'Attestazione di avvenuta trasmissione con impossibilità di recapito (pubblica amministrazione)'],
  ['MT', 'File dei metadati: accompagna la fattura consegnata al destinatario']
];

const GUIDE = [
  {
    slug: 'come-aprire-fattura-elettronica-xml',
    titolo: 'Come aprire una fattura elettronica XML',
    breve: 'Aprire una fattura XML',
    descrizione: 'Hai ricevuto una fattura elettronica in formato XML e vedi solo codice? Ecco come aprirla e leggerla in chiaro, gratis e senza installare programmi.',
    sommario: 'Il file XML di una fattura elettronica è scritto per i programmi, non per le persone. Ecco tre modi per leggerlo come un documento normale.',
    corpo: `
<h2>Perché il file sembra illeggibile</h2>
<p>La fattura elettronica italiana è un file XML: un elenco di dati ordinati (fornitore, righe, IVA, scadenze) pensato per essere letto dai programmi di contabilità e dal Sistema di Interscambio (SdI). Se lo apri con il blocco note o con il browser vedi sigle e parentesi angolari, non una fattura.</p>
<p>Di solito il file ha un nome come <code>IT01234567890_00001.xml</code>: il codice del paese, la partita IVA o il codice fiscale di chi lo ha trasmesso e un progressivo.</p>

<h2>1. Aprirla qui, nel browser</h2>
<ol>
  <li>Vai alla <a href="./">pagina principale di Leggi Fattura</a>.</li>
  <li>Trascina il file XML nel riquadro, oppure premi «Scegli i file».</li>
  <li>La fattura compare subito come un documento: fornitore, cliente, righe, riepilogo IVA, totale e scadenze di pagamento con l'IBAN.</li>
</ol>
<p>Il file viene letto dal tuo browser e non viene caricato su internet. Funziona anche con più file insieme e con gli archivi ZIP.</p>

<h2>2. Dal portale dell'Agenzia delle Entrate</h2>
<p>Nel portale «Fatture e Corrispettivi» dell'Agenzia delle Entrate puoi consultare le fatture emesse e ricevute. Serve l'accesso con SPID, CIE o CNS. È comodo per ritrovare una fattura, meno per leggere un file che hai già sul computer.</p>

<h2>3. Con il tuo programma di fatturazione</h2>
<p>Quasi tutti i programmi di fatturazione e i gestionali importano i file XML. Se la fattura ti serve in contabilità questa è la strada giusta; se vuoi solo leggerla, stamparla o controllare una scadenza basta un visualizzatore.</p>

<h2>Quali formati si aprono</h2>
<ul>
  <li><b>FPR12</b>: fatture tra privati (aziende, professionisti, consumatori).</li>
  <li><b>FPA12</b>: fatture verso la pubblica amministrazione.</li>
  <li><b>FSM10</b>: fatture semplificate.</li>
</ul>
<p>Se il file finisce in <code>.xml.p7m</code> è firmato digitalmente: leggi <a href="come-aprire-file-p7m">come aprire un file P7M</a>.</p>`
  },
  {
    slug: 'come-aprire-file-p7m',
    titolo: 'Come aprire un file P7M',
    breve: 'Aprire un file P7M',
    descrizione: 'Cos’è un file .p7m, perché non si apre con un doppio clic e come leggere la fattura o il documento che contiene, gratis e nel browser.',
    sommario: 'Un file P7M è una busta firmata digitalmente. Dentro c’è il documento vero: basta aprire la busta.',
    corpo: `
<h2>Cos'è un file P7M</h2>
<p>È un documento firmato digitalmente. Il file originale, per esempio una fattura XML o un PDF, viene chiuso in una «busta» insieme alla firma e al certificato di chi ha firmato. Il nome di solito conserva l'estensione originale: <code>fattura.xml.p7m</code>, <code>contratto.pdf.p7m</code>.</p>
<p>Il computer non sa cosa farne con un doppio clic perché prima bisogna estrarre il contenuto dalla busta.</p>

<h2>Quando si incontra</h2>
<ul>
  <li>Le fatture elettroniche verso la <b>pubblica amministrazione</b> devono essere firmate, quindi arrivano quasi sempre in P7M.</li>
  <li>Tra privati la firma è facoltativa, ma molti programmi la applicano comunque.</li>
  <li>Contratti, visure, atti e documenti inviati via PEC sono spesso firmati in questo formato.</li>
</ul>

<h2>Aprirlo qui, senza installare nulla</h2>
<ol>
  <li>Apri la <a href="./">pagina principale di Leggi Fattura</a>.</li>
  <li>Trascina il file <code>.p7m</code> nel riquadro o premi «Scegli i file».</li>
  <li>Se dentro c'è una fattura la vedi subito in chiaro. Se c'è un PDF o un altro documento puoi scaricarlo.</li>
</ol>
<p>La pagina mostra anche chi ha firmato e quando. Il file resta sul tuo dispositivo: non viene caricato su internet.</p>

<h2>Leggere non è verificare</h2>
<p>Leggi Fattura apre la busta e mostra il contenuto e i firmatari, ma <b>non verifica la validità della firma</b> né del certificato. Se ti serve una verifica con valore legale usa uno dei programmi gratuiti messi a disposizione dai certificatori accreditati che rilasciano le firme digitali.</p>

<h2>Se il file non si apre</h2>
<ul>
  <li>Controlla che il download sia completo: un P7M troncato non si può leggere.</li>
  <li>Alcuni programmi di posta rinominano l'allegato: l'estensione deve restare <code>.p7m</code>.</li>
  <li>Se l'allegato si chiama <code>smime.p7m</code> è una email firmata o cifrata, non un documento: va aperta con il programma di posta.</li>
</ul>`
  },
  {
    slug: 'fattura-elettronica-xml-in-pdf',
    titolo: 'Come trasformare una fattura elettronica XML in PDF',
    breve: 'Da XML a PDF',
    descrizione: 'Come salvare in PDF una fattura elettronica XML o P7M per stamparla, archiviarla o inviarla, gratis e senza caricare il file su internet.',
    sommario: 'Per stampare una fattura elettronica o mandarla a qualcuno serve un PDF leggibile. Si ottiene in tre passaggi.',
    corpo: `
<h2>I passaggi</h2>
<ol>
  <li>Apri la <a href="./">pagina principale di Leggi Fattura</a> e trascina il file XML o P7M nel riquadro.</li>
  <li>Premi <b>«Stampa o salva PDF»</b>.</li>
  <li>Nella finestra di stampa scegli come stampante <b>«Salva come PDF»</b> (su alcuni computer si chiama «Microsoft Print to PDF» o «Salva in PDF») e conferma.</li>
</ol>
<p>Nel PDF finisce solo la fattura, impaginata su foglio A4: intestazioni, pulsanti e il resto della pagina non vengono stampati.</p>

<h2>Più fatture insieme</h2>
<p>Puoi aprire più file o un archivio ZIP. La pagina mostra l'elenco: scegli una fattura e stampala, poi passa alla successiva. Ogni PDF contiene un documento.</p>

<h2>Il PDF ha valore fiscale?</h2>
<p>No. È una <b>copia di cortesia</b>: comoda da leggere, stampare e archiviare. Il documento valido ai fini fiscali resta il file XML trasmesso attraverso il Sistema di Interscambio, che va conservato secondo le regole della conservazione digitale. Per questi obblighi chiedi al tuo commercialista.</p>

<h2>Perché non caricarla su un convertitore online</h2>
<p>Una fattura contiene dati riservati: prezzi, clienti, IBAN. Molti convertitori ricevono il file sui propri server. Qui la conversione avviene nel tuo browser: puoi verificarlo aprendo la pagina, staccando la connessione e caricando poi il file. Funziona lo stesso.</p>`
  },
  {
    slug: 'fattura-elettronica-in-excel',
    titolo: 'Come portare le fatture elettroniche in Excel',
    breve: 'Fatture in Excel',
    descrizione: 'Come esportare in Excel una o molte fatture elettroniche XML: elenco delle fatture, righe con prezzi e quantità, scadenze di pagamento con IBAN.',
    sommario: 'Con un foglio di calcolo le fatture si possono sommare, filtrare e confrontare. Ecco come passare dai file XML a Excel.',
    corpo: `
<h2>I passaggi</h2>
<ol>
  <li>Apri la <a href="./">pagina principale di Leggi Fattura</a>.</li>
  <li>Trascina nel riquadro le fatture: file XML, P7M firmati oppure un archivio ZIP che ne contiene molte.</li>
  <li>Premi <b>«Scarica Excel»</b>.</li>
</ol>

<h2>Cosa c'è nel file</h2>
<ul>
  <li><b>Fatture</b>: una riga per documento, con fornitore, numero, data, totali e scadenze.</li>
  <li><b>Righe</b>: tutte le righe di tutte le fatture, con codici articolo, descrizione, quantità e prezzi.</li>
  <li><b>Scadenze</b>: le scadenze di pagamento con importo e IBAN.</li>
</ul>
<p>Importi e date sono numeri e date veri, non testo: puoi fare subito somme, filtri e tabelle pivot.</p>

<h2>A cosa serve</h2>
<ul>
  <li>Controllare quanto hai speso con un fornitore in un periodo.</li>
  <li>Confrontare il prezzo dello stesso articolo tra fatture diverse.</li>
  <li>Preparare uno scadenzario dei pagamenti.</li>
  <li>Passare i dati al commercialista o a un altro programma.</li>
</ul>

<h2>Solo le righe di una fattura</h2>
<p>Se ti servono soltanto le righe del documento che stai guardando, premi <b>«Copia righe»</b> e incollale in Excel, LibreOffice o Fogli Google: finiscono già divise in colonne.</p>

<h2>I dati restano tuoi</h2>
<p>Il file Excel viene creato dal tuo browser. Le fatture non vengono inviate a nessun server.</p>`
  },
  {
    slug: 'codici-fattura-elettronica',
    titolo: 'Codici della fattura elettronica: TD, RF, MP e natura IVA',
    breve: 'Codici TD, RF, MP, N',
    descrizione: 'Cosa significano i codici della fattura elettronica: tipo documento (TD01, TD04, TD24), regime fiscale (RF01, RF19), natura IVA (N2.2, N6.7) e modalità di pagamento (MP05, MP12).',
    sommario: 'Nella fattura elettronica molte informazioni sono scritte in sigla. Queste tabelle riportano il significato dei codici più usati.',
    corpo: `
<p>I codici sono definiti dalle specifiche tecniche della fattura elettronica pubblicate dall'Agenzia delle Entrate. <a href="./">Leggi Fattura</a> li traduce da solo: accanto a ogni sigla scrive il significato.</p>

<h2>Tipo documento (TD)</h2>
<p>Dice che cos'è il documento: una fattura, una nota di credito, un'autofattura.</p>
${tabella(['Codice', 'Significato'], TD)}

<h2>Regime fiscale (RF)</h2>
<p>Indica il regime fiscale di chi emette la fattura. I più frequenti sono RF01 (ordinario) e RF19 (forfettario).</p>
${tabella(['Codice', 'Significato'], RF)}

<h2>Natura dell'operazione (N)</h2>
<p>Compare quando su una riga non c'è IVA e spiega il motivo. Per esempio, le fatture dei forfettari usano di solito N2.2, il reverse charge in edilizia N6.3 o N6.7.</p>
${tabella(['Codice', 'Significato'], NAT)}

<h2>Modalità di pagamento (MP)</h2>
<p>Indica come va pagata la fattura. MP05 è il bonifico, MP12 la ricevuta bancaria.</p>
${tabella(['Codice', 'Significato'], MP)}

<h2>Altri codici che puoi incontrare</h2>
<ul>
  <li><b>TP01, TP02, TP03</b>: condizioni di pagamento (a rate, completo, anticipo).</li>
  <li><b>I, D, S</b>: esigibilità dell'IVA (immediata, differita, scissione dei pagamenti).</li>
  <li><b>RT01–RT06</b>: tipo di ritenuta.</li>
  <li><b>TC01–TC22</b>: cassa previdenziale del professionista.</li>
</ul>
<p>Queste tabelle sono un aiuto alla lettura. Per scegliere il codice giusto quando emetti una fattura fai riferimento alle specifiche ufficiali o al tuo commercialista.</p>`
  },
  {
    slug: 'ricevute-sdi-consegna-scarto',
    titolo: 'Ricevute del Sistema di Interscambio: consegna, scarto e mancata consegna',
    breve: 'Ricevute SdI',
    descrizione: 'Come leggere le ricevute del Sistema di Interscambio (SdI): ricevuta di consegna, notifica di scarto, mancata consegna. Cosa significano le sigle RC, NS, MC e cosa fare.',
    sommario: 'Dopo l’invio di una fattura il Sistema di Interscambio risponde con un file XML. Ecco come capire cosa dice.',
    corpo: `
<h2>Cosa sono</h2>
<p>Quando una fattura elettronica viene trasmessa, il Sistema di Interscambio (SdI) la controlla e risponde con una ricevuta. È un piccolo file XML il cui nome contiene una sigla di due lettere, per esempio <code>IT01234567890_00001_RC_001.xml</code>.</p>

<h2>Le sigle</h2>
${tabella(['Sigla', 'Significato'], RICEVUTE)}

<h2>Come leggerle</h2>
<p>Trascina il file della ricevuta nella <a href="./">pagina principale di Leggi Fattura</a>: vedi in chiaro il tipo di ricevuta, la fattura a cui si riferisce, le date e, in caso di scarto, gli errori segnalati.</p>

<h2>Notifica di scarto: cosa vuol dire</h2>
<p>La fattura non ha superato i controlli del SdI, per esempio per una partita IVA inesistente, un totale che non torna o un file già inviato. Una fattura scartata <b>si considera non emessa</b>: va corretta e trasmessa di nuovo. L'Agenzia delle Entrate indica di farlo entro cinque giorni dalla notifica di scarto.</p>

<h2>Mancata consegna: cosa vuol dire</h2>
<p>La fattura è corretta e risulta emessa, ma il SdI non è riuscito a recapitarla all'indirizzo telematico del cliente. Il cliente la trova comunque nella propria area riservata del portale «Fatture e Corrispettivi». Chi ha emesso la fattura deve avvisarlo, per esempio mandandogli una copia.</p>

<h2>Fatture alla pubblica amministrazione</h2>
<p>Qui l'ente ha quindici giorni per accettare o rifiutare la fattura (notifica di esito). Se non risponde arriva la notifica di decorrenza dei termini: non è un rifiuto, significa solo che il tempo per rispondere è trascorso.</p>

<p>Queste indicazioni sono generali. Per i casi dubbi e per le scadenze fiscali chiedi al tuo commercialista.</p>`
  }
];

const TESTATA = `<header class="testata">
  <div class="contenitore testata-riga">
    <a class="marchio" href="./">
      <svg class="marchio-segno" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#1f4fd6"/><path d="M20 12h17l9 9v31H20z" fill="#ffffff"/><path d="M37 12v9h9" fill="#c9d6fb"/><path d="M26 31h14M26 38h14M26 45h8" stroke="#1f4fd6" stroke-width="3" stroke-linecap="round"/></svg>
      <span class="marchio-nome">Leggi Fattura</span>
      <span class="marchio-sigla">XML · P7M · ZIP</span>
    </a>
    <nav class="navigazione" aria-label="Sezioni del sito">
      <a href="./#guide">Guide</a>
      <a href="./#domande">Domande frequenti</a>
      <a href="./#privacy">Privacy</a>
    </nav>
  </div>
</header>`;

const PIEDE = `<footer class="piede">
  <div class="contenitore piede-riga">
    <p class="piede-condividi">Ti è stato utile? <button type="button" class="pulsante-mini" data-condividi>Condividi Leggi Fattura</button></p>
    <p class="piede-contatto">Hai trovato una fattura che non si legge bene o hai un suggerimento? Scrivi a <a href="mailto:leggi.fattura@gmail.com">leggi.fattura@gmail.com</a></p>
    <p>Leggi Fattura è uno strumento gratuito e indipendente, non collegato all'Agenzia delle Entrate né al Sistema di Interscambio.</p>
    <p>Caratteri tipografici IBM Plex, con licenza SIL Open Font License.</p>
  </div>
</footer>`;

function pagina(g) {
  const altre = GUIDE.filter((x) => x.slug !== g.slug)
    .map((x) => '<li><a href="' + x.slug + '">' + esc(x.titolo) + '</a></li>')
    .join('\n          ');
  const dati = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: g.titolo,
    description: g.descrizione,
    inLanguage: 'it',
    dateModified: OGGI,
    mainEntityOfPage: BASE + g.slug,
    publisher: { '@type': 'Organization', name: 'Leggi Fattura' }
  };
  return `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(g.titolo)} · Leggi Fattura</title>
<meta name="description" content="${esc(g.descrizione)}">
<meta name="color-scheme" content="light dark">
<meta name="referrer" content="no-referrer">
<meta property="og:title" content="${esc(g.titolo)}">
<meta property="og:description" content="${esc(g.descrizione)}">
<meta property="og:type" content="article">
<meta property="og:locale" content="it_IT">
<link rel="canonical" href="${BASE}${g.slug}">
<link rel="icon" href="assets/icona.svg" type="image/svg+xml">
<link rel="stylesheet" href="assets/stile.css">
<script type="application/ld+json">${JSON.stringify(dati).replace(/</g, '\\u003c')}</script>
</head>
<body>
${TESTATA}

<main id="contenuto">
  <article class="guida">
    <div class="contenitore stretto">
      <p class="briciole"><a href="./">Leggi Fattura</a> › <a href="./#guide">Guide</a></p>
      <h1>${esc(g.titolo)}</h1>
      <p class="sommario">${esc(g.sommario)}</p>
      <div class="guida-testo">${g.corpo}
      </div>
      <div class="invito">
        <div>
          <p class="invito-titolo">Apri subito la tua fattura</p>
          <p>Gratis, senza registrazione. I file restano sul tuo dispositivo.</p>
        </div>
        <a class="pulsante pulsante-primario" href="./">Apri una fattura</a>
      </div>
      <nav class="altre-guide" aria-label="Altre guide">
        <h2>Altre guide</h2>
        <ul>
          ${altre}
        </ul>
      </nav>
    </div>
  </article>
</main>

${PIEDE}

<script src="assets/conta.js"></script>
<script src="assets/condividi.js"></script>
</body>
</html>
`;
}

for (const g of GUIDE) {
  fs.writeFileSync(path.join(SITO, g.slug + '.html'), pagina(g));
}

const indirizzi = [''].concat(GUIDE.map((g) => g.slug));
fs.writeFileSync(
  path.join(SITO, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    indirizzi.map((u) => '  <url>\n    <loc>' + BASE + u + '</loc>\n    <lastmod>' + OGGI + '</lastmod>\n  </url>\n').join('') +
    '</urlset>\n'
);

// Elenco delle guide da incollare nella pagina principale (tra i due segnaposto).
const schede = GUIDE.map((g) => '        <li><a class="guida-scheda" href="' + g.slug + '"><b>' + esc(g.titolo) + '</b><span>' + esc(g.sommario) + '</span></a></li>').join('\n');
const indice = path.join(SITO, 'index.html');
const html = fs.readFileSync(indice, 'utf8');
const nuovo = html.replace(/(<!-- guide:inizio -->)[\s\S]*?(<!-- guide:fine -->)/, '$1\n' + schede + '\n        $2');
if (nuovo !== html) fs.writeFileSync(indice, nuovo);
console.log(GUIDE.length + ' guide scritte, mappa del sito aggiornata' + (/guide:inizio/.test(html) ? ', elenco nella pagina principale aggiornato' : ''));
