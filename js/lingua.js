// Lingue della raccolta (Tappa 36, ADR 0017).
// Va caricato per primo in ogni pagina, prima dei file testi-*.js e degli script del gioco.
//
// Uso:
//   Lingua.aggiungi({ it: { 'chiave': 'Testo' }, en: { ... }, fr: { ... }, ro: { ... }, de: { ... } });
//   Lingua.t('chiave', { nome: 'Anna' })   -> testo nella lingua scelta, con {nome} sostituito
//   Lingua.plurale(3, 'chiave')            -> forma giusta per il numero (vedi sotto)
//   Lingua.numero(1005)                    -> numero scritto come si usa nella lingua scelta
//   Chiave 'x.tu' accanto a 'x': si usa quando {nome} o {chi} è il «Tu» del giocatore (vedi variante)
//
// Nell'HTML:
//   <h1 data-t="chiave">Testo italiano</h1>           -> textContent tradotto
//   <input data-t-placeholder="chiave">               -> attributo tradotto (anche aria-label, title, alt)
//   <p data-t-html="chiave">Testo con <strong></p>    -> innerHTML tradotto: SOLO per testi scritti nei file
//                                                        testi-*.js del progetto, mai per testo scritto dall'utente
//   <div data-selettore-lingua></div>                 -> qui compare il menu delle lingue
//   Non mettere data-t su elementi che il JavaScript del gioco riscrive: Lingua.avvia() li riporterebbe al testo fisso.
//
// Liste di parole per lingua (Tappa 44): <script>Lingua.caricaPerLingua('./parole')</script> mette nella pagina
// lo script ./parole-<lingua>.js della lingua scelta, nel punto in cui si trova, prima degli script che seguono.
//
// Avvio: Lingua.avvia() traduce l'HTML e crea i selettori. La chiama js/tavola.js prima di leggere il titolo della
// pagina (Tappa 37); nelle pagine senza tavola parte da sola quando l'HTML è pronto. Chiamarla due volte non fa nulla.
//
// L'italiano è la lingua di partenza: se manca una traduzione si mostra il testo italiano
// e si scrive un avviso nella console.

const Lingua = (() => {
    const LINGUE = [
        { codice: 'it', nome: 'Italiano' },
        { codice: 'en', nome: 'English' },
        { codice: 'fr', nome: 'Français' },
        { codice: 'ro', nome: 'Română' },
        { codice: 'de', nome: 'Deutsch' }
    ];
    const CODICI = LINGUE.map(l => l.codice);
    const CHIAVE_SALVATAGGIO = 'lingua';
    const ATTRIBUTI = ['aria-label', 'title', 'placeholder', 'alt'];

    const testi = Object.fromEntries(CODICI.map(c => [c, {}]));
    const avvisati = new Set();

    // Scelta salvata; altrimenti la prima lingua del browser (o del telefono) che conosciamo; altrimenti italiano
    function linguaIniziale() {
        try {
            const salvata = localStorage.getItem(CHIAVE_SALVATAGGIO);
            if (CODICI.includes(salvata)) return salvata;
        } catch {
            // localStorage può essere bloccato (per esempio in alcune finestre private): si va avanti
        }
        const browser = typeof navigator === 'undefined' ? [] : (navigator.languages?.length ? navigator.languages : [navigator.language]);
        for (const voce of browser) {
            const codice = String(voce || '').slice(0, 2).toLowerCase();
            if (CODICI.includes(codice)) return codice;
        }
        return 'it';
    }

    const attuale = linguaIniziale();

    function avvisa(messaggio) {
        if (avvisati.has(messaggio)) return;
        avvisati.add(messaggio);
        console.warn(`[Lingua] ${messaggio}`);
    }

    function aggiungi(nuovi) {
        for (const [codice, voci] of Object.entries(nuovi)) {
            if (!CODICI.includes(codice)) {
                avvisa(`lingua sconosciuta: ${codice}`);
                continue;
            }
            Object.assign(testi[codice], voci);
        }
    }

    // Testo grezzo della chiave: lingua scelta, poi italiano
    function cerca(chiave) {
        if (chiave in testi[attuale]) return testi[attuale][chiave];
        if (chiave in testi.it) {
            avvisa(`manca la traduzione "${attuale}" di: ${chiave}`);
            return testi.it[chiave];
        }
        avvisa(`chiave inesistente: ${chiave}`);
        return chiave;
    }

    function sostituisci(testo, valori = {}) {
        return testo.replace(/\{(\w+)\}/g, (intero, nome) => (nome in valori ? String(valori[nome]) : intero));
    }

    // Frasi con il giocatore come soggetto (Tappa 39): se {nome} o {chi} è «Tu» (chiave giocatori.tu) e c'è la
    // variante <chiave>.tu, si usa quella, così si legge «Hai preso la presa» invece di «Tu prende la presa».
    function variante(chiave, valori) {
        const tu = `${chiave}.tu`;
        if (!valori || !(tu in testi.it) || !('giocatori.tu' in testi.it)) return chiave;
        const io = cerca('giocatori.tu');
        return valori.nome === io || valori.chi === io ? tu : chiave;
    }

    function t(chiave, valori) {
        chiave = variante(chiave, valori);
        const testo = cerca(chiave);
        if (typeof testo !== 'string') {
            avvisa(`la chiave ${chiave} ha più forme: usa Lingua.plurale`);
            return sostituisci(String(testo.other ?? chiave), valori);
        }
        return sostituisci(testo, valori);
    }

    function numero(n, opzioni) {
        return new Intl.NumberFormat(attuale, opzioni).format(n);
    }

    // Le forme si scrivono come oggetto con le categorie di Intl.PluralRules:
    //   it/en/fr/de: { one: '{n} gioco', other: '{n} giochi' }
    //   ro:          { one: '{n} joc', few: '{n} jocuri', other: '{n} de jocuri' }
    // {n} diventa il numero già scritto nella lingua scelta.
    function plurale(n, chiave, valori = {}) {
        const forme = cerca(variante(chiave, valori));
        const completi = { ...valori, n: numero(n) };
        if (typeof forme === 'string') return sostituisci(forme, completi);
        const categoria = new Intl.PluralRules(attuale).select(n);
        return sostituisci(forme[categoria] ?? forme.other, completi);
    }

    function traduciPagina(radice = document) {
        if (radice === document && document.documentElement) document.documentElement.lang = attuale;
        for (const el of radice.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
        for (const el of radice.querySelectorAll('[data-t-html]')) el.innerHTML = t(el.dataset.tHtml);
        for (const attributo of ATTRIBUTI) {
            for (const el of radice.querySelectorAll(`[data-t-${attributo}]`)) {
                el.setAttribute(attributo, t(el.getAttribute(`data-t-${attributo}`)));
            }
        }
    }

    // I giochi possono impostare questa funzione: se restituisce false il cambio di lingua si annulla
    // (per esempio quando c'è una partita in corso e chi gioca non conferma).
    let primaDiCambiare = () => true;

    function cambia(codice) {
        if (!CODICI.includes(codice) || codice === attuale) return false;
        if (!primaDiCambiare()) return false;
        // Se il browser non salva la scelta (alcune finestre private), ricaricare riporterebbe la lingua di prima
        // senza spiegazioni: si resta sulla pagina, partita compresa, e si dice perché (Tappa 47)
        let salvata = false;
        try {
            localStorage.setItem(CHIAVE_SALVATAGGIO, codice);
            salvata = localStorage.getItem(CHIAVE_SALVATAGGIO) === codice;
        } catch {
            // salvata resta false
        }
        if (!salvata) {
            avvisa('impossibile salvare la lingua scelta');
            if (typeof window !== 'undefined' && typeof window.alert === 'function') window.alert(t('lingua.nonSalvata'));
            return false;
        }
        // Ricaricare è la strada più semplice: tutti i testi, anche quelli scritti dal JavaScript, ripartono giusti
        location.reload();
        return true;
    }

    let contatore = 0;
    function creaSelettore(contenitore) {
        const id = `selettore-lingua-${++contatore}`;
        contenitore.classList.add('selettore-lingua');

        const etichetta = document.createElement('label');
        etichetta.className = 'selettore-lingua__etichetta';
        etichetta.setAttribute('for', id);
        const icona = document.createElement('span');
        icona.className = 'selettore-lingua__icona';
        icona.setAttribute('aria-hidden', 'true');
        icona.textContent = '🌐';
        const testo = document.createElement('span');
        testo.className = 'nascosto-visivamente';
        testo.textContent = t('lingua.etichetta');
        etichetta.append(icona, testo);

        const menu = document.createElement('select');
        menu.id = id;
        menu.className = 'selettore-lingua__menu';
        for (const lingua of LINGUE) {
            const opzione = document.createElement('option');
            opzione.value = lingua.codice;
            // Nel menu si vede il codice in maiuscolo (IT, EN…); il nome intero resta per i lettori di schermo e al passaggio del mouse
            opzione.textContent = lingua.codice.toUpperCase();
            opzione.setAttribute('aria-label', lingua.nome);
            opzione.title = lingua.nome;
            opzione.setAttribute('lang', lingua.codice);
            menu.appendChild(opzione);
        }
        menu.value = attuale;
        menu.addEventListener('change', () => {
            if (!cambia(menu.value)) menu.value = attuale;
        });

        contenitore.append(etichetta, menu);
        return menu;
    }

    // Lista della lingua scelta (Tappa 44): document.write la mette mentre la pagina si carica, quindi è pronta
    // prima degli script che seguono nell'HTML, come un <script src> scritto a mano. Va chiamata solo così,
    // in un <script> della pagina: dopo il caricamento document.write cancellerebbe la pagina.
    function caricaPerLingua(percorso) {
        document.write(`<script src="${percorso}-${attuale}.js"><\/script>`);
    }

    // Da chiamare dopo aver registrato i testi della pagina: traduce l'HTML e crea i selettori
    let avviato = false;
    function avvia() {
        if (avviato) return;
        avviato = true;
        traduciPagina();
        for (const contenitore of document.querySelectorAll('[data-selettore-lingua]')) creaSelettore(contenitore);
    }

    return {
        LINGUE,
        attuale,
        aggiungi,
        t,
        plurale,
        numero,
        traduciPagina,
        creaSelettore,
        cambia,
        avvia,
        caricaPerLingua,
        testi,
        set primaDiCambiare(funzione) { primaDiCambiare = funzione; }
    };
})();

// Nelle pagine senza js/tavola.js (per esempio la home, se non la chiama prima) si traduce quando l'HTML è pronto
if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    document.addEventListener('DOMContentLoaded', () => Lingua.avvia());
}
// In Node (test e controlli) il file si può caricare con require
if (typeof module !== 'undefined') module.exports = Lingua;
