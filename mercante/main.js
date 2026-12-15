// Pagina del Mercante in fiera: asta a lotti, estrazione e premi. Tutte le carte comprate sono scoperte,
// quindi anche in "2 persone" non serve passare il dispositivo: ognuno usa i pulsanti quando è il suo turno.
(() => {
    const select = document.querySelector('#modalitaGioco');
    const nomiPulsante = document.querySelector('#nomiGiocatori');
    const nuova = document.querySelector('#nuovaPartita');
    const automatico = document.querySelector('#automatico');
    const posti = document.querySelector('#posti');
    const tavolo = document.querySelector('#carteTavolo');
    const opzioni = document.querySelector('#opzioniPresa');
    const messaggi = document.querySelector('#messaggi');
    let stato, timer = null, versione = 0, inAutomatico = false, cronaca = '';
    let nomi = Giocatori.leggiNomi();
    const due = () => select.value.startsWith('due');
    const numero = () => Number(select.value.split('-')[1]);
    const umano = g => (due() ? [0, 1] : [0]).includes(g);
    // Testi nella lingua scelta (mercante/testi.js, Tappa 39); funzioni.js resta in italiano per i test
    const t = (chiave, valori) => Lingua.t(`mercante.${chiave}`, valori);
    const pc = n => Lingua.t('italiane.pc', { n });
    const nome = g => due() ? (g < 2 ? nomi[g] : pc(g - 1)) : (g === 0 ? Lingua.t('giocatori.tu') : pc(g));
    const fiches = n => Lingua.plurale(n, 'mercante.fiches');
    function etichettaMossa(s, m) {
        if (m.passa) return t('passo');
        if (m.offri) return t('offro', { fiches: fiches(m.offri) });
        if (m.estrai) return t('estraiUna');
        return t(s.premiRivelati.length === s.premi.length - 1 ? 'primoPremio' : 'premioSuccessivo');
    }
    function scrivi(testo) { messaggi.textContent = testo; }
    function descrivi(u) {
        if (!u) return '';
        switch (u.tipo) {
            case 'offerta': return t('offre', { nome: nome(u.giocatore), fiches: fiches(u.prezzo) });
            case 'passa': return t('passa', { nome: nome(u.giocatore) });
            case 'venduta': return t('venduto', { nome: nome(u.giocatore), fiches: fiches(u.prezzo) });
            case 'invenduta': return t('invenduto');
            case 'estratta': return t('estratta', { carta: Mazzo.nome(u.carta) }) + (u.giocatore >= 0 ? ` ${t('perde', { nome: nome(u.giocatore) })}` : '');
            case 'premio': return `${t('premio', { posizione: u.posizione, carta: Mazzo.nome(u.carta) })} ${u.giocatore >= 0
                ? t('vincePremio', { nome: nome(u.giocatore), fiches: fiches(u.importo) }) : t('nessunoPremio', { fiches: fiches(u.importo) })}`;
            default: return '';
        }
    }
    function disegna() {
        const s = stato;
        document.querySelector('#nomeP0').textContent = t('piatto');
        document.querySelector('#puntiP0').textContent = s.piatto;
        document.querySelector('#nomeP1').textContent = t(s.fase === 'asta' ? 'lotto' : s.fase === 'estrazione' ? 'daEstrarre' : 'premiScoperti');
        document.querySelector('#puntiP1').textContent = s.fase === 'asta' ? `${s.lotto + 1}/${s.lotti.length}`
            : s.fase === 'estrazione' ? s.estrazione.length : `${s.premiRivelati.length}/${s.premi.length}`;
        document.querySelector('#tipoPunti').textContent = s.fase === 'asta'
            ? (s.offerta ? t('migliore', { nome: nome(s.offerta.giocatore), fiches: fiches(s.offerta.prezzo) }) : t('nessunaOfferta'))
            : t('premi', { elenco: s.quote.map((q, i) => t('quota', { posizione: i + 1, percento: q })).join(' · ') });
        // Al centro: il lotto in vendita, l'ultima carta estratta oppure le carte premio
        tavolo.textContent = '';
        let vuoto = '';
        if (s.fase === 'asta') Mercante.lottoInAsta(s).forEach(c => tavolo.appendChild(Carte.crea(c)));
        else if (s.fase === 'estrazione') {
            if (s.ultimo?.tipo === 'estratta') tavolo.appendChild(Carte.crea(s.ultimo.carta)); else vuoto = t('astaFinita');
            s.premi.forEach(c => tavolo.appendChild(Carte.crea(c, { coperta: true })));
        } else s.premi.forEach((c, i) => {
            const figura = document.createElement('figure'), didascalia = document.createElement('figcaption');
            const scoperto = s.premiRivelati.some(p => p.posizione === i + 1);
            didascalia.textContent = t('numeroPremio', { posizione: i + 1 });
            figura.append(Carte.crea(c, { coperta: !scoperto }), didascalia); tavolo.appendChild(figura);
        });
        // Colonne delle carte al centro sul telefono (come js/carte-italiane-pagina.js): fino a 5 su una riga, oltre su due
        const n = tavolo.children.length;
        tavolo.style.setProperty('--colonne', String(n <= 5 ? Math.max(n, 1) : Math.ceil(n / 2)));
        document.querySelector('#tavoloVuoto').textContent = vuoto;
        posti.textContent = '';
        for (let g = 0; g < s.numero; g++) {
            const posto = document.createElement('div'); posto.className = 'posto';
            if (s.fase === 'asta' && g === s.turno) posto.classList.add('posto--turno');
            if (s.fase === 'asta' && s.ritirati.includes(g)) posto.classList.add('posto--ritirato');
            if (s.offerta?.giocatore === g && s.fase === 'asta') posto.classList.add('posto--offerta');
            const titolo = document.createElement('p'); titolo.className = 'posto__nome'; titolo.textContent = nome(g);
            const soldi = document.createElement('p'); soldi.className = 'posto__vite'; soldi.textContent = fiches(s.fiches[g]);
            const carte = document.createElement('div'); carte.className = 'posto__carte';
            s.possedute[g].forEach(c => carte.appendChild(Carte.crea(c)));
            if (!s.possedute[g].length) { const nessuna = document.createElement('span'); nessuna.textContent = t('nessunaCarta'); carte.appendChild(nessuna); }
            posto.append(titolo, soldi, carte); posti.appendChild(posto);
        }
        opzioni.textContent = '';
        const turnoUmano = s.fase === 'asta' ? umano(s.turno) : true;
        if (!s.finita && turnoUmano && !inAutomatico) Mercante.mosseLegali(s).forEach(m => {
            const bottone = document.createElement('button'); bottone.type = 'button'; bottone.className = 'pulsante pulsante--secondario scelta-presa';
            bottone.textContent = (due() && s.fase === 'asta' ? `${nome(s.turno)}: ` : '') + etichettaMossa(s, m);
            bottone.addEventListener('click', () => applica(m));
            opzioni.appendChild(bottone);
        });
        automatico.hidden = s.fase !== 'estrazione' || inAutomatico;
        nomiPulsante.hidden = !due();
        const risultati = document.querySelector('#risultati');
        risultati.hidden = !s.finita; risultati.textContent = '';
        if (s.finita) {
            const r = Mercante.risultato(s), h = document.createElement('h2'), elenco = document.createElement('ol');
            h.textContent = t('classifica');
            r.ordine.forEach(g => { const li = document.createElement('li'); li.textContent = t(s.vincite[g] ? 'rigaPremi' : 'riga', { nome: nome(g), fiches: fiches(s.fiches[g]), premi: s.vincite[g] }); elenco.appendChild(li); });
            risultati.append(h, elenco);
            if (r.alBanco) { const p = document.createElement('p'); p.textContent = t('alBanco', { fiches: fiches(r.alBanco) }); risultati.appendChild(p); }
        }
    }
    function applica(mossa) {
        if (!mossa || !Mercante.gioca(stato, mossa)) return;
        cronaca = descrivi(stato.ultimo);
        prepara();
    }
    function pianifica(azione, attesa = 700) {
        const corrente = versione;
        // Con il pannello della tavola aperto (js/tavola.js) i PC aspettano; una nuova partita annulla l'attesa
        const valida = () => corrente === versione;
        timer = setTimeout(() => { timer = null; typeof Tavola !== 'undefined' ? Tavola.dopoPannello(azione, valida) : valida() && azione(); }, attesa);
    }
    function prepara() {
        const s = stato;
        disegna();
        if (s.finita) {
            inAutomatico = false; disegna();
            const r = Mercante.risultato(s);
            const premio = fiches(s.fiches[r.vincitori[0]]);
            scrivi(`${cronaca} ${r.vincitori.length > 1 ? t('pareggio', { nomi: r.vincitori.map(nome).join(t('e')), fiches: premio }) : t('vince', { nome: nome(r.vincitori[0]), fiches: premio })}`);
            return;
        }
        if (s.fase === 'asta') {
            const lotto = Mercante.lottoInAsta(s).map(c => Mazzo.nome(c)).join(', ');
            if (umano(s.turno)) scrivi(`${cronaca} ${t('inVendita', { lotto })} ${due() ? t('tocca', { nome: nome(s.turno) }) : t('rilanci')}`.trim());
            else { scrivi(`${cronaca} ${t('pensa', { nome: nome(s.turno) })}`.trim()); pianifica(() => applica(Mercante.mossaPC(s))); }
            return;
        }
        if (inAutomatico) { scrivi(cronaca); pianifica(() => applica(Mercante.mosseLegali(s)[0]), s.fase === 'premi' ? 1500 : 450); return; }
        scrivi(`${cronaca} ${t(s.fase === 'estrazione' ? 'estraiProssima' : 'scopriPremi')}`.trim());
    }
    function nuovaPartita() {
        clearTimeout(timer); timer = null; versione++; inAutomatico = false;
        stato = Mercante.crea(numero()); cronaca = '';
        prepara();
    }
    select.addEventListener('change', nuovaPartita);
    nuova.addEventListener('click', nuovaPartita);
    automatico.addEventListener('click', () => { inAutomatico = true; clearTimeout(timer); prepara(); });
    nomiPulsante.addEventListener('click', async () => { nomi = await Giocatori.chiediNomi(); disegna(); });
    nuovaPartita();
})();
