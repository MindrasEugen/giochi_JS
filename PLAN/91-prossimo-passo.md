# Prossimo passo

Ultima modifica: 2026-12-19

- **Gemme (2026-12-19):** [Tappa 48](67-tappa-48-gemme.md) e Tappe 48.1–48.3 provate sul telefono dall'utente: andate bene. Resta il push dei commit, che fa l'utente. Le tappe per il Play Store qui sotto sono la 49 e la 50.
- **Azione successiva:** rispondere alle domande sul Play Store (sotto); intanto l'utente prova sul telefono l'APK `android/app/build/outputs/apk/debug/app-debug.apk` in almeno 2 lingue. Da provare: lingua del telefono alla prima apertura, cambio dalla home e da un gioco, scelta che resta dopo la chiusura dell'app, Cinque lettere e Impiccato con parole accentate. Poi il push dei commit. Nella prova, giocare anche un arcade (pausa e ripresa) e un gioco con il computer aprendo il pannello mentre pensa (Tappa 46). Eventuali nuove tappe le decide l'utente (punti aperti nell'[audit finale delle lingue](../audit/2026-12-15-lingue-finale-audit.md) e nelle [Tappa 46](65-tappa-46-correzioni-code-review.md) e [Tappa 47](66-tappa-47-lingue-ritocchi-audit.md): restano solo scelte consapevoli).
- **Obiettivo nuovo (2026-12-15): pubblicare l'app sul Google Play Store.** Prima di scrivere le tappe, l'utente risponde a queste domande:
  1. Da dove vengono le immagini delle carte francesi e italiane, dei pezzi degli scacchi e delle 12 immagini del Puzzle scorrevole, e con quale licenza? Per lo store serve il permesso di distribuirle.
  2. L'account sviluppatore Google Play è personale o di un'organizzazione, e c'è già? Un account personale nuovo deve fare un test chiuso con almeno 12 tester per 14 giorni di fila prima della pubblicazione (regola da ricontrollare in Play Console).
  3. Il codice dell'app `it.giochijs.app` va bene? Dopo la prima pubblicazione non si cambia più.
  4. Dove mettere online la pagina con l'informativa sulla privacy (per esempio GitHub Pages)?
- **Risposte dell'utente (2026-12-19):**
  1. Le immagini sono state generate con un'AI apposta per il progetto. Da controllare che le condizioni del servizio usato permettano l'uso commerciale.
  2. Account sviluppatore personale, ancora da creare: vale la regola del test chiuso.
  3. Codice dell'app: l'utente non vuole il proprio nome, al massimo la sua firma. Restano due possibilità: il codice attuale `it.giochijs.app` oppure un codice con la firma. Firma scelta (2026-12-19): **M.E.T.** Proposta di Claude: `io.github.metgiochi.giochidiunavolta`. In attesa della conferma.
  4. Privacy: GitHub Pages va bene (2026-12-19). Attenzione: i commit del repository riportano nome e cognome e l'email dell'utente, e l'indirizzo `mindraseugen.github.io` contiene il nome. Proposta di Claude: un'organizzazione GitHub gratuita con il nome della firma e un repository pubblico separato, che contiene solo la pagina della privacy (ed eventualmente la versione web). Il repository principale resta privato. Firma M.E.T.: `met` e `metgames` sono già presi su GitHub, mentre `metgiochi` risultava libero il 2026-12-19. Proposta: organizzazione `metgiochi`, con la pagina su `metgiochi.github.io`. In attesa della conferma.
- **Tappe proposte, da confermare dopo le risposte:**
  - **Tappa 49, preparazione:**
    - link SNAI di Asso piglia tutto sostituito con una fonte neutra;
    - tessera «2048» della home cambiata;
    - file della chiave di firma esclusi in `android/.gitignore`;
    - configurazione della release firmata che legge chiave e password da un file fuori da git (chiave e password le crea e le tiene l'utente);
    - permesso internet tolto, dopo una prova sul telefono;
    - pagina della privacy;
    - testi della scheda dello store in 5 lingue e screenshot;
    - primo `.aab`;
    - guida ai passaggi in Play Console (questionario sull'età con «gioco d'azzardo simulato» per Poker e Blackjack, pubblico consigliato da 13 anni in su, modulo sulla sicurezza dei dati).
  - **Tappa 50, test chiuso:** caricamento nel canale di test chiuso, 14 giorni con i tester, correzioni, richiesta di pubblicazione.
- **Stato:** Tappa 21 nel commit locale `a09ad34`; Tappe 19 e 20 in `d8b5604`; Serpente e Tappe 15–18 in `ef38270`; Tappa 18 in `57bc737`; correzioni del controllo del 2026-11-04 nel commit `b25a80e`. Tappe 16 e 17 nel commit locale `0df7b0d`; Tappa 15 in `fe8bc4d`. I push vengono eseguiti dall'utente.
