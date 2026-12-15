// Vocabolario della lingua scelta (cinque_lettere/parole-<lingua>.js, Tappa 44). Le parole si confrontano senza
// accenti (é = e, ș = s, ä = a): la chiave è la parola senza accenti, il valore come si scrive davvero (CAFÉS).
const vocabolario = new Map([...PAROLE_CINQUE, ...PAROLE_CINQUE_EXTRA].map(p => [CinqueLettere.normalizza(p), p]));
const scritta = parola => (vocabolario.get(parola) || parola).toUpperCase();
// Gli errori del motore restano in italiano (li controllano i test): la pagina li traduce
const ERRORI = {
    'Scrivi una parola di cinque lettere, senza spazi o apostrofi.': 'cinque_lettere.erroreLettere',
    'Questa parola non è nel vocabolario del gioco. Provane un’altra.': 'cinque_lettere.erroreVocabolario',
    'La partita è finita. Inizia una nuova partita.': 'cinque_lettere.erroreFinita',
    'Hai già provato questa parola: scegli un altro tentativo.': 'cinque_lettere.erroreRipetuta'
};
const traduciErrore = errore => (ERRORI[errore] ? Lingua.t(ERRORI[errore]) : errore);
const campo = document.querySelector('#parola');
const modulo = document.querySelector('#modulo');
const invia = document.querySelector('#invia');
const nuova = document.querySelector('#nuovaPartita');
const messaggi = document.querySelector('#messaggi');
const tabella = document.querySelector('#tentativi');
const tastiera = document.querySelector('#tastiera');
const selectModalita = document.querySelector('#modalitaGioco');
const pulsanteNomi = document.querySelector('#nomiGiocatori');
const descrizioni = { esatta: Lingua.t('cinque_lettere.esatta'), presente: Lingua.t('cinque_lettere.presente'), assente: Lingua.t('cinque_lettere.assente') };
const simboli = { esatta: '✓', presente: '↔', assente: '–' };
let partita = null, sfida = null, dueGiocatori = false, inPreparazione = false, generazione = 0, secondoInAttesa = false;
let nomi = Giocatori.leggiNomi();

const righe = [];
for (let r = 0; r < 6; r++) {
    const riga = document.createElement('li');
    riga.className = 'riga-lettere';
    const celle = [];
    for (let i = 0; i < 5; i++) {
        const cella = document.createElement('span');
        cella.className = 'tessera-lettera'; cella.setAttribute('aria-hidden', 'true');
        const lettera = document.createElement('span'), indizio = document.createElement('small');
        indizio.className = 'indizio-lettera'; cella.append(lettera, indizio); riga.appendChild(cella);
        celle.push({ cella, lettera, indizio });
    }
    righe.push({ riga, celle }); tabella.appendChild(riga);
}
const tasti = new Map();
// Le tre righe della tastiera come nella lingua scelta (AZERTY in francese, QWERTZ in tedesco)
for (const lettere of Lingua.t('cinque_lettere.tastiera').split('|')) {
    const riga = document.createElement('div'); riga.className = 'tastiera-riga';
    for (const lettera of lettere) {
        const tasto = document.createElement('button');
        tasto.type = 'button'; tasto.className = 'tasto-lettera'; tasto.textContent = lettera.toUpperCase();
        tasto.addEventListener('click', () => scrivi(lettera));
        tasti.set(lettera, tasto); riga.appendChild(tasto);
    }
    tastiera.appendChild(riga);
}
const cancella = document.querySelector('#cancella');
const invioTastiera = document.querySelector('#invioTastiera');
const giocabile = () => partita && !partita.finita && !inPreparazione;

function messaggio(testo, tipo = '') { messaggi.textContent = testo; messaggi.className = tipo ? `messaggio--${tipo}` : ''; }
function aggiornaSfida() {
    document.querySelector('#punteggiDue').hidden = !dueGiocatori;
    document.querySelector('#turnoDue').hidden = !dueGiocatori;
    for (let i = 0; i < 2; i++) {
        document.querySelector(`#nomeG${i + 1}`).textContent = nomi[i];
        const n = sfida?.risultati[i];
        document.querySelector(`#puntiG${i + 1}`).textContent = n == null ? '–' : n > 6 ? Lingua.t('cinque_lettere.nonTrovata') : Lingua.plurale(n, 'cinque_lettere.tentativiBreve');
    }
}
function disegna() {
    const attivi = Boolean(giocabile());
    righe.forEach(({ riga, celle }, r) => {
        const prova = partita?.tentativi[r];
        const corrente = attivi && r === partita.tentativi.length;
        const parola = prova?.parola || (corrente ? campo.value : '');
        riga.classList.toggle('riga-lettere--corrente', corrente);
        celle.forEach(({ cella, lettera, indizio }, i) => {
            const esito = prova?.esiti[i];
            lettera.textContent = parola[i]?.toUpperCase() || '';
            indizio.textContent = esito ? simboli[esito] : '';
            if (esito) cella.dataset.esito = esito; else delete cella.dataset.esito;
        });
        riga.setAttribute('aria-label', prova
            ? Lingua.t('cinque_lettere.riga', { n: r + 1, dettagli: [...prova.parola].map((l, i) => Lingua.t('cinque_lettere.letteraEsito', { lettera: l.toUpperCase(), esito: descrizioni[prova.esiti[i]] })).join('; ') })
            : parola ? Lingua.t('cinque_lettere.riga', { n: r + 1, dettagli: [...parola.toUpperCase()].join(' ') }) : Lingua.t('cinque_lettere.rigaVuota', { n: r + 1 }));
    });
    for (const [lettera, tasto] of tasti) {
        const esito = partita?.tastiera[lettera];
        tasto.disabled = !attivi;
        if (esito) tasto.dataset.esito = esito; else delete tasto.dataset.esito;
        tasto.setAttribute('aria-label', esito ? Lingua.t('cinque_lettere.tasto', { lettera: lettera.toUpperCase(), esito: descrizioni[esito] }) : lettera.toUpperCase());
    }
    campo.disabled = !attivi; invia.disabled = !attivi; cancella.disabled = !attivi; invioTastiera.disabled = !attivi;
    nuova.disabled = inPreparazione; selectModalita.disabled = inPreparazione; pulsanteNomi.disabled = inPreparazione;
    document.querySelector('#contaTentativi').textContent = `${partita?.tentativi.length || 0} / 6`;
    aggiornaSfida();
}
function scrivi(lettera) {
    if (!giocabile() || campo.value.length >= 5) return;
    campo.value += lettera; messaggio(''); disegna();
}
function togli() {
    if (!giocabile()) return;
    campo.value = campo.value.slice(0, -1); messaggio(''); disegna();
}
function fineTurno() {
    if (!dueGiocatori) { nuova.textContent = Lingua.t('cinque_lettere.nuovaParola'); return; }
    CinqueLettere.registra(sfida, partita);
    if (!sfida.finita) {
        secondoInAttesa = true;
        document.querySelector('#turnoDue').textContent = Lingua.t('cinque_lettere.prossimaParola', { sceglie: nomi[1], indovina: nomi[0] });
        nuova.textContent = Lingua.t('cinque_lettere.secondoTurno');
    } else {
        secondoInAttesa = false;
        const vincitore = CinqueLettere.vincitore(sfida);
        const esito = vincitore === null ? Lingua.t('cinque_lettere.pareggio') : Lingua.t('cinque_lettere.vince', { nome: nomi[vincitore] });
        document.querySelector('#turnoDue').textContent = esito;
        messaggio(`${messaggi.textContent} ${esito}`, 'successo');
        nuova.textContent = Lingua.t('cinque_lettere.nuovaSfida');
    }
}
function conferma() {
    if (!giocabile()) return;
    const esito = CinqueLettere.tenta(partita, campo.value, vocabolario);
    if (esito.errore) { messaggio(traduciErrore(esito.errore), 'errore'); return; }
    campo.value = '';
    if (partita.finita) {
        messaggio(partita.vinta ? Lingua.plurale(partita.tentativi.length, 'cinque_lettere.trovata', { parola: scritta(partita.segreta) })
            : Lingua.t('cinque_lettere.finiti', { parola: scritta(partita.segreta) }), partita.vinta ? 'successo' : 'errore');
        fineTurno();
    } else {
        const riepilogo = partita.tentativi.at(-1);
        const esatte = riepilogo.esiti.filter(e => e === 'esatta').length;
        messaggio(`${Lingua.plurale(esatte, 'cinque_lettere.alPosto', { parola: riepilogo.parola.toUpperCase() })} ${Lingua.plurale(6 - partita.tentativi.length, 'cinque_lettere.restano')}`);
    }
    disegna();
}
function avvia(parola) {
    partita = CinqueLettere.crea(parola, vocabolario); campo.value = '';
    messaggio(Lingua.t('cinque_lettere.prima')); disegna(); campo.focus();
}
async function nuovaPartita() {
    if (inPreparazione) return;
    const versione = ++generazione;
    campo.value = ''; partita = null;
    if (!dueGiocatori) {
        sfida = null; nuova.textContent = Lingua.t('cinque_lettere.nuovaParola');
        avvia(PAROLE_CINQUE[Math.floor(Math.random() * PAROLE_CINQUE.length)]); return;
    }
    if (!secondoInAttesa) sfida = CinqueLettere.creaSfida();
    secondoInAttesa = false;
    const sceglie = sfida.turno, indovina = 1 - sceglie;
    inPreparazione = true; nuova.textContent = Lingua.t('cinque_lettere.nuovaSfida');
    document.querySelector('#turnoDue').textContent = Lingua.t('cinque_lettere.sceglie', { nome: nomi[sceglie] });
    messaggio(Lingua.t('cinque_lettere.passaChiSceglie'));
    disegna();
    try {
        const parola = await Giocatori.chiediSegreto({
            titolo: Lingua.t('cinque_lettere.titoloSegreto', { nome: nomi[sceglie] }),
            testo: Lingua.t('cinque_lettere.testoSegreto', { nome: nomi[indovina] }),
            etichetta: Lingua.t('cinque_lettere.etichettaSegreto'), controlla: testo => traduciErrore(CinqueLettere.controlla(testo, vocabolario))
        });
        if (versione !== generazione) return;
        await Giocatori.passaDispositivo(nomi[indovina]);
        if (versione !== generazione) return;
        inPreparazione = false;
        document.querySelector('#turnoDue').textContent = Lingua.t('cinque_lettere.turno', { indovina: nomi[indovina], sceglie: nomi[sceglie] });
        avvia(parola);
    } catch {
        inPreparazione = false; partita = null;
        messaggio(Lingua.t('cinque_lettere.interrotta'), 'errore'); disegna();
    }
}
modulo.addEventListener('submit', e => { e.preventDefault(); conferma(); });
campo.addEventListener('input', e => {
    if (e.isComposing) return;
    campo.value = CinqueLettere.normalizza(campo.value).replace(/[^a-z]/g, '').slice(0, 5);
    messaggio(''); disegna();
});
cancella.addEventListener('click', togli);
invioTastiera.addEventListener('click', conferma);
nuova.addEventListener('click', nuovaPartita);
document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.copertura')) return;
    if (e.target instanceof Element && e.target.matches('input, select, textarea')) return;
    if (e.target instanceof Element && e.target.matches('button, a, summary') && ['Enter', ' '].includes(e.key)) return;
    // anche una lettera accentata della tastiera fisica (é, ș, ä) conta come la sua lettera base
    const base = e.key.length === 1 ? CinqueLettere.normalizza(e.key) : '';
    if (/^[a-z]$/.test(base)) { e.preventDefault(); scrivi(base); }
    else if (e.key === 'Backspace') { e.preventDefault(); togli(); }
    else if (e.key === 'Enter') { e.preventDefault(); conferma(); }
});
Giocatori.collegaBarra({ select: selectModalita, pulsanteNomi,
    suCambioModalita: due => {
        if (inPreparazione) return;
        dueGiocatori = due; sfida = null; secondoInAttesa = false; nuovaPartita();
    },
    suCambioNomi: n => { nomi = n; disegna(); if (dueGiocatori && partita && !partita.finita) document.querySelector('#turnoDue').textContent = Lingua.t('cinque_lettere.turno', { indovina: nomi[1 - sfida.turno], sceglie: nomi[sfida.turno] }); }
});
document.querySelector('#numeroParole').textContent = Lingua.numero(vocabolario.size);
nuovaPartita();
