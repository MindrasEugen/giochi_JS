
const contenitore = document.querySelector('#contenitore_gioco');
const grigliaMia = document.querySelector('#grigliaMia');
const grigliaNemica = document.querySelector('#grigliaNemica');
const campoNemico = document.querySelector('#campoNemico');
const disposizione = document.querySelector('#disposizione');
const istruzioni = document.querySelector('#istruzioniDisposizione');
const pulsanteRuota = document.querySelector('#ruota');
const pulsanteConferma = document.querySelector('#conferma');
const messaggi = document.querySelector('#messaggi');
const selectModalita = document.querySelector('#modalitaGioco');
const difficolta = document.querySelector('#difficolta');
const pulsanteNomi = document.querySelector('#nomiGiocatori');
const pulsanteNuova = document.querySelector('#nuovaPartita');

const RIGHE = 'ABCDEFGHIJ';
const ATTESA_PC = 700;      // millisecondi prima del colpo del computer
const ATTESA_CAMBIO = 1200; // millisecondi per leggere l'esito prima di passare il dispositivo

let flotte = [flottaVuota(), flottaVuota()];
let fasePartita = 'disposizione'; // 'disposizione' | 'gioco' | 'fine'
let chiDispone = 0;
let orizzontale = true;
let tocca = 0;
let inAttesa = false;
let coperto = false; // durante "Passa il dispositivo" le navi non si disegnano, così non si intravedono sotto il velo
let timer;
// Mentre il pannello del telefono (js/tavola.js) è aperto il computer aspetta; una nuova partita annulla l'attesa
let partita = 0;
function dopoPannello(fn) {
    const questa = partita;
    const esegui = () => { if (questa === partita) fn(); };
    if (typeof Tavola !== 'undefined') Tavola.quandoChiuso(esegui); else esegui();
}
let dueGiocatori = false;
let nomi = Giocatori.leggiNomi();

function creaGriglia(griglia, alClic) {
    const celle = [];
    for (let i = 0; i < LATO * LATO; i++) {
        const cella = document.createElement('button');
        cella.type = 'button';
        cella.className = 'cella-mare';
        cella.addEventListener('click', () => alClic(i));
        griglia.appendChild(cella);
        celle.push(cella);
    }
    return celle;
}
const celleMie = creaGriglia(grigliaMia, clicMia);
const celleNemiche = creaGriglia(grigliaNemica, clicNemica);

// Nome della nave nella lingua scelta: il motore usa il nome italiano (testi in battaglia_navale/testi.js, Tappa 43)
function nomeNave(nave, conArticolo = false) {
    return Lingua.t(`battaglia_navale.${conArticolo ? 'laNave' : 'nave'}.${nave.nome}`);
}

function coordinata(i) {
    return `${RIGHE[Math.floor(i / LATO)]}${(i % LATO) + 1}`;
}

function nome(indice) {
    if (!dueGiocatori) return Lingua.t(indice === 0 ? 'giocatori.tu' : 'giocatori.computer');
    return nomi[indice];
}

// Chi sta guardando lo schermo: a 1 giocatore sempre tu; a 2 giocatori chi dispone o chi spara
function vista() {
    if (!dueGiocatori) return 0;
    return fasePartita === 'disposizione' ? chiDispone : tocca;
}

function naviRimaste(flotta) {
    return flotta.navi.filter(n => !affondata(n)).length;
}

// Disegna una griglia: con "mostraNavi" si vedono le proprie navi, altrimenti solo i colpi
function disegnaGriglia(celle, flotta, mostraNavi, bersaglio) {
    celle.forEach((cella, i) => {
        const nave = naveIn(flotta, i);
        const colpo = flotta.colpi.get(i);
        const naveAffondata = nave && affondata(nave);
        cella.classList.toggle('cella-mare--nave', Boolean(nave) && (mostraNavi || naveAffondata));
        cella.classList.toggle('cella-mare--acqua', colpo === 'acqua');
        cella.classList.toggle('cella-mare--colpito', colpo === 'colpito');
        cella.classList.toggle('cella-mare--affondata', Boolean(naveAffondata));
        cella.textContent = colpo === 'acqua' ? '•' : (colpo === 'colpito' ? '✕' : '');
        cella.disabled = bersaglio ? (fasePartita !== 'gioco' || inAttesa || flotta.colpi.has(i) || (!dueGiocatori && tocca !== 0)) : fasePartita !== 'disposizione';
        let descrizione = Lingua.t('battaglia_navale.mare');
        if (colpo === 'acqua') descrizione = Lingua.t('battaglia_navale.acqua');
        else if (colpo === 'colpito') descrizione = naveAffondata ? Lingua.t('battaglia_navale.affondata', { nave: nomeNave(nave) }) : Lingua.t('battaglia_navale.colpito');
        else if (nave && mostraNavi) descrizione = nomeNave(nave);
        cella.setAttribute('aria-label', Lingua.t('battaglia_navale.cella', { casa: coordinata(i), descrizione }));
    });
}

function disegna() {
    const io = vista();
    const altro = 1 - io;
    disegnaGriglia(celleMie, flotte[io], !coperto, false);
    disegnaGriglia(celleNemiche, flotte[altro], fasePartita === 'fine', true);
    disposizione.hidden = fasePartita !== 'disposizione';
    campoNemico.hidden = fasePartita === 'disposizione';
    document.querySelector('#titoloMio').textContent = dueGiocatori ? Lingua.t('battaglia_navale.flottaDi', { nome: nome(io) }) : Lingua.t('battaglia_navale.tuaFlotta');
    document.querySelector('#titoloNemico').textContent = dueGiocatori ? Lingua.t('battaglia_navale.flottaDi', { nome: nome(altro) }) : Lingua.t('battaglia_navale.flottaNemica');
    document.querySelector('#nomeMio').textContent = dueGiocatori ? nome(io) : Lingua.t('battaglia_navale.tuaFlotta');
    document.querySelector('#nomeNemico').textContent = dueGiocatori ? nome(altro) : Lingua.t('battaglia_navale.flottaNemica');
    document.querySelector('#naviMie').textContent = naviRimaste(flotte[io]) || (fasePartita === 'disposizione' ? NAVI.length : 0);
    document.querySelector('#naviNemiche').textContent = fasePartita === 'disposizione' ? NAVI.length : naviRimaste(flotte[altro]);
    contenitore.dataset.fase = fasePartita;
    if (fasePartita === 'disposizione') {
        const prossima = NAVI[flotte[chiDispone].navi.length];
        // a 2 giocatori la frase comincia con il nome di chi dispone (chiavi ...Nome)
        const valori = { nome: nome(chiDispone), nave: prossima && nomeNave(prossima, true), n: prossima?.lunghezza };
        const chiave = prossima ? 'battaglia_navale.metti' : 'battaglia_navale.pronta';
        istruzioni.textContent = Lingua.t(dueGiocatori ? `${chiave}Nome` : chiave, valori);
        pulsanteConferma.disabled = Boolean(prossima);
        pulsanteRuota.textContent = Lingua.t(orizzontale ? 'battaglia_navale.orizzontale' : 'battaglia_navale.verticale');
    }
}

function clicMia(i) {
    if (fasePartita !== 'disposizione') return;
    const flotta = flotte[chiDispone];
    const modello = NAVI[flotta.navi.length];
    if (!modello) return;
    const celle = celleNave(i, modello.lunghezza, orizzontale);
    if (!posizioneValida(flotta.navi, celle)) {
        messaggi.textContent = Lingua.t(celle ? 'battaglia_navale.siTocca' : 'battaglia_navale.esce');
        messaggi.className = 'messaggio--errore';
        return;
    }
    flotta.navi.push(creaNave(modello, celle));
    messaggi.textContent = '';
    messaggi.className = '';
    disegna();
}

async function confermaFlotta() {
    if (flotte[chiDispone].navi.length < NAVI.length) return;
    if (!dueGiocatori) {
        flotte[1] = disponiACaso();
        iniziaBattaglia();
        return;
    }
    if (chiDispone === 0) {
        await passaCoperto(1, Lingua.t('battaglia_navale.passaDispone', { nome: nomi[1] }));
        chiDispone = 1;
        disegna();
        return;
    }
    await passaCoperto(0, Lingua.t('battaglia_navale.passaPronte', { nome: nomi[0] }));
    iniziaBattaglia();
}

// "Passa il dispositivo" con le navi nascoste sotto il velo
async function passaCoperto(indice, testo) {
    coperto = true;
    disegna();
    await Giocatori.passaDispositivo(nome(indice), testo);
    coperto = false;
}

function iniziaBattaglia() {
    fasePartita = 'gioco';
    tocca = 0;
    messaggi.textContent = dueGiocatori ? Lingua.t('battaglia_navale.spara', { nome: nome(0), altro: nome(1) }) : Lingua.t('battaglia_navale.sparaTu');
    messaggi.className = '';
    disegna();
}

function descriviEsito(esito, nave, i) {
    if (esito.esito === 'acqua') return Lingua.t('battaglia_navale.esitoAcqua', { casa: coordinata(i) });
    if (esito.esito === 'colpito') return Lingua.t('battaglia_navale.esitoColpito', { casa: coordinata(i) });
    return Lingua.t('battaglia_navale.esitoAffondato', { casa: coordinata(i), nave: nomeNave(nave) });
}

function controllaFine(chiSpara) {
    if (!tutteAffondate(flotte[1 - chiSpara])) return false;
    fasePartita = 'fine';
    if (!dueGiocatori) {
        messaggi.textContent = Lingua.t(chiSpara === 0 ? 'battaglia_navale.haiVinto' : 'battaglia_navale.haPerso');
        messaggi.className = chiSpara === 0 ? 'messaggio--successo' : 'messaggio--errore';
    } else {
        messaggi.textContent = Lingua.t('battaglia_navale.vince', { nome: nome(chiSpara), altro: nome(1 - chiSpara) });
        messaggi.className = 'messaggio--successo';
    }
    disegna();
    return true;
}

function clicNemica(i) {
    if (fasePartita !== 'gioco' || inAttesa) return;
    if (!dueGiocatori && tocca !== 0) return;
    const chiSpara = tocca;
    const esito = spara(flotte[1 - chiSpara], i);
    if (esito.esito === 'ripetuto') return;
    messaggi.textContent = descriviEsito(esito, esito.nave, i);
    messaggi.className = esito.esito === 'acqua' ? '' : 'messaggio--successo';
    if (controllaFine(chiSpara)) return;
    inAttesa = true;
    disegna();
    if (!dueGiocatori) {
        tocca = 1;
        timer = setTimeout(() => dopoPannello(colpoComputer), ATTESA_PC);
    } else {
        timer = setTimeout(async () => {
            await passaCoperto(1 - chiSpara, Lingua.t('battaglia_navale.passaSpara', { nome: nome(1 - chiSpara) }));
            tocca = 1 - chiSpara;
            inAttesa = false;
            messaggi.textContent = Lingua.t('battaglia_navale.spara', { nome: nome(tocca), altro: nome(1 - tocca) });
            messaggi.className = '';
            disegna();
        }, ATTESA_CAMBIO);
    }
}

function colpoComputer() {
    const i = mossaPC(flotte[0], difficolta.value);
    const esito = spara(flotte[0], i);
    inAttesa = false;
    tocca = 0;
    const testo = descriviEsito(esito, esito.nave, i);
    if (controllaFine(1)) return;
    messaggi.textContent = Lingua.t('battaglia_navale.colpoComputer', { esito: testo });
    messaggi.className = esito.esito === 'acqua' ? '' : 'messaggio--errore';
    disegna();
}

function iniziaPartita() {
    partita++;
    clearTimeout(timer);
    flotte = [flottaVuota(), flottaVuota()];
    fasePartita = 'disposizione';
    chiDispone = 0;
    tocca = 0;
    inAttesa = false;
    messaggi.textContent = '';
    messaggi.className = '';
    disegna();
}

pulsanteRuota.addEventListener('click', () => {
    orizzontale = !orizzontale;
    disegna();
});
document.querySelector('#casuale').addEventListener('click', () => {
    flotte[chiDispone] = disponiACaso();
    messaggi.textContent = '';
    disegna();
});
document.querySelector('#svuota').addEventListener('click', () => {
    flotte[chiDispone] = flottaVuota();
    disegna();
});
pulsanteConferma.addEventListener('click', confermaFlotta);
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
    }
});

iniziaPartita();
