// Cirulla: le bussate e la tavola iniziale da 15 o 30 vengono annunciate nei messaggi.
(() => {
    const nomiCarte = carte => carte.map(c => Mazzo.nome(c)).join(', ');
    function annunci(stato, { nome }) {
        // Testi nella lingua scelta (cirulla/testi.js); decino e bàrsega restano nomi propri
        return stato.annunci.map(a => Lingua.plurale(a.scope, 'cirulla.bussa', { nome: nome(a.giocatore), tipo: a.tipo, carte: nomiCarte(a.carte) })).join(' ');
    }
    CarteItalianePagina.avvia({
        motore: Cirulla,
        descriviInizio: (stato, aiuti) => {
            const testi = [];
            if (stato.iniziale) testi.push(Lingua.plurale(stato.iniziale.scope, 'cirulla.iniziale', { somma: stato.iniziale.somma, nome: aiuti.nome(stato.iniziale.giocatore) }));
            testi.push(annunci(stato, aiuti));
            return testi.filter(Boolean).join(' ');
        },
        descrivi: annunci
    });
})();
