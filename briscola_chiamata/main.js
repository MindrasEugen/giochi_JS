// Briscola chiamata: asta e scelta del seme con i pulsanti delle opzioni; i punti delle squadre restano nascosti
// finché il socio non gioca la carta chiamata.
(() => {
    const B = BriscolaChiamata;
    // Testi nella lingua scelta (briscola_chiamata/testi.js, Tappa 39); funzioni.js resta in italiano per i test
    const t = (chiave, valori) => Lingua.t(`briscola_chiamata.${chiave}`, valori);
    const nomeCarta = numero => t(`nome${numero}`);
    const seme = s => Lingua.t(`carta.seme.${s}`);
    const cartaChiamata = stato => Mazzo.italiano().find(c => c.numero === stato.chiamata.numero && c.seme === stato.chiamata.seme);
    const scoperto = stato => stato.socioRivelato || stato.finita;
    const offerta = (stato, nome) => stato.migliore
        ? t(stato.migliore.numero === 2 ? 'miglioreDue' : 'migliore', { nome: nome(stato.migliore.giocatore), carta: nomeCarta(stato.migliore.numero), punti: stato.migliore.punti })
        : t('nessunaOfferta');
    const passati = (stato, nome) => stato.passati.length ? t('passati', { elenco: stato.passati.map(nome).join(', ') }) : t('nessunPassato');
    const squadra = (stato, nome) => stato.socio === stato.chiamante ? t('daSolo', { nome: nome(stato.chiamante) })
        : t('coppia', { chiamante: nome(stato.chiamante), socio: nome(stato.socio) });
    // Etichette delle mosse senza carta (asta e scelta del seme), come B.etichettaMossa ma tradotte
    function etichettaMossa(s, m) {
        if (m.passa) return t('passo');
        if (m.seme) return t('briscolaA', { seme: seme(m.seme) });
        if (m.numero !== undefined) return m.numero === 2 && s.migliore?.numero === 2 ? t('chiamoDue', { punti: m.punti }) : t('chiamo', { carta: nomeCarta(m.numero) });
        return '';
    }
    CarteItalianePagina.avvia({
        motore: B,
        giro: true,
        crea: () => B.crea(),
        etichettaMossa,
        tabellone: (stato, risultati, { nome }) => {
            if (stato.fase !== 'gioco') return { voci: [{ nome: t('asta'), valore: stato.migliore ? nome(stato.migliore.giocatore) : '—' }, { nome: t('obiettivo'), valore: stato.migliore?.punti ?? 61 }], tipo: passati(stato, nome) };
            return {
                voci: [{ nome: scoperto(stato) ? squadra(stato, nome) : t('socioSegreto', { nome: nome(stato.chiamante) }), valore: scoperto(stato) ? risultati.punti[0] : '?' },
                    { nome: t('altri'), valore: scoperto(stato) ? risultati.punti[1] : '?' }],
                tipo: t('soglia', { n: stato.soglia })
            };
        },
        info: (stato, { nome }) => stato.fase === 'asta' ? { testo: offerta(stato, nome) }
            : stato.fase === 'seme' ? { testo: t('sceglieBriscola') }
            : { testo: t('briscolaChiamata', { seme: seme(stato.briscola.seme) }), carta: cartaChiamata(stato) },
        invito: stato => stato.fase === 'asta' ? t('fai') : stato.fase === 'seme' ? t('haiVinto') : Lingua.t('italiane.scegliCarta'),
        descrivi: (stato, { nome }) => {
            if (stato.fase === 'asta' && stato.ultimo?.ridistribuita) return t('ridistribuita');
            if (stato.fase === 'seme') return t('vinceAsta', { nome: nome(stato.chiamante) });
            if (stato.fase === 'gioco' && stato.ultimo?.chiamata && !stato.tavolo.length && stato.catturate.every(c => !c.length))
                return t('siChiama', { carta: Mazzo.nome(cartaChiamata(stato)) });
            const ultima = stato.tavolo.at(-1)?.carta;
            if (ultima && ultima.numero === stato.chiamata?.numero && ultima.seme === stato.chiamata.seme)
                return stato.socio === stato.chiamante ? t('giocavaSolo', { nome: nome(stato.chiamante) }) : t('eSocio', { nome: nome(stato.socio) });
            return '';
        },
        messaggioFinale: (stato, risultati, { nome }) =>
            `${t('finale', { squadra: squadra(stato, nome), punti: risultati.punti[0], soglia: stato.soglia })} ${t(risultati.vincitore === 0 ? 'vinceChiamante' : 'vinconoAltri')}`,
        righeFinali: (stato, risultati, { nome }) => [
            t('riga1', { nome: nome(stato.chiamante), carta: Mazzo.nome(cartaChiamata(stato)), socio: stato.socio === stato.chiamante ? t('nessunSocio') : nome(stato.socio) }),
            t('riga2', { punti: risultati.punti[0], soglia: stato.soglia, altri: risultati.punti[1] }),
            t('riga3', { elenco: stato.catturate.map((carte, i) => `${nome(i)} ${carte.reduce((n, c) => n + B.puntiCarta(c), 0)}`).join(', ') })
        ]
    });
})();
