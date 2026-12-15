# ADR 0020 — Nell'app solo i file che git conosce, mai quelli nascosti

- **Stato:** accettata
- **Data:** 2026-12-15
- **Commit:** — (Tappa 46)

## Contesto

`scripts/build-www.js` ([ADR 0013](0013-app-android-con-capacitor.md)) prepara la cartella `www/`, che Capacitor mette dentro l'APK. Fino alla Tappa 45 copiava ogni file presente sul disco nella cartella del progetto, tranne una lista di nomi esclusi. La code review del 2026-12-15 ([audit/2026-12-15-progetto-completo-audit.md](../audit/2026-12-15-progetto-completo-audit.md), punto 1) ha trovato in `www/` anche `.gitattributes` e la cartella `.claude/`. Per fortuna `.claude/` era vuota. Ma un file di impostazioni locali o un file di prova dimenticato in una cartella sarebbero finiti nell'app distribuita senza che nessuno se ne accorgesse. Collegamento: [PLAN/65-tappa-46-correzioni-code-review.md](../PLAN/65-tappa-46-correzioni-code-review.md).

## Decisione

- **Elenco da git.** L'elenco dei file viene da `git ls-files --cached --others --exclude-standard`, cioè:
  - i file salvati in git;
  - i file nuovi non ancora salvati, purché il `.gitignore` non li escluda.
- **Esclusioni di prima.** Restano escluse le cartelle e i file della radice che non sono giochi (PLAN, ADR, audit, scripts, android…), i test, i file Markdown e i file di sistema.
- **Niente file nascosti.** Resta fuori ogni file o cartella il cui nome comincia con un punto, a qualunque livello.
- **Avviso sui file nuovi.** I file nuovi non ancora salvati in git vengono copiati, così un'immagine appena aggiunta funziona già prima del commit. Però lo script li elenca con un avviso: chi prepara l'app vede subito se ce n'è uno di troppo.
- **Errore senza git.** Se git non risponde, lo script si ferma con un errore, invece di copiare tutto.

## Conseguenze

- **APK più pulito.** `www/` ha gli stessi 426 file dei giochi di prima. Mancano solo `.gitattributes` e `.claude/`, e l'APK non contiene più file nascosti.
- **Serve git.** Per preparare l'app ora serve git installato e la cartella deve essere un repository, cosa sempre vera per questo progetto.
- **File ignorati esclusi.** Un file che serve al gioco ma è escluso dal `.gitignore` non finirebbe nell'app. Oggi non ce ne sono. Se un giorno servisse un file generato e ignorato, andrebbe tolto dal `.gitignore` o aggiunto allo script.
- **Resta un controllo a occhio.** Un file di prova non salvato in git finisce ancora nell'app, ma ora compare nell'avviso: il controllo resta a chi lancia `pnpm build`.
