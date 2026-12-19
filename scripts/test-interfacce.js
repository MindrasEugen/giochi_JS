// Regressioni dei controller con un DOM minimo; non sostituisce un browser reale.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

class Elemento {
    constructor() {
        this.children = []; this.dataset = {}; this.attributes = {}; this.listeners = {};
        this.value = ''; this.textContent = ''; this.inert = false;
        this.classList = { add() {}, remove() {}, toggle() {} };
        this.style = { setProperty() {} };
    }
    append(...elementi) { for (const e of elementi) { e.parent = this; this.children.push(e); } }
    appendChild(e) { this.append(e); return e; }
    remove() { this.parent.children = this.parent.children.filter(e => e !== this); }
    setAttribute(k, v) { this.attributes[k] = v; }
    addEventListener(k, fn) { this.listeners[k] = fn; }
    querySelectorAll() { return []; }
    querySelector() { return this.children[0] || null; }
    focus() {}
}
function ambiente() {
    const elementi = new Map();
    const dati = new Map();
    const document = {
        body: new Elemento(), activeElement: new Elemento(),
        createElement: () => new Elemento(),
        querySelector: selettore => {
            if (!elementi.has(selettore)) elementi.set(selettore, new Elemento());
            return elementi.get(selettore);
        },
        querySelectorAll: () => [], addEventListener() {}
    };
    const contesto = vm.createContext({ document, Element: Elemento, console,
        setTimeout: () => 1, clearTimeout() {}, setInterval: () => 1, clearInterval() {},
        localStorage: {
            getItem: k => dati.has(k) ? dati.get(k) : null,
            setItem: (k, v) => dati.set(k, String(v))
        }
    });
    const esegui = codice => vm.runInContext(codice, contesto);
    const carica = file => esegui(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'));
    // Lingue (Tappa 37): come in ogni pagina
    ['js/lingua.js', 'js/testi-comuni.js', 'js/testi-carte.js'].forEach(carica);
    return { document, dati, esegui, carica };
}

for (const gioco of ['campo_minato', 'sudoku']) {
    const a = ambiente();
    a.document.querySelector(gioco === 'sudoku' ? '#difficolta' : '#livello').value = 'facile';
    a.carica(`${gioco}/funzioni.js`);
    a.carica(`${gioco}/main.js`);
    assert.equal(a.esegui('leggiRecord()'), null);
    a.esegui('salvaRecord(0)');
    assert.equal(a.esegui('leggiRecord()'), 0);
    assert.equal(a.esegui('salvaRecord(1)'), false);
    a.dati.set(a.esegui('chiaveRecord()'), 'Infinity');
    assert.equal(a.esegui('leggiRecord()'), null);
    console.log(`OK ${gioco}: record assente, zero, confronto e valore non finito`);
}

const banco = ambiente();
banco.carica('js/mazzo.js');
banco.esegui("const Carte = { crea: () => document.createElement('img') }; let barra; const Giocatori = { leggiNomi: () => ['Uno', 'Due'], collegaBarra: b => { barra = b; } };");
banco.carica('sette_e_mezzo/testi.js');
banco.carica('sette_e_mezzo/main.js');
banco.esegui("barra.suCambioModalita(true); fineMano('banco', 'Fine'); barra.suCambioNomi(['Primo', 'Secondo']);");
assert.equal(banco.document.querySelector('#nome_banco').textContent, 'Banco: Secondo');
banco.esegui('iniziaMano()');
assert.equal(banco.document.querySelector('#nome_banco').textContent, 'Banco: Primo');
banco.esegui("fineMano('banco', 'Fine'); barra.suCambioModalita(false); barra.suCambioModalita(true);");
assert.equal(banco.document.querySelector('#nome_banco').textContent, 'Banco: Secondo');
console.log('OK sette e mezzo: cambio nomi a mano conclusa, scambio banco e cambio modalita');

// Per il ridisegno della home serve il DOM condiviso: textContent svuota i figli.
// lingua.js e testi-comuni.js li carica già dom-minimo (Tappa 37), come in ogni pagina
const caricaHome = ambienteHome => ['testi-home.js', 'home.js'].forEach(f => ambienteHome.carica(f));
const home = require('./dom-minimo.js').ambiente();
caricaHome(home);
assert.equal(home.esegui("creaScheda(GIOCHI.find(g => g.cartella === 'ludo')).children[3].children[0].textContent"), '1\u20134 giocatori');
console.log('OK home: Ludo mostra fino a quattro giocatori');

// Le categorie e i collegamenti devono restare coerenti anche durante la ricerca.
const sezioniHome = () => home.document.querySelector('#categorie').children;
const linkCategorie = () => home.document.querySelector('#navigazione-categorie').children;
assert.equal(sezioniHome().length, 8);
assert.equal(sezioniHome().reduce((n, s) => n + s.children[1].children.length, 0), 53);
assert.equal(new Set(sezioniHome().map(s => s.id)).size, 8);
assert.ok(linkCategorie().every(a => sezioniHome().some(s => a.href === `#${s.id}`)));
home.esegui("disegnaHome('  MAZZO ITALIANO  ')");
assert.equal(sezioniHome().length, 1);
assert.equal(sezioniHome()[0].id, 'sezione-italiano');
assert.equal(sezioniHome()[0].children[1].children.length, 11);
assert.equal(linkCategorie().length, 1);
home.esegui("disegnaHome('cucu')");
assert.equal(sezioniHome()[0].children[1].children[0].children[1].textContent, 'Cucù');
home.esegui("disegnaHome('zzzzzzzzzz')");
assert.equal(sezioniHome().length, 0);
assert.equal(linkCategorie().length, 0);
assert.equal(home.document.querySelector('#nessun-risultato').hidden, false);
assert.ok(home.document.querySelector('#stato-ricerca').textContent.startsWith('0 giochi trovati'));
home.document.querySelector('#cerca').value = 'zzzzzzzzzz';
home.document.querySelector('#azzera-ricerca').listeners.click();
assert.equal(home.document.querySelector('#cerca').value, '');
assert.equal(sezioniHome().length, 8);
assert.equal(home.document.querySelector('#nessun-risultato').hidden, true);
console.log('OK home: 53 giochi in 8 sezioni, ancore valide, ricerca categoria e accenti, nessun risultato e ripristino');

// Home in un'altra lingua: testi tradotti, ricerca anche con il nome italiano, plurali del rumeno
const homeInglese = require('./dom-minimo.js').ambiente({ lingua: 'en' });
caricaHome(homeInglese);
const sezioniInglese = () => homeInglese.document.querySelector('#categorie').children;
assert.equal(homeInglese.document.querySelector('#stato-ricerca').textContent, '53 games, 8 ways to have fun.');
homeInglese.esegui("disegnaHome('tris')");
assert.equal(sezioniInglese()[0].children[1].children[0].children[1].textContent, 'Tic-tac-toe');
assert.equal(homeInglese.document.querySelector('#stato-ricerca').textContent, '1 game found for “tris”');
const homeRumeno = require('./dom-minimo.js').ambiente({ lingua: 'ro' });
caricaHome(homeRumeno);
assert.equal(homeRumeno.document.querySelector('#stato-ricerca').textContent, '53 de jocuri, 8 feluri de a te distra.');
assert.equal(homeRumeno.document.querySelector('#parola-giochi').textContent, 'de jocuri');
homeRumeno.esegui("disegnaHome('pasențe')");
assert.equal(homeRumeno.document.querySelector('#stato-ricerca').textContent, '10 jocuri găsite pentru „pasențe”');
console.log('OK home in inglese e rumeno: testi, ricerca con il nome italiano, plurali');

const finestre = ambiente();
const sfondo = new Elemento();
const giaInerte = new Elemento(); giaInerte.inert = true;
finestre.document.body.append(sfondo, giaInerte);
finestre.carica('js/giocatori.js');
finestre.esegui("Giocatori.annuncia({ titolo: 'Test', testo: 'Verifica focus' })");
assert.equal(sfondo.inert, true);
const copertura = finestre.document.body.children[2];
copertura.children[0].children[2].children[0].listeners.click();
assert.equal(sfondo.inert, false);
assert.equal(giaInerte.inert, true);
assert.equal(finestre.document.body.children.length, 2);
console.log('OK finestre: sfondo inerte e ripristino dello stato precedente');

// Parti comuni in un'altra lingua (Tappa 37): nomi delle carte, plurali del rumeno, nomi predefiniti tradotti
const carteInglese = require('./dom-minimo.js').ambiente({ lingua: 'en' });
carteInglese.carica('js/mazzo.js');
assert.equal(carteInglese.esegui("Mazzo.nome({ tipo: 'francese', valore: 'q', seme: 'hearts' })"), 'queen of hearts');
assert.equal(carteInglese.esegui("Mazzo.nome({ tipo: 'italiano', valore: '7', seme: 'denari' })"), '7 of coins');
const carteTedesco = require('./dom-minimo.js').ambiente({ lingua: 'de' });
carteTedesco.carica('js/mazzo.js');
assert.equal(carteTedesco.esegui("Mazzo.nome({ tipo: 'italiano', valore: 'cavallo', seme: 'coppe' })"), 'Kelch-Reiter');
const carteItaliano = require('./dom-minimo.js').ambiente();
carteItaliano.carica('js/mazzo.js');
assert.equal(carteItaliano.esegui("Mazzo.nome({ tipo: 'francese', valore: 'q', seme: 'hearts' })"), 'donna di cuori');
assert.equal(carteItaliano.esegui("Mazzo.nome({ tipo: 'italiano', valore: 'asso', seme: 'coppe' })"), 'asso di coppe');
const carteRumeno = require('./dom-minimo.js').ambiente({ lingua: 'ro' });
assert.equal(carteRumeno.esegui("[1, 3, 20].map(n => Lingua.plurale(n, 'italiane.prendeDalTavolo')).join(' | ')"),
    'Ia 1 carte de pe masă. | Ia 3 cărți de pe masă. | Ia 20 de cărți de pe masă.');
console.log('OK lingue: nomi delle carte in inglese, tedesco e italiano, plurali del rumeno');
const nomiInglese = require('./dom-minimo.js').ambiente({ lingua: 'en' });
nomiInglese.dati.set('giochi_js_nomi', JSON.stringify(['Giocatore 1', 'Anna']));
nomiInglese.carica('js/giocatori.js');
assert.deepEqual(JSON.parse(nomiInglese.esegui('JSON.stringify(Giocatori.leggiNomi())')), ['Player 1', 'Anna']);
console.log('OK lingue: un nome predefinito salvato in italiano si mostra tradotto, i nomi scritti restano');
