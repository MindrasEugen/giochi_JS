// Lingue nei test con Node (Tappa 37): rende disponibile l'oggetto globale Lingua, in italiano, con i testi comuni
// e delle carte già registrati. Serve ai test che caricano con require i file condivisi di js/ (mazzo.js,
// ramino.js, solitario-aiuto.js...): quei file scrivono i testi con Lingua.t.
// Uso, come prima riga del test: require('../scripts/lingua-node.js');
// Restituisce Lingua.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

if (!globalThis.Lingua) {
    // Node ha un suo navigator con la lingua del computer: per test ripetibili si parte sempre dall'italiano
    const salvato = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
    Object.defineProperty(globalThis, 'localStorage', {
        configurable: true, value: { getItem: chiave => (chiave === 'lingua' ? 'it' : null), setItem() {} }
    });
    globalThis.Lingua = require('../js/lingua.js');
    if (salvato) Object.defineProperty(globalThis, 'localStorage', salvato);
    else delete globalThis.localStorage;
    for (const file of ['js/testi-comuni.js', 'js/testi-carte.js']) {
        vm.runInThisContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), { filename: file });
    }
}

module.exports = globalThis.Lingua;
