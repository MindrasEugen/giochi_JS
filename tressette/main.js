// Tressette: punti in terzi durante la smazzata, carte pescate mostrate nei messaggi (a 2).
(() => {
    // Testi nella lingua scelta (tressette/testi.js, Tappa 39)
    const t = (chiave, valori) => Lingua.t(`tressette.${chiave}`, valori);
    const seme = s => Lingua.t(`carta.seme.${s}`);
    // 7 terzi -> "2 e 1/3"
    const terzi = n => n % 3 ? t('terzi', { interi: Math.floor(n / 3), terzi: n % 3 }) : String(Math.floor(n / 3));
    CarteItalianePagina.avvia({
        motore: Tressette,
        giro: true,
        crea: modalita => Tressette.crea(modalita === 'quattro' ? 4 : 2),
        tabellone: (stato, risultati, { etichetta }) => ({
            voci: [0, 1].map(i => ({ nome: etichetta(i), valore: stato.finita ? risultati.punti[i] : terzi(stato.terzi[i]) })),
            tipo: stato.finita ? Lingua.t('italiane.puntiSmazzata') : t('puntiPrese')
        }),
        info: stato => ({ testo: stato.tavolo.length ? t('semeUscita', { seme: seme(stato.tavolo[0].carta.seme) }) : t('nessunaBriscola') }),
        invito: stato => stato.tavolo.length ? t('rispondi', { seme: seme(stato.tavolo[0].carta.seme) }) : t('scegliUscita'),
        descriviRaccolta: (stato, { nome }) => {
            let testo = t('prende', { nome: nome(stato.ultimo.giocatore), punti: terzi(stato.ultimo.terzi) });
            if (stato.ultimo.pescate.length) testo += ` ${t('pescate', { elenco: stato.ultimo.pescate.map(p => `${nome(p.giocatore)} ${Mazzo.nome(p.carta)}`).join(', ') })}`;
            return testo;
        },
        righeFinali: (stato, risultati, { etichetta }) => [0, 1].map(i =>
            t(Tressette.squadra(stato, stato.ultimaPresa) === i ? 'rigaFinaleUltima' : 'rigaFinale', { chi: etichetta(i), punti: risultati.punti[i], terzi: terzi(stato.terzi[i]) }))
    });
})();
