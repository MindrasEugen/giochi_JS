// Controllo delle traduzioni (Tappa 36), eseguito da pnpm check.
// Carica js/lingua.js e tutti i file dei testi (js/testi-*.js, testi-*.js nella radice, <gioco>/testi.js)
// e verifica che ogni chiave italiana esista nelle altre lingue, con gli stessi segnaposto {…},
// le stesse forme di plurale richieste da ogni lingua, e che non ci siano chiavi in più.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const radice = path.resolve(__dirname, '..');
const ESCLUSE = new Set(['.git', 'node_modules', 'www', 'android']);

function fileDeiTesti() {
    const trovati = [];
    for (const voce of fs.readdirSync(radice, { withFileTypes: true })) {
        if (ESCLUSE.has(voce.name)) continue;
        if (voce.isFile() && /^testi-.*\.js$/.test(voce.name)) trovati.push(voce.name);
        if (voce.isDirectory()) {
            for (const nome of fs.readdirSync(path.join(radice, voce.name))) {
                if (/^testi(-.*)?\.js$/.test(nome)) trovati.push(`${voce.name}/${nome}`);
            }
        }
    }
    // testi-comuni.js per primo: gli altri file possono usarne le chiavi
    return trovati.sort((a, b) => (b === 'js/testi-comuni.js') - (a === 'js/testi-comuni.js') || a.localeCompare(b));
}

const contesto = vm.createContext({ Intl, console, localStorage: { getItem: () => null, setItem() {} } });
vm.runInContext(`${fs.readFileSync(path.join(radice, 'js/lingua.js'), 'utf8')}\nglobalThis.Lingua = Lingua;`, contesto);
const { Lingua } = contesto;

const problemi = [];
const origine = new Map(); // chiave -> file, per dire dove correggere
const file = fileDeiTesti();
for (const nome of file) {
    const prima = new Set(Object.keys(Lingua.testi.it));
    vm.runInContext(fs.readFileSync(path.join(radice, nome), 'utf8'), contesto, { filename: nome });
    for (const chiave of Object.keys(Lingua.testi.it)) if (!prima.has(chiave)) origine.set(chiave, nome);
}

const segnaposto = testo => [...String(testo).matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join(',');
// Le forme di plurale che ogni lingua usa davvero (per esempio il rumeno: one, few, other)
const formeNecessarie = codice => new Intl.PluralRules(codice).resolvedOptions().pluralCategories.sort();

const italiano = Lingua.testi.it;
for (const { codice } of Lingua.LINGUE.filter(l => l.codice !== 'it')) {
    const altra = Lingua.testi[codice];
    for (const [chiave, testoIt] of Object.entries(italiano)) {
        const dove = origine.get(chiave) || '?';
        if (!(chiave in altra)) {
            problemi.push(`${dove}: manca "${codice}" per ${chiave}`);
            continue;
        }
        const testo = altra[chiave];
        if (typeof testoIt !== typeof testo) {
            problemi.push(`${dove}: ${chiave} in "${codice}" deve essere ${typeof testoIt === 'string' ? 'un testo' : 'un oggetto di forme'}`);
            continue;
        }
        if (typeof testo === 'string') {
            if (segnaposto(testo) !== segnaposto(testoIt)) problemi.push(`${dove}: segnaposto diversi in "${codice}" per ${chiave}`);
            if (!testo.trim()) problemi.push(`${dove}: testo vuoto in "${codice}" per ${chiave}`);
            continue;
        }
        for (const forma of formeNecessarie(codice)) {
            // "many" in francese serve solo per numeri come 1 000 000: basta la forma other
            if (forma === 'many' || forma === 'zero' || forma === 'two') continue;
            if (!(forma in testo)) problemi.push(`${dove}: manca la forma "${forma}" in "${codice}" per ${chiave}`);
        }
        // Nei plurali {n} si può omettere («al primo tentativo»): Lingua.plurale lo fornisce sempre.
        // Gli altri segnaposto devono essere gli stessi dell'italiano in ogni forma.
        const senzaN = valore => segnaposto(valore).split(',').filter(x => x && x !== 'n').join(',');
        const attesi = senzaN(Object.values(testoIt)[0]);
        for (const [forma, valore] of Object.entries(testo)) {
            if (senzaN(valore) !== attesi) problemi.push(`${dove}: segnaposto diversi in "${codice}" (${forma}) per ${chiave}`);
        }
    }
    for (const chiave of Object.keys(altra)) {
        if (!(chiave in italiano)) problemi.push(`chiave in più in "${codice}" (manca in italiano): ${chiave}`);
    }
}

const chiavi = Object.keys(italiano).length;
if (problemi.length) {
    console.error(problemi.join('\n'));
    console.error(`Lingue: ${problemi.length} problemi in ${file.length} file di testi.`);
    process.exitCode = 1;
} else {
    console.log(`OK lingue: ${chiavi} chiavi in ${file.length} file, presenti in tutte le ${Lingua.LINGUE.length} lingue.`);
}
