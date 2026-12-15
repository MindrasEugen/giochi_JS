// FreeCell: regole e risolutore in freecell/funzioni.js, pagina comune in js/solitario-pagina.js, testi in freecell/testi.js.
SolitarioPagina.avvia({
    motore: FreeCell,
    dettaglio: s => Lingua.t('freecell.dettaglio', {
        celle: FreeCell.CELLE.filter(c => !s.pile[c].length).length,
        basi: FreeCell.BASI.reduce((n, b) => n + s.pile[b].length, 0)
    }),
    benvenuto: Lingua.t('freecell.benvenuto')
});
