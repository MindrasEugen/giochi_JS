// Testi della Piramide nelle 5 lingue (Tappa 41). Le chiavi senza elemento nell'HTML le usa main.js.
// Pulsanti e regole comuni a tutti i solitari: chiavi solitario.pagina.* in js/testi-carte.js.
Lingua.aggiungi({
    it: {
        'piramide.occhiello': 'Solitari / Piramide',
        'piramide.titolo': 'Coppie che fanno tredici.',
        'piramide.sottotitolo': 'Smonta la piramide eliminando due carte libere che insieme fanno 13. Il re se ne va da solo.',
        'piramide.tavolo': 'Tavolo di Piramide',
        'piramide.regola1': 'Ventotto carte formano una piramide di sette righe; le altre sono il mazzo. Una carta è libera quando le due carte che la coprono sono state eliminate.',
        'piramide.regola2': 'Si eliminano due carte libere (o una libera e quella in cima agli scarti) che sommano 13: asso 1, dal 2 al 10 il loro valore, fante 11, donna 12. Il re vale 13 e si elimina da solo (portalo sulla pila K o toccalo due volte).',
        'piramide.regola3': 'Per eliminare una coppia trascina una carta sull’altra, oppure toccale una dopo l’altra.',
        'piramide.regola4': 'Tocca il mazzo per girare una carta sugli scarti. Il mazzo si può passare tre volte. Si vince smontando tutta la piramide.',
        'piramide.dettaglio': 'Carte nella piramide: {carte} · passaggio del mazzo {giro} di {passaggi}',
        'piramide.punteggio': { one: 'Resta {n} carta nella piramide', other: 'Restano {n} carte nella piramide' }
    },
    en: {
        'piramide.occhiello': 'Solitaire / Pyramid',
        'piramide.titolo': 'Pairs that make thirteen.',
        'piramide.sottotitolo': 'Take the pyramid apart by removing two free cards that add up to 13. The king goes on its own.',
        'piramide.tavolo': 'Pyramid table',
        'piramide.regola1': 'Twenty-eight cards form a pyramid of seven rows; the rest are the stock. A card is free when the two cards covering it have been removed.',
        'piramide.regola2': 'You remove two free cards (or a free card and the top card of the waste) that add up to 13: ace 1, 2 to 10 their value, jack 11, queen 12. The king is worth 13 and is removed on its own (move it onto the K pile or tap it twice).',
        'piramide.regola3': 'To remove a pair, drag one card onto the other, or tap them one after the other.',
        'piramide.regola4': 'Tap the stock to turn a card onto the waste. You can go through the stock three times. You win by taking apart the whole pyramid.',
        'piramide.dettaglio': 'Cards in the pyramid: {carte} · pass through the stock {giro} of {passaggi}',
        'piramide.punteggio': { one: '{n} card left in the pyramid', other: '{n} cards left in the pyramid' }
    },
    fr: {
        'piramide.occhiello': 'Réussites / Pyramide',
        'piramide.titolo': 'Des paires qui font treize.',
        'piramide.sottotitolo': 'Démonte la pyramide en retirant deux cartes libres qui font 13 ensemble. Le roi s’en va tout seul.',
        'piramide.tavolo': 'Table de la Pyramide',
        'piramide.regola1': 'Vingt-huit cartes forment une pyramide de sept rangées ; les autres sont le talon. Une carte est libre quand les deux cartes qui la recouvrent ont été retirées.',
        'piramide.regola2': 'On retire deux cartes libres (ou une libre et celle du dessus de la défausse) dont la somme fait 13 : as 1, du 2 au 10 leur valeur, valet 11, dame 12. Le roi vaut 13 et se retire seul (pose-le sur la pile K ou touche-le deux fois).',
        'piramide.regola3': 'Pour retirer une paire, fais glisser une carte sur l’autre, ou touche-les l’une après l’autre.',
        'piramide.regola4': 'Touche le talon pour retourner une carte sur la défausse. On peut passer le talon trois fois. On gagne en démontant toute la pyramide.',
        'piramide.dettaglio': 'Cartes dans la pyramide : {carte} · passage du talon {giro} sur {passaggi}',
        'piramide.punteggio': { one: 'Il reste {n} carte dans la pyramide', other: 'Il reste {n} cartes dans la pyramide' }
    },
    ro: {
        'piramide.occhiello': 'Pasențe / Piramida',
        'piramide.titolo': 'Perechi care fac treisprezece.',
        'piramide.sottotitolo': 'Desfă piramida eliminând două cărți libere care împreună fac 13. Regele pleacă singur.',
        'piramide.tavolo': 'Masa Piramidei',
        'piramide.regola1': 'Douăzeci și opt de cărți formează o piramidă de șapte rânduri; celelalte sunt pachetul. O carte e liberă când cele două cărți care o acoperă au fost eliminate.',
        'piramide.regola2': 'Se elimină două cărți libere (sau una liberă și cea din vârful cărților întoarse) care fac împreună 13: asul 1, de la 2 la 10 valoarea lor, valetul 11, dama 12. Regele valorează 13 și se elimină singur (du-l pe teancul K sau atinge-l de două ori).',
        'piramide.regola3': 'Ca să elimini o pereche, trage o carte peste cealaltă sau atinge-le una după alta.',
        'piramide.regola4': 'Atinge pachetul ca să întorci o carte. Pachetul se poate parcurge de trei ori. Câștigi când desfaci toată piramida.',
        'piramide.dettaglio': 'Cărți în piramidă: {carte} · trecerea prin pachet {giro} din {passaggi}',
        'piramide.punteggio': { one: 'Mai rămâne {n} carte în piramidă', few: 'Mai rămân {n} cărți în piramidă', other: 'Mai rămân {n} de cărți în piramidă' }
    },
    de: {
        'piramide.occhiello': 'Patiencen / Pyramide',
        'piramide.titolo': 'Paare, die dreizehn ergeben.',
        'piramide.sottotitolo': 'Baue die Pyramide ab, indem du zwei freie Karten mit der Summe 13 entfernst. Der König geht allein.',
        'piramide.tavolo': 'Pyramiden-Tisch',
        'piramide.regola1': 'Achtundzwanzig Karten bilden eine Pyramide aus sieben Reihen; die übrigen sind der Stapel. Eine Karte ist frei, wenn die beiden Karten, die sie bedecken, entfernt wurden.',
        'piramide.regola2': 'Entfernt werden zwei freie Karten (oder eine freie und die oberste der umgedrehten Karten) mit der Summe 13: Ass 1, 2 bis 10 ihr Wert, Bube 11, Dame 12. Der König zählt 13 und wird allein entfernt (leg ihn auf den Stapel K oder tippe ihn zweimal an).',
        'piramide.regola3': 'Um ein Paar zu entfernen, zieh eine Karte auf die andere oder tippe sie nacheinander an.',
        'piramide.regola4': 'Tippe auf den Stapel, um eine Karte umzudrehen. Der Stapel kann dreimal durchgespielt werden. Du gewinnst, wenn du die ganze Pyramide abbaust.',
        'piramide.dettaglio': 'Karten in der Pyramide: {carte} · Durchgang {giro} von {passaggi}',
        'piramide.punteggio': { one: 'Noch {n} Karte in der Pyramide', other: 'Noch {n} Karten in der Pyramide' }
    }
});
