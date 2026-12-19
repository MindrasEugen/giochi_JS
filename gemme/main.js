// Pagina di Gemme (Tappa 48): griglia, scambi con il dito, il mouse e la tastiera, animazioni, obiettivi,
// fine del livello e salvataggio dei progressi. La logica sta in funzioni.js (oggetto Gemme).
//
// Le animazioni sono classi aggiunte alle gemme (gemma--scambio, gemma--rimbalzo, gemma--via, gemma--cade,
// gemma--nata) e alle caselle (casella--colpita, casella--ghiaccio-rotto); le durate arrivano al CSS come variabili.
// Nel CSS sono tutte animazioni @keyframes, non transizioni: lo <span> della gemma è nuovo a ogni disegno.
// Ogni passo aspetta la fine del precedente con setTimeout; durante le animazioni non si può giocare.

const grigliaEl = document.querySelector('#griglia');
const messaggi = document.querySelector('#messaggi');
const obiettiviEl = document.querySelector('#obiettivi');
const riepilogo = document.querySelector('#riepilogo');
const azioni = document.querySelector('#azioni');
const pulsanteSuggerimento = document.querySelector('#suggerimento');
const pulsanteContinua = document.querySelector('#continua');
const avviso = document.querySelector('#avviso');
const pulsanteAvviso = document.querySelector('#avviso_continua');
const pulsanteRicomincia = document.querySelector('#ricomincia');
const pulsantePrima = document.querySelector('#livelloPrima');
const pulsanteDopo = document.querySelector('#livelloDopo');

const CHIAVE_PROGRESSI = 'gemme.progressi';
const riduciMovimento = typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const DURATA = riduciMovimento
    ? { scambio: 0, via: 80, caduta: 0, nascita: 0 }
    : { scambio: 170, via: 230, caduta: 280, nascita: 220 };
for (const [nome, ms] of Object.entries(DURATA)) grigliaEl.style.setProperty(`--durata-${nome}`, `${ms}ms`);
const DURATA_AVVISO = 2500;   // quanto resta a schermo l'avviso «Livello superato» prima del livello successivo
avviso.style.setProperty('--durata-avviso', `${DURATA_AVVISO}ms`);   // per la barra che si svuota nel CSS

const caso = () => Math.random();

let progressi = leggiProgressi();
let numero = progressi.raggiunto;   // livello in gioco
let stato = null;
let caselle = [];                   // un pulsante per casella
let gemmeEl = [];                   // lo <span> della gemma dentro ogni casella
let obiettiviMostrati = [];         // { obiettivo, li, conto }
let selezionata = null;             // casella scelta con un tocco o con Invio
let fuoco = 0;                      // casella raggiungibile con Tab (le altre si raggiungono con le frecce)
let suggerite = [];
let timerSuggerimento = null;
let occupato = false;               // animazione in corso
let finito = false;
let puntiMostrati = 0;
let generazione = 0;                // cambia a ogni nuovo livello: le attese del livello vecchio non fanno nulla
let trascinamento = null;           // { indice, x, y } dal pointerdown
let ultimoTocco = { indice: null, quando: 0 };   // per riconoscere il doppio tocco su una gemma speciale
const DOPPIO_TOCCO = 450;           // ms massimi tra i due tocchi
let ignoraClic = false;             // dopo uno scorrimento del dito il clic che segue non conta

// --- Progressi salvati (livello raggiunto e record per livello) ---

function leggiProgressi() {
    try {
        const dati = JSON.parse(localStorage.getItem(CHIAVE_PROGRESSI));
        if (dati && Number.isInteger(dati.raggiunto) && dati.raggiunto >= 1) {
            return { raggiunto: dati.raggiunto, record: dati.record && typeof dati.record === 'object' ? dati.record : {} };
        }
    } catch { /* dati assenti o rovinati: si riparte dal livello 1 */ }
    return { raggiunto: 1, record: {} };
}

function salvaProgressi() {
    try { localStorage.setItem(CHIAVE_PROGRESSI, JSON.stringify(progressi)); } catch { /* senza localStorage vale solo per questa visita */ }
}

// --- Disegno ---

function aspetta(ms, funzione) {
    const mia = generazione;
    return setTimeout(() => { if (mia === generazione) funzione(); }, ms);
}

function nomeGemma(casella) {
    if (casella === null) return '';
    if (Gemme.ePietra(casella)) return 'pietra';
    return casella.speciale === 'prisma' ? 'prisma' : Gemme.COLORI[casella.tipo];
}

function svgDi(casella) {
    if (casella === null) return '';
    if (Gemme.ePietra(casella)) return '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><use href="#disegno-pietra"></use></svg>';
    const segno = casella.speciale && casella.speciale !== 'prisma'
        ? `<use class="gemma-segno" href="#segno-${casella.speciale}"></use>` : '';
    return `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><use href="#gemma-${nomeGemma(casella)}"></use>${segno}</svg>`;
}

function descrizione(indice, casella, ghiacciata) {
    const parti = [];
    if (casella === null) parti.push(Lingua.t('gemme.nome.vuota'));
    else if (Gemme.ePietra(casella)) parti.push(Lingua.t(casella.pietra > 1 ? 'gemme.nome.pietraDura' : 'gemme.nome.pietra'));
    else {
        parti.push(Lingua.t(`gemme.nome.${nomeGemma(casella)}`));
        if (casella.speciale && casella.speciale !== 'prisma') parti.push(Lingua.t(`gemme.speciale.${casella.speciale}`));
    }
    if (ghiacciata) parti.push(Lingua.t('gemme.sottoGhiaccio'));
    if (suggerite.includes(indice)) parti.push(Lingua.t('gemme.consigliata'));
    return Lingua.t('gemme.casella', { riga: Gemme.riga(indice) + 1, colonna: Gemme.colonna(indice) + 1, contenuto: parti.join(', ') });
}

function creaCaselle() {
    grigliaEl.textContent = '';
    caselle = [];
    gemmeEl = [];
    for (let i = 0; i < Gemme.LATO * Gemme.LATO; i++) {
        const casella = document.createElement('button');
        casella.type = 'button';
        casella.dataset.indice = String(i);
        grigliaEl.appendChild(casella);
        caselle.push(casella);
        gemmeEl.push(null);   // lo <span> della gemma lo crea disegna()
    }
}

// Disegna una griglia (quella dello stato o una copia di un passo dell'animazione) con il suo ghiaccio
function disegna(griglia = stato.griglia, ghiaccio = stato.ghiaccio) {
    griglia.forEach((casella, i) => {
        const pietra = casella !== null && Gemme.ePietra(casella);
        const classi = ['casella'];
        if (ghiaccio[i]) classi.push('casella--ghiaccio');
        if (pietra) classi.push('casella--pietra');
        if (pietra && casella.pietra > 1) classi.push('casella--pietra-dura');
        if (i === selezionata) classi.push('casella--selezionata');
        if (suggerite.includes(i)) classi.push('casella--suggerita');
        const bottone = caselle[i];
        bottone.className = classi.join(' ');
        bottone.dataset.gemma = nomeGemma(casella);
        bottone.dataset.speciale = casella && !pietra && casella.speciale ? casella.speciale : '';
        bottone.tabIndex = i === fuoco ? 0 : -1;
        bottone.setAttribute('aria-pressed', String(i === selezionata));
        bottone.setAttribute('aria-label', descrizione(i, casella, ghiaccio[i]));
        // Ogni volta uno <span> nuovo: così un'animazione con lo stesso nome del passo prima riparte da capo
        const gemma = document.createElement('span');
        bottone.textContent = '';
        bottone.appendChild(gemma);
        gemmeEl[i] = gemma;
        if (casella === null) gemma.className = 'gemma gemma--vuota';
        else if (pietra) gemma.className = 'pietra';
        else gemma.className = `gemma gemma--${nomeGemma(casella)}${casella.speciale ? ` gemma--${casella.speciale}` : ''}`;
        gemma.innerHTML = svgDi(casella);
    });
}

function disegnaObiettivi() {
    obiettiviEl.textContent = '';
    obiettiviMostrati = stato.livello.obiettivi.map(obiettivo => {
        const li = document.createElement('li');
        li.className = `obiettivo obiettivo--${obiettivo.tipo}`;
        const icona = document.createElement('span');
        icona.setAttribute('aria-hidden', 'true');
        if (obiettivo.tipo === 'punti') {
            icona.className = 'obiettivo__icona';
            icona.textContent = '★';
        } else if (obiettivo.tipo === 'colore') {
            icona.className = `obiettivo__icona gemma gemma--${Gemme.COLORI[obiettivo.colore]}`;
            icona.innerHTML = svgDi({ tipo: obiettivo.colore, speciale: null });
        } else if (obiettivo.tipo === 'ghiaccio') {
            icona.className = 'obiettivo__icona obiettivo__ghiaccio';
        } else {
            icona.className = 'obiettivo__icona pietra';
            icona.innerHTML = svgDi({ pietra: 1 });
        }
        const conto = document.createElement('span');
        conto.className = 'obiettivo__conto';
        li.append(icona, conto);
        obiettiviEl.appendChild(li);
        return { obiettivo, li, conto };
    });
    aggiornaObiettivi();
}

function aggiornaObiettivi() {
    for (const { obiettivo, li, conto } of obiettiviMostrati) {
        const fatto = Math.min(Gemme.avanzamento(stato, obiettivo), obiettivo.quanti);
        conto.textContent = `${Lingua.numero(fatto)}/${Lingua.numero(obiettivo.quanti)}`;
        const colore = obiettivo.tipo === 'colore' ? Lingua.t(`gemme.plurale.${Gemme.COLORI[obiettivo.colore]}`) : '';
        li.setAttribute('aria-label', Lingua.t(`gemme.obiettivo.${obiettivo.tipo}`, {
            fatto: Lingua.numero(fatto), quanti: Lingua.numero(obiettivo.quanti), colore
        }));
        li.classList.toggle('obiettivo--fatto', fatto >= obiettivo.quanti);
    }
}

function aggiornaBarra() {
    document.querySelector('#livello').textContent = numero;
    document.querySelector('#mosse').textContent = stato.mosseRimaste;
    document.querySelector('#punti').textContent = Lingua.numero(puntiMostrati);
    pulsanteSuggerimento.disabled = finito;
    // durante l'avviso di livello superato «Ricomincia» rigiocherebbe il livello appena vinto
    pulsanteRicomincia.disabled = finito && !avviso.hidden;
}

function aggiornaLivelli() {
    document.querySelector('#livelloScelto').textContent = Lingua.t('gemme.livelloN', { n: numero });
    pulsantePrima.disabled = numero <= 1;
    pulsanteDopo.disabled = numero >= progressi.raggiunto;
}

function annuncia(testo, classe = '') {
    messaggi.textContent = testo;
    messaggi.className = classe;
}

// --- Suggerimento ---

function fermaSuggerimento() {
    clearTimeout(timerSuggerimento);
    timerSuggerimento = null;
    suggerite = [];
}

function avviaSuggerimento() {
    fermaSuggerimento();
    timerSuggerimento = aspetta(Gemme.ATTESA_SUGGERIMENTO, () => mostraSuggerimento(false));
}

function mostraSuggerimento(chiesto) {
    if (occupato || finito) return;
    const scelta = Gemme.suggerimento(stato);
    if (!scelta) return;
    suggerite = [scelta.a, scelta.b];
    if (chiesto) annuncia(Lingua.t('gemme.suggerito'));
    disegna();
}

// --- Mosse ---

function animaScambio(a, b, classe) {
    const dr = Gemme.riga(b) - Gemme.riga(a), dc = Gemme.colonna(b) - Gemme.colonna(a);
    gemmeEl[a].style.setProperty('--dx', dc);
    gemmeEl[a].style.setProperty('--dy', dr);
    gemmeEl[b].style.setProperty('--dx', -dc);
    gemmeEl[b].style.setProperty('--dy', -dr);
    gemmeEl[a].classList.add(classe);
    gemmeEl[b].classList.add(classe);
}

// Prova a scambiare le gemme delle caselle a e b
function prova(a, b) {
    if (occupato || finito || !Gemme.vicine(a, b)) return;
    if (!Gemme.eGemma(stato.griglia[a]) || !Gemme.eGemma(stato.griglia[b])) return;
    fermaSuggerimento();
    selezionata = null;
    occupato = true;
    const prima = Gemme.copia(stato.griglia);
    const ghiaccioPrima = [...stato.ghiaccio];
    const esito = Gemme.mossa(stato, a, b, caso);
    disegna(prima, ghiaccioPrima);
    if (!esito) {
        animaScambio(a, b, 'gemma--rimbalzo');
        annuncia(Lingua.t('gemme.nonValido'));
        aspetta(DURATA.scambio * 2, () => {
            occupato = false;
            disegna();
            avviaSuggerimento();
        });
        return;
    }
    annuncia('');
    aggiornaBarra();
    animaScambio(a, b, 'gemma--scambio');
    aspetta(DURATA.scambio, () => {
        const scambiata = Gemme.copia(prima);
        [scambiata[a], scambiata[b]] = [scambiata[b], scambiata[a]];
        disegna(scambiata, ghiaccioPrima);
        mostraPasso(esito, 0);
    });
}

// Doppio tocco su una gemma speciale: si attiva sul posto e conta come una mossa
function attivaSpeciale(indice) {
    fermaSuggerimento();
    selezionata = null;
    ultimoTocco = { indice: null, quando: 0 };
    const prima = Gemme.copia(stato.griglia);
    const ghiaccioPrima = [...stato.ghiaccio];
    const esito = Gemme.attiva(stato, indice, caso);
    if (!esito) {
        disegna();
        return;
    }
    occupato = true;
    annuncia('');
    aggiornaBarra();
    disegna(prima, ghiaccioPrima);
    mostraPasso(esito, 0);
}

// Un passo della catena: le gemme tolte spariscono, poi le altre cadono; poi il passo successivo
function mostraPasso(esito, k) {
    if (k >= esito.passi.length) {
        concludiMossa(esito);
        return;
    }
    const passo = esito.passi[k];
    passo.rimosse.forEach(i => gemmeEl[i].classList.add('gemma--via'));
    passo.colpite.forEach(i => caselle[i].classList.add('casella--colpita'));
    passo.ghiacci.forEach(i => caselle[i].classList.add('casella--ghiaccio-rotto'));
    if (passo.moltiplicatore > 1) annuncia(Lingua.t('gemme.catena', { n: passo.moltiplicatore }), 'messaggio--successo');
    aspetta(DURATA.via, () => {
        disegna(passo.dopo, passo.ghiaccio);
        passo.caduta.forEach((righe, i) => {
            if (righe > 0) {
                gemmeEl[i].style.setProperty('--caduta', righe);
                gemmeEl[i].classList.add('gemma--cade');
            }
        });
        // la gemma speciale appena nata (se non è caduta) si fa notare
        passo.nate.forEach(i => { if (passo.caduta[i] === 0) gemmeEl[i].classList.add('gemma--nata'); });
        puntiMostrati += passo.punti;
        aggiornaBarra();
        aspetta(Math.max(DURATA.caduta, passo.nate.length ? DURATA.nascita : 0), () => mostraPasso(esito, k + 1));
    });
}

function concludiMossa(esito) {
    occupato = false;
    puntiMostrati = stato.punti;
    disegna();
    if (esito.rimescolata) {
        annuncia(Lingua.t('gemme.rimescolate'));
        grigliaEl.classList.add('griglia-gemme--rimescola');
        aspetta(DURATA.via * 2, () => grigliaEl.classList.remove('griglia-gemme--rimescola'));
    }
    aggiornaObiettivi();
    aggiornaBarra();
    if (Gemme.vinto(stato)) fineLivello(true);
    else if (Gemme.perso(stato)) fineLivello(false);
    else avviaSuggerimento();
}

function fineLivello(vinto) {
    finito = true;
    fermaSuggerimento();
    selezionata = null;
    const bonus = Gemme.bonusFinale(stato);
    stato.punti += bonus;
    puntiMostrati = stato.punti;
    const recordPrima = progressi.record[numero] || 0;
    const nuovoRecord = vinto && stato.punti > recordPrima;
    if (vinto) progressi.raggiunto = Math.max(progressi.raggiunto, numero + 1);
    if (nuovoRecord) progressi.record[numero] = stato.punti;
    salvaProgressi();
    disegna();
    aggiornaBarra();
    aggiornaLivelli();
    if (vinto) mostraAvviso(bonus, nuovoRecord);
    else mostraRiepilogo(recordPrima);
}

// Livello superato: avviso sopra la griglia, poi il livello successivo parte da solo (o subito con «Continua»)
function mostraAvviso(bonus, nuovoRecord) {
    document.querySelector('#avviso_titolo').textContent = Lingua.t('gemme.vinto', { n: numero });
    document.querySelector('#avviso_punti').textContent = Lingua.plurale(stato.punti, 'gemme.puntiFatti');
    const bonusEl = document.querySelector('#avviso_bonus');
    bonusEl.textContent = Lingua.t('gemme.bonusMosse', { bonus: Lingua.numero(bonus), mosse: stato.mosseRimaste });
    bonusEl.hidden = bonus === 0;
    document.querySelector('#avviso_record').hidden = !nuovoRecord;
    document.querySelector('#avviso_prossimo').textContent = Lingua.t('gemme.prossimoN', { n: numero + 1 });
    annuncia('');
    avviso.hidden = false;
    aggiornaBarra();
    pulsanteAvviso.focus();
    aspetta(DURATA_AVVISO, prossimoLivello);
}

function prossimoLivello() {
    if (avviso.hidden) return;
    numero++;
    iniziaLivello();
    caselle[fuoco].focus();
}

// Mosse finite: riepilogo al posto dei pulsanti, con «Riprova»
function mostraRiepilogo(recordPrima) {
    document.querySelector('#riepilogo_titolo').textContent = Lingua.t('gemme.perso');
    document.querySelector('#riepilogo_punti').textContent = Lingua.numero(stato.punti);
    document.querySelector('#riepilogo_record').textContent = Lingua.numero(recordPrima);
    annuncia('');
    azioni.hidden = true;
    riepilogo.hidden = false;
    pulsanteContinua.focus();
}

function iniziaLivello() {
    generazione++;
    fermaSuggerimento();
    stato = Gemme.nuovoStato(Gemme.livello(numero), caso);
    selezionata = null;
    occupato = false;
    finito = false;
    puntiMostrati = 0;
    annuncia('');
    riepilogo.hidden = true;
    avviso.hidden = true;
    azioni.hidden = false;
    grigliaEl.classList.remove('griglia-gemme--rimescola');
    disegna();
    disegnaObiettivi();
    aggiornaBarra();
    aggiornaLivelli();
    avviaSuggerimento();
}

// --- Comandi ---

// Tocco o clic (anche Invio e spazio sulla casella): sceglie una gemma, o la scambia con quella già scelta
// daTastiera: Invio o spazio sulla gemma speciale già scelta la attivano subito, senza limite di tempo
function tocca(indice, daTastiera = false) {
    if (occupato || finito) return;
    fuoco = indice;
    const casella = stato.griglia[indice];
    const adesso = Date.now();
    const doppio = selezionata === indice && (daTastiera
        || (ultimoTocco.indice === indice && adesso - ultimoTocco.quando <= DOPPIO_TOCCO));
    ultimoTocco = { indice, quando: adesso };
    if (doppio && Gemme.eGemma(casella) && casella.speciale !== null) {
        attivaSpeciale(indice);
        return;
    }
    if (selezionata === null) selezionata = Gemme.eGemma(casella) ? indice : null;
    else if (selezionata === indice) selezionata = null;
    else if (Gemme.vicine(selezionata, indice)) {
        const scelta = selezionata;
        prova(scelta, indice);
        return;
    } else selezionata = Gemme.eGemma(casella) ? indice : null;
    disegna();
}

const DIREZIONI = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };

// Casella vicina nella direzione di una freccia; null oltre il bordo
function vicinaVerso(indice, tasto) {
    const [dr, dc] = DIREZIONI[tasto];
    const r = Gemme.riga(indice) + dr, c = Gemme.colonna(indice) + dc;
    return r >= 0 && r < Gemme.LATO && c >= 0 && c < Gemme.LATO ? Gemme.indiceDi(r, c) : null;
}

grigliaEl.addEventListener('click', evento => {
    const casella = evento.target.closest('[data-indice]');
    if (!casella) return;
    if (ignoraClic) {
        ignoraClic = false;
        return;
    }
    // un clic senza puntatore (detail 0) viene da Invio o spazio sulla casella
    tocca(Number(casella.dataset.indice), evento.detail === 0);
});

// Scorrimento del dito (o del mouse tenuto premuto): basta superare 4 decimi di casella in una direzione
grigliaEl.addEventListener('pointerdown', evento => {
    const casella = evento.target.closest('[data-indice]');
    ignoraClic = false;
    trascinamento = casella ? { indice: Number(casella.dataset.indice), x: evento.clientX, y: evento.clientY } : null;
});

grigliaEl.addEventListener('pointermove', evento => {
    if (!trascinamento) return;
    const dx = evento.clientX - trascinamento.x, dy = evento.clientY - trascinamento.y;
    const soglia = Math.max(12, (grigliaEl.clientWidth / Gemme.LATO) * 0.4);
    if (Math.max(Math.abs(dx), Math.abs(dy)) < soglia) return;
    const tasto = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'ArrowRight' : 'ArrowLeft') : (dy > 0 ? 'ArrowDown' : 'ArrowUp');
    const da = trascinamento.indice, verso = vicinaVerso(da, tasto);
    trascinamento = null;
    ignoraClic = true;
    if (verso !== null) {
        selezionata = null;
        prova(da, verso);
    }
});

const fineTrascinamento = () => { trascinamento = null; };
grigliaEl.addEventListener('pointerup', fineTrascinamento);
grigliaEl.addEventListener('pointercancel', fineTrascinamento);

// Tastiera: le frecce spostano il fuoco; con una gemma scelta, la freccia la scambia con la vicina
grigliaEl.addEventListener('keydown', evento => {
    if (evento.key === 'Escape' && selezionata !== null) {
        selezionata = null;
        disegna();
        return;
    }
    if (!(evento.key in DIREZIONI)) return;
    evento.preventDefault();
    if (selezionata !== null && !occupato && !finito) {
        const verso = vicinaVerso(selezionata, evento.key);
        if (verso !== null) {
            fuoco = verso;
            prova(selezionata, verso);
            caselle[fuoco].focus();
        }
        return;
    }
    const verso = vicinaVerso(fuoco, evento.key);
    if (verso === null) return;
    fuoco = verso;
    if (!occupato) disegna();
    caselle[fuoco].focus();
});

pulsanteSuggerimento.addEventListener('click', () => mostraSuggerimento(true));
pulsanteRicomincia.addEventListener('click', iniziaLivello);
pulsanteContinua.addEventListener('click', () => {
    iniziaLivello();
    caselle[fuoco].focus();
});
pulsanteAvviso.addEventListener('click', prossimoLivello);
pulsantePrima.addEventListener('click', () => {
    if (numero <= 1) return;
    numero--;
    iniziaLivello();
});
pulsanteDopo.addEventListener('click', () => {
    if (numero >= progressi.raggiunto) return;
    numero++;
    iniziaLivello();
});

creaCaselle();
iniziaLivello();
