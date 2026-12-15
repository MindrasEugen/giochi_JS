// Pagina di Cambio colore: carte disegnate in HTML e CSS (nessuna immagine), da 2 a 4 giocatori.
// In "2 persone" i posti 0 e 1 sono umani: prima di ogni loro turno si passa il dispositivo e le mani restano coperte.
(() => {
    const C = CambioColore;
    const SIMBOLI = { fermo: '⊘', giro: '⇄', piu2: '+2', cambio: '◐', cambio4: '+4' };
    const select = document.querySelector('#modalitaGioco');
    const nomiPulsante = document.querySelector('#nomiGiocatori');
    const nuova = document.querySelector('#nuovaPartita');
    const mano = document.querySelector('#mano');
    const opzioni = document.querySelector('#opzioniPresa');
    const messaggi = document.querySelector('#messaggi');
    let stato, timer = null, versione = 0, coperto = true, occupato = true, inPassaggio = false, vista = 0, cronaca = '';
    let nomi = Giocatori.leggiNomi();
    const due = () => select.value.startsWith('due');
    const numero = () => Number(select.value.split('-')[1]);
    const umano = g => (due() ? [0, 1] : [0]).includes(g);
    const nome = g => due() ? (g < 2 ? nomi[g] : `PC ${g - 1}`) : (g === 0 ? Lingua.t('giocatori.tu') : `PC ${g}`);
    const t = (chiave, valori) => Lingua.t(`cambio_colore.${chiave}`, valori); // testi in cambio_colore/testi.js (Tappa 40)
    // Nomi di carte e colori nella lingua scelta (CambioColore.nome in funzioni.js resta in italiano per i test)
    const colore = c => t(`colore.${c}`);
    const nomeTipo = carta => t(`tipo.${carta.tipo}`);
    const nomeCarta = carta => carta.tipo === 'numero' ? t('carta', { valore: carta.valore, colore: colore(carta.colore) })
        : carta.colore ? t('carta', { valore: nomeTipo(carta), colore: colore(carta.colore) }) : nomeTipo(carta);
    const scrivi = testo => { messaggi.textContent = testo; };
    // Una carta: <span class="carta-colore carta-colore--menta"><span class="carta-colore__simbolo">7</span></span>
    function creaCarta(carta, { coperta = false, piccola = false } = {}) {
        const el = document.createElement('span');
        el.className = 'carta-colore';
        if (piccola) el.classList.add('carta-colore--piccola');
        if (coperta) { el.classList.add('carta-colore--coperta'); el.setAttribute('aria-label', Lingua.t('carta.coperta')); return el; }
        el.classList.add(`carta-colore--${carta.colore || 'jolly'}`);
        el.setAttribute('aria-label', nomeCarta(carta));
        const simbolo = document.createElement('span'); simbolo.className = 'carta-colore__simbolo';
        simbolo.textContent = carta.tipo === 'numero' ? carta.valore : SIMBOLI[carta.tipo];
        el.appendChild(simbolo);
        if (carta.tipo !== 'numero') { const scritta = document.createElement('span'); scritta.className = 'carta-colore__nome'; scritta.textContent = nomeTipo(carta); el.appendChild(scritta); }
        return el;
    }
    function descrivi(u) {
        if (!u) return '';
        const chi = nome(u.giocatore);
        if (u.tipo === 'carta') {
            const testi = [t('gioca', { chi, carta: nomeCarta(u.carta) })];
            if (u.ultimaCarta) testi.push(t('ultimaCarta', { chi }));
            if (u.salta !== undefined) testi.push(t('salta', { chi: nome(u.salta) }));
            if (u.pesca) testi.push(t('pescaSalta', { chi: nome(u.pesca.giocatore), n: u.pesca.quante }));
            return testi.join(' ');
        }
        if (u.tipo === 'colore') return [t('sceglie', { chi, colore: colore(u.colore) }), u.pesca ? t('pescaSalta', { chi: nome(u.pesca.giocatore), n: u.pesca.quante }) : ''].join(' ').trim();
        if (u.tipo === 'pesca') return t(u.passa ? 'pescaPassa' : 'pescaUna', { chi });
        if (u.tipo === 'passa') return t('passa', { chi });
        return '';
    }
    function disegna() {
        const s = stato;
        document.querySelector('#nomeP0').textContent = t('toccaA'); document.querySelector('#puntiP0').textContent = s.finita ? '—' : nome(s.turno);
        document.querySelector('#nomeP1').textContent = t('carteMazzo'); document.querySelector('#puntiP1').textContent = s.mazzo.length;
        document.querySelector('#tipoPunti').textContent = t(s.verso === 1 ? 'orario' : 'antiorario');
        const avversari = document.querySelector('#avversari'); avversari.textContent = '';
        s.mani.forEach((carte, g) => {
            if (g === vista) return;
            const zona = document.createElement('div'); zona.className = 'avversario-carte';
            if (g === s.turno && !s.finita) zona.classList.add('avversario-carte--turno');
            const titolo = document.createElement('span'); titolo.textContent = Lingua.plurale(carte.length, 'italiane.pagina.avversarioCarte', { nome: nome(g) });
            zona.appendChild(titolo);
            carte.slice(0, 8).forEach(() => zona.appendChild(creaCarta(null, { coperta: true, piccola: true })));
            avversari.appendChild(zona);
        });
        const scarti = document.querySelector('#scarti'); scarti.textContent = ''; scarti.appendChild(creaCarta(C.cima(s)));
        const etichettaColore = document.querySelector('#coloreAttivo'); etichettaColore.textContent = t('coloreAttivo', { colore: colore(s.colore) }); etichettaColore.className = `colore-attivo colore-attivo--${s.colore}`;
        document.querySelector('#mazzoRimasto').textContent = Lingua.plurale(s.mazzo.length, 'cambio_colore.mazzoRimasto');
        document.querySelector('#titoloMano').textContent = coperto ? Lingua.t('carte.manoCoperta') : due() ? Lingua.t('carte.manoDi', { nome: nome(vista) }) : Lingua.t('carte.tuaMano');
        const attivo = !occupato && !coperto && !s.finita && umano(s.turno);
        const legali = attivo ? C.mosseLegali(s) : [];
        mano.textContent = '';
        mano.style.setProperty('--colonne', Carte.colonne(s.mani[vista].length, 5));
        s.mani[vista].forEach((carta, i) => {
            const bottone = document.createElement('button'); bottone.type = 'button'; bottone.className = 'carta-pulsante';
            bottone.appendChild(creaCarta(carta, { coperta: coperto }));
            bottone.disabled = !legali.some(m => m.carta === i);
            bottone.setAttribute('aria-label', coperto ? Lingua.t('carta.coperta') : t('giocaCarta', { carta: nomeCarta(carta) }));
            if (s.pescata === i && !coperto) bottone.classList.add('carta-pulsante--pescata');
            bottone.addEventListener('click', () => applica({ carta: i }));
            mano.appendChild(bottone);
        });
        opzioni.textContent = '';
        legali.filter(m => m.carta === undefined).forEach(m => {
            const bottone = document.createElement('button'); bottone.type = 'button'; bottone.className = 'pulsante pulsante--secondario scelta-presa';
            if (m.colore) { bottone.classList.add('scelta-colore', `scelta-colore--${m.colore}`); bottone.textContent = t('sceltaColore', { colore: colore(m.colore) }); }
            else bottone.textContent = t(m.pesca ? 'pescaPulsante' : 'passaPulsante');
            bottone.addEventListener('click', () => applica(m));
            opzioni.appendChild(bottone);
        });
        nuova.disabled = inPassaggio; select.disabled = inPassaggio; nomiPulsante.hidden = !due(); nomiPulsante.disabled = inPassaggio;
        const risultati = document.querySelector('#risultati');
        risultati.hidden = !s.finita; risultati.textContent = '';
        if (s.finita) {
            const h = document.createElement('h2'); h.textContent = t('fine');
            const elenco = document.createElement('ul');
            s.mani.forEach((carte, g) => { const li = document.createElement('li'); li.textContent = carte.length ? Lingua.plurale(carte.length, 'cambio_colore.rimaste', { nome: nome(g) }) : t('nessuna', { nome: nome(g) }); elenco.appendChild(li); });
            risultati.append(h, elenco);
        }
    }
    function applica(mossa) {
        if (!mossa || !C.gioca(stato, mossa)) return;
        cronaca = descrivi(stato.ultimo);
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
        if (s.finita) { coperto = false; disegna(); scrivi(`${cronaca} ${t('vince', { nome: nome(s.vincitore) })}`); return; }
        const g = s.turno;
        if (umano(g)) {
            // Stessa persona che continua (scelta del colore o carta pescata): niente passaggio
            const continua = vista === g && (s.sceltaColore !== null || s.pescata !== null);
            if (due() && !continua) {
                inPassaggio = true; disegna();
                await Giocatori.passaDispositivo(nome(g));
                if (corrente !== versione) return;
                inPassaggio = false;
            }
            vista = g; coperto = false; occupato = false; disegna();
            const invito = t(s.sceltaColore !== null ? 'invitoColore' : s.pescata !== null ? 'invitoPescata' : 'invito');
            scrivi(`${cronaca} ${due() ? t('prefisso', { nome: nome(g), testo: invito }) : invito}`.trim());
        } else {
            disegna(); scrivi(`${cronaca} ${t('staGiocando', { nome: nome(g) })}`.trim());
            pianifica(() => applica(C.mossaPC(stato)));
        }
    }
    function nuovaPartita() {
        if (inPassaggio) return;
        clearTimeout(timer); timer = null; versione++;
        stato = C.crea(numero()); vista = 0; cronaca = '';
        prepara();
    }
    select.addEventListener('change', nuovaPartita);
    nuova.addEventListener('click', nuovaPartita);
    nomiPulsante.addEventListener('click', async () => { nomi = await Giocatori.chiediNomi(); disegna(); });
    nuovaPartita();
})();
