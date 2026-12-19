// Logica di Gemme (Tappa 48), senza DOM: la usano main.js e i test.
//
// La griglia è un array di LATO×LATO caselle, da sinistra a destra e dall'alto in basso. Ogni casella contiene:
// - una gemma: { tipo, speciale }, dove tipo è il colore (0…5) e speciale è null, 'riga', 'colonna', 'bomba'
//   o 'prisma' (la gemma prisma non ha colore: tipo −1);
// - una pietra: { pietra: colpi che mancano per romperla };
// - null: casella vuota, solo per un momento, tra una combinazione e la caduta.
// Il ghiaccio sta in un array a parte (1 = casella coperta): copre una gemma, che si muove normalmente.
// Le funzioni che usano il caso ricevono il generatore (per esempio Math.random): i test ne passano uno fisso.

const LATO = 9;
const COLORI = ['rosso', 'blu', 'verde', 'giallo', 'viola', 'arancio'];
const TETTO = 30;              // oltre questo livello la difficoltà non cresce più
const ATTESA_SUGGERIMENTO = 6000;

// Punti: combinazione da 3, da 4, da 5 o più; gemma tolta da una gemma speciale; ostacolo rotto; mossa avanzata
const PUNTI = { tre: 30, quattro: 60, cinque: 100, speciale: 10, ostacolo: 20, mossaAvanzata: 60 };

// --- Utilità ---

// Generatore di numeri casuali con seme (mulberry32): lo stesso seme dà sempre la stessa sequenza
function generatore(seme) {
    let s = seme >>> 0;
    return () => {
        s = (s + 0x6D2B79F5) >>> 0;
        let t = s;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

const riga = indice => Math.floor(indice / LATO);
const colonna = indice => indice % LATO;
const indiceDi = (r, c) => r * LATO + c;
const eGemma = casella => casella !== null && casella.pietra === undefined;
const ePietra = casella => casella !== null && casella.pietra !== undefined;
const copia = griglia => griglia.map(casella => casella && { ...casella });

function vicine(a, b) {
    return (riga(a) === riga(b) && Math.abs(colonna(a) - colonna(b)) === 1)
        || (colonna(a) === colonna(b) && Math.abs(riga(a) - riga(b)) === 1);
}

// Caselle vicine (sopra, sotto, sinistra, destra)
function intorno(indice) {
    const r = riga(indice), c = colonna(indice), elenco = [];
    if (r > 0) elenco.push(indice - LATO);
    if (r < LATO - 1) elenco.push(indice + LATO);
    if (c > 0) elenco.push(indice - 1);
    if (c < LATO - 1) elenco.push(indice + 1);
    return elenco;
}

const coloreCasuale = (colori, caso) => Math.floor(caso() * colori);

// --- Combinazioni ---

// File di almeno 3 gemme dello stesso colore, in orizzontale ('o') e in verticale ('v')
function trovaFile(griglia) {
    const file = [];
    for (const direzione of ['o', 'v']) {
        for (let fila = 0; fila < LATO; fila++) {
            let inizio = 0;
            for (let k = 1; k <= LATO; k++) {
                const indice = k < LATO ? (direzione === 'o' ? indiceDi(fila, k) : indiceDi(k, fila)) : -1;
                const primo = direzione === 'o' ? indiceDi(fila, inizio) : indiceDi(inizio, fila);
                const stessoColore = indice >= 0 && eGemma(griglia[indice]) && eGemma(griglia[primo])
                    && griglia[indice].tipo >= 0 && griglia[indice].tipo === griglia[primo].tipo;
                if (!stessoColore) {
                    if (k - inizio >= 3 && eGemma(griglia[primo]) && griglia[primo].tipo >= 0) {
                        const celle = [];
                        for (let j = inizio; j < k; j++) celle.push(direzione === 'o' ? indiceDi(fila, j) : indiceDi(j, fila));
                        file.push({ direzione, celle });
                    }
                    inizio = k;
                }
            }
        }
    }
    return file;
}

// Unisce le file che hanno caselle in comune: una L o una T è un solo gruppo con una fila per direzione
function raggruppa(file) {
    const gruppi = [];
    for (const fila of file) {
        const toccati = gruppi.filter(g => fila.celle.some(c => g.celle.has(c)));
        const nuovo = { celle: new Set(fila.celle), file: [fila] };
        for (const g of toccati) {
            g.celle.forEach(c => nuovo.celle.add(c));
            nuovo.file.push(...g.file);
            gruppi.splice(gruppi.indexOf(g), 1);
        }
        gruppi.push(nuovo);
    }
    return gruppi;
}

// Gemma speciale che nasce da un gruppo: 5 in fila → prisma, L o T → bomba, 4 in fila → riga o colonna
function specialeDelGruppo(gruppo) {
    const piuLunga = Math.max(...gruppo.file.map(f => f.celle.length));
    if (piuLunga >= 5) return 'prisma';
    if (new Set(gruppo.file.map(f => f.direzione)).size === 2) return 'bomba';
    if (piuLunga === 4) {
        const quattro = gruppo.file.find(f => f.celle.length === 4);
        return quattro.direzione === 'o' ? 'riga' : 'colonna';
    }
    return null;
}

// Dove nasce la gemma speciale: in una delle caselle appena scambiate, se fa parte del gruppo;
// altrimenti nell'incrocio della L o della T, altrimenti al centro della fila più lunga
function casellaDiNascita(gruppo, preferite) {
    const scelta = preferite.find(p => gruppo.celle.has(p));
    if (scelta !== undefined) return scelta;
    if (gruppo.file.length > 1) {
        const incrocio = [...gruppo.celle].find(c => gruppo.file.filter(f => f.celle.includes(c)).length > 1);
        if (incrocio !== undefined) return incrocio;
    }
    const piuLunga = gruppo.file.reduce((a, b) => (b.celle.length > a.celle.length ? b : a));
    return piuLunga.celle[Math.floor(piuLunga.celle.length / 2)];
}

function puntiDelGruppo(gruppo) {
    const n = gruppo.celle.size;
    return n >= 5 ? PUNTI.cinque : n === 4 ? PUNTI.quattro : PUNTI.tre;
}

// Colore più presente nella griglia (la gemma prisma attivata da un'altra speciale toglie quello)
function colorePiuPresente(griglia) {
    const conti = new Map();
    griglia.forEach(c => { if (eGemma(c) && c.tipo >= 0) conti.set(c.tipo, (conti.get(c.tipo) || 0) + 1); });
    let migliore = -1, quante = 0;
    for (const [tipo, n] of conti) if (n > quante || (n === quante && tipo < migliore)) { migliore = tipo; quante = n; }
    return migliore;
}

// Caselle colpite da una gemma speciale che si attiva in "indice"
function areaDellaSpeciale(griglia, indice) {
    const gemma = griglia[indice], r = riga(indice), c = colonna(indice), area = [];
    if (gemma.speciale === 'riga') for (let k = 0; k < LATO; k++) area.push(indiceDi(r, k));
    if (gemma.speciale === 'colonna') for (let k = 0; k < LATO; k++) area.push(indiceDi(k, c));
    if (gemma.speciale === 'bomba') {
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
            if (r + dr >= 0 && r + dr < LATO && c + dc >= 0 && c + dc < LATO) area.push(indiceDi(r + dr, c + dc));
        }
    }
    if (gemma.speciale === 'prisma') {
        const tipo = colorePiuPresente(griglia);
        griglia.forEach((g, i) => { if (eGemma(g) && g.tipo === tipo) area.push(i); });
    }
    return area.filter(i => i !== indice);
}

// --- Stato della partita ---

function nuovoStato(livelloScelto, caso) {
    const stato = {
        livello: livelloScelto,
        griglia: [],
        ghiaccio: new Array(LATO * LATO).fill(0),
        mosseRimaste: livelloScelto.mosse,
        punti: 0,
        raccolte: new Array(COLORI.length).fill(0),
        ghiaccioRotto: 0,
        pietreRotte: 0
    };
    livelloScelto.ghiaccio.forEach(i => { stato.ghiaccio[i] = 1; });
    riempiSenzaFile(stato, caso);
    return stato;
}

// Griglia iniziale: pietre del livello e gemme a caso, senza file già fatte e con almeno una mossa possibile
function riempiSenzaFile(stato, caso) {
    const { livello } = stato;
    for (let tentativo = 0; tentativo < 100; tentativo++) {
        const griglia = new Array(LATO * LATO).fill(null);
        livello.pietre.forEach(({ indice, colpi }) => { griglia[indice] = { pietra: colpi }; });
        for (let i = 0; i < griglia.length; i++) {
            if (griglia[i]) continue;
            const vietati = new Set();
            const r = riga(i), c = colonna(i);
            if (c >= 2 && eGemma(griglia[i - 1]) && eGemma(griglia[i - 2]) && griglia[i - 1].tipo === griglia[i - 2].tipo) vietati.add(griglia[i - 1].tipo);
            if (r >= 2 && eGemma(griglia[i - LATO]) && eGemma(griglia[i - 2 * LATO]) && griglia[i - LATO].tipo === griglia[i - 2 * LATO].tipo) vietati.add(griglia[i - LATO].tipo);
            const permessi = [];
            for (let t = 0; t < livello.colori; t++) if (!vietati.has(t)) permessi.push(t);
            griglia[i] = { tipo: permessi[Math.floor(caso() * permessi.length)], speciale: null };
        }
        stato.griglia = griglia;
        if (mossePossibili(stato).length > 0) return;
    }
}

// --- Mosse ---

// Lunghezza della fila (orizzontale o verticale, la più lunga) che passa per "indice"
function filaIn(griglia, indice) {
    const g = griglia[indice];
    if (!eGemma(g) || g.tipo < 0) return 0;
    const stesso = i => eGemma(griglia[i]) && griglia[i].tipo === g.tipo;
    const r = riga(indice), c = colonna(indice);
    let o = 1, v = 1;
    for (let k = c - 1; k >= 0 && stesso(indiceDi(r, k)); k--) o++;
    for (let k = c + 1; k < LATO && stesso(indiceDi(r, k)); k++) o++;
    for (let k = r - 1; k >= 0 && stesso(indiceDi(k, c)); k--) v++;
    for (let k = r + 1; k < LATO && stesso(indiceDi(k, c)); k++) v++;
    return Math.max(o >= 3 ? o : 0, v >= 3 ? v : 0) + (o >= 3 && v >= 3 ? Math.min(o, v) : 0);
}

// Uno scambio tra gemme speciali, o con una gemma prisma, vale anche senza fare una fila
function scambioSpeciale(a, b) {
    return a.speciale === 'prisma' || b.speciale === 'prisma' || (a.speciale !== null && b.speciale !== null);
}

// Valore di uno scambio: 0 se non vale, altrimenti più alto per le file più lunghe
function valoreScambio(griglia, a, b) {
    const ga = griglia[a], gb = griglia[b];
    if (!vicine(a, b) || !eGemma(ga) || !eGemma(gb)) return 0;
    if (scambioSpeciale(ga, gb)) return 10;
    griglia[a] = gb;
    griglia[b] = ga;
    const valore = filaIn(griglia, a) + filaIn(griglia, b);
    griglia[a] = ga;
    griglia[b] = gb;
    return valore;
}

// Tutti gli scambi validi, dal più ricco al più povero: [{ a, b, valore }]
function mossePossibili(stato) {
    const elenco = [];
    for (let i = 0; i < LATO * LATO; i++) {
        for (const j of [i + 1, i + LATO]) {
            if (j >= LATO * LATO || (j === i + 1 && colonna(j) === 0)) continue;
            const valore = valoreScambio(stato.griglia, i, j);
            if (valore > 0) elenco.push({ a: i, b: j, valore });
        }
    }
    return elenco.sort((x, y) => y.valore - x.valore || x.a - y.a || x.b - y.b);
}

// Suggerimento: lo scambio che fa la fila più lunga
function suggerimento(stato) {
    const elenco = mossePossibili(stato);
    return elenco.length ? { a: elenco[0].a, b: elenco[0].b } : null;
}

// Un passo di combinazioni: toglie le gemme delle file e quelle colpite dalle speciali, rompe ghiaccio e pietre,
// fa nascere le nuove speciali. "forzate" sono caselle da togliere anche senza fila (scambi tra speciali),
// "giaAttivate" sono speciali che hanno già fatto il loro effetto. Restituisce null se non c'è niente da togliere.
function passo(stato, { preferite = [], forzate = [], giaAttivate = [], moltiplicatore = 1 } = {}) {
    const { griglia } = stato;
    const gruppi = raggruppa(trovaFile(griglia));
    if (!gruppi.length && !forzate.length) return null;
    const togliere = new Set(forzate);
    const nate = [];
    let punti = 0;
    for (const gruppo of gruppi) {
        gruppo.celle.forEach(c => togliere.add(c));
        punti += puntiDelGruppo(gruppo);
        const speciale = specialeDelGruppo(gruppo);
        if (speciale) {
            const indice = casellaDiNascita(gruppo, preferite);
            const tipo = speciale === 'prisma' ? -1 : griglia[[...gruppo.celle][0]].tipo;
            nate.push({ indice, gemma: { tipo, speciale } });
        }
    }
    // Le speciali tolte si attivano, anche a catena; le pietre nell'area vengono colpite
    const attivate = new Set(giaAttivate);
    const colpite = new Set();
    const coda = [...togliere];
    while (coda.length) {
        const i = coda.shift();
        const g = griglia[i];
        if (!eGemma(g) || g.speciale === null || attivate.has(i)) continue;
        attivate.add(i);
        for (const k of areaDellaSpeciale(griglia, i)) {
            if (ePietra(griglia[k])) colpite.add(k);
            else if (eGemma(griglia[k]) && !togliere.has(k)) {
                togliere.add(k);
                coda.push(k);
                punti += PUNTI.speciale;
            }
        }
    }
    // Le pietre vicine alle gemme tolte prendono un colpo (al massimo uno per passo)
    togliere.forEach(i => intorno(i).forEach(k => { if (ePietra(griglia[k])) colpite.add(k); }));
    const ghiacci = [];
    const rimosse = [...togliere].filter(i => eGemma(griglia[i])).sort((x, y) => x - y);
    for (const i of rimosse) {
        if (griglia[i].tipo >= 0) stato.raccolte[griglia[i].tipo]++;
        if (stato.ghiaccio[i]) {
            stato.ghiaccio[i] = 0;
            stato.ghiaccioRotto++;
            ghiacci.push(i);
            punti += PUNTI.ostacolo;
        }
        griglia[i] = null;
    }
    const rotte = [];
    for (const k of colpite) {
        griglia[k].pietra--;
        if (griglia[k].pietra <= 0) {
            griglia[k] = null;
            stato.pietreRotte++;
            rotte.push(k);
            punti += PUNTI.ostacolo;
        }
    }
    for (const { indice, gemma } of nate) griglia[indice] = gemma;
    punti *= moltiplicatore;
    stato.punti += punti;
    return { rimosse, nate: nate.map(n => n.indice), colpite: [...colpite].sort((x, y) => x - y), rotte, ghiacci, punti, moltiplicatore };
}

// Caduta: in ogni colonna le gemme scendono nelle caselle vuote, scavalcando le pietre, e dall'alto ne arrivano
// di nuove. Restituisce per ogni casella di quante righe è scesa la sua gemma (0 se è ferma).
function cadi(stato, caso) {
    const { griglia, livello } = stato;
    const caduta = new Array(LATO * LATO).fill(0);
    for (let c = 0; c < LATO; c++) {
        const posti = [];   // righe senza pietra, dal basso verso l'alto
        for (let r = LATO - 1; r >= 0; r--) if (!ePietra(griglia[indiceDi(r, c)])) posti.push(r);
        const gemme = posti.map(r => ({ r, gemma: griglia[indiceDi(r, c)] })).filter(x => x.gemma !== null);
        posti.forEach((r, k) => {
            const indice = indiceDi(r, c);
            if (k < gemme.length) {
                griglia[indice] = gemme[k].gemma;
                caduta[indice] = r - gemme[k].r;
            } else {
                griglia[indice] = { tipo: coloreCasuale(livello.colori, caso), speciale: null };
                // la nuova gemma parte da sopra la griglia: la più bassa delle nuove dalla riga −1, la successiva dalla −2…
                caduta[indice] = r + 1 + (k - gemme.length);
            }
        });
    }
    return caduta;
}

// Rimescola le gemme (le pietre restano al loro posto) finché non ci sono file fatte e c'è almeno una mossa.
// Restituisce false solo se non ci riesce (per esempio con quasi tutta la griglia di pietre).
function rimescola(stato, caso) {
    const { griglia } = stato;
    const posti = [], gemme = [];
    griglia.forEach((g, i) => { if (eGemma(g)) { posti.push(i); gemme.push(g); } });
    for (let tentativo = 0; tentativo < 200; tentativo++) {
        for (let k = gemme.length - 1; k > 0; k--) {
            const j = Math.floor(caso() * (k + 1));
            [gemme[k], gemme[j]] = [gemme[j], gemme[k]];
        }
        posti.forEach((p, k) => { griglia[p] = gemme[k]; });
        if (!trovaFile(griglia).length && mossePossibili(stato).length) return true;
    }
    // Caso rarissimo: si cambiano i colori delle gemme normali, tenendo speciali e pietre
    for (let tentativo = 0; tentativo < 200; tentativo++) {
        posti.forEach(p => {
            if (griglia[p].speciale === null) griglia[p] = { tipo: coloreCasuale(stato.livello.colori, caso), speciale: null };
        });
        if (!trovaFile(griglia).length && mossePossibili(stato).length) return true;
    }
    return false;
}

// Una mossa completa: scambio, combinazioni a catena, cadute ed eventuale rimescolamento.
// Restituisce null se lo scambio non vale (la griglia resta com'era e la mossa non conta), altrimenti l'elenco
// dei passi con le copie della griglia da mostrare una dopo l'altra.
function mossa(stato, a, b, caso) {
    if (stato.mosseRimaste <= 0 || vinto(stato)) return null;
    const { griglia } = stato;
    if (!vicine(a, b) || !eGemma(griglia[a]) || !eGemma(griglia[b])) return null;
    const ga = griglia[a], gb = griglia[b];
    let forzate = [], giaAttivate = [];
    griglia[a] = gb;
    griglia[b] = ga;
    if (scambioSpeciale(ga, gb)) {
        // Dopo lo scambio la gemma che era in a sta in b e viceversa
        if (ga.speciale === 'prisma' && gb.speciale === 'prisma') {
            griglia.forEach((g, i) => { if (eGemma(g)) forzate.push(i); });
            giaAttivate = [a, b];
        } else if (ga.speciale === 'prisma' || gb.speciale === 'prisma') {
            const prisma = ga.speciale === 'prisma' ? b : a;
            const altra = prisma === a ? b : a;
            const tipo = griglia[altra].tipo;
            forzate = [prisma];
            griglia.forEach((g, i) => { if (eGemma(g) && g.tipo === tipo) forzate.push(i); });
            giaAttivate = [prisma];
        } else {
            forzate = [a, b];
        }
    } else if (!trovaFile(griglia).length) {
        griglia[a] = ga;
        griglia[b] = gb;
        return null;
    }
    stato.mosseRimaste--;
    return giocaCatena(stato, { preferite: [b, a], forzate, giaAttivate }, caso);
}

// Doppio tocco su una gemma speciale (Tappa 48.3): si attiva dove si trova e conta come una mossa.
// Il prisma attivato da solo toglie le gemme del colore più presente, come quando lo attiva un'altra speciale.
function attiva(stato, indice, caso) {
    if (stato.mosseRimaste <= 0 || vinto(stato)) return null;
    const gemma = stato.griglia[indice];
    if (!eGemma(gemma) || gemma.speciale === null) return null;
    stato.mosseRimaste--;
    return giocaCatena(stato, { forzate: [indice] }, caso);
}

// Primo passo con le opzioni date, poi cadute e file nuove finché ce ne sono; rimescola se non restano mosse
function giocaCatena(stato, primo, caso) {
    const { griglia } = stato;
    const passi = [];
    let moltiplicatore = 1;
    let esito = passo(stato, { ...primo, moltiplicatore });
    // Il limite protegge da un generatore difettoso che desse sempre lo stesso colore (catena senza fine)
    while (esito && passi.length < 100) {
        const dopoRimozione = copia(griglia);
        const caduta = cadi(stato, caso);
        passi.push({ ...esito, griglia: dopoRimozione, ghiaccio: [...stato.ghiaccio], caduta, dopo: copia(griglia) });
        moltiplicatore++;
        esito = passo(stato, { moltiplicatore });
    }
    let rimescolata = false;
    if (!vinto(stato) && stato.mosseRimaste > 0 && !mossePossibili(stato).length) {
        rimescolata = rimescola(stato, caso);
    }
    return { passi, rimescolata, griglia: copia(griglia) };
}

// --- Obiettivi e fine del livello ---

function avanzamento(stato, obiettivo) {
    if (obiettivo.tipo === 'punti') return stato.punti;
    if (obiettivo.tipo === 'colore') return stato.raccolte[obiettivo.colore];
    if (obiettivo.tipo === 'ghiaccio') return stato.ghiaccioRotto;
    return stato.pietreRotte;
}

function vinto(stato) {
    return stato.livello.obiettivi.every(o => avanzamento(stato, o) >= o.quanti);
}

function perso(stato) {
    return !vinto(stato) && stato.mosseRimaste <= 0;
}

// Bonus di fine livello: le mosse avanzate diventano punti
function bonusFinale(stato) {
    return vinto(stato) ? stato.mosseRimaste * PUNTI.mossaAvanzata : 0;
}

// --- Livelli infiniti ---

// Caselle scelte a caso nella metà sinistra (colonna centrale compresa) e ripetute a specchio a destra
// (possono essere una in più di "quante", per completare l'ultima coppia)
// Mai sul bordo: lì ghiaccio e pietre si raggiungono con poche combinazioni (provato con il giocatore automatico)
function caselleASpecchio(quante, caso, escluse = new Set()) {
    const scelte = new Set();
    for (let tentativi = 0; scelte.size < quante && tentativi < 500; tentativi++) {
        const r = 1 + Math.floor(caso() * (LATO - 2));
        const c = 1 + Math.floor(caso() * (Math.ceil(LATO / 2) - 1));
        const i = indiceDi(r, c), specchio = indiceDi(r, LATO - 1 - c);
        if (escluse.has(i) || escluse.has(specchio) || scelte.has(i)) continue;
        scelte.add(i);
        scelte.add(specchio);
    }
    return [...scelte].sort((x, y) => x - y);
}

// Livello "numero" (da 1): sempre uguale per lo stesso numero. La difficoltà cresce fino al livello TETTO.
function livello(numero) {
    const n = Math.max(1, Math.floor(numero));
    const caso = generatore(n * 7919 + 17);
    const d = Math.min(n, TETTO);
    const colori = n >= 10 ? 6 : 5;
    let mosse = 30 - Math.floor(d / 3);          // da 30 mosse al livello 1 a 20 al TETTO
    const disponibili = ['punti', 'colore'];
    if (n >= 4) disponibili.push('ghiaccio');
    if (n >= 8) disponibili.push('pietre');
    const tipi = [];
    if (n <= 3) tipi.push('punti');
    else if (n === 4) tipi.push('ghiaccio');   // primo livello con il ghiaccio
    else if (n === 8) tipi.push('pietre');     // primo livello con le pietre
    else tipi.push(disponibili[Math.floor(caso() * disponibili.length)]);
    if (n >= 6 && n !== 8 && caso() < 0.4) {
        const altri = disponibili.filter(t => !tipi.includes(t));
        tipi.push(altri[Math.floor(caso() * altri.length)]);
    }
    // Con due obiettivi insieme ognuno chiede un po' meno
    const quota = tipi.length > 1 ? 0.75 : 1;
    let pietre = [], ghiaccio = [];
    const obiettivi = [];
    for (const tipo of tipi) {
        if (tipo === 'punti') obiettivi.push({ tipo, quanti: Math.round(mosse * (90 + 3 * d) * quota / 100) * 100 });
        if (tipo === 'colore') {
            obiettivi.push({ tipo, colore: Math.floor(caso() * colori), quanti: Math.round((12 + d / 3) * quota) });
        }
        if (tipo === 'ghiaccio') {
            const occupate = new Set(pietre.map(p => p.indice));
            ghiaccio = caselleASpecchio(Math.round(Math.min(5 + d / 5, 10) * (tipi.length > 1 ? 0.6 : 1)), caso, occupate);
            obiettivi.push({ tipo, quanti: ghiaccio.length });
        }
        if (tipo === 'pietre') {
            const posti = caselleASpecchio(Math.round(Math.min(4 + d / 5, 9) * quota), caso, new Set(ghiaccio));
            pietre = posti.map(indice => ({ indice, colpi: n >= 15 && caso() < 0.35 ? 2 : 1 }));
            obiettivi.push({ tipo, quanti: pietre.length });
        }
    }
    // Ghiaccio e pietre si raggiungono solo con combinazioni nel punto giusto: qualche mossa in più
    if (tipi.includes('ghiaccio')) mosse += 3;
    if (tipi.includes('pietre')) mosse += 2;
    return { numero: n, colori, mosse, obiettivi, ghiaccio, pietre };
}

const Gemme = {
    LATO, COLORI, TETTO, PUNTI, ATTESA_SUGGERIMENTO,
    generatore, riga, colonna, indiceDi, vicine, eGemma, ePietra, copia,
    trovaFile, raggruppa, specialeDelGruppo, casellaDiNascita, areaDellaSpeciale, colorePiuPresente,
    nuovoStato, mossePossibili, suggerimento, passo, cadi, rimescola, mossa, attiva,
    avanzamento, vinto, perso, bonusFinale, livello
};

if (typeof module !== 'undefined') {
    module.exports = Gemme;
}
