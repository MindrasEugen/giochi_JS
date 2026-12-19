// Test di js/lingua.js (Tappa 36): scelta iniziale, testi mancanti, segnaposto, plurali, traduzione dell'HTML.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const codice = fs.readFileSync(path.join(__dirname, 'lingua.js'), 'utf8');

// Elemento finto con dataset e attributi: basta per traduciPagina
function elemento(dati = {}, attributi = {}) {
    return {
        dataset: dati, attributi, textContent: '', innerHTML: '',
        getAttribute(k) { return k in this.attributi ? this.attributi[k] : null; },
        setAttribute(k, v) { this.attributi[k] = String(v); }
    };
}

// Crea un contesto con localStorage, lingue del browser ed elementi della pagina scelti dal test
function carica({ salvata = null, browser, elementi = {} } = {}) {
    const dati = new Map(salvata ? [['lingua', salvata]] : []);
    const avvisi = [];
    let ricaricata = false;
    const contesto = vm.createContext({
        Intl,
        console: { warn: m => avvisi.push(m) },
        localStorage: { getItem: k => dati.get(k) ?? null, setItem: (k, v) => dati.set(k, v) },
        location: { reload: () => { ricaricata = true; } },
        document: { documentElement: { lang: 'it' }, querySelectorAll: selettore => elementi[selettore] || [] }
    });
    if (browser) contesto.navigator = { languages: browser, language: browser[0] };
    vm.runInContext(`${codice}\nglobalThis.Lingua = Lingua;`, contesto);
    const Lingua = contesto.Lingua;
    Lingua.aggiungi({
        it: { saluto: 'Ciao {nome}', solo: 'Solo italiano', carte: { one: '{n} carta', other: '{n} carte' } },
        en: { saluto: 'Hello {nome}', carte: { one: '{n} card', other: '{n} cards' } },
        ro: { saluto: 'Salut {nome}', carte: { one: '{n} carte', few: '{n} cărți', other: '{n} de cărți' } },
        de: { saluto: 'Hallo {nome}' }
    });
    return { Lingua, dati, avvisi, contesto, ricaricata: () => ricaricata };
}

// Scelta iniziale
assert.equal(carica().Lingua.attuale, 'it', 'senza indicazioni: italiano');
assert.equal(carica({ browser: ['de-AT', 'en'] }).Lingua.attuale, 'de', 'prima lingua del browser che conosciamo');
assert.equal(carica({ browser: ['es-ES', 'fr-FR'] }).Lingua.attuale, 'fr', 'si salta una lingua che non abbiamo');
assert.equal(carica({ browser: ['ja'] }).Lingua.attuale, 'it', 'nessuna lingua conosciuta: italiano');
assert.equal(carica({ salvata: 'ro', browser: ['de'] }).Lingua.attuale, 'ro', 'la scelta salvata vince sul browser');
assert.equal(carica({ salvata: 'xx', browser: ['en-US'] }).Lingua.attuale, 'en', 'scelta salvata non valida: ignorata');
console.log('OK lingua: scelta iniziale (salvata, browser, italiano)');

// Testi, segnaposto, testo mancante
{
    const { Lingua, avvisi } = carica({ salvata: 'en' });
    assert.equal(Lingua.t('saluto', { nome: 'Ana' }), 'Hello Ana');
    assert.equal(Lingua.t('saluto'), 'Hello {nome}', 'segnaposto senza valore: resta visibile');
    assert.equal(Lingua.t('solo'), 'Solo italiano', 'traduzione mancante: si usa l’italiano');
    assert.equal(Lingua.t('inesistente'), 'inesistente', 'chiave inesistente: si mostra la chiave');
    Lingua.t('solo');
    assert.equal(avvisi.length, 2, 'un avviso per problema, non ripetuto');
    assert.equal(Lingua.numero(1005), '1,005');
}
assert.equal(carica({ salvata: 'de' }).Lingua.numero(1005), '1.005');
console.log('OK lingua: segnaposto, testo italiano di riserva, avvisi, numeri');

// Plurali: il rumeno ha tre forme
{
    const ro = carica({ salvata: 'ro' }).Lingua;
    assert.deepEqual([1, 2, 19, 20, 101, 120].map(n => ro.plurale(n, 'carte')), ['1 carte', '2 cărți', '19 cărți', '20 de cărți', '101 cărți', '120 de cărți']);
    const en = carica({ salvata: 'en' }).Lingua;
    assert.deepEqual([0, 1, 2].map(n => en.plurale(n, 'carte')), ['0 cards', '1 card', '2 cards']);
    const de = carica({ salvata: 'de' }).Lingua;
    assert.equal(de.plurale(3, 'carte'), '3 carte', 'forme mancanti in tedesco: italiano');
}
console.log('OK lingua: plurali (tre forme in rumeno, riserva italiana)');

// Traduzione dell'HTML
{
    const titolo = elemento({ t: 'saluto' });
    const ricco = elemento({ tHtml: 'solo' });
    const campo = elemento({}, { 'data-t-placeholder': 'saluto' });
    const { Lingua, contesto } = carica({
        salvata: 'en',
        elementi: { '[data-t]': [titolo], '[data-t-html]': [ricco], '[data-t-placeholder]': [campo] }
    });
    Lingua.traduciPagina();
    assert.equal(titolo.textContent, 'Hello {nome}');
    assert.equal(ricco.innerHTML, 'Solo italiano');
    assert.equal(campo.getAttribute('placeholder'), 'Hello {nome}');
    assert.equal(contesto.document.documentElement.lang, 'en');
}
console.log('OK lingua: data-t, data-t-html, attributi e lang della pagina');

// Cambio di lingua: salvataggio, ricarica, annullamento da parte del gioco
{
    const prova = carica({ salvata: 'it' });
    assert.equal(prova.Lingua.cambia('it'), false, 'stessa lingua: niente da fare');
    assert.equal(prova.Lingua.cambia('xx'), false, 'lingua sconosciuta: niente da fare');
    prova.Lingua.primaDiCambiare = () => false;
    assert.equal(prova.Lingua.cambia('de'), false, 'il gioco può annullare il cambio');
    assert.equal(prova.dati.get('lingua'), 'it');
    prova.Lingua.primaDiCambiare = () => true;
    assert.equal(prova.Lingua.cambia('de'), true);
    assert.equal(prova.dati.get('lingua'), 'de');
    assert.equal(prova.ricaricata(), true);
}
console.log('OK lingua: cambio salvato con ricarica, annullabile dal gioco');

// Tappa 47: se il browser non salva la scelta, niente ricarica e un messaggio che spiega perché
for (const guasto of ['eccezione', 'silenzioso']) {
    const prova = carica({ salvata: 'it' });
    const messaggi = [];
    prova.contesto.localStorage.setItem = guasto === 'eccezione'
        ? () => { throw new Error('QuotaExceededError'); }
        : () => {}; // alcuni browser non danno errore ma non salvano
    prova.contesto.window = { alert: m => messaggi.push(m) };
    prova.Lingua.aggiungi({ it: { 'lingua.nonSalvata': 'Lingua non salvata' } });
    assert.equal(prova.Lingua.cambia('de'), false, `${guasto}: il cambio non avviene`);
    assert.equal(prova.ricaricata(), false, `${guasto}: la pagina (e la partita) restano`);
    assert.deepEqual(messaggi, ['Lingua non salvata'], `${guasto}: chi gioca sa perché`);
}
console.log('OK lingua: salvataggio impossibile, nessuna ricarica e messaggio');

// Selettore (2026-12-19): nel menu i codici delle lingue, il nome intero per i lettori di schermo
{
    const { ambiente } = require('../scripts/dom-minimo.js');
    const a = ambiente({ lingua: 'fr' });
    const menu = a.esegui("Lingua.creaSelettore(document.createElement('div'))");
    assert.deepEqual(menu.children.map(o => o.textContent), ['IT', 'EN', 'FR', 'RO', 'DE'], 'nel menu solo i codici, in maiuscolo');
    assert.deepEqual(menu.children.map(o => o.getAttribute('aria-label')), ['Italiano', 'English', 'Français', 'Română', 'Deutsch'],
        'il nome intero resta per i lettori di schermo');
    assert.equal(menu.value, 'fr', 'scelta la lingua attuale');
}
console.log('OK lingua: selettore con i codici delle lingue');
