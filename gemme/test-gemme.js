// Prova di Gemme. Si avvia dalla radice del progetto con:  node gemme/test-gemme.js

const G = require('./funzioni.js');
const { ambiente } = require('../scripts/dom-minimo.js');

let falliti = 0;
function controlla(descrizione, condizione) {
    console.log(`${condizione ? 'OK  ' : 'FAIL'} ${descrizione}`);
    if (!condizione) falliti++;
}

const X = 5;   // colore che non compare nello sfondo
const L = G.LATO;
const i = (r, c) => G.indiceDi(r, c);

// Sfondo senza file e senza mosse possibili: colore (2·riga + colonna) mod 5
function statoProva() {
    const griglia = [];
    for (let k = 0; k < L * L; k++) griglia.push({ tipo: (2 * G.riga(k) + G.colonna(k)) % 5, speciale: null });
    return {
        livello: { numero: 1, colori: 5, mosse: 20, obiettivi: [{ tipo: 'punti', quanti: 1e9 }], ghiaccio: [], pietre: [] },
        griglia, ghiaccio: new Array(L * L).fill(0), mosseRimaste: 20, punti: 0,
        raccolte: new Array(6).fill(0), ghiaccioRotto: 0, pietreRotte: 0
    };
}
const gemma = (tipo, speciale = null) => ({ tipo, speciale });
const clona = s => ({ ...s, griglia: G.copia(s.griglia), ghiaccio: [...s.ghiaccio], raccolte: [...s.raccolte] });

// --- Sfondo di prova ---
const base = statoProva();
controlla('lo sfondo di prova non ha file né mosse', !G.trovaFile(base.griglia).length && !G.mossePossibili(base).length);

// --- Scambi non validi ---
{
    const s = statoProva();
    const prima = JSON.stringify(s.griglia);
    controlla('uno scambio senza file non vale', G.mossa(s, i(0, 0), i(0, 1), Math.random) === null);
    controlla('la griglia torna com\'era e la mossa non conta', JSON.stringify(s.griglia) === prima && s.mosseRimaste === 20);
    controlla('due caselle lontane non si scambiano', G.mossa(s, i(0, 0), i(0, 2), Math.random) === null && G.mossa(s, i(0, 8), i(1, 0), Math.random) === null);
    s.griglia[i(3, 3)] = { pietra: 1 };
    controlla('una pietra non si scambia', G.mossa(s, i(3, 3), i(3, 4), Math.random) === null);
}

// --- Fila da 3 con una mossa ---
{
    const s = statoProva();
    s.griglia[i(4, 0)] = gemma(X); s.griglia[i(4, 1)] = gemma(X); s.griglia[i(5, 2)] = gemma(X);
    const mosse = G.mossePossibili(s);
    controlla('la mossa che fa la fila è tra quelle possibili', mosse.some(m => m.a === i(4, 2) && m.b === i(5, 2)));
    const esito = G.mossa(s, i(5, 2), i(4, 2), G.generatore(1));
    controlla('scambio valido: una mossa in meno, 3 gemme arancioni raccolte, almeno 30 punti',
        esito !== null && s.mosseRimaste === 19 && s.raccolte[X] >= 3 && s.punti >= 30);
    controlla('il primo passo toglie proprio la fila', JSON.stringify(esito.passi[0].rimosse) === JSON.stringify([i(4, 0), i(4, 1), i(4, 2)]));
    controlla('dopo la mossa la griglia è piena e senza file', s.griglia.every(c => c !== null) && !G.trovaFile(s.griglia).length);
}

// --- Gemme speciali che nascono ---
function nascita(celle, preferite = []) {
    const s = statoProva();
    celle.forEach(k => { s.griglia[k] = gemma(X); });
    const esito = G.passo(s, { preferite });
    return { s, esito };
}
{
    const { s, esito } = nascita([i(2, 1), i(2, 2), i(2, 3), i(2, 4)], [i(2, 3)]);
    controlla('4 in orizzontale: gemma a strisce di riga dove è arrivata la gemma mossa',
        s.griglia[i(2, 3)]?.speciale === 'riga' && s.griglia[i(2, 3)].tipo === X && esito.nate[0] === i(2, 3) && esito.punti === 60);
}
{
    const { s } = nascita([i(1, 6), i(2, 6), i(3, 6), i(4, 6)]);
    const nata = s.griglia.findIndex(c => c && c.speciale);
    controlla('4 in verticale senza casella preferita: gemma a strisce di colonna in mezzo alla fila',
        s.griglia[nata]?.speciale === 'colonna' && [i(2, 6), i(3, 6)].includes(nata));
}
{
    const { s } = nascita([i(5, 2), i(5, 3), i(5, 4), i(6, 2), i(7, 2)]);
    controlla('forma a L: gemma esplosiva nell\'angolo', s.griglia[i(5, 2)]?.speciale === 'bomba');
}
{
    const { s } = nascita([i(1, 1), i(1, 2), i(1, 3), i(2, 2), i(3, 2)]);
    controlla('forma a T: gemma esplosiva nell\'incrocio', s.griglia[i(1, 2)]?.speciale === 'bomba');
}
{
    const { s, esito } = nascita([i(7, 2), i(7, 3), i(7, 4), i(7, 5), i(7, 6)], [i(7, 4)]);
    controlla('5 in fila: gemma prisma senza colore', s.griglia[i(7, 4)]?.speciale === 'prisma' && s.griglia[i(7, 4)].tipo === -1 && esito.punti === 100);
}

// --- Effetti delle speciali ---
{
    const s = statoProva();
    s.griglia[i(2, 4)] = gemma(X, 'riga'); s.griglia[i(3, 4)] = gemma(X); s.griglia[i(4, 4)] = gemma(X);
    const esito = G.passo(s);
    const riga2 = Array.from({ length: L }, (_, c) => i(2, c));
    controlla('la gemma a strisce di riga toglie tutta la sua riga', riga2.every(k => esito.rimosse.includes(k)) && esito.rimosse.length === L + 2);
    controlla('10 punti per ogni gemma tolta dalla speciale', esito.punti === 30 + 8 * G.PUNTI.speciale);
}
{
    const s = statoProva();
    s.griglia[i(4, 0)] = gemma(X); s.griglia[i(4, 1)] = gemma(X); s.griglia[i(4, 2)] = gemma(X, 'colonna');
    const esito = G.passo(s);
    controlla('la gemma a strisce di colonna toglie tutta la sua colonna', Array.from({ length: L }, (_, r) => i(r, 2)).every(k => esito.rimosse.includes(k)));
}
{
    const s = statoProva();
    s.griglia[i(4, 4)] = gemma(X, 'bomba'); s.griglia[i(4, 5)] = gemma(X); s.griglia[i(4, 6)] = gemma(X);
    const esito = G.passo(s);
    const area = [];
    for (let r = 3; r <= 5; r++) for (let c = 3; c <= 5; c++) area.push(i(r, c));
    controlla('la gemma esplosiva toglie le 3×3 intorno', area.every(k => esito.rimosse.includes(k)) && esito.rimosse.length === 9 + 1);
}
{
    const s = statoProva();
    s.griglia[i(0, 0)] = gemma(X, 'riga'); s.griglia[i(1, 0)] = gemma(X); s.griglia[i(2, 0)] = gemma(X);
    s.griglia[i(0, 5)] = gemma(1, 'colonna');
    const esito = G.passo(s);
    controlla('a catena: la riga colpisce una gemma a strisce di colonna, che si attiva',
        Array.from({ length: L }, (_, r) => i(r, 5)).every(k => esito.rimosse.includes(k)));
}
{
    const s = statoProva();
    s.griglia[i(4, 4)] = gemma(-1, 'prisma');
    const colore = s.griglia[i(4, 5)].tipo;
    const quante = s.griglia.filter(c => c.tipo === colore).length;
    const esito = G.mossa(s, i(4, 4), i(4, 5), G.generatore(2));
    controlla('gemma prisma scambiata: toglie tutte le gemme del colore dell\'altra (e sé stessa)',
        esito !== null && esito.passi[0].rimosse.length === quante + 1 && s.raccolte[colore] >= quante);
}
{
    const s = statoProva();
    s.griglia[i(4, 4)] = gemma(-1, 'prisma'); s.griglia[i(5, 4)] = gemma(-1, 'prisma');
    const esito = G.mossa(s, i(4, 4), i(5, 4), G.generatore(3));
    controlla('due gemme prisma svuotano tutta la griglia', esito.passi[0].rimosse.length === L * L);
}
{
    const s = statoProva();
    s.griglia[i(3, 3)] = gemma(0, 'riga'); s.griglia[i(3, 4)] = gemma(1, 'colonna');
    const esito = G.mossa(s, i(3, 3), i(3, 4), G.generatore(4));
    const croce = new Set([...Array.from({ length: L }, (_, c) => i(3, c)), ...Array.from({ length: L }, (_, r) => i(r, 3))]);
    controlla('due gemme a strisce scambiate: si attivano tutte e due anche senza fila',
        esito !== null && [...croce].every(k => esito.passi[0].rimosse.includes(k)));
    const t = statoProva();
    t.griglia[i(3, 3)] = gemma(0, 'riga');
    controlla('una sola gemma speciale senza fila non vale', G.mossa(t, i(3, 3), i(3, 4), Math.random) === null);
}

// --- Caduta ---
{
    const s = statoProva();
    s.griglia[i(8, 0)] = null; s.griglia[i(7, 0)] = null;
    s.griglia[i(4, 1)] = { pietra: 1 }; s.griglia[i(8, 1)] = null;
    const sopra = s.griglia[i(6, 0)];
    const caduta = G.cadi(s, G.generatore(5));
    controlla('caduta: le gemme scendono di 2 righe nei buchi', s.griglia[i(8, 0)] === sopra && caduta[i(8, 0)] === 2);
    controlla('caduta: le due nuove gemme partono da sopra la griglia e scendono di 2 righe', caduta[i(0, 0)] === 2 && caduta[i(1, 0)] === 2);
    controlla('caduta: la pietra resta ferma e le gemme la scavalcano',
        G.ePietra(s.griglia[i(4, 1)]) && caduta[i(8, 1)] === 1 && caduta[i(5, 1)] === 2 && caduta[i(3, 1)] === 1);
    controlla('caduta: nessuna casella vuota', s.griglia.every(c => c !== null));
}

// --- Catena: il moltiplicatore raddoppia i punti ---
{
    const s = statoProva();
    s.griglia[i(2, 4)] = gemma(X, 'riga'); s.griglia[i(3, 4)] = gemma(X); s.griglia[i(4, 4)] = gemma(X);
    const t = clona(s);
    const uno = G.passo(s, { moltiplicatore: 1 }), due = G.passo(t, { moltiplicatore: 2 });
    controlla('al secondo passo della catena i punti valgono il doppio', due.punti === 2 * uno.punti && due.moltiplicatore === 2);
    let trovata = false;
    for (let seme = 1; seme < 400 && !trovata; seme++) {
        const caso = G.generatore(seme);
        const v = G.nuovoStato(G.livello(1), caso);
        const m = G.suggerimento(v);
        const esito = G.mossa(v, m.a, m.b, caso);
        if (esito.passi.length >= 2) trovata = esito.passi[1].moltiplicatore === 2 && esito.passi.every((p, k) => p.moltiplicatore === k + 1);
    }
    controlla('in partita le reazioni a catena hanno moltiplicatore 1, 2, 3…', trovata);
}

// --- Ghiaccio e pietre ---
{
    const s = statoProva();
    s.griglia[i(4, 0)] = gemma(X); s.griglia[i(4, 1)] = gemma(X); s.griglia[i(4, 2)] = gemma(X);
    s.ghiaccio[i(4, 1)] = 1; s.ghiaccio[i(6, 6)] = 1;
    const esito = G.passo(s);
    controlla('il ghiaccio sotto la fila si rompe, quello lontano no', s.ghiaccio[i(4, 1)] === 0 && s.ghiaccio[i(6, 6)] === 1
        && s.ghiaccioRotto === 1 && JSON.stringify(esito.ghiacci) === JSON.stringify([i(4, 1)]) && esito.punti === 30 + G.PUNTI.ostacolo);
}
{
    const s = statoProva();
    s.griglia[i(4, 0)] = gemma(X); s.griglia[i(4, 1)] = gemma(X); s.griglia[i(4, 2)] = gemma(X);
    s.griglia[i(5, 1)] = { pietra: 1 }; s.griglia[i(3, 2)] = { pietra: 2 }; s.griglia[i(7, 7)] = { pietra: 1 };
    const esito = G.passo(s);
    controlla('la pietra vicina alla fila si rompe', s.griglia[i(5, 1)] === null && s.pietreRotte === 1 && esito.rotte.includes(i(5, 1)));
    controlla('la pietra dura prende un colpo e resiste', s.griglia[i(3, 2)].pietra === 1 && esito.colpite.includes(i(3, 2)));
    controlla('la pietra lontana resta intera', s.griglia[i(7, 7)].pietra === 1);
}
{
    const s = statoProva();
    s.griglia[i(6, 0)] = gemma(X, 'riga'); s.griglia[i(7, 0)] = gemma(X); s.griglia[i(8, 0)] = gemma(X);
    s.griglia[i(6, 7)] = { pietra: 2 };
    G.passo(s);
    controlla('la gemma a strisce colpisce le pietre sulla sua riga, una volta sola per passo', s.griglia[i(6, 7)]?.pietra === 1);
}

// --- Rimescolamento ---
{
    const s = statoProva();
    s.griglia[i(0, 0)] = { pietra: 1 };
    s.griglia[i(5, 5)] = gemma(2, 'bomba');
    const riuscito = G.rimescola(s, G.generatore(6));
    controlla('rimescolate: nessuna fila, almeno una mossa', riuscito && !G.trovaFile(s.griglia).length && G.mossePossibili(s).length > 0);
    controlla('rimescolate: le pietre restano al loro posto e le speciali non spariscono',
        G.ePietra(s.griglia[i(0, 0)]) && s.griglia.filter(c => c.speciale === 'bomba').length === 1);
    // In tante partite giocate a caso: dopo ogni mossa resta sempre almeno una mossa possibile
    let sempreMosse = true, rimescolate = 0;
    for (let seme = 1; seme <= 60; seme++) {
        const caso = G.generatore(seme);
        const v = G.nuovoStato(G.livello(10 + seme), caso);
        v.mosseRimaste = 200;
        v.livello.obiettivi = [{ tipo: 'punti', quanti: 1e9 }];
        for (let k = 0; k < 60; k++) {
            const elenco = G.mossePossibili(v);
            const scelta = elenco[elenco.length - 1];   // la mossa più povera: si arriva più spesso a griglie senza mosse
            const esito = G.mossa(v, scelta.a, scelta.b, caso);
            if (esito.rimescolata) rimescolate++;
            if (!G.mossePossibili(v).length) sempreMosse = false;
        }
    }
    controlla(`dopo ogni mossa c'è sempre una mossa possibile (rimescolate ${rimescolate} volte in 3600 mosse)`, sempreMosse && rimescolate > 0);
}

// --- Suggerimento ---
{
    const caso = G.generatore(7);
    let tutti = true;
    for (let k = 0; k < 30; k++) {
        const s = G.nuovoStato(G.livello(1 + k), caso);
        const m = G.suggerimento(s);
        if (!m || G.mossa(s, m.a, m.b, caso) === null) tutti = false;
    }
    controlla('il suggerimento è sempre uno scambio valido', tutti);
}

// --- Livelli ---
controlla('lo stesso numero dà sempre lo stesso livello', JSON.stringify(G.livello(23)) === JSON.stringify(G.livello(23)));
controlla('numeri diversi danno livelli diversi', JSON.stringify(G.livello(23)) !== JSON.stringify(G.livello(24)));
controlla('livelli 1–3: solo punti, nessun ostacolo, 5 colori', [1, 2, 3].every(n => {
    const l = G.livello(n);
    return l.obiettivi.length === 1 && l.obiettivi[0].tipo === 'punti' && !l.ghiaccio.length && !l.pietre.length && l.colori === 5;
}));
controlla('livello 4: compare il ghiaccio; livello 8: compaiono le pietre',
    G.livello(4).obiettivi[0].tipo === 'ghiaccio' && G.livello(4).ghiaccio.length > 0 && G.livello(8).obiettivi[0].tipo === 'pietre' && G.livello(8).pietre.length > 0);
controlla('prima del livello 8 niente pietre, prima del 4 niente ghiaccio, prima del 15 niente pietre dure', Array.from({ length: 14 }, (_, k) => G.livello(k + 1)).every(l =>
    (l.numero >= 8 || !l.pietre.length) && (l.numero >= 4 || !l.ghiaccio.length) && l.pietre.every(p => p.colpi === 1)));
controlla('dal livello 10: 6 colori', G.livello(9).colori === 5 && G.livello(10).colori === 6 && G.livello(500).colori === 6);
{
    const bordo = k => G.riga(k) === 0 || G.riga(k) === L - 1 || G.colonna(k) === 0 || G.colonna(k) === L - 1;
    let buoni = true, specchio = true, nonSovrapposti = true;
    for (let n = 1; n <= 300; n++) {
        const l = G.livello(n);
        const posti = [...l.ghiaccio, ...l.pietre.map(p => p.indice)];
        if (posti.some(bordo)) buoni = false;
        if (new Set(posti).size !== posti.length) nonSovrapposti = false;
        const insieme = new Set(l.ghiaccio);
        if (l.ghiaccio.some(k => !insieme.has(i(G.riga(k), L - 1 - G.colonna(k))))) specchio = false;
    }
    controlla('ghiaccio e pietre mai sul bordo, mai nella stessa casella, ghiaccio disposto a specchio', buoni && nonSovrapposti && specchio);
}
{
    // Oltre il TETTO la difficoltà non cresce più
    const massimo = (lista, f) => Math.max(...lista.map(f));
    const fino = Array.from({ length: G.TETTO }, (_, k) => G.livello(k + 1));
    const oltre = Array.from({ length: 300 }, (_, k) => G.livello(G.TETTO + 1 + k));
    const quanti = (l, tipo) => l.obiettivi.find(o => o.tipo === tipo)?.quanti || 0;
    const tetto = l => ({ mosse: l.mosse - (l.ghiaccio.length ? 3 : 0) - (l.pietre.length ? 2 : 0) });
    controlla('difficoltà ferma dopo il TETTO: mosse di base sempre 20, obiettivi entro i limiti del livello TETTO',
        oltre.every(l => tetto(l).mosse === 20 && l.colori === 6)
        && massimo(oltre, l => quanti(l, 'colore')) <= 22 && massimo(oltre, l => quanti(l, 'ghiaccio')) <= 11
        && massimo(oltre, l => quanti(l, 'pietre')) <= 10 && massimo(oltre, l => quanti(l, 'punti')) <= 20 * (90 + 3 * G.TETTO));
    controlla('le mosse di base calano con i livelli (da 30 a 20)', tetto(G.livello(1)).mosse === 30 && tetto(G.livello(G.TETTO)).mosse === 20
        && fino.every((l, k) => k === 0 || tetto(l).mosse <= tetto(fino[k - 1]).mosse));
}
{
    let buone = true;
    for (let n = 1; n <= 60; n++) {
        for (let seme = 1; seme <= 3; seme++) {
            const s = G.nuovoStato(G.livello(n), G.generatore(n * 100 + seme));
            const pietre = G.livello(n).pietre;
            if (G.trovaFile(s.griglia).length || !G.mossePossibili(s).length || s.griglia.some(c => c === null)
                || !pietre.every(p => s.griglia[p.indice].pietra === p.colpi)
                || s.ghiaccio.reduce((a, b) => a + b, 0) !== G.livello(n).ghiaccio.length) buone = false;
        }
    }
    controlla('griglia iniziale dei livelli 1–60: senza file, con mosse, con le pietre e il ghiaccio del livello', buone);
}

// --- I livelli restano superabili: un giocatore automatico che guarda una mossa avanti ---
{
    const valuta = s => s.livello.obiettivi.reduce((t, o) => t + Math.min(1, G.avanzamento(s, o) / o.quanti), 0);
    function gioca(n, seme) {
        const caso = G.generatore(seme);
        const s = G.nuovoStato(G.livello(n), caso);
        while (!G.vinto(s) && !G.perso(s)) {
            let scelta = null, migliore = -1;
            for (const m of G.mossePossibili(s)) {
                const prova = clona(s);
                G.mossa(prova, m.a, m.b, G.generatore(seme + m.a * 97 + m.b));
                const v = valuta(prova);
                if (v > migliore) { migliore = v; scelta = m; }
            }
            if (!G.mossa(s, scelta.a, scelta.b, caso)) return false;
        }
        return G.vinto(s);
    }
    const PROVE = 8;
    const vittorie = Array.from({ length: G.TETTO + 15 }, (_, k) => {
        let v = 0;
        for (let seme = 1; seme <= PROVE; seme++) if (gioca(k + 1, seme)) v++;
        return v;
    });
    const deboli = vittorie.map((v, k) => [k + 1, v]).filter(([, v]) => v === 0);
    controlla(`livelli 1–${G.TETTO + 15}: ognuno vinto almeno una volta su ${PROVE} dal giocatore automatico${deboli.length ? ` (mai vinti: ${deboli.map(d => d[0]).join(', ')})` : ''}`, !deboli.length);
    controlla('livelli 1–3: vinti quasi sempre', vittorie.slice(0, 3).every(v => v >= PROVE - 1));
}

// --- Fine del livello ---
{
    const s = statoProva();
    s.livello.obiettivi = [{ tipo: 'colore', colore: X, quanti: 3 }];
    s.griglia[i(4, 0)] = gemma(X); s.griglia[i(4, 1)] = gemma(X); s.griglia[i(5, 2)] = gemma(X);
    G.mossa(s, i(5, 2), i(4, 2), G.generatore(8));
    controlla('obiettivo raggiunto: livello vinto, bonus di 60 punti per mossa avanzata', G.vinto(s) && !G.perso(s) && G.bonusFinale(s) === 19 * 60);
    controlla('a livello vinto non si gioca più', G.mossa(s, i(0, 0), i(0, 1), Math.random) === null);
    const t = statoProva();
    t.mosseRimaste = 1;
    t.griglia[i(4, 0)] = gemma(X); t.griglia[i(4, 1)] = gemma(X); t.griglia[i(5, 2)] = gemma(X);
    G.mossa(t, i(5, 2), i(4, 2), G.generatore(9));
    controlla('mosse finite senza obiettivo: livello perso, nessun bonus', G.perso(t) && G.bonusFinale(t) === 0);
}

// --- Pagina ---
{
    const a = ambiente();
    a.carica('gemme/funzioni.js');
    a.carica('gemme/main.js');
    const griglia = a.$('#griglia');
    controlla('pagina: 81 caselle, livello 1, 30 mosse, un obiettivo', griglia.children.length === 81 && a.valore('numero') === 1
        && a.$('#mosse').textContent === '30' && a.$('#obiettivi').children.length === 1);
    controlla('pagina: ogni casella ha una gemma e un nome per i lettori di schermo', griglia.children.every(c => c.dataset.gemma
        && /^Riga \d, colonna \d: gemma /.test(c.getAttribute('aria-label'))));
    controlla('pagina: una sola casella raggiungibile con Tab', griglia.children.filter(c => c.tabIndex === 0).length === 1);
    // Scelta con un tocco e annullamento toccando la stessa gemma
    a.esegui('tocca(40)');
    controlla('pagina: un tocco sceglie la gemma', a.valore('selezionata') === 40 && griglia.children[40].className.split(' ').includes('casella--selezionata')
        && griglia.children[40].getAttribute('aria-pressed') === 'true');
    a.esegui('tocca(40)');
    controlla('pagina: toccarla di nuovo la lascia', a.valore('selezionata') === null);
    // Scambio non valido
    const nonValida = a.valore(`(() => { for (let k = 0; k < 80; k++) { const j = Gemme.colonna(k) < 8 ? k + 1 : k + 9;
        if (j < 81 && !Gemme.mossePossibili(stato).some(m => (m.a === k && m.b === j))) return [k, j]; } })()`);
    a.esegui(`tocca(${nonValida[0]}); tocca(${nonValida[1]})`);
    controlla('pagina: uno scambio senza fila rimbalza e la mossa non conta', a.$('#mosse').textContent === '30'
        && griglia.children[nonValida[0]].children[0].classList.contains('gemma--rimbalzo') && a.$('#messaggi').textContent.startsWith('Nessuna fila'));
    a.svuotaTimer();
    // Scambio valido con il suggerimento
    a.esegui('mostraSuggerimento(true)');
    const consiglio = a.valore('suggerite');
    controlla('pagina: il suggerimento illumina due gemme vicine', consiglio.length === 2
        && consiglio.every(k => griglia.children[k].className.split(' ').includes('casella--suggerita')));
    a.esegui(`tocca(${consiglio[0]}); tocca(${consiglio[1]})`);
    controlla('pagina: durante l\'animazione non si gioca', a.valore('occupato') && a.$('#mosse').textContent === '29');
    a.svuotaTimer();
    controlla('pagina: a mossa finita punti mostrati, obiettivo aggiornato, si gioca di nuovo', !a.valore('occupato')
        && a.$('#punti').textContent !== '0' && a.valore('puntiMostrati') === a.valore('stato.punti')
        && a.$('#obiettivi').children[0].getAttribute('aria-label').startsWith('Punti: '));
    // Vittoria: obiettivo piccolo, poi una mossa. I timer si eseguono uno alla volta fino alla fine del livello,
    // così si vede l'avviso prima che parta da solo il livello successivo.
    const finoAllaFine = () => { for (let k = 0; k < 300 && !a.valore('finito'); k++) a.svuotaTimer(1); };
    const vinciConUnaMossa = () => {
        a.esegui('stato.livello.obiettivi = [{ tipo: "punti", quanti: stato.punti + 1 }]');
        const m = a.valore('Gemme.suggerimento(stato)');
        a.esegui(`prova(${m.a}, ${m.b})`);
        finoAllaFine();
    };
    vinciConUnaMossa();
    controlla('pagina: livello superato, avviso sopra la griglia con titolo, punti e prossimo livello', a.valore('finito') && !a.$('#avviso').hidden
        && a.$('#riepilogo').hidden && a.$('#avviso_titolo').textContent === 'Livello 1 superato!'
        && a.$('#avviso_punti').textContent === `${a.valore('Lingua.numero(stato.punti)')} punti` && a.$('#avviso_prossimo').textContent === 'Prossimo: livello 2'
        && !a.$('#avviso_record').hidden && a.$('#avviso_bonus').textContent.startsWith('+') && a.$('#ricomincia').disabled);
    const salvati = JSON.parse(a.dati.get('gemme.progressi'));
    controlla('pagina: livello raggiunto e record salvati', salvati.raggiunto === 2 && salvati.record['1'] === a.valore('stato.punti'));
    a.esegui('tocca(0)');
    controlla('pagina: durante l\'avviso le gemme non si toccano', a.valore('selezionata') === null);
    a.svuotaTimer();
    controlla('pagina: dopo l\'avviso il livello 2 parte da solo', a.valore('numero') === 2 && a.$('#avviso').hidden && !a.valore('finito')
        && a.$('#livelloScelto').textContent === 'Livello 2' && !a.$('#livelloPrima').disabled && a.$('#livelloDopo').disabled
        && !a.$('#ricomincia').disabled);
    vinciConUnaMossa();
    a.esegui('pulsanteAvviso.listeners.click()');
    a.svuotaTimer();
    controlla('pagina: «Continua» passa subito al livello 3, e l\'attesa dell\'avviso non fa saltare un altro livello', a.valore('numero') === 3
        && a.$('#avviso').hidden);
    // Sconfitta: ultima mossa senza raggiungere l'obiettivo
    a.esegui('stato.mosseRimaste = 1; stato.livello.obiettivi = [{ tipo: "punti", quanti: 1e9 }]');
    const n = a.valore('Gemme.suggerimento(stato)');
    a.esegui(`prova(${n.a}, ${n.b})`);
    a.svuotaTimer();
    controlla('pagina: mosse finite, riepilogo con «Riprova», nessun avviso, nessun passaggio automatico', a.valore('finito') && a.valore('numero') === 3
        && !a.$('#riepilogo').hidden && a.$('#avviso').hidden && a.$('#riepilogo_titolo').textContent.startsWith('Mosse finite')
        && JSON.parse(a.dati.get('gemme.progressi')).raggiunto === 3);
    a.esegui('pulsanteContinua.listeners.click()');
    controlla('pagina: «Riprova» ricomincia lo stesso livello', a.valore('numero') === 3 && a.$('#mosse').textContent === String(a.valore('Gemme.livello(3).mosse')));
    a.esegui('pulsantePrima.listeners.click(); pulsantePrima.listeners.click()');
    a.esegui('pulsantePrima.listeners.click()');
    controlla('pagina: si può tornare a un livello già superato', a.valore('numero') === 1);
    // Tastiera: Invio sceglie (clic), una freccia scambia
    const k = a.valore('Gemme.suggerimento(stato)');
    const freccia = k.b === k.a + 1 ? 'ArrowRight' : 'ArrowDown';
    a.esegui(`tocca(${k.a})`);
    a.esegui(`grigliaEl.listeners.keydown({ key: '${freccia}', preventDefault() {} })`);
    controlla('pagina: con una gemma scelta, la freccia la scambia', a.$('#mosse').textContent === String(a.valore('Gemme.livello(1).mosse') - 1));
    a.svuotaTimer();
}
{
    // Progressi salvati: si riparte dal livello raggiunto; dati rovinati: livello 1
    const a = ambiente();
    a.dati.set('gemme.progressi', JSON.stringify({ raggiunto: 7, record: { 6: 5000 } }));
    a.carica('gemme/funzioni.js');
    a.carica('gemme/main.js');
    controlla('pagina: alla riapertura si riparte dal livello raggiunto', a.valore('numero') === 7 && a.$('#livelloDopo').disabled);
    const b = ambiente();
    b.dati.set('gemme.progressi', '{rotto');
    b.carica('gemme/funzioni.js');
    b.carica('gemme/main.js');
    controlla('pagina: progressi rovinati, si parte dal livello 1', b.valore('numero') === 1);
    const c = ambiente({ lingua: 'en' });
    c.carica('gemme/funzioni.js');
    c.carica('gemme/main.js');
    controlla('pagina in inglese: nomi delle caselle e livello tradotti', /^Row \d, column \d: /.test(c.$('#griglia').children[0].getAttribute('aria-label'))
        && c.$('#livelloScelto').textContent === 'Level 1');
}

// --- Doppio tocco su una gemma speciale (Tappa 48.3) ---
{
    const s = statoProva();
    s.griglia[i(4, 4)] = gemma(1, 'riga');
    const primoPasso = G.attiva(s, i(4, 4), G.generatore(5));
    const tolte = primoPasso && primoPasso.passi[0].rimosse;
    controlla('attiva: la gemma a strisce toglie la sua riga e consuma una mossa', s.mosseRimaste === 19
        && tolte.length === L && tolte.every(k => G.riga(k) === 4));
}
{
    const s = statoProva();
    s.griglia[i(4, 4)] = gemma(1, 'bomba');
    const esito = G.attiva(s, i(4, 4), G.generatore(6));
    controlla('attiva: la gemma esplosiva toglie le 9 caselle intorno', esito && esito.passi[0].rimosse.length === 9);
}
{
    const s = statoProva();
    s.griglia[i(4, 4)] = gemma(-1, 'prisma');
    const conti = [0, 0, 0, 0, 0];
    s.griglia.forEach(g => { if (g.tipo >= 0) conti[g.tipo]++; });
    const tipo = conti.indexOf(Math.max(...conti));
    const esito = G.attiva(s, i(4, 4), G.generatore(7));
    controlla('attiva: il prisma da solo toglie il colore più presente', esito && esito.passi[0].rimosse.length === conti[tipo] + 1);
}
{
    const s = statoProva();
    controlla('attiva: una gemma normale non si attiva e la mossa non si consuma', G.attiva(s, i(4, 4), Math.random) === null && s.mosseRimaste === 20);
    s.griglia[i(4, 4)] = gemma(1, 'colonna');
    s.mosseRimaste = 0;
    controlla('attiva: senza mosse non si attiva', G.attiva(s, i(4, 4), Math.random) === null);
}
{
    // Pagina: doppio tocco (due clic ravvicinati) e Invio due volte da tastiera
    const a = ambiente();
    a.carica('gemme/funzioni.js');
    a.carica('gemme/main.js');
    const mosse = a.valore('stato.mosseRimaste');
    a.esegui("stato.griglia[40] = { tipo: stato.griglia[40].tipo, speciale: 'bomba' }; disegna()");
    a.esegui('tocca(40)');
    controlla('pagina: il primo tocco sulla speciale la sceglie soltanto', a.valore('selezionata') === 40 && a.valore('stato.mosseRimaste') === mosse);
    a.esegui('tocca(40)');
    a.svuotaTimer();
    controlla('pagina: il secondo tocco ravvicinato la attiva e conta come una mossa', a.valore('stato.mosseRimaste') === mosse - 1
        && a.valore('selezionata') === null && a.valore('stato.griglia[40].speciale') !== 'bomba');
    a.esegui("stato.griglia[40] = { tipo: stato.griglia[40].tipo, speciale: 'riga' }; disegna()");
    a.esegui('tocca(40, true); ultimoTocco.quando -= 5000; tocca(40, true)');
    a.svuotaTimer();
    controlla('pagina: con la tastiera Invio due volte la attiva anche senza fretta', a.valore('stato.mosseRimaste') === mosse - 2);
    a.esegui("stato.griglia[40] = { tipo: stato.griglia[40].tipo, speciale: 'colonna' }; disegna()");
    a.esegui('tocca(40); ultimoTocco.quando -= 5000; tocca(40)');
    controlla('pagina: due tocchi lenti tolgono solo la scelta', a.valore('selezionata') === null && a.valore('stato.mosseRimaste') === mosse - 2);
    a.esegui('stato.griglia[41] = { tipo: 0, speciale: null }; disegna(); tocca(41); tocca(41)');
    controlla('pagina: il doppio tocco su una gemma normale non fa nulla', a.valore('stato.mosseRimaste') === mosse - 2);
}

console.log(falliti ? `${falliti} controlli falliti` : 'Tutti i controlli superati');
process.exitCode = falliti ? 1 : 0;
