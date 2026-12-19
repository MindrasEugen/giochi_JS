# Architecture Decision Records (ADR)

Le decisioni prese nel progetto Giochi JS. Ogni file descrive una decisione: **contesto** (il problema), **decisione** (cosa si è scelto e perché), **conseguenze** (cosa comporta, anche di negativo).

| # | Decisione | Data | Commit |
|---|---|---|---|
| [0001](0001-javascript-senza-framework-ne-build.md) | HTML, CSS e JavaScript senza framework né build | 2026-11-03 | `3835fc2` |
| [0002](0002-cartella-indovina-il-numero-senza-inde.md) | Indovina il numero: file spostati fuori da `inde/` | 2026-11-03 | `085c7be` |
| [0003](0003-css-comune-piu-css-del-gioco.md) | Un CSS comune con le variabili più un CSS per gioco | 2026-11-03 | `a775431`, `98549ae` |
| [0004](0004-livelli-di-difficolta-del-tris.md) | Tris: tre livelli di difficoltà, Impossibile con minimax | 2026-11-03 | `f0745f2`, `88f867f` |
| [0005](0005-logica-del-tris-separata-dalla-pagina.md) | Tris: logica su un array di caselle, separata dalla pagina | 2026-11-03 | `f0745f2` |
| [0006](0006-script-condivisi-in-js-senza-moduli.md) | Script condivisi in `js/`, senza moduli | 2026-11-04 | `d75f327` |
| [0007](0007-home-a-categorie-e-una-cartella-per-gioco.md) | Home a categorie, una cartella per gioco | 2026-11-04 | `d75f327` |
| [0008](0008-due-giocatori-sullo-stesso-dispositivo.md) | Due giocatori sullo stesso dispositivo | 2026-11-04 | `d75f327`, Tappa 10 |
| [0009](0009-nomi-e-grafica-originali-per-i-giochi-famosi.md) | Nomi e grafica originali per i giochi ispirati a giochi famosi | 2026-11-04 | — |
| [0010](0010-css-comune-delle-pagine-di-gioco.md) | CSS comune delle pagine di gioco (`css/gioco.css`) | 2026-11-04 | Tappa 13 |
| [0011](0011-tavolo-carte-italiane-da-2-a-5-posti.md) | Tavolo condiviso delle carte italiane da 2 a 5 posti | 2026-11-05 | Tappa 19 |
| [0012](0012-tavola-a-schermo-intero-sul-telefono.md) | Tavola a schermo intero sul telefono, contenuti in un pannello sopra il gioco | 2026-11-05 | Tappa 25 |
| [0013](0013-app-android-con-capacitor.md) | App Android con Capacitor | 2026-11-06 | Tappa 28 |
| [0014](0014-aiutante-comune-dei-solitari.md) | Aiutante comune dei solitari con ricerca in avanti (suggerimento e «nessuna mossa utile») | 2026-11-06 | Tappa 32 |
| [0015](0015-puzzle-scorrevole-suggerimento-e-immagini.md) | Puzzle scorrevole: suggerimento a ricerca (esatto sul 3×3) e immagini in SVG | 2026-11-09 | Tappa 35 |
| [0016](0016-elenco-automatico-immagini-puzzle.md) | Elenco automatico delle immagini del Puzzle scorrevole (`pnpm immagini`) | 2026-11-09 | Tappa 35 |
| [0017](0017-lingue-della-raccolta.md) | Lingue della raccolta: testi in file JavaScript, scelta salvata, ricarica al cambio | 2026-12-15 | Tappa 36 |
| [0018](0018-frasi-con-tu-come-soggetto.md) | Frasi con «Tu» come soggetto: variante `.tu` scelta da Lingua | 2026-12-15 | Tappa 39 |
| [0019](0019-liste-di-parole-per-lingua.md) | Liste di parole per lingua, caricate solo per la lingua scelta | 2026-12-15 | Tappa 44 |
| [0020](0020-app-solo-file-conosciuti-da-git.md) | Nell'app solo i file che git conosce, mai quelli nascosti | 2026-12-15 | Tappa 46 |
| [0021](0021-gemme-livelli-infiniti-e-progressi.md) | Gemme: livelli infiniti generati dal loro numero, tetto della difficoltà e progressi salvati | 2026-12-19 | `803e698` |

## Decisioni sostituite

- [0015](0015-puzzle-scorrevole-suggerimento-e-immagini.md), solo la parte sull'elenco delle immagini scritto a mano → [0016](0016-elenco-automatico-immagini-puzzle.md).
