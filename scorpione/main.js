// Scorpione: regole in scorpione/funzioni.js, pagina comune in js/solitario-pagina.js, testi in scorpione/testi.js.
SolitarioPagina.avvia({
    motore: Scorpione,
    dettaglio: s => Lingua.t('scorpione.dettaglio', {
        fatte: s.pile.fatte.length / 13,
        riserva: Lingua.t(s.pile.mazzo.length ? 'scorpione.daUsare' : 'scorpione.usata')
    })
});
