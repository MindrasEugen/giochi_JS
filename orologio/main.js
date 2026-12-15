// Orologio: regole in orologio/funzioni.js, pagina comune in js/solitario-pagina.js, testi in orologio/testi.js.
// Dove va la carta girata: fante, donna e re hanno un nome, le altre carte la loro ora
const NOMI_ORE = { 11: 'orologio.ora.fante', 12: 'orologio.ora.donna', 13: 'orologio.ora.centro' };
const doveVa = numero => NOMI_ORE[numero] ? Lingua.t(NOMI_ORE[numero]) : Lingua.t('orologio.ora', { n: numero });
SolitarioPagina.avvia({
    motore: Orologio,
    dettaglio: s => Lingua.t('orologio.dettaglio', { scoperte: Orologio.scoperte(s) })
        + (s.pile.mano.length ? Lingua.t('orologio.porta', { dove: doveVa(s.pile.mano[0].carta.numero) }) : ''),
    punteggio: s => Lingua.plurale(Orologio.scoperte(s), 'orologio.punteggio'),
    benvenuto: Lingua.t('orologio.benvenuto')
});
