// Conteggio anonimo: invia al sito solo «cosa è successo» (per esempio «aperta una fattura XML»),
// mai il contenuto o il nome dei file. Niente cookie. Funziona solo sul sito pubblicato:
// in locale, nei test e nell'anteprima non parte nulla.
(function () {
  'use strict';
  var attivo = location.hostname === 'leggi-fattura.pages.dev' && self.LEGGI_FATTURA_ANTEPRIMA !== true;

  function invia(dati) {
    if (!attivo || !navigator.sendBeacon) return;
    try {
      navigator.sendBeacon('/api/conta', JSON.stringify(dati));
    } catch (e) {
      /* un conteggio perso non importa */
    }
  }

  self.LF_CONTA = function (evento, dettaglio) {
    invia({ e: evento, d: dettaglio || '' });
  };
  self.LF_CONTA_APERTURE = function (conteggi) {
    invia({ e: 'apertura', c: conteggi });
  };

  // Una visita per pagina: percorso, sito di provenienza (solo il nome, es. google.com), tipo di schermo.
  var provenienza = '';
  try {
    if (document.referrer) {
      var h = new URL(document.referrer).hostname.replace(/^www\./, '');
      if (h && h !== location.hostname) provenienza = h;
    }
  } catch (e) {
    /* nulla */
  }
  var percorso = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/') || '/';
  invia({ e: 'visita', d: percorso, r: provenienza, m: window.innerWidth < 768 ? 'telefono' : 'computer' });
})();
