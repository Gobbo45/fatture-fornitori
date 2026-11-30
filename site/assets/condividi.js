// Pulsante «Condividi»: usa la condivisione del dispositivo se c'è, altrimenti copia il link.
// Non invia nulla in rete: passa solo l'indirizzo del sito al sistema o agli appunti.
(function () {
  'use strict';
  var DATI = {
    title: 'Leggi Fattura',
    text: 'Apri e leggi le fatture elettroniche XML e P7M nel browser, senza caricarle su internet.',
    url: 'https://leggi-fattura.pages.dev/'
  };

  function copia(pulsante) {
    var fatto = function () {
      pulsante.textContent = 'Link copiato';
    };
    var manuale = function () {
      pulsante.textContent = DATI.url;
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(DATI.url).then(fatto, manuale);
    } else {
      manuale();
    }
  }

  var pulsanti = document.querySelectorAll('[data-condividi]');
  for (var i = 0; i < pulsanti.length; i++) {
    pulsanti[i].addEventListener('click', function (e) {
      var pulsante = e.currentTarget;
      if (self.LF_CONTA) self.LF_CONTA('condividi', navigator.share ? 'sistema' : 'link');
      if (navigator.share) {
        navigator.share(DATI).catch(function (errore) {
          if (!errore || errore.name !== 'AbortError') copia(pulsante);
        });
      } else {
        copia(pulsante);
      }
    });
  }
})();
