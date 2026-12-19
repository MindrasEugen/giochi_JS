// Elenco dei giochi della home (ADR 0007).
// Per aggiungere un gioco basta aggiungere una riga a GIOCHI: la scheda compare da sola nella sua categoria.

const CATEGORIE = [
    { id: 'classici', simbolo: '✌' },
    { id: 'italiano', simbolo: '✦' },
    { id: 'francese', simbolo: '♠' },
    { id: 'solitari', simbolo: '♣' },
    { id: 'arcade', simbolo: '↯' },
    { id: 'logica', simbolo: '◈' },
    { id: 'tavolo', simbolo: '♞' },
    { id: 'parole', simbolo: 'Aa' }
];

// Nomi e descrizioni sono nei file dei testi (Tappa 36): js/testi-comuni.js (gioco.<cartella>)
// e testi-home.js (home.descrizione.<cartella>). giocatori: etichetta speciale (home.giocatori.<nome>).
const GIOCHI = [
    { cartella: 'briscola', categoria: 'italiano', emoji: '🃏', dueGiocatori: true, giocatori: 'quattroConPC' },
    { cartella: 'scopa', categoria: 'italiano', emoji: '🧹', dueGiocatori: true },
    { cartella: 'asso_piglia_tutto', categoria: 'italiano', emoji: '🂡', dueGiocatori: true },
    { cartella: 'rubamazzetto', categoria: 'italiano', emoji: '🗂️', dueGiocatori: true },
    { cartella: 'scopone', categoria: 'italiano', emoji: '🤝', dueGiocatori: true, giocatori: 'quattroConPC' },
    { cartella: 'cirulla', categoria: 'italiano', emoji: '🔟', dueGiocatori: true },
    { cartella: 'tressette', categoria: 'italiano', emoji: '3️⃣', dueGiocatori: true, giocatori: 'quattroConPC' },
    { cartella: 'briscola_chiamata', categoria: 'italiano', emoji: '📣', dueGiocatori: false, giocatori: 'cinqueConPC' },
    { cartella: 'mercante', categoria: 'italiano', emoji: '🎪', dueGiocatori: true, giocatori: 'dueSeiPC' },
    { cartella: 'cucu', categoria: 'italiano', emoji: '🐦', dueGiocatori: true, giocatori: 'dueSeiPC' },
    { cartella: 'blackjack', categoria: 'francese', emoji: '🂡', dueGiocatori: true, giocatori: 'banco' },
    { cartella: 'guerra', categoria: 'francese', emoji: '⚔️', dueGiocatori: true },
    { cartella: 'cambio_colore', categoria: 'francese', emoji: '🎨', dueGiocatori: true, giocatori: 'dueQuattroPC' },
    { cartella: 'poker', categoria: 'francese', emoji: '♠️', dueGiocatori: true },
    { cartella: 'scala40', categoria: 'francese', emoji: '🃁', dueGiocatori: true },
    { cartella: 'ramino', categoria: 'francese', emoji: '🀄', dueGiocatori: true },
    { cartella: 'burraco', categoria: 'francese', emoji: '🃏', dueGiocatori: true },
    { cartella: 'klondike', categoria: 'solitari', emoji: '🂮', dueGiocatori: false },
    { cartella: 'freecell', categoria: 'solitari', emoji: '🗃️', dueGiocatori: false },
    { cartella: 'spider', categoria: 'solitari', emoji: '🕷️', dueGiocatori: false },
    { cartella: 'piramide', categoria: 'solitari', emoji: '🔺', dueGiocatori: false },
    { cartella: 'golf', categoria: 'solitari', emoji: '⛳', dueGiocatori: false },
    { cartella: 'tripeaks', categoria: 'solitari', emoji: '🏔️', dueGiocatori: false },
    { cartella: 'yukon', categoria: 'solitari', emoji: '❄️', dueGiocatori: false },
    { cartella: 'scorpione', categoria: 'solitari', emoji: '🦂', dueGiocatori: false },
    { cartella: 'orologio', categoria: 'solitari', emoji: '🕰️', dueGiocatori: false },
    { cartella: 'tredici', categoria: 'solitari', emoji: '🧺', dueGiocatori: false },
    { cartella: 'cinque_lettere', categoria: 'parole', emoji: '🔤', dueGiocatori: true },
    { cartella: 'blocchi', categoria: 'arcade', emoji: '🟨', dueGiocatori: true },
    { cartella: 'invasione', categoria: 'arcade', emoji: '🛸', dueGiocatori: false },
    { cartella: 'volo', categoria: 'arcade', emoji: '🪁', dueGiocatori: true },
    { cartella: 'labirinto', categoria: 'arcade', emoji: '💠', dueGiocatori: false },
    { cartella: 'serpente', categoria: 'arcade', emoji: '🐍', dueGiocatori: true },
    { cartella: 'ping_pong', categoria: 'arcade', emoji: '🏓', dueGiocatori: true },
    { cartella: 'mattoncini', categoria: 'arcade', emoji: '🧱', dueGiocatori: false },
    { cartella: 'meteore', categoria: 'arcade', emoji: '☄️', dueGiocatori: false },
    { cartella: 'sasso_carta_forbici', categoria: 'classici', emoji: '✊', dueGiocatori: true },
    { cartella: 'indovina_il_numero', categoria: 'classici', emoji: '🔢', dueGiocatori: true },
    { cartella: 'sette_e_mezzo', categoria: 'italiano', emoji: '🃏', dueGiocatori: true, giocatori: 'banco' },
    { cartella: 'forza_4', categoria: 'logica', emoji: '🔴', dueGiocatori: true },
    { cartella: 'memory', categoria: 'logica', emoji: '🧠', dueGiocatori: true },
    { cartella: 'campo_minato', categoria: 'logica', emoji: '💣', dueGiocatori: false },
    { cartella: 'raddoppia', categoria: 'logica', emoji: '➕', dueGiocatori: true },
    { cartella: 'sudoku', categoria: 'logica', emoji: '🧩', dueGiocatori: false },
    { cartella: 'puzzle_scorrevole', categoria: 'logica', emoji: '🖼️', dueGiocatori: false },
    { cartella: 'gemme', categoria: 'logica', emoji: '💎', dueGiocatori: false },
    { cartella: 'tris', categoria: 'tavolo', emoji: '⭕', dueGiocatori: true },
    { cartella: 'dama', categoria: 'tavolo', emoji: '⚪', dueGiocatori: true },
    { cartella: 'filetto', categoria: 'tavolo', emoji: '🔵', dueGiocatori: true },
    { cartella: 'battaglia_navale', categoria: 'tavolo', emoji: '🚢', dueGiocatori: true },
    { cartella: 'ludo', categoria: 'tavolo', emoji: '🎲', dueGiocatori: true, giocatori: 'unoQuattro' },
    { cartella: 'scacchi', categoria: 'tavolo', emoji: '♟️', dueGiocatori: true },
    { cartella: 'il_impiccato', categoria: 'parole', emoji: '🪢', dueGiocatori: true }
];

// Testi della scheda e della categoria nella lingua scelta
const nomeGioco = gioco => Lingua.t(`gioco.${gioco.cartella}`);
const descrizioneGioco = gioco => Lingua.t(`home.descrizione.${gioco.cartella}`);
const nomeCategoria = categoria => Lingua.t(`categoria.${categoria.id}.nome`);
function etichettaGiocatori(gioco) {
    return Lingua.t(`home.giocatori.${gioco.giocatori || (gioco.dueGiocatori ? 'unoDue' : 'uno')}`);
}

// Toglie gli accenti e mette in minuscolo, così "piu" trova anche "più"
function normalizza(testo) {
    return testo.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function creaScheda(gioco) {
    const li = document.createElement('li');
    li.className = 'card scheda';
    li.dataset.categoria = gioco.categoria;

    const emoji = document.createElement('span');
    emoji.className = 'emoji-gioco';
    emoji.setAttribute('aria-hidden', 'true');
    emoji.textContent = gioco.emoji;

    const titolo = document.createElement('h3');
    titolo.className = 'scheda__titolo';
    titolo.textContent = nomeGioco(gioco);

    const descrizione = document.createElement('p');
    descrizione.className = 'scheda__descrizione';
    descrizione.textContent = descrizioneGioco(gioco);

    const etichette = document.createElement('p');
    etichette.className = 'scheda__etichette';
    const giocatori = document.createElement('span');
    giocatori.className = gioco.dueGiocatori ? 'etichetta etichetta--due' : 'etichetta';
    giocatori.textContent = etichettaGiocatori(gioco);
    etichette.appendChild(giocatori);

    const link = document.createElement('a');
    link.className = 'pulsante';
    link.href = `./${gioco.cartella}/index.html`;
    link.textContent = Lingua.t('home.gioca');
    link.setAttribute('aria-label', Lingua.t('home.giocaA', { nome: nomeGioco(gioco) }));

    li.append(emoji, titolo, descrizione, etichette, link);
    return li;
}

function disegnaHome(filtro = '') {
    const contenitore = document.querySelector('#categorie');
    const nessuno = document.querySelector('#nessun-risultato');
    const cercato = normalizza(filtro.trim());
    contenitore.textContent = '';
    const navigazione = document.querySelector('#navigazione-categorie');
    navigazione.textContent = '';
    let trovati = 0;

    for (const categoria of CATEGORIE) {
        // Si cerca nella lingua scelta e anche nel nome italiano: "tris" trova il gioco anche in inglese
        const giochi = GIOCHI.filter(g => g.categoria === categoria.id
            && normalizza(`${nomeGioco(g)} ${Lingua.testi.it[`gioco.${g.cartella}`]} ${descrizioneGioco(g)} ${nomeCategoria(categoria)}`).includes(cercato));
        if (giochi.length === 0) {
            continue;
        }
        trovati += giochi.length;

        const sezione = document.createElement('section');
        sezione.className = 'categoria';
        sezione.id = `sezione-${categoria.id}`;
        sezione.dataset.categoria = categoria.id;
        sezione.setAttribute('aria-labelledby', `categoria-${categoria.id}`);

        const testata = document.createElement('div');
        testata.className = 'categoria__testata';
        const simbolo = document.createElement('span');
        simbolo.className = 'categoria__simbolo';
        simbolo.setAttribute('aria-hidden', 'true');
        simbolo.textContent = categoria.simbolo;
        const introduzione = document.createElement('div');
        const titolo = document.createElement('h2');
        titolo.className = 'categoria__titolo';
        titolo.id = `categoria-${categoria.id}`;
        titolo.textContent = nomeCategoria(categoria);

        const conteggio = document.createElement('span');
        conteggio.className = 'categoria__conteggio';
        conteggio.textContent = Lingua.numero(giochi.length);
        titolo.appendChild(conteggio);
        const descrizione = document.createElement('p');
        descrizione.className = 'categoria__descrizione';
        descrizione.textContent = Lingua.t(`categoria.${categoria.id}.descrizione`);
        introduzione.append(titolo, descrizione);
        testata.append(simbolo, introduzione);

        const collegamento = document.createElement('a');
        collegamento.className = 'categoria-link';
        collegamento.href = `#sezione-${categoria.id}`;
        collegamento.textContent = `${nomeCategoria(categoria)} · ${Lingua.numero(giochi.length)}`;
        navigazione.appendChild(collegamento);

        const lista = document.createElement('ul');
        lista.className = 'griglia-giochi';
        giochi.forEach(g => lista.appendChild(creaScheda(g)));

        sezione.append(testata, lista);
        contenitore.appendChild(sezione);
    }

    nessuno.hidden = trovati > 0;
    document.querySelector('#totale-giochi').textContent = Lingua.numero(GIOCHI.length);
    document.querySelector('#parola-giochi').textContent = Lingua.plurale(GIOCHI.length, 'home.parolaGiochi');
    document.querySelector('#stato-ricerca').textContent = cercato
        ? Lingua.plurale(trovati, 'home.trovati', { cercato: filtro.trim() })
        : Lingua.plurale(GIOCHI.length, 'home.riepilogo', { categorie: Lingua.numero(CATEGORIE.length) });
}

document.querySelector('#cerca').addEventListener('input', evento => disegnaHome(evento.target.value));
document.querySelector('#azzera-ricerca').addEventListener('click', () => {
    const cerca = document.querySelector('#cerca');
    cerca.value = '';
    disegnaHome();
    cerca.focus();
});
Lingua.avvia();
disegnaHome();
