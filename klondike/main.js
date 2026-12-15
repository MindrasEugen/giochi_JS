// Klondike: regole in klondike/funzioni.js, pagina comune in js/solitario-pagina.js, testi in klondike/testi.js.
SolitarioPagina.avvia({
    motore: Klondike,
    opzioni: valore => ({ pesca: Number(valore) || 1 }),
    dettaglio: s => Lingua.t('klondike.dettaglio', { pesca: s.pesca, mazzo: s.pile.mazzo.length, giri: s.giri })
});
