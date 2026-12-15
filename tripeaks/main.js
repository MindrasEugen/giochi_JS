// TriPeaks: regole in tripeaks/funzioni.js, pagina comune in js/solitario-pagina.js, testi in tripeaks/testi.js.
SolitarioPagina.avvia({
    motore: TriPeaks,
    dettaglio: s => Lingua.t('tripeaks.dettaglio', { picchi: TriPeaks.rimaste(s), mazzo: s.pile.mazzo.length, serie: s.migliorSerie }),
    punteggio: s => Lingua.plurale(TriPeaks.rimaste(s), 'tripeaks.punteggio'),
    benvenuto: Lingua.t('tripeaks.benvenuto')
});
