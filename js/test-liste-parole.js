// Liste di parole per lingua di Cinque lettere e dell'Impiccato (Tappa 44).
// Per ogni lingua: forma corretta delle parole, nessun doppione (anche dopo aver tolto gli accenti),
// solo i caratteri che la tastiera a 26 lettere può scrivere (lettere base + accenti), niente ß e niente ş/ţ con la cediglia.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const radice = path.join(__dirname, '..');
const LINGUE = ['it', 'en', 'fr', 'ro', 'de'];
const senzaAccenti = parola => parola.normalize('NFD').replace(/[̀-ͯ]/g, '');

// Carica un file di lista come fa il browser: le costanti restano nel contesto
function carica(relativo, nomi) {
    const contesto = vm.createContext({});
    vm.runInContext(`${fs.readFileSync(path.join(radice, relativo), 'utf8')}\n;({ ${nomi.join(', ')} })`, contesto);
    return vm.runInContext(`({ ${nomi.join(', ')} })`, contesto);
}

function controllaParola(parola, lunghezza, dove) {
    assert.equal(typeof parola, 'string', `${dove}: non è una stringa`);
    assert.equal(parola, parola.normalize('NFC'), `${dove}: «${parola}» non è in forma NFC`);
    assert.equal(parola, parola.toLowerCase(), `${dove}: «${parola}» ha maiuscole`);
    assert.doesNotMatch(parola, /[ßşţ]/, `${dove}: «${parola}» ha ß o la cediglia (si usano ș e ț)`);
    const base = senzaAccenti(parola);
    assert.match(base, /^[a-z]+$/, `${dove}: «${parola}» ha caratteri che la tastiera non può scrivere`);
    assert.ok(lunghezza(base.length), `${dove}: «${parola}» ha ${base.length} lettere`);
    return base;
}

function senzaDoppioni(parole, dove) {
    const viste = new Map();
    for (const parola of parole) {
        const base = senzaAccenti(parola);
        assert.ok(!viste.has(base), `${dove}: «${parola}» e «${viste.get(base)}» sono la stessa parola senza accenti`);
        viste.set(base, parola);
    }
}

const risultati = [];
for (const lingua of LINGUE) {
    const { PAROLE_CINQUE, PAROLE_CINQUE_EXTRA } = carica(`cinque_lettere/parole-${lingua}.js`, ['PAROLE_CINQUE', 'PAROLE_CINQUE_EXTRA']);
    assert.ok(Array.isArray(PAROLE_CINQUE) && Array.isArray(PAROLE_CINQUE_EXTRA), `Cinque lettere ${lingua}: due array`);
    assert.ok(PAROLE_CINQUE.length >= 200, `Cinque lettere ${lingua}: solo ${PAROLE_CINQUE.length} parole da indovinare`);
    for (const parola of [...PAROLE_CINQUE, ...PAROLE_CINQUE_EXTRA]) controllaParola(parola, n => n === 5, `Cinque lettere ${lingua}`);
    // una parola sta in una sola delle due liste, e nessuna compare due volte
    senzaDoppioni([...PAROLE_CINQUE, ...PAROLE_CINQUE_EXTRA], `Cinque lettere ${lingua}`);

    const { listaParole } = carica(`il_impiccato/doc/lista_parole-${lingua}.js`, ['listaParole']);
    assert.ok(Array.isArray(listaParole) && listaParole.length >= 100, `Impiccato ${lingua}: almeno 100 parole`);
    for (const parola of listaParole) controllaParola(parola, n => n >= 4 && n <= 12, `Impiccato ${lingua}`);
    senzaDoppioni(listaParole, `Impiccato ${lingua}`);
    risultati.push(`${lingua} ${PAROLE_CINQUE.length}+${PAROLE_CINQUE_EXTRA.length}/${listaParole.length}`);
}

// Il caricatore mette la lista della lingua scelta, e c'è un file per ogni lingua della raccolta
const lingua = fs.readFileSync(path.join(radice, 'js/lingua.js'), 'utf8');
assert.match(lingua, /function caricaPerLingua\(percorso\)/);
for (const [pagina, percorso] of [['cinque_lettere/index.html', './parole'], ['il_impiccato/index.html', './doc/lista_parole']]) {
    const html = fs.readFileSync(path.join(radice, pagina), 'utf8');
    assert.ok(html.includes(`Lingua.caricaPerLingua('${percorso}')`), `${pagina}: carica la lista della lingua`);
    assert.ok(html.indexOf('caricaPerLingua') < html.indexOf('main.js'), `${pagina}: la lista arriva prima di main.js`);
}

console.log(`OK liste di parole (Cinque lettere bersagli+extra / Impiccato): ${risultati.join(' · ')}`);
