// Yukon: regole in yukon/funzioni.js, pagina comune in js/solitario-pagina.js, testi in yukon/testi.js.
SolitarioPagina.avvia({
    motore: Yukon,
    dettaglio: s => Lingua.t('yukon.dettaglio', { basi: Yukon.BASI.reduce((n, b) => n + s.pile[b].length, 0) })
});
