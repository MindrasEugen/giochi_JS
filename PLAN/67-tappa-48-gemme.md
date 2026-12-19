# Tappa 48 — Gemme: nuovo gioco di logica a combinazioni

Ultima modifica: 2026-12-19

## Obiettivo

Richiesta dell'utente (2026-12-19): aggiungere alla raccolta un puzzle in cui si scambiano due pezzi vicini per allinearne 3, 4 o 5 uguali, del genere dei «match-3». Il riferimento a un gioco commerciale serviva solo a dare l'idea del genere: nome, grafica, storia e livelli sono originali. Lo stile è pulito, come quello degli altri giochi. I pezzi sono **gemme**, i **livelli sono infiniti**, la difficoltà cresce e dopo i primi livelli compaiono degli **ostacoli**. Categoria **logica** (accanto a Sudoku e Puzzle scorrevole), solo 1 giocatore.

**Nome proposto:** «Gemme», generico e facile da tradurre (Gems, Gemmes, Pietre preţioase / Nestemate, Edelsteine). Cartella `gemme/`.

## Regole

- **Griglia** 9×9 di gemme (scelta dell'utente: più grande della 8×8 proposta; sul telefono caselle di circa 40 px). Si scambiano due gemme vicine (in orizzontale o in verticale) con due tocchi oppure con uno scorrimento del dito; con la tastiera si usano le frecce per muoversi e Invio per scegliere. Lo scambio vale solo se crea almeno una combinazione: altrimenti le gemme tornano al loro posto e la mossa non conta.
- **Gemme:** 6 tipi, ognuno con un **colore e una forma diversi** (rosso tondo, blu goccia, verde quadrato, giallo stella, viola esagono, arancio triangolo). Così si distinguono anche per chi non vede bene i colori. Disegnate da noi in SVG: niente emoji, che cambiano aspetto da un telefono all'altro, e nessun problema di licenza.
- **Combinazioni e gemme speciali:**
  - 3 in fila: le gemme spariscono;
  - 4 in fila: nasce una **gemma a strisce** che, quando viene tolta, svuota la sua riga (combinazione orizzontale) o la sua colonna (verticale);
  - forma a L o a T: nasce una **gemma esplosiva** che svuota l'area 3×3 intorno;
  - 5 in fila: nasce una **gemma prisma**. Scambiata con una gemma qualsiasi, toglie tutte le gemme di quel colore;
  - scambio tra due gemme speciali: si attivano tutte e due (prisma + prisma svuota tutta la griglia).
- **Caduta e reazioni a catena:** le gemme sopra scendono e dall'alto ne arrivano di nuove. Le combinazioni che si formano da sole valgono di più a ogni passaggio della catena (×1, ×2, ×3…).
- **Punti:** 3 in fila 30, 4 in fila 60, 5 in fila 100, gemma tolta da una speciale 10, ostacolo rotto 20, il tutto moltiplicato per il passaggio della catena. Le mosse avanzate a fine livello diventano un bonus.
- **Mai bloccati:** se nella griglia non c'è più nessuna mossa possibile, le gemme si rimescolano da sole, con un avviso. La griglia iniziale non ha combinazioni già fatte e ha sempre almeno una mossa possibile.
- **Suggerimento:** dopo circa 6 secondi senza mosse due gemme vicine si illuminano (lo si può anche chiedere con un pulsante).

## Livelli infiniti

- Ogni livello ha un **numero di mosse** e un **obiettivo**. Si vince se l'obiettivo è raggiunto prima di finire le mosse, altrimenti si riprova lo stesso livello.
- Il livello è **generato dal suo numero** (stesso numero, stesso livello: si può riprovare alla pari), con un generatore di numeri casuali con seme, come Meteore.
- **Tipi di obiettivo:** fare un certo numero di punti; raccogliere N gemme di un colore; rompere tutto il ghiaccio; rompere tutte le pietre. Dal livello 6 un livello può chiedere due obiettivi insieme.
- **Ostacoli:**
  - **ghiaccio** (dal livello 4): copre una gemma, che si muove e si combina normalmente; una combinazione su quella casella rompe il ghiaccio;
  - **pietra** (dal livello 8): occupa una casella, non si muove e non cade; si rompe con una combinazione vicina o con una gemma speciale. Dal livello 15 alcune pietre resistono a due colpi.
- **Difficoltà crescente:**
  - livelli 1–3: 5 colori, molte mosse, obiettivo a punti;
  - poi gli ostacoli entrano gradualmente, gli obiettivi crescono e le mosse calano;
  - dal livello 10: 6 colori;
  - oltre un certo livello la difficoltà smette di crescere (tetto), così ogni livello resta possibile.
  - Una prova automatica gioca molti livelli con una strategia semplice e controlla che restino superabili (vedi «Come verificare»).
- **Salvataggio:** il livello più alto raggiunto e il record di punti restano salvati sul telefono (`localStorage`, come la lingua). All'apertura si riparte dal livello raggiunto; si può anche rigiocare un livello già superato.

## Attività

- [x] **Logica** (`gemme/funzioni.js`, oggetto `Gemme`, senza DOM): griglia iniziale senza combinazioni, scambio, ricerca delle combinazioni (file, L e T), nascita ed effetti delle gemme speciali, caduta e riempimento, catena con moltiplicatore, punti, ghiaccio e pietre, ricerca delle mosse possibili, rimescolamento, suggerimento, generazione del livello dal suo numero, controllo di vittoria e sconfitta.
- [x] **Gemme in SVG** (simboli `<symbol>` in `gemme/index.html`): 6 forme semplici e pulite più i segni delle gemme speciali (strisce, esplosiva, prisma), ghiaccio e pietra.
- [x] **Pagina** (`gemme/index.html`, `gemme/main.js`): griglia di pulsanti con le classi stabili per il CSS, scambio con due tocchi o scorrimento (eventi pointer), tastiera, animazioni a passi (scambio, scomparsa, caduta) guidate da classi e da attese con `setTimeout` (durate passate al CSS come variabili), più brevi se è attivo «riduci movimento». Barra con livello, mosse rimaste e obiettivo con avanzamento. Riepilogo di fine livello («Livello successivo» o «Riprova»). Pulsanti Suggerimento e Ricomincia, regole del gioco.
- [x] **Testi** (`gemme/testi.js`) in 5 lingue, voce in `testi-home.js` (5 lingue), messaggi letti dai lettori di schermo (`aria-live`) a ogni mossa e a fine livello.
- [x] **Stile** (`gemme/style.css`): delegato a codex-worker (tre giri, vedi Esito). Mobile-first, solo variabili del design system, nessun `@media max-width`. Griglia quadrata grande quanto lo schermo del telefono, caselle comode da toccare, animazioni, gemma scelta e suggerimento ben visibili, ghiaccio e pietra riconoscibili.
- [x] **Home e totali:** voce in `home.js` (logica, 1 giocatore), totale da 52 a 53 in `index.html`, `README.md`, `scripts/test-interfacce.js` e nei controlli delle lingue.
- [x] **Test** (`gemme/test-gemme.js`): griglia iniziale senza combinazioni e con almeno una mossa; scambio non valido annullato senza contare la mossa; riconoscimento di file da 3/4/5, L e T; nascita della gemma speciale giusta; effetti delle speciali e delle coppie di speciali; caduta senza buchi; catena e punti; ghiaccio e pietre (anche a due colpi); rimescolamento quando non ci sono mosse; stesso livello con lo stesso numero; difficoltà che cresce e si ferma al tetto; prova automatica di molti livelli che restano superabili; salvataggio del livello raggiunto.
- [x] **[ADR 0021](../ADR/0021-gemme-livelli-infiniti-e-progressi.md):** livelli infiniti generati dal numero con un seme, tetto della difficoltà e salvataggio dei progressi con `localStorage`.
- [x] Prova nel browser (375×667, 375×600, 360×640, 412×880, 768×1024, 1280×900; 5 lingue) e nuovo APK.
- [x] Prova sul telefono (utente): andata bene, 2026-12-19.

## Come verificare

- `node scripts/check.js`: tutte le suite OK, compresa la nuova; controllo delle lingue senza chiavi mancanti.
- Nel browser:
  - la home mostra Gemme tra i giochi di logica, con il totale 53;
  - lo scambio funziona con due tocchi, con lo scorrimento e con la tastiera; uno scambio non valido torna indietro;
  - 4 in fila, L/T e 5 in fila creano la gemma speciale giusta e i suoi effetti si vedono;
  - le catene danno più punti; mosse e obiettivo si aggiornano;
  - ghiaccio e pietre compaiono nei livelli giusti e si rompono;
  - alla vittoria si passa al livello successivo, alla sconfitta si riprova;
  - chiudendo e riaprendo la pagina si riparte dal livello raggiunto;
  - nessun errore nella console, nessuno scorrimento a 375×667, nessun `@media max-width`.
- Sul telefono (utente): scorrimento del dito preciso, animazioni fluide, gemme ben distinguibili.

## Esito

- **Creati:**
  - `gemme/funzioni.js`: logica, oggetto `Gemme`;
  - `gemme/main.js`: pagina;
  - `gemme/index.html`: pagina e disegni SVG delle gemme;
  - `gemme/testi.js`: testi in 5 lingue;
  - `gemme/style.css`: scritto da Codex;
  - `gemme/test-gemme.js`;
  - [ADR 0021](../ADR/0021-gemme-livelli-infiniti-e-progressi.md).
- **Modificati:**
  - `home.js`: voce 💎 tra i giochi di logica;
  - `js/testi-comuni.js`: nome del gioco in 5 lingue;
  - `testi-home.js`: descrizione in 5 lingue;
  - `index.html`, `README.md` e `scripts/test-interfacce.js`: 53 giochi;
  - `ADR/README.md`.
- **Nomi:** Gemme, Gems, Gemmes, Nestemate, Edelsteine.
- **Taratura della difficoltà:** un giocatore automatico che guarda una mossa avanti ha giocato i livelli 1–100, 30 partite ciascuno.
  - Prima versione: con ghiaccio e pietre negli angoli o sul bordo alcuni livelli si vincevano 2 volte su 30.
  - Correzione: ostacoli mai sul bordo, 2-3 mosse in più nei livelli con ostacoli, meno ghiaccio quando ci sono due obiettivi.
  - Risultato: il livello più duro viene vinto 14 volte su 30, la media è 24 su 30, i livelli 1–3 si vincono quasi sempre.
- **Difetti trovati e corretti durante i test:**
  - ghiaccio messo nella stessa casella di una pietra (livelli 70 e 263);
  - il rimescolamento di riserva rimetteva le pietre già rotte.
  - In più, una catena di combinazioni ora ha un limite di 100 passi, per sicurezza.
- **Animazioni:** lo `<span>` della gemma viene ricreato a ogni disegno, così un'animazione uguale a quella del passo prima riparte da capo. Per questo nel CSS ci sono solo `@keyframes`.
- **Codex (CSS):** tre giri, sempre solo su `style.css`, senza BOM, mobile-first.
  - Primo giro: circa 4 minuti.
  - Secondo giro: 3 minuti, per i difetti visti da Claude negli screenshot:
    - riga vuota di 24 px creata dall'SVG nascosto (dovuta all'HTML di Claude);
    - icona dell'obiettivo «pietre» larga 210 px;
    - griglia di 331 px invece di 359;
    - gemma scelta e gemma suggerita uguali;
    - crepa visibile anche sulle pietre normali;
    - tre righe troppo lunghe.
  - Terzo giro: 3 minuti, per il riepilogo di fine livello che faceva scorrere la pagina di 10 px a 360×640 e di 50 px a 375×600.
- **Fine livello:** il messaggio sotto la griglia ripeteva il titolo del riepilogo. Ora dice solo «Nuovo record!», e il titolo del riepilogo ha `aria-live` (corretto da Claude in `main.js` e `index.html`).
- **Verifiche:**
  - `node scripts/check.js`: 64 suite, 0 controlli falliti, compreso il controllo delle lingue.
  - Chrome headless, nessuna pagina che scorre, sia durante la partita sia a fine livello:

    | Schermo | Griglia |
    |---|---|
    | 375×667 | 359 px |
    | 360×640 | 344 px (334 px a fine livello) |
    | 375×600 | 344 px (294 px a fine livello) |
    | 412×880 | 396 px |
    | 1280×900 | 500 px (la pagina scorre come gli altri giochi da tavolo) |

  - 5 lingue controllate (titolo, livello, pulsanti, nomi delle caselle, obiettivi); nessun errore o avviso nella console.
  - Nessun `@media max-width`.
- **APK:** `android/app/build/outputs/apk/debug/app-debug.apk` rigenerato con `pnpm sync` e `gradlew assembleDebug`. `android/local.properties` manca ancora: il percorso dell'SDK è stato passato con `ANDROID_HOME`.

## Decisioni prese

- **Gioco originale del genere «match-3»** (2026-12-19): solo le meccaniche del genere; nome, grafica e livelli nostri, anche per le regole del Play Store sui giochi che ricordano titoli commerciali.
- **Gemme con forma oltre al colore:** si distinguono anche senza vedere bene i colori.
- **Nessun acquisto, vita o attesa:** si riprova un livello subito e senza limiti, come negli altri giochi della raccolta.
- **Griglia 9×9** (scelta dell'utente, più grande della 8×8 proposta).
- **Livelli generati dal loro numero, tetto al livello 30, progressi in `localStorage`:** vedi [ADR 0021](../ADR/0021-gemme-livelli-infiniti-e-progressi.md).
- **Le gemme cadono scavalcando le pietre:** così una pietra non lascia mai caselle vuote sotto di sé.

## Problemi aperti

- Nessuno. Prova sul telefono fatta dall'utente il 2026-12-19: andata bene. Durante la prova l'utente ha chiesto tre aggiunte, fatte nelle [Tappe 48.1](68-tappa-48-1-codici-lingue.md), [48.2](69-tappa-48-2-gemme-avviso-livello.md) e [48.3](70-tappa-48-3-gemme-doppio-tocco.md).
- Il giocatore automatico è semplice: se un livello risulta troppo duro per una persona, si ritarano le formule di `Gemme.livello()` (ADR 0021).
