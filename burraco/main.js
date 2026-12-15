// Pagina del Burraco a due: si selezionano le carte e si sceglie l'azione (cala, attacca toccando una propria
// combinazione, scarta). In due si passa il dispositivo a ogni turno e la mano dell'altro resta coperta.
(() => {
    const B = Burraco, C = Combinazioni;
    const select = document.querySelector('#modalitaGioco');
    const nomiPulsante = document.querySelector('#nomiGiocatori');
    const nuova = document.querySelector('#nuovaPartita');
    const opzioni = document.querySelector('#opzioniPresa');
    const messaggi = document.querySelector('#messaggi');
    let stato, timer = null, versione = 0, coperto = true, occupato = true, inPassaggio = false, vista = 0;
    let selezionate = new Set(), ordine = 'valore', cronaca = '';
    let nomi = Giocatori.leggiNomi();
    const due = () => select.value === 'due';
    const nome = g => due() ? nomi[g] : Lingua.t(g === 0 ? 'giocatori.tu' : 'giocatori.computer');
    const t = (chiave, valori) => Lingua.t(`burraco.${chiave}`, valori); // testi in burraco/testi.js (Tappa 40)
    // Gli errori di Burraco (burraco/funzioni.js) restano in italiano per i test: qui la chiave tradotta di ognuno
    const ERRORI = {
        'Carta non valida.': 'ramino.cartaNonValida', 'Carte non valide.': 'ramino.carteNonValide',
        'Non è il momento di pescare.': 'ramino.nonPescare', 'Prima devi pescare.': 'ramino.primaPesca',
        'La carta non si attacca a questa combinazione.': 'ramino.nonSiAttacca',
        'Non ci sono scarti.': 'burraco.errore.scarti',
        'Hai già preso il pozzetto: tieni almeno una carta (non jolly né pinella) da scartare.': 'burraco.errore.tieniUna',
        'Non puoi riscartare l’unica carta raccolta dagli scarti.': 'burraco.errore.riscartare',
        'Non si chiude scartando un jolly o una pinella.': 'burraco.errore.chiudiMatta',
        'Per chiudere serve almeno un burraco (7 carte): tieni la carta.': 'burraco.errore.serveBurraco',
        'Serve una scala dello stesso seme o un gruppo di carte uguali, con al massimo una matta (jolly o pinella).': 'burraco.errore.nonValida',
        'Si attacca solo alle proprie combinazioni.': 'burraco.errore.solotue'
    };
    const errore = testo => ERRORI[testo] ? Lingua.t(ERRORI[testo]) : testo;
    const umano = g => due() || g === 0;
    const scrivi = testo => { messaggi.textContent = testo; };
    // Sul telefono le carte scoperte diventano semplificate (valore e seme grandi): un'opzione del pannello riporta le immagini
    let immagini = false;
    const semplici = () => !immagini && typeof Tavola !== 'undefined' && Tavola.telefono();
    // Mentre il pannello del telefono è aperto i PC aspettano; valida() annulla l'attesa se la partita è cambiata
    const dopoPannello = (fn, valida) => (typeof Tavola !== 'undefined' ? Tavola.dopoPannello(fn, valida) : valida() && fn());
    function carta(c, opzioniCarta = {}) {
        if (!c.jolly && !opzioniCarta.coperta && semplici()) return Carte.semplice(c);
        if (!c.jolly || opzioniCarta.coperta) return Carte.crea(c, opzioniCarta);
        const el = document.createElement('span'); el.className = 'carta carta--jolly'; el.setAttribute('role', 'img'); el.setAttribute('aria-label', Lingua.t('carta.jolly'));
        el.textContent = '★'; return el;
    }
    const ordina = carte => [...carte].sort(ordine === 'valore'
        ? (a, b) => (a.jolly - b.jolly) || a.numero - b.numero || a.seme.localeCompare(b.seme)
        : (a, b) => (a.jolly - b.jolly) || a.seme.localeCompare(b.seme) || a.numero - b.numero);
    function bottone(testo, azione, principale = false) {
        const b = document.createElement('button'); b.type = 'button'; b.className = principale ? 'pulsante scelta-presa' : 'pulsante pulsante--secondario scelta-presa';
        b.textContent = testo; b.addEventListener('click', azione); opzioni.appendChild(b); return b;
    }
    // Le combinazioni di un giocatore; quelle della persona di turno si toccano per attaccare
    function disegnaCombinazioni(contenitore, g, attive) {
        contenitore.textContent = '';
        stato.tavolo[g].forEach(t => {
            const b = document.createElement('button'); b.type = 'button'; b.className = 'combinazione-tavolo';
            const tipo = B.burraco(t);
            if (tipo) b.classList.add(`combinazione-tavolo--${tipo}`);
            const carte = t.carte.map(x => C.nome(x.carta)).join(', ');
            b.setAttribute('aria-label', `${tipo ? Lingua.t(`burraco.tipo.${tipo}`, { carte }) : carte}${attive ? ` ${Lingua.t('burraco.toccaAttacca')}` : ''}`);
            t.carte.forEach(x => b.appendChild(carta(x.carta)));
            b.disabled = !attive;
            b.addEventListener('click', () => esegui(() => B.attacca(stato, [...selezionate][0], t.id)));
            contenitore.appendChild(b);
        });
    }
    function disegna() {
        const s = stato, io = vista, altro = 1 - vista, finita = s.fase === 'fineMano';
        const mioTurno = !occupato && !coperto && umano(s.turno) && s.turno === io && !s.finita;
        for (const g of [0, 1]) { document.querySelector(`#nomeP${g}`).textContent = nome(g); document.querySelector(`#puntiP${g}`).textContent = s.punti[g]; }
        document.querySelector('#tipoPunti').textContent = t('tipoPunti', { uscita: B.USCITA, mano: s.numeroMano });
        const avversario = document.querySelector('#avversari'); avversario.textContent = '';
        const zona = document.createElement('div'); zona.className = 'avversario-carte';
        const titolo = document.createElement('span'); titolo.textContent = `${Lingua.plurale(s.mani[altro].length, 'italiane.pagina.avversarioCarte', { nome: nome(altro) })} · ${t(s.pozzettoPreso[altro] ? 'pozzettoPreso' : 'pozzettoDaPrendere')}`;
        zona.appendChild(titolo);
        ordina(s.mani[altro]).forEach(c => zona.appendChild(carta(c, { coperta: !finita })));
        avversario.appendChild(zona);
        disegnaCombinazioni(document.querySelector('#combinazioniAltro'), altro, false);
        document.querySelector('#titoloAltro').textContent = t('combinazioniDi', { nome: nome(altro) });
        const tallone = document.querySelector('#tallone'); tallone.textContent = '';
        tallone.appendChild(Carte.crea({ tipo: 'francese' }, { coperta: true }));
        document.querySelector('#contaTallone').textContent = Lingua.t('ramino.nelTallone', { n: s.tallone.length });
        const pozzo = document.querySelector('#pozzo'); pozzo.textContent = '';
        s.scarti.slice(-5).forEach(c => pozzo.appendChild(carta(c)));
        document.querySelector('#contaScarti').textContent = t('scarti', { n: s.scarti.length });
        disegnaCombinazioni(document.querySelector('#combinazioni'), io, mioTurno && s.fase === 'gioca' && selezionate.size === 1);
        document.querySelector('#titoloMie').textContent = due() ? t('combinazioniDi', { nome: nome(io) }) : t('tueCombinazioni');
        document.querySelector('#statoPozzetto').textContent = t(s.pozzettoPreso[io] ? (B.puoChiudere(s, io) ? 'statoChiudi' : 'statoServeBurraco') : 'statoDaPrendere');
        document.querySelector('#titoloMano').textContent = coperto ? Lingua.t('carte.manoCoperta') : due() ? Lingua.t('carte.manoDi', { nome: nome(io) }) : Lingua.t('carte.tuaMano');
        const mano = document.querySelector('#mano'); mano.textContent = '';
        mano.style.setProperty('--colonne', Carte.colonne(s.mani[io].length, 7));
        document.querySelector('.tavolo-ramino').classList.toggle('tavolo-ramino--semplici', semplici());
        ordina(s.mani[io]).forEach(c => {
            const b = document.createElement('button'); b.type = 'button'; b.className = 'carta-pulsante';
            if (selezionate.has(c.id)) b.classList.add('carta-pulsante--selezionata');
            b.appendChild(carta(c, { coperta: coperto && !finita }));
            b.setAttribute('aria-pressed', String(selezionate.has(c.id)));
            b.setAttribute('aria-label', coperto ? Lingua.t('carta.coperta') : C.nome(c));
            b.disabled = !mioTurno || s.fase !== 'gioca';
            b.addEventListener('click', () => { selezionate.has(c.id) ? selezionate.delete(c.id) : selezionate.add(c.id); disegna(); });
            mano.appendChild(b);
        });
        opzioni.textContent = '';
        if (finita && !s.finita && !occupato) bottone(Lingua.t('ramino.manoSuccessiva'), () => { B.prossimaMano(stato); selezionate.clear(); cronaca = ''; prepara(); }, true);
        if (mioTurno && s.fase === 'pesca') {
            bottone(Lingua.t('ramino.pescaTallone'), () => esegui(() => B.pesca(stato, false)), true);
            bottone(t('raccogli', { n: s.scarti.length }), () => esegui(() => B.pesca(stato, true))).disabled = !s.scarti.length;
        }
        if (mioTurno && s.fase === 'gioca') {
            const scelte = [...selezionate];
            bottone(Lingua.t('ramino.cala'), () => esegui(() => B.cala(stato, scelte))).disabled = scelte.length < 3;
            bottone(Lingua.t('ramino.scartaSelezionata'), () => esegui(() => B.scarta(stato, scelte[0]))).disabled = scelte.length !== 1;
            bottone(Lingua.t(ordine === 'valore' ? 'ramino.ordinaSeme' : 'ramino.ordinaValore'), () => { ordine = ordine === 'valore' ? 'seme' : 'valore'; disegna(); });
        }
        nuova.disabled = inPassaggio; select.disabled = inPassaggio; nomiPulsante.hidden = !due(); nomiPulsante.disabled = inPassaggio;
        const risultati = document.querySelector('#risultati'); risultati.hidden = !finita; risultati.textContent = '';
        if (finita) {
            const h = document.createElement('h2'); h.textContent = s.finita ? Lingua.t('ramino.fine') : t('fineMano', { n: s.numeroMano });
            const elenco = document.createElement('ul');
            s.esito.conti.forEach((k, g) => {
                const li = document.createElement('li');
                const segno = v => `${v > 0 ? '+' : ''}${v}`;
                const dettaglio = Object.entries(k.dettaglio).filter(([, v]) => v).map(([n, v]) => `${t(`voce.${n}`)} ${segno(v)}`).join(', ') || t('nessunPunto');
                li.textContent = t('conto', { nome: nome(g), punti: segno(k.totale), dettaglio, totale: s.punti[g] });
                elenco.appendChild(li);
            });
            risultati.append(h, elenco);
            if (s.finita) { const p = document.createElement('p'); p.textContent = t('vince', { nome: nome(s.vincitore) }); risultati.appendChild(p); }
        }
    }
    function descrivi(u) {
        if (!u) return '';
        const chi = nome(u.giocatore);
        const testi = [];
        if (u.tipo === 'tallone') testi.push(Lingua.t('ramino.pescaDalTallone', { chi }));
        if (u.tipo === 'scarti') testi.push(Lingua.plurale(u.quante, 'burraco.raccoglie', { chi }));
        if (u.tipo === 'cala') testi.push(Lingua.t('ramino.calaUna', { chi }));
        if (u.tipo === 'attacca') testi.push(u.carta ? Lingua.t('ramino.attacca', { chi, carta: C.nome(u.carta) }) : t('attaccaUna', { chi }));
        if (u.tipo === 'scarta' && u.carta) testi.push(Lingua.t('ramino.scarta', { chi, carta: C.nome(u.carta) }));
        if (u.pozzetto) testi.push(t(u.pozzetto === 'con lo scarto' ? 'prendePozzettoDopo' : 'prendePozzetto', { chi }));
        return testi.join(' ');
    }
    function esegui(azione) {
        const prima = stato.turno;
        if (!azione()) { scrivi(errore(stato.errore)); return; }
        selezionate = new Set([...selezionate].filter(id => stato.mani[vista].some(c => c.id === id)));
        cronaca = descrivi(stato.ultimo);
        if (stato.turno !== prima || stato.fase === 'fineMano') { selezionate.clear(); prepara(); } else { disegna(); scrivi(`${cronaca} ${invito()}`.trim()); }
    }
    function invito() {
        const s = stato;
        return t(s.fase === 'pesca' ? 'invitoPesca' : 'invitoGioca');
    }
    function testoFineMano() {
        const e = stato.esito;
        const conto = e.conti.map((k, g) => `${nome(g)} ${k.totale > 0 ? '+' : ''}${k.totale}`).join(', ');
        const inizio = e.chiude === null ? t('senzaChiusura') : t('chiude', { nome: nome(e.chiude) });
        return `${inizio} ${conto}.${stato.finita ? ` ${t('vince', { nome: nome(stato.vincitore) })}` : ''}`;
    }
    function pianifica(azione, attesa = 900) {
        const corrente = versione;
        timer = setTimeout(() => { timer = null; dopoPannello(azione, () => corrente === versione); }, attesa);
    }
    async function prepara() {
        const corrente = versione, s = stato;
        occupato = true; coperto = due();
        if (s.fase === 'fineMano') { occupato = false; coperto = false; disegna(); scrivi(`${cronaca} ${testoFineMano()}`.trim()); return; }
        const g = s.turno;
        if (umano(g)) {
            if (due()) {
                inPassaggio = true; disegna();
                await Giocatori.passaDispositivo(nome(g));
                if (corrente !== versione) return;
                inPassaggio = false;
            }
            vista = g; coperto = false; occupato = false; disegna();
            scrivi(`${cronaca} ${due() ? t('prefisso', { nome: nome(g), testo: invito() }) : invito()}`.trim());
        } else {
            coperto = false; disegna(); scrivi(`${cronaca} ${Lingua.t('ramino.staGiocando', { nome: nome(g) })}`.trim());
            pianifica(() => {
                const prima = stato.tavolo[g].length, pozzetto = stato.pozzettoPreso[g];
                B.turnoPC(stato);
                const testi = [];
                if (stato.tavolo[g].length > prima) testi.push(Lingua.plurale(stato.tavolo[g].length - prima, 'burraco.calaN', { nome: nome(g) }));
                if (!pozzetto && stato.pozzettoPreso[g]) testi.push(t('prendePozzetto', { chi: nome(g) }));
                if (stato.ultimo?.tipo === 'scarta') testi.push(Lingua.t('ramino.scartaCarta', { carta: C.nome(stato.ultimo.carta) }));
                cronaca = testi.join(' ') || t('haGiocato', { nome: nome(g) });
                prepara();
            });
        }
    }
    function nuovaPartita() {
        if (inPassaggio) return;
        clearTimeout(timer); timer = null; versione++;
        stato = B.crea(); vista = 0; selezionate = new Set(); cronaca = '';
        prepara();
    }
    select.addEventListener('change', nuovaPartita);
    nuova.addEventListener('click', nuovaPartita);
    if (typeof Tavola !== 'undefined') Tavola.opzione({ chiave: 'giochi_js_carte_immagini', etichetta: Lingua.t('carte.immaginiPiccole'),
        suCambio: v => { immagini = v; if (stato) disegna(); } });
    document.addEventListener('tavola:schermo', () => { if (stato) disegna(); });
    nomiPulsante.addEventListener('click', async () => { nomi = await Giocatori.chiediNomi(); disegna(); });
    nuovaPartita();
})();
