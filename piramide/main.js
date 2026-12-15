// Piramide: regole in piramide/funzioni.js, pagina comune in js/solitario-pagina.js, testi in piramide/testi.js.
const cartePiramide = s => Piramide.POSTI.filter(p => s.pile[p.id].length).length;
SolitarioPagina.avvia({
    motore: Piramide,
    dettaglio: s => Lingua.t('piramide.dettaglio', { carte: cartePiramide(s), giro: s.giri + 1, passaggi: Piramide.PASSAGGI }),
    punteggio: s => Lingua.plurale(cartePiramide(s), 'piramide.punteggio')
});
