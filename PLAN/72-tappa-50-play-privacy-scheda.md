# Tappa 50 — Play Store: pagina della privacy e scheda dello store

Ultima modifica: 2026-12-19

## Obiettivo

Mettere online la pagina della privacy su GitHub Pages, sotto l'organizzazione `metgiochi`, senza il nome dell'utente, e preparare tutto il materiale della scheda dello store.

## Attività

- [ ] **Da fare dall'utente:**
  - [x] creare su GitHub l'organizzazione `metgiochi` (piano Free): fatto il 2026-12-19;
  - [x] dentro l'organizzazione, creare il repository pubblico `metgiochi.github.io`: fatto il 2026-12-19, vuoto.
- [ ] **Pagina della privacy** (`privacy.html`, 5 lingue): l'app non raccoglie dati.
  - Niente account, pubblicità, statistiche o internet; lingua, livelli e record restano solo sul telefono.
  - Nella pagina va l'email di contatto creata apposta: `m.e.t.dev2026@gmail.com`.
  - Stile pulito come l'app. Il CSS lo fa Codex.
- [ ] **Commit del nuovo repository senza nome:** nel solo repository `metgiochi.github.io`, autore «M.E.T.» con l'email anonima che GitHub offre (`noreply`).
  - Claude prepara i file in una cartella separata dal progetto.
  - Il push lo fa l'utente.
- [ ] **Scheda dello store** in 5 lingue: nome (al massimo 30 caratteri), descrizione breve (al massimo 80) e descrizione completa (al massimo 4000).
- [ ] **Immagini:**
  - icona 512×512;
  - immagine in evidenza 1024×500;
  - almeno 2 screenshot del telefono, presi in Chrome headless alle misure richieste.
- [ ] **Guida passo per passo per la Play Console:**
  - modulo sulla sicurezza dei dati (nessun dato raccolto);
  - questionario sulla classificazione (Poker e Blackjack sono «gioco d'azzardo simulato»);
  - pubblico di destinazione (da 13 anni in su);
  - categoria Giochi.

## Come verificare

- La pagina `https://metgiochi.github.io/privacy.html` si apre da telefono e da computer, in 5 lingue.
- Nessuna occorrenza del nome dell'utente nei file e nei commit del nuovo repository (`git log --format='%an %ae'`).
- Testi della scheda entro i limiti di caratteri (controllo con uno script).
- Immagini alle misure esatte.

## Esito

(da compilare)

## Decisioni prese

- **Pagina della privacy in un repository pubblico separato:** il repository principale resta privato, perché i suoi commit riportano nome ed email dell'utente (scelta del 2026-12-19).

## Problemi aperti

- L'utente controlla che le condizioni del servizio AI con cui ha generato le immagini permettano l'uso commerciale.
