

let parolaSegreta = listaParole[Math.floor(Math.random() * listaParole.length)];

let numeroErrori = 0;
let lettereScoperte = [];
let lettereUsate = [];
// Tastiera a schermo: sempre le 26 lettere base; una lettera scopre anche le sue versioni accentate (Tappa 44)
const alfabeto = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z'];
const disegni = [
    './pic/stato-0.png',
    './pic/stato-1.png',
    './pic/stato-2.png',
    './pic/stato-3.png',
    './pic/stato-4.png',
    './pic/stato-5.png',
    './pic/stato-6.png',
];


const parolaVisualizzata = document.querySelector('.parolaVisualizzata');
const lettera = document.querySelector('#lettera');
const laTuaLettera = document.querySelector('#laTuaLettera');
const errore = document.querySelector('.errore');
const messaggi = document.querySelector('.messaggi');
const lettereInserite = document.querySelector('.lettereUsate');
const prova = document.querySelector('#prova');
const nuovaPartita = document.querySelector('#nuovaPartita');
// il testo del pulsante lo scrive sempre il codice (cambia in «Prossimo round» in due): niente data-t nell'HTML
nuovaPartita.textContent = Lingua.t('il_impiccato.nuovaPartita');
const tastiera = document.querySelector('#tastiera');
const disegno = document.querySelector('#disegno');
const vite = document.querySelectorAll('.vita');
const contaErrori = document.querySelector('#contaErrori');
const selectModalita = document.querySelector('#modalitaGioco');
const pulsanteNomi = document.querySelector('#nomiGiocatori');
const punteggiDue = document.querySelector('#punteggiDue');
const turnoDue = document.querySelector('#turnoDue');

// Sul telefono (Tappa 27.5) si gioca con la tastiera sullo schermo e il campo di testo è nascosto:
// dargli il fuoco aprirebbe la tastiera del telefono sopra il gioco
function fuocoAlCampo() {
    if (typeof Tavola !== 'undefined' && Tavola.telefono()) return;
    laTuaLettera.focus();
}
fuocoAlCampo();

// Modalità 2 giocatori: a ogni round uno sceglie la parola e l'altro la indovina, poi si scambiano
let dueGiocatori = false;
let nomi = Giocatori.leggiNomi();
let punti = [0, 0];
let chiSceglie = 0; // indice del giocatore che sceglie la parola in questo round


for (let i = 0; i < alfabeto.length; i++) {
    const tasto = document.createElement('button');
    tasto.type = 'button';
    tasto.textContent = alfabeto[i];
    tastiera.appendChild(tasto);
    tasto.addEventListener('click', () => {
        provaLettera(alfabeto[i]);
        fuocoAlCampo();
    })
};

// Prepara la parola nascosta: una tessera vuota per ogni lettera
function preparaParola() {
    lettereScoperte = [];
    parolaVisualizzata.textContent = '';
    for (let i = 0; i < parolaSegreta.length; i++) {
        lettereScoperte.push('_');
        const tessera = document.createElement('span');
        tessera.className = 'tessera';
        parolaVisualizzata.appendChild(tessera);
    }
    aggiornaDescrizioneParola();
}

// Per i lettori di schermo la parola viene letta come "c _ _ a"
function aggiornaDescrizioneParola() {
    parolaVisualizzata.setAttribute('aria-label', Lingua.t('il_impiccato.parola', { lettere: lettereScoperte.join(' ') }));
}

function scopriTessera(indice, classe) {
    const tessera = parolaVisualizzata.children[indice];
    tessera.textContent = parolaSegreta[indice];
    tessera.classList.add(classe);
}

// Le vite perse diventano grigie, una per ogni errore
function aggiornaVite() {
    for (let i = 0; i < vite.length; i++) {
        vite[i].classList.toggle('vita--persa', i >= vite.length - numeroErrori);
    }
    contaErrori.textContent = `${numeroErrori}/6`;
}

function bloccaPartita() {
    const tasti = tastiera.querySelectorAll('button');
    for (let i = 0; i < tasti.length; i++) {
        tasti[i].disabled = true;
    };
    laTuaLettera.disabled = true;
    prova.disabled = true;
}

function provaLettera(letteraScelta) {

    if (numeroErrori >= 6 || !lettereScoperte.includes('_')) {
        return
    }

    if (lettereUsate.includes(letteraScelta)) {
        messaggi.className = 'messaggi messaggio--avviso';
        messaggi.textContent = Lingua.t('il_impiccato.giaUsata');
        return
    } else {
        lettereUsate.push(letteraScelta);
        lettereInserite.textContent = Lingua.t('il_impiccato.provate', { lettere: lettereUsate.join(', ') });
        messaggi.className = 'messaggi';
        messaggi.textContent = '';
    }

    // la lettera base scopre anche quelle accentate: «e» trova é, è, ê; «s» trova ș; «a» trova ä, ă, â
    const uguale = i => pulisciParola(parolaSegreta[i]) === letteraScelta;
    const presente = [...parolaSegreta].some((_, i) => uguale(i));

    // il tasto diventa verde se la lettera c'è, rosso se non c'è
    const tasti = tastiera.querySelectorAll('button');
    for (let i = 0; i < tasti.length; i++) {
        if (tasti[i].textContent === letteraScelta) {
            tasti[i].disabled = true;
            tasti[i].classList.add(presente ? 'tasto--giusto' : 'tasto--sbagliato');
        }
    };

    if (presente) {
        for (let i = 0; i < parolaSegreta.length; i++) {
            if (uguale(i)) {
                lettereScoperte[i] = parolaSegreta[i];
                scopriTessera(i, 'tessera--scoperta');
            }
        };
        aggiornaDescrizioneParola();
        errore.textContent = '';
    } else {
        errore.textContent = Lingua.t('il_impiccato.assente', { n: ++numeroErrori });
        disegno.src = disegni[numeroErrori];
    }
    aggiornaVite();


    if (!lettereScoperte.includes('_')) {
        messaggi.className = 'messaggi messaggio--successo';
        messaggi.textContent = dueGiocatori ? Lingua.t('il_impiccato.indovinataDa', { nome: nomi[1 - chiSceglie] }) : Lingua.t('il_impiccato.indovinata');
        bloccaPartita();
        fineRound(true);
    } else if (numeroErrori >= 6) {
        messaggi.className = 'messaggi messaggio--errore';
        // la parola viene dalla lista del gioco o è stata pulita da pulisciParola (solo lettere): niente HTML
        messaggi.innerHTML = `${Lingua.t('il_impiccato.perso')}
        <strong>${parolaSegreta}</strong>`
        // mostra le lettere che mancavano, in un altro colore
        for (let i = 0; i < parolaSegreta.length; i++) {
            if (lettereScoperte[i] === '_') {
                scopriTessera(i, 'tessera--rivelata');
            }
        }
        bloccaPartita();
        fineRound(false);
    };
}


preparaParola();
aggiornaVite();


lettera.addEventListener('submit', (event) => {
    event.preventDefault();
    // una lettera accentata scritta a mano (é, ș) conta come la sua lettera base
    const tentativo = pulisciParola(laTuaLettera.value).slice(0, 1);
    laTuaLettera.value = '';
    fuocoAlCampo();
    provaLettera(tentativo);

});

// Prepara una partita con la parola indicata
function avviaPartita(parola) {
    parolaSegreta = parola;
    numeroErrori = 0;
    lettereUsate = [];
    preparaParola();
    aggiornaVite();
    messaggi.className = 'messaggi';
    messaggi.textContent = '';
    lettereInserite.textContent = '';
    errore.textContent = '';
    disegno.src = disegni[numeroErrori];
    const tasti = tastiera.querySelectorAll('button');
    for (let i = 0; i < tasti.length; i++) {
        tasti[i].disabled = false;
        tasti[i].classList.remove('tasto--giusto', 'tasto--sbagliato');
    };
    laTuaLettera.disabled = false;
    prova.disabled = false;
    fuocoAlCampo();
    laTuaLettera.value = '';
}

function parolaCasuale() {
    return listaParole[Math.floor(Math.random() * listaParole.length)];
}

// Toglie gli accenti e mette in minuscolo: "Perché" diventa "perche"
function pulisciParola(testo) {
    return testo.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

function controllaParola(testo) {
    const parola = pulisciParola(testo);
    if (!/^[a-z]+$/.test(parola)) {
        return Lingua.t('il_impiccato.soloLettere');
    }
    if (parola.length < 3 || parola.length > 12) {
        return Lingua.t('il_impiccato.lunghezza');
    }
    return '';
}

function aggiornaPunteggi() {
    document.querySelector('#nomeG1').textContent = nomi[0];
    document.querySelector('#nomeG2').textContent = nomi[1];
    document.querySelector('#puntiG1').textContent = punti[0];
    document.querySelector('#puntiG2').textContent = punti[1];
}

// Un round a 2 giocatori: chi sceglie scrive la parola di nascosto, poi passa il dispositivo a chi indovina
async function avviaRoundDue() {
    const indovina = 1 - chiSceglie;
    bloccaPartita();
    turnoDue.textContent = Lingua.t('il_impiccato.sceglie', { nome: nomi[chiSceglie] });
    const parola = await Giocatori.chiediSegreto({
        titolo: Lingua.t('il_impiccato.titoloSegreto', { nome: nomi[chiSceglie] }),
        testo: Lingua.t('il_impiccato.nonGuardare', { nome: nomi[indovina] }),
        etichetta: Lingua.t('il_impiccato.etichettaSegreto'),
        controlla: controllaParola
    });
    await Giocatori.passaDispositivo(nomi[indovina], Lingua.t('il_impiccato.passa', { indovina: nomi[indovina], sceglie: nomi[chiSceglie] }));
    turnoDue.textContent = Lingua.t('il_impiccato.turno', { indovina: nomi[indovina], sceglie: nomi[chiSceglie] });
    avviaPartita(pulisciParola(parola));
}

// Fine di una partita: a 2 giocatori il punto va a chi indovina, oppure a chi ha scelto la parola
function fineRound(indovinata) {
    if (!dueGiocatori) {
        return;
    }
    const vincitore = indovinata ? 1 - chiSceglie : chiSceglie;
    punti[vincitore]++;
    aggiornaPunteggi();
    chiSceglie = 1 - chiSceglie;
    turnoDue.textContent = Lingua.t('il_impiccato.punto', { vincitore: nomi[vincitore], sceglie: nomi[chiSceglie] });
    nuovaPartita.textContent = Lingua.t('il_impiccato.prossimoRound');
}

function impostaModalita(due) {
    dueGiocatori = due;
    punti = [0, 0];
    chiSceglie = 0;
    punteggiDue.hidden = !due;
    turnoDue.hidden = !due;
    nuovaPartita.textContent = Lingua.t(due ? 'il_impiccato.prossimoRound' : 'il_impiccato.nuovaPartita');
    aggiornaPunteggi();
    if (due) {
        avviaRoundDue();
    } else {
        avviaPartita(parolaCasuale());
    }
}

Giocatori.collegaBarra({
    select: selectModalita,
    pulsanteNomi,
    suCambioModalita: impostaModalita,
    suCambioNomi: nuoviNomi => {
        nomi = nuoviNomi;
        aggiornaPunteggi();
    }
});

nuovaPartita.addEventListener('click', () => {
    if (dueGiocatori) {
        avviaRoundDue();
    } else {
        avviaPartita(parolaCasuale());
    }
});
