// Golf: regole in golf/funzioni.js, pagina comune in js/solitario-pagina.js, testi in golf/testi.js.
SolitarioPagina.avvia({
    motore: Golf,
    dettaglio: s => Lingua.t('golf.dettaglio', { colonne: Golf.rimaste(s), mazzo: s.pile.mazzo.length }),
    punteggio: s => Lingua.plurale(Golf.rimaste(s), 'golf.punteggio'),
    benvenuto: Lingua.t('golf.benvenuto')
});
