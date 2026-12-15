
const carta = document.querySelector('#carta');
const forbici = document.querySelector('#forbici');
const sasso = document.querySelector('#sasso');
const sceltaPc = document.querySelector('.sceltaPc');
const risultato = document.querySelector('.risultato');
const puntiTu = document.querySelector('#puntiGiocatore');
const puntiPc = document.querySelector('#puntiComputer');
const manoGiocatore = document.querySelector('#manoGiocatore');
const manoComputer = document.querySelector('#manoComputer');
const nuovaPartita = document.querySelector('#nuovaPartita');
const selectModalita = document.querySelector('#modalitaGioco');
const pulsanteNomi = document.querySelector('#nomiGiocatori');
const turnoDue = document.querySelector('#turnoDue');
const nomeGiocatore = document.querySelector('#nomeGiocatore');
const nomeComputer = document.querySelector('#nomeComputer');


const scelte = ['carta', 'forbici', 'sasso'];
// Testi nella lingua scelta (sasso_carta_forbici/testi.js, Tappa 38)
const t = (chiave, valori) => Lingua.t(`sasso_carta_forbici.${chiave}`, valori);
const nomeScelta = scelta => t(`scelta.${scelta}`);
const icone = { carta: '✋', forbici: '✌️', sasso: '✊' };

let puntiGiocatore = 0;
let puntiComputer = 0;

// Modalità 2 giocatori: "giocatore" è il giocatore 1, "computer" diventa il giocatore 2.
// Il giocatore 1 sceglie per primo; la sua scelta resta coperta finché non sceglie anche il 2.
let dueGiocatori = false;
let nomi = Giocatori.leggiNomi();
let sceltaInAttesa = null;
aggiornaPunteggio();


function aggiornaPunteggio() {
    puntiTu.textContent = puntiGiocatore;
    puntiPc.textContent = puntiComputer;
}

// Mostra le due mani nell'arena e fa ripartire l'animazione di entrata
function mostraMani(sceltaGiocatore, sceltaComputer) {
    manoGiocatore.textContent = icone[sceltaGiocatore];
    manoComputer.textContent = icone[sceltaComputer];
    const mani = [manoGiocatore, manoComputer];
    for (let i = 0; i < mani.length; i++) {
        mani[i].classList.remove('mano--entra');
        void mani[i].offsetWidth; // forza il browser a "dimenticare" l'animazione precedente
        mani[i].classList.add('mano--entra');
    }
}

function giocaTurno(sceltaGiocatore) {
    if (dueGiocatori) {
        sceltaDue(sceltaGiocatore);
        return;
    }
    const indiceCasuale = Math.floor(Math.random() * 3);
    sceltaPc.textContent = t('sceltaPc', { scelta: nomeScelta(scelte[indiceCasuale]) });
    confronta(sceltaGiocatore, scelte[indiceCasuale]);
}

// Confronta le due scelte, assegna il punto e controlla la fine della partita
function confronta(sceltaGiocatore, sceltaAvversario) {
    mostraMani(sceltaGiocatore, sceltaAvversario);

    if (sceltaGiocatore === sceltaAvversario) {
        risultato.textContent = t('pareggio');
        risultato.className = 'risultato';
    } else if ((sceltaGiocatore === 'carta' && sceltaAvversario === 'sasso') || (sceltaGiocatore === 'forbici' && sceltaAvversario === 'carta') || (sceltaGiocatore === 'sasso' && sceltaAvversario === 'forbici')) {
        risultato.textContent = dueGiocatori ? t('vinceTurno', { nome: nomi[0] }) : t('haiVintoTurno');
        risultato.className = 'risultato messaggio--successo';
        ++puntiGiocatore
    } else {
        risultato.textContent = dueGiocatori ? t('vinceTurno', { nome: nomi[1] }) : t('haiPersoTurno');
        risultato.className = 'risultato messaggio--errore';
        ++puntiComputer
    };
    aggiornaPunteggio();
    finePartita();
}

// A 2 giocatori: la prima scelta viene messa da parte, poi si passa il dispositivo
async function sceltaDue(scelta) {
    if (sceltaInAttesa === null) {
        sceltaInAttesa = scelta;
        manoGiocatore.textContent = '❔';
        manoComputer.textContent = '❔';
        risultato.textContent = t('haScelto', { nome: nomi[0] });
        risultato.className = 'risultato';
        await Giocatori.passaDispositivo(nomi[1], t('passa', { primo: nomi[0], secondo: nomi[1] }));
        turnoDue.textContent = t('toccaA', { nome: nomi[1] });
        return;
    }
    const primaScelta = sceltaInAttesa;
    sceltaInAttesa = null;
    sceltaPc.textContent = t('scelteDue', { primo: nomi[0], sceltaPrimo: nomeScelta(primaScelta), secondo: nomi[1], sceltaSecondo: nomeScelta(scelta) });
    confronta(primaScelta, scelta);
    if (!carta.disabled) {
        turnoDue.textContent = t('toccaA', { nome: nomi[0] });
    }
}

carta.addEventListener('click', () => {
    giocaTurno('carta')
});
forbici.addEventListener('click', () => {
    giocaTurno('forbici')
});

sasso.addEventListener('click', () => {
    giocaTurno('sasso')
});

function finePartita() {
    if (puntiGiocatore === 5) {
        risultato.textContent = dueGiocatori ? t('vincePartita', { nome: nomi[0] }) : t('haiVintoPartita');
        risultato.className = 'risultato messaggio--successo risultato--finale';
        carta.disabled = true;
        forbici.disabled = true;
        sasso.disabled = true;
    } else if (puntiComputer === 5) {
        risultato.textContent = dueGiocatori ? t('vincePartita', { nome: nomi[1] }) : t('haiPersoPartita');
        risultato.className = 'risultato messaggio--errore risultato--finale';
        carta.disabled = true;
        forbici.disabled = true;
        sasso.disabled = true;
    }
    if (carta.disabled) {
        turnoDue.textContent = t('partitaFinita');
    }
};

function aggiornaNomi() {
    nomeGiocatore.textContent = dueGiocatori ? nomi[0] : t('tu');
    nomeComputer.textContent = dueGiocatori ? nomi[1] : t('pc');
}

nuovaPartita.addEventListener('click', ricomincia);

function ricomincia() {
    sceltaInAttesa = null;
    turnoDue.textContent = t('toccaA', { nome: nomi[0] });
    carta.disabled = false;
    forbici.disabled = false;
    sasso.disabled = false;
    puntiComputer = 0;
    puntiGiocatore = 0;
    risultato.className = 'risultato';
    risultato.textContent = t('buonaFortuna');
    sceltaPc.textContent = '';
    manoGiocatore.textContent = '❔';
    manoComputer.textContent = '❔';
    aggiornaPunteggio();
}

Giocatori.collegaBarra({
    select: selectModalita,
    pulsanteNomi,
    suCambioModalita: due => {
        dueGiocatori = due;
        turnoDue.hidden = !due;
        aggiornaNomi();
        ricomincia();
    },
    suCambioNomi: nuoviNomi => {
        nomi = nuoviNomi;
        aggiornaNomi();
    }
});
