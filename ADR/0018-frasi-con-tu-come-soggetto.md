# ADR 0018 — Frasi con «Tu» come soggetto: variante `.tu` scelta da Lingua

- **Stato:** accettata
- **Data:** 2026-12-15
- **Commit:** — (Tappa 39)

## Contesto

Nei giochi contro il PC il giocatore si chiama «Tu» (chiave `giocatori.tu`) e le frasi dei messaggi usano il nome come soggetto: «{nome} prende la presa», «{nome} tiene la carta». Con «Tu» uscivano frasi sbagliate già in italiano («Tu prende la presa») e ancora più evidenti nelle altre lingue («You takes the trick», «You keeps the card»). Scrivere un `if` in ogni gioco avrebbe sparso la stessa logica in decine di punti. Collegamento: [PLAN/57-tappa-39-lingue-mazzo-italiano.md](../PLAN/57-tappa-39-lingue-mazzo-italiano.md); regole generali delle lingue in [ADR 0017](0017-lingue-della-raccolta.md).

## Decisione

- Accanto a una chiave `x` si può scrivere la variante `x.tu`, con la frase alla seconda persona («Prendi la presa», «You take the trick»).
- `Lingua.t()` e `Lingua.plurale()` usano da sole `x.tu` quando il valore `{nome}` o `{chi}` è il testo di `giocatori.tu` nella lingua scelta e la variante esiste; altrimenti usano `x` come prima.
- Le varianti si aggiungono solo dove servono; i casi in cui «tu» è il complemento («ha il re: cucù!») si gestiscono nel gioco con una chiave propria (`cucu.cucuTe`).

## Conseguenze

- I giochi non cambiano: passano `{ nome }` come prima e la frase giusta arriva da sola.
- `scripts/check-lingue.js` controlla le varianti come tutte le altre chiavi (presenti in tutte le 5 lingue).
- Negativo: il confronto è sul testo («Tu», «You», «Du»…): se un giocatore in modalità a due si chiamasse proprio «Tu», riceverebbe le frasi alla seconda persona. È un caso raro e il risultato resta comprensibile.
