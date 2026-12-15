// Pagina del Cucù: posti attorno al tavolo, una carta a testa, vite. In "2 persone" i posti 0 e 1 sono umani
// e si passa il dispositivo prima di ogni loro turno; le carte degli altri restano coperte fino alla fine della mano.
(() => {
    const select = document.querySelector('#modalitaGioco');
    const nomiPulsante = document.querySelector('#nomiGiocatori');
    const nuova = document.querySelector('#nuovaPartita');
    const posti = document.querySelector('#posti');
    const tavolo = document.querySelector('#carteTavolo');
    const opzioni = document.querySelector('#opzioniPresa');
    const messaggi = document.querySelector('#messaggi');
    let stato, timer = null, versione = 0, coperto = true, occupato = true, inPassaggio = false, vista = 0, cronaca = '';
    let nomi = Giocatori.leggiNomi();
    const due = () => select.value.startsWith('due');
    const numero = () => Number(select.value.split('-')[1]);
    const umani = () => due() ? [0, 1] : [0];
    const umano = g => umani().includes(g);
    // Testi nella lingua scelta (cucu/testi.js, Tappa 39); funzioni.js resta in italiano per i test
    const t = (chiave, valori) => Lingua.t(`cucu.${chiave}`, valori);
    const pc = n => Lingua.t('italiane.pc', { n });
    const nome = g => due() ? (g < 2 ? nomi[g] : pc(g - 1)) : (g === 0 ? Lingua.t('giocatori.tu') : pc(g));
    const cuori = v => v > 0 ? '♥'.repeat(v) : t('eliminato');
    function etichettaMossa(s, m) {
        if (m.prossima) return t('prossima');
        if (m.tieni) return t('tengo');
        if (m.mazzo) return t('cambioMazzo');
        return t('cambioCon', { nome: nome(Cucu.successivo(s, s.turno)) });
    }
    function scrivi(testo) { messaggi.textContent = testo; }
    function descrivi(u) {
        if (!u) return '';
        const conTe = g => !due() && g === 0 ? t('te') : nome(g);
        switch (u.tipo) {
            case 'tiene': return t('tiene', { nome: nome(u.giocatore) });
            case 'cambio': return t('cambio', { nome: nome(u.giocatore), altro: conTe(u.altro) });
            case 'cucu': return !due() && u.altro === 0 ? t('cucuTe', { nome: nome(u.giocatore) }) : t('cucu', { nome: nome(u.giocatore), altro: nome(u.altro) });
            case 'mazzo': return t('mazzo', { nome: nome(u.giocatore) });
            case 'cucuMazzo': return t('cucuMazzo', { nome: nome(u.giocatore) });
            default: return '';
        }
    }
    function disegna() {
        const fine = stato.fase === 'fine';
        document.querySelector('#nomeP0').textContent = t('mano');
        document.querySelector('#puntiP0').textContent = stato.mano;
        document.querySelector('#nomeP1').textContent = t('inGioco');
        document.querySelector('#puntiP1').textContent = Cucu.vivi(stato).length;
        document.querySelector('#tipoPunti').textContent = t('mazziere', { nome: nome(stato.mazziere) });
        posti.textContent = '';
        for (let g = 0; g < stato.numero; g++) {
            const posto = document.createElement('div');
            posto.className = 'posto';
            if (stato.vite[g] === 0 && !stato.persi.includes(g)) posto.classList.add('posto--eliminato');
            if (!fine && g === stato.turno && !stato.finita) posto.classList.add('posto--turno');
            if (fine && stato.persi.includes(g)) posto.classList.add('posto--perde');
            const titolo = document.createElement('p'); titolo.className = 'posto__nome';
            titolo.textContent = g === stato.mazziere ? t('postoMazziere', { nome: nome(g) }) : nome(g);
            const vite = document.createElement('p'); vite.className = 'posto__vite';
            vite.textContent = cuori(stato.vite[g]); vite.setAttribute('aria-label', stato.vite[g] > 0 ? Lingua.plurale(stato.vite[g], 'cucu.vite') : t('eliminato'));
            posto.append(titolo, vite);
            const carta = stato.carte[g];
            if (carta) posto.appendChild(Carte.crea(carta, { coperta: !(fine || (g === vista && umano(g) && !coperto)) }));
            posti.appendChild(posto);
        }
        // Al centro: le carte scartate dal mazziere e i re pescati dal mazzo
        tavolo.textContent = '';
        const centro = [...stato.scartate, ...(stato.ultimo?.tipo === 'cucuMazzo' && !fine ? [stato.ultimo.carta] : [])];
        centro.forEach(c => tavolo.appendChild(Carte.crea(c)));
        // Colonne delle carte al centro sul telefono (come js/carte-italiane-pagina.js): fino a 5 su una riga, oltre su due
        const n = tavolo.children.length;
        tavolo.style.setProperty('--colonne', String(n <= 5 ? Math.max(n, 1) : Math.ceil(n / 2)));
        document.querySelector('#tavoloVuoto').textContent = centro.length ? '' : t('carteMazzo', { n: stato.mazzo.length });
        opzioni.textContent = '';
        const attivo = !occupato && !coperto && !stato.finita && (fine ? true : umano(stato.turno));
        if (attivo) Cucu.mosseLegali(stato).forEach(m => {
            const bottone = document.createElement('button'); bottone.type = 'button'; bottone.className = 'pulsante pulsante--secondario scelta-presa';
            bottone.textContent = etichettaMossa(stato, m);
            bottone.addEventListener('click', () => applica(m));
            opzioni.appendChild(bottone);
        });
        nuova.disabled = inPassaggio; select.disabled = inPassaggio; nomiPulsante.hidden = !due(); nomiPulsante.disabled = inPassaggio;
        const risultati = document.querySelector('#risultati');
        risultati.hidden = !stato.finita; risultati.textContent = '';
        if (stato.finita) {
            const h = document.createElement('h2'); h.textContent = t('fine');
            const p = document.createElement('p'); p.textContent = Lingua.plurale(stato.mano, 'cucu.vinceDopo', { nome: nome(stato.vincitore) });
            risultati.append(h, p);
        }
    }
    function applica(mossa) {
        if (!Cucu.gioca(stato, mossa)) return;
        cronaca = descrivi(stato.ultimo);
        prepara();
    }
    function pianifica(azione, attesa = 800) {
        const corrente = versione;
        // Con il pannello della tavola aperto (js/tavola.js) i PC aspettano; una nuova partita annulla l'attesa
        const valida = () => corrente === versione;
        timer = setTimeout(() => { timer = null; typeof Tavola !== 'undefined' ? Tavola.dopoPannello(azione, valida) : valida() && azione(); }, attesa);
    }
    function testoFine() {
        if (stato.finita) return t('vince', { nome: nome(stato.vincitore) });
        if (!stato.persi.length) return t('nulla');
        const bassa = Mazzo.nome(stato.carte[stato.persi[0]]);
        if (!due() && stato.persi.length === 1 && stato.persi[0] === 0) return t('perdiTu', { carta: bassa });
        return t(stato.persi.length > 1 ? 'perdonoPiu' : 'perdeUno', { carta: bassa, nomi: stato.persi.map(nome).join(', ') });
    }
    async function prepara() {
        const corrente = versione;
        occupato = true; coperto = due();
        if (stato.fase === 'fine') {
            occupato = false; coperto = false; disegna();
            scrivi(`${cronaca} ${testoFine()}`.trim());
            // Se nessuna persona è più in gioco la partita prosegue da sola
            if (!stato.finita && !umani().some(g => stato.vite[g] > 0)) { occupato = true; disegna(); pianifica(() => applica({ prossima: true }), 1600); }
            return;
        }
        const g = stato.turno;
        if (umano(g)) {
            if (due()) {
                inPassaggio = true; disegna();
                await Giocatori.passaDispositivo(nome(g));
                if (corrente !== versione) return;
                inPassaggio = false;
            }
            vista = g; coperto = false; occupato = false; disegna();
            const mia = Mazzo.nome(stato.carte[g]);
            scrivi(`${cronaca} ${due() ? t('haiDue', { nome: nome(g), carta: mia }) : t('hai', { carta: mia })}`.trim());
        } else {
            disegna(); scrivi(`${cronaca} ${t('decide', { nome: nome(g) })}`.trim());
            pianifica(() => applica(Cucu.mossaPC(stato)));
        }
    }
    function nuovaPartita() {
        if (inPassaggio) return;
        clearTimeout(timer); timer = null; versione++;
        stato = Cucu.crea(numero());
        vista = 0; cronaca = '';
        prepara();
    }
    select.addEventListener('change', nuovaPartita);
    nuova.addEventListener('click', nuovaPartita);
    nomiPulsante.addEventListener('click', async () => { nomi = await Giocatori.chiediNomi(); disegna(); });
    nuovaPartita();
})();
