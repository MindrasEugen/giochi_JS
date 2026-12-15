
const contenitore = document.querySelector('#contenitore_gioco');
const scacchieraEl = document.querySelector('#scacchiera');
const messaggi = document.querySelector('#messaggi');
const selectModalita = document.querySelector('#modalitaGioco');
const difficolta = document.querySelector('#difficolta');
const pulsanteNomi = document.querySelector('#nomiGiocatori');
const pulsanteNuova = document.querySelector('#nuovaPartita');

const COLORE_PC = 'nero';
const MOSSE_PER_PATTA = 80; // 40 mosse a testa senza prese

let s = scacchieraIniziale();
let tocca = 'bianco';
let selezionato = null;
let mosseValide = [];
let ultimaMossa = null;
let finita = false;
let pcPensa = false;
let timerPC;
// Mentre il pannello del telefono (js/tavola.js) è aperto il computer aspetta; una nuova partita annulla l'attesa
let partita = 0;
function dopoPannello(fn) {
    const questa = partita;
    const esegui = () => { if (questa === partita) fn(); };
    if (typeof Tavola !== 'undefined') Tavola.quandoChiuso(esegui); else esegui();
}
let mosseSenzaPresa = 0;
let dueGiocatori = false;
let nomi = Giocatori.leggiNomi();

// 64 caselle: le scure sono pulsanti, le chiare solo decorative
const caselle = [];
for (let r = 0; r < LATO; r++) {
    for (let c = 0; c < LATO; c++) {
        const i = indice(r, c);
        let casella;
        if (scura(r, c)) {
            casella = document.createElement('button');
            casella.type = 'button';
            casella.className = 'casella-dama casella-dama--scura';
            casella.addEventListener('click', () => clicCasella(i));
        } else {
            casella = document.createElement('span');
            casella.className = 'casella-dama casella-dama--chiara';
            casella.setAttribute('aria-hidden', 'true');
        }
        scacchieraEl.appendChild(casella);
        caselle.push(casella);
    }
}

function nome(giocatore) {
    if (!dueGiocatori) return Lingua.t(giocatore === 'bianco' ? 'giocatori.tu' : 'giocatori.computer');
    return giocatore === 'bianco' ? nomi[0] : nomi[1];
}

function puoGiocareUmano() {
    return !finita && !pcPensa && (dueGiocatori || tocca !== COLORE_PC);
}

function disegna() {
    const tutte = finita ? [] : mosseLegali(s, tocca);
    const obbligate = new Set(tutte.filter(m => m.catture.length > 0).map(m => m.da));
    const destinazioni = new Set(mosseValide.map(m => m.a));
    for (let i = 0; i < 64; i++) {
        const casella = caselle[i];
        if (!casella.classList.contains('casella-dama--scura')) continue;
        const pezzo = s[i];
        casella.textContent = '';
        if (pezzo) {
            const segno = document.createElement('span');
            segno.className = `pezzo pezzo--${colore(pezzo)}${eDama(pezzo) ? ' pezzo--dama' : ''}`;
            segno.setAttribute('aria-hidden', 'true');
            casella.appendChild(segno);
        }
        casella.classList.toggle('casella-dama--selezionata', i === selezionato);
        casella.classList.toggle('casella-dama--destinazione', destinazioni.has(i));
        casella.classList.toggle('casella-dama--obbligata', puoGiocareUmano() && obbligate.has(i) && selezionato === null);
        casella.classList.toggle('casella-dama--ultima', ultimaMossa !== null && (ultimaMossa.da === i || ultimaMossa.a === i));
        const r = Math.floor(i / LATO) + 1, c = i % LATO + 1;
        const descrizione = pezzo ? Lingua.t(`dama.${eDama(pezzo) ? 'dama' : 'pedina'}${colore(pezzo) === 'bianco' ? 'Bianca' : 'Nera'}`) : Lingua.t('dama.vuota');
        casella.setAttribute('aria-label', Lingua.t('dama.casella', { r, c, descrizione: destinazioni.has(i) ? `${descrizione}, ${Lingua.t('tavolo.muoviQui')}` : descrizione }));
    }
    document.querySelector('#nomeBianco').textContent = nome('bianco');
    document.querySelector('#nomeNero').textContent = nome('nero');
    document.querySelector('#pezziBianco').textContent = conta(s, 'bianco').totale;
    document.querySelector('#pezziNero').textContent = conta(s, 'nero').totale;
    contenitore.dataset.turno = finita ? '' : tocca;
}

function aggiornaMessaggio() {
    if (finita) return;
    messaggi.className = '';
    if (!dueGiocatori && tocca === COLORE_PC) {
        messaggi.textContent = Lingua.t('tavolo.pensando');
        return;
    }
    const obbligo = mosseLegali(s, tocca).some(m => m.catture.length > 0);
    const chi = dueGiocatori ? Lingua.t('dama.toccaA', { nome: nome(tocca), colore: Lingua.t(`dama.${tocca}`) }) : Lingua.t('tavolo.toccaATe');
    messaggi.textContent = obbligo ? Lingua.t('dama.deviMangiare', { chi }) : chi;
}

function clicCasella(i) {
    if (!puoGiocareUmano()) return;
    // clic su una destinazione valida: si muove
    const mossa = mosseValide.find(m => m.a === i);
    if (mossa) {
        eseguiMossa(mossa);
        return;
    }
    // clic su un proprio pezzo: lo si seleziona (se ha mosse valide)
    if (colore(s[i]) === tocca) {
        const mosse = mosseLegali(s, tocca).filter(m => m.da === i);
        selezionato = mosse.length > 0 ? i : null;
        mosseValide = mosse;
        if (mosse.length === 0) {
            const obbligo = mosseLegali(s, tocca).some(m => m.catture.length > 0);
            messaggi.textContent = Lingua.t(obbligo ? 'dama.altroPezzo' : 'dama.nonMuove');
            messaggi.className = 'messaggio--errore';
        } else {
            aggiornaMessaggio();
        }
    } else {
        selezionato = null;
        mosseValide = [];
    }
    disegna();
}

function eseguiMossa(mossa) {
    s = applica(s, mossa);
    ultimaMossa = mossa;
    selezionato = null;
    mosseValide = [];
    mosseSenzaPresa = mossa.catture.length > 0 ? 0 : mosseSenzaPresa + 1;
    tocca = avversario(tocca);
    const vince = vincitore(s, tocca);
    if (vince) {
        finita = true;
        if (!dueGiocatori) {
            messaggi.textContent = Lingua.t(vince === COLORE_PC ? 'tavolo.vinceComputer' : 'tavolo.haiVinto');
            messaggi.className = vince === COLORE_PC ? 'messaggio--errore' : 'messaggio--successo';
        } else {
            messaggi.textContent = Lingua.t('dama.vince', { nome: nome(vince), colore: Lingua.t(`dama.${vince}`) });
            messaggi.className = 'messaggio--successo';
        }
    } else if (mosseSenzaPresa >= MOSSE_PER_PATTA) {
        finita = true;
        messaggi.textContent = Lingua.t('dama.patta');
        messaggi.className = '';
    }
    disegna();
    aggiornaMessaggio();
    if (!finita && !dueGiocatori && tocca === COLORE_PC) {
        turnoComputer();
    }
}

function turnoComputer() {
    pcPensa = true;
    disegna();
    timerPC = setTimeout(() => dopoPannello(() => {
        pcPensa = false;
        const mossa = mossaPC(s, COLORE_PC, difficolta.value);
        if (mossa) eseguiMossa(mossa);
    }), 500);
}

function iniziaPartita() {
    partita++;
    clearTimeout(timerPC);
    pcPensa = false;
    s = scacchieraIniziale();
    tocca = 'bianco';
    selezionato = null;
    mosseValide = [];
    ultimaMossa = null;
    finita = false;
    mosseSenzaPresa = 0;
    disegna();
    aggiornaMessaggio();
}

pulsanteNuova.addEventListener('click', iniziaPartita);
difficolta.addEventListener('change', iniziaPartita);

Giocatori.collegaBarra({
    select: selectModalita,
    pulsanteNomi,
    suCambioModalita: due => {
        dueGiocatori = due;
        difficolta.disabled = due;
        iniziaPartita();
    },
    suCambioNomi: nuoviNomi => {
        nomi = nuoviNomi;
        disegna();
        aggiornaMessaggio();
    }
});

iniziaPartita();
