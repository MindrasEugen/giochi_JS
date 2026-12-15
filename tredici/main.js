// Le tredici: regole in tredici/funzioni.js, pagina comune in js/solitario-pagina.js, testi in tredici/testi.js.
SolitarioPagina.avvia({
    motore: Tredici,
    dettaglio: s => Lingua.t('tredici.dettaglio', { basi: Tredici.BASI.reduce((n, b) => n + s.pile[b].length, 0) })
});
