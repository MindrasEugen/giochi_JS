// Spider: regole in spider/funzioni.js, pagina comune in js/solitario-pagina.js, testi in spider/testi.js.
SolitarioPagina.avvia({
    motore: Spider,
    opzioni: valore => ({ semi: Number(valore) || 1 }),
    dettaglio: s => Lingua.t('spider.dettaglio', { fatte: s.pile.fatte.length / 13, resto: s.pile.mazzo.length / 10 }),
    // L'errore del motore resta in italiano (lo controllano i test): la pagina lo traduce
    errori: { 'Prima di distribuire riempi le colonne vuote.': 'spider.colonneVuote' }
});
