// Pagina del Poker heads-up. Contro il PC le sue carte restano coperte fino al confronto finale;
// in due si passa il dispositivo prima di ogni scelta e si vedono solo le proprie carte.
(() => {
    const P = Poker;
    const select = document.querySelector('#modalitaGioco');
    const nomiPulsante = document.querySelector('#nomiGiocatori');
    const nuova = document.querySelector('#nuovaPartita');
    const opzioni = document.querySelector('#opzioniPresa');
    const messaggi = document.querySelector('#messaggi');
    let stato, timer = null, versione = 0, coperto = true, occupato = true, inPassaggio = false, vista = 0, cronaca = '';
    let nomi = Giocatori.leggiNomi();
    const due = () => select.value === 'due';
    const nome = g => due() ? nomi[g] : Lingua.t(g === 0 ? 'giocatori.tu' : 'giocatori.computer');
    const t = (chiave, valori) => Lingua.t(`poker.${chiave}`, valori); // testi in poker/testi.js (Tappa 40)
    // Nome della combinazione nella lingua scelta (Poker.valutaMano lo dà in italiano): la scala colore all'asso è la scala reale
    const nomeMano = m => t(`mano.${m.categoria === 8 && m.punteggio[1] === 14 ? 'reale' : m.categoria}`);
    // Le etichette di Poker.etichettaMossa (poker/funzioni.js) restano in italiano per i test: qui quelle tradotte
    function etichetta(s, m) {
        if (m.prossima) return t('mossa.prossima');
        if (m.lascia) return t('mossa.lascia');
        if (m.passa) return t('mossa.passa');
        if (m.chiama) return t('mossa.vedi', { n: m.chiama });
        const tutto = m.rilancia === s.puntate[s.turno] + s.fiches[s.turno];
        return t(tutto ? 'mossa.tutto' : s.puntate[1 - s.turno] ? 'mossa.rilancia' : 'mossa.punta', { n: m.rilancia });
    }
    const umano = g => due() || g === 0;
    const scrivi = testo => { messaggi.textContent = testo; };
    function descrivi(u) {
        if (!u) return '';
        const chi = nome(u.giocatore);
        if (u.azione === 'lascia') return t('lascia', { chi });
        if (u.azione === 'passa') return t('passa', { chi });
        if (u.azione === 'chiama') return t('vede', { chi, n: u.quanto });
        return t(u.tutto ? 'tutto' : 'punta', { chi, n: u.totale });
    }
    function disegna() {
        const s = stato, altro = 1 - vista, fine = s.fase === 'fine';
        for (const g of [0, 1]) { document.querySelector(`#nomeP${g}`).textContent = g === s.mazziere ? t('mazziere', { nome: nome(g) }) : nome(g); document.querySelector(`#puntiP${g}`).textContent = s.fiches[g]; }
        document.querySelector('#tipoPunti').textContent = t('tipoPunti', { mano: s.numeroMano, piccolo: P.PICCOLO, grande: P.GRANDE, fase: t(`fase.${s.fase}`) });
        document.querySelector('#titoloAltro').textContent = nome(altro);
        document.querySelector('#titoloMio').textContent = coperto ? t('carteCoperte') : due() ? t('carteDi', { nome: nome(vista) }) : t('tueCarte');
        const mostraAltro = fine && s.esito?.mostrate;
        const carteAltro = document.querySelector('#carteAltro'); carteAltro.textContent = '';
        s.mani[altro].forEach(c => carteAltro.appendChild(Carte.crea(c, { coperta: !mostraAltro })));
        const mie = document.querySelector('#carteMie'); mie.textContent = '';
        s.mani[vista].forEach(c => mie.appendChild(Carte.crea(c, { coperta: coperto && !mostraAltro })));
        const tavolo = document.querySelector('#carteTavolo'); tavolo.textContent = '';
        s.tavolo.forEach(c => tavolo.appendChild(Carte.crea(c)));
        document.querySelector('#piatto').textContent = fine ? '' : t('piatto', { n: s.piatto });
        const testoPuntata = g => fine ? (mostraAltro ? nomeMano(s.mostrate[g]) : '') : s.puntate[g] ? t('puntata', { n: s.puntate[g] }) : '';
        document.querySelector('#puntataAltro').textContent = testoPuntata(altro);
        document.querySelector('#puntataMia').textContent = testoPuntata(vista);
        opzioni.textContent = '';
        // A fine mano il pulsante "Mano successiva" serve anche con le carte coperte
        const attivo = !occupato && !s.finita && (fine || (!coperto && umano(s.turno)));
        if (attivo) P.mosseLegali(s).forEach(m => {
            const bottone = document.createElement('button'); bottone.type = 'button'; bottone.className = 'pulsante pulsante--secondario scelta-presa';
            bottone.textContent = etichetta(s, m);
            bottone.addEventListener('click', () => applica(m));
            opzioni.appendChild(bottone);
        });
        nuova.disabled = inPassaggio; select.disabled = inPassaggio; nomiPulsante.hidden = !due(); nomiPulsante.disabled = inPassaggio;
        const risultati = document.querySelector('#risultati');
        risultati.hidden = !s.finita; risultati.textContent = '';
        if (s.finita) {
            const h = document.createElement('h2'); h.textContent = t('fine');
            const p = document.createElement('p'); p.textContent = Lingua.plurale(s.numeroMano, 'poker.vincePartita', { nome: nome(s.vincitorePartita), fiches: 2 * P.FICHES });
            risultati.append(h, p);
        }
    }
    function testoFine() {
        const s = stato, e = s.esito;
        if (!e.mostrate) return t('vincePiatto', { nome: nome(e.vincitori[0]), n: e.piatto });
        const mani = s.mostrate.map((m, g) => t('manoDi', { nome: nome(g), mano: nomeMano(m) })).join(' · ');
        return `${mani}. ${e.vincitori.length === 2 ? t('diviso', { n: e.piatto }) : t('vinceFiches', { nome: nome(e.vincitori[0]), n: e.piatto })}`;
    }
    function applica(mossa) {
        if (!mossa || !P.gioca(stato, mossa)) return;
        cronaca = mossa.prossima ? '' : descrivi(stato.ultimo);
        prepara();
    }
    // Mentre il pannello (js/tavola.js) è aperto il PC aspetta
    // Mentre il pannello del telefono è aperto i PC aspettano; valida() annulla l'attesa se la partita è cambiata
    const dopoPannello = (fn, valida) => (typeof Tavola !== 'undefined' ? Tavola.dopoPannello(fn, valida) : valida() && fn());
    function pianifica(azione, attesa = 900) {
        const corrente = versione;
        timer = setTimeout(() => { timer = null; dopoPannello(azione, () => corrente === versione); }, attesa);
    }
    async function prepara() {
        const corrente = versione, s = stato;
        occupato = true; coperto = due();
        if (s.finita) { coperto = false; disegna(); scrivi(`${cronaca} ${t('partitaFinita', { nome: nome(s.vincitorePartita) })}`.trim()); return; }
        if (s.fase === 'fine') { occupato = false; coperto = due() && !s.esito.mostrate; disegna(); scrivi(`${cronaca} ${testoFine()}`.trim()); return; }
        const g = s.turno;
        if (umano(g)) {
            if (due()) {
                inPassaggio = true; disegna();
                await Giocatori.passaDispositivo(nome(g));
                if (corrente !== versione) return;
                inPassaggio = false;
            }
            vista = g; coperto = false; occupato = false; disegna();
            const chiamata = P.daChiamare(s, g);
            const invito = chiamata ? t('invitoVedi', { n: Math.min(chiamata, s.fiches[g]) }) : t('invitoPassa');
            scrivi(`${cronaca} ${due() ? t('prefisso', { nome: nome(g), testo: invito }) : invito}`.trim());
        } else {
            coperto = false; disegna(); scrivi(`${cronaca} ${t('staPensando', { nome: nome(g) })}`.trim());
            pianifica(() => applica(P.mossaPC(stato)));
        }
    }
    function nuovaPartita() {
        if (inPassaggio) return;
        clearTimeout(timer); timer = null; versione++;
        stato = P.crea(due() ? 'due' : 'uno'); vista = 0; cronaca = '';
        prepara();
    }
    select.addEventListener('change', nuovaPartita);
    nuova.addEventListener('click', nuovaPartita);
    nomiPulsante.addEventListener('click', async () => { nomi = await Giocatori.chiediNomi(); disegna(); });
    nuovaPartita();
})();
