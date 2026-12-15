// Pagina del Blackjack: puntata, mani di chi punta (anche divise), banco del PC oppure di una persona.
// In due le carte sono tutte scoperte tranne la seconda del banco: non serve passare il dispositivo.
(() => {
    const B = Blackjack;
    const select = document.querySelector('#modalitaGioco');
    const nomiPulsante = document.querySelector('#nomiGiocatori');
    const nuova = document.querySelector('#nuovaPartita');
    const opzioni = document.querySelector('#opzioniPresa');
    const messaggi = document.querySelector('#messaggi');
    let stato, nomi = Giocatori.leggiNomi();
    const due = () => select.value === 'due';
    const t = (chiave, valori) => Lingua.t(`blackjack.${chiave}`, valori); // testi in blackjack/testi.js (Tappa 40)
    const nome = g => due() ? nomi[g] : g === 0 ? Lingua.t('giocatori.tu') : t('banco');
    const scritta = carte => { const { totale, morbida } = B.valore(carte); return morbida && totale < 21 ? t('oppure', { a: totale - 10, b: totale }) : String(totale); };
    // Le etichette di Blackjack.etichettaMossa (blackjack/funzioni.js) restano in italiano per i test: qui quelle tradotte
    function etichetta(m) {
        if (m.punta) return Lingua.plurale(m.punta, 'blackjack.mossa.punta');
        if (m.prossima) return t('mossa.prossima');
        if (m.carta) return t('mossa.carta');
        if (m.stai) return t('mossa.stai');
        if (m.raddoppia) return t('mossa.raddoppia');
        return t('mossa.dividi');
    }
    function scrivi(testo) { messaggi.textContent = testo; }
    function disegna() {
        const s = stato, g = B.giocatore(s), scoperto = s.fase === 'banco' || s.fase === 'fine';
        if (due()) {
            for (const i of [0, 1]) { document.querySelector(`#nomeP${i}`).textContent = nomi[i]; document.querySelector(`#puntiP${i}`).textContent = s.fiches[i]; }
            document.querySelector('#tipoPunti').textContent = t('tipoPuntiDue', { mano: s.numeroMano, nome: nomi[s.banco] });
        } else {
            document.querySelector('#nomeP0').textContent = t('tueFiches'); document.querySelector('#puntiP0').textContent = s.fiches[0];
            document.querySelector('#nomeP1').textContent = t('mano'); document.querySelector('#puntiP1').textContent = s.numeroMano;
            document.querySelector('#tipoPunti').textContent = t('puntate');
        }
        document.querySelector('#titoloBanco').textContent = due() ? t('bancoDi', { nome: nomi[s.banco] }) : t('banco');
        document.querySelector('#titoloGiocatore').textContent = due() ? t('puntaDi', { nome: nomi[g] }) : Lingua.t('carte.tuaMano');
        const banco = document.querySelector('#carteBanco'); banco.textContent = '';
        s.bancoCarte.forEach((c, i) => banco.appendChild(Carte.crea(c, { coperta: i === 1 && !scoperto })));
        document.querySelector('#totaleBanco').textContent = !s.bancoCarte.length ? '' : scoperto ? t('totale', { n: scritta(s.bancoCarte) }) : t('cartaScoperta', { n: scritta([s.bancoCarte[0]]) });
        const mani = document.querySelector('#maniGiocatore'); mani.textContent = '';
        s.mani.forEach((mano, i) => {
            const zona = document.createElement('div'); zona.className = 'mano-blackjack';
            if (s.fase === 'gioco' && i === s.attiva) zona.classList.add('mano-blackjack--attiva');
            const titolo = document.createElement('h3');
            const testoPuntata = s.mani.length > 1 ? t('manoPuntata', { i: i + 1, n: mano.puntata }) : t('puntata', { n: mano.puntata });
            titolo.textContent = mano.raddoppiata ? t('raddoppiata', { testo: testoPuntata }) : testoPuntata;
            const carte = document.createElement('div'); carte.className = 'mano';
            mano.carte.forEach(c => carte.appendChild(Carte.crea(c)));
            const totale = document.createElement('p'); totale.className = 'totale-mano';
            const esito = s.esiti[i];
            totale.textContent = esito ? t('totaleEsito', { n: scritta(mano.carte), esito: t(`esito.${esito.esito}`), vincita: `${esito.vincita > 0 ? '+' : ''}${Lingua.numero(esito.vincita)}` })
                : t('totale', { n: scritta(mano.carte) });
            zona.append(titolo, carte, totale); mani.appendChild(zona);
        });
        opzioni.textContent = '';
        B.mosseLegali(s).forEach(m => {
            const bottone = document.createElement('button'); bottone.type = 'button'; bottone.className = 'pulsante pulsante--secondario scelta-presa';
            bottone.textContent = etichetta(m);
            bottone.addEventListener('click', () => applica(m));
            opzioni.appendChild(bottone);
        });
        nomiPulsante.hidden = !due();
        const risultati = document.querySelector('#risultati');
        risultati.hidden = !s.finita; risultati.textContent = '';
        if (s.finita) {
            const h = document.createElement('h2'); h.textContent = t('partitaFinita');
            const p = document.createElement('p');
            p.textContent = due() ? Lingua.plurale(s.numeroMano - 1, 'blackjack.fineDue', { nome0: nomi[0], f0: s.fiches[0], nome1: nomi[1], f1: s.fiches[1] })
                : Lingua.plurale(s.numeroMano - 1, 'blackjack.fineUno', { fiches: B.FICHES });
            risultati.append(h, p);
        }
    }
    function testoFase() {
        const s = stato, g = B.giocatore(s);
        if (s.finita) return due() ? t('chiudeConPiu', { nome: nome(s.fiches[0] >= s.fiches[1] ? 0 : 1) }) : t('finite');
        if (s.fase === 'puntata') return due() ? t('puntaDue', { nome: nome(g), banco: nome(s.banco) }) : t('quantoPunti');
        if (s.fase === 'gioco') {
            const totale = scritta(s.mani[s.attiva].carte);
            const testo = s.mani.length > 1 ? t('haiMano', { i: s.attiva + 1, n: totale }) : t('hai', { n: totale });
            return due() ? t('prefisso', { nome: nome(g), testo }) : testo;
        }
        if (s.fase === 'banco') return t('toccaBanco', { nome: nome(s.banco), n: scritta(s.bancoCarte) });
        const saldo = s.saldo;
        const banco = B.valore(s.bancoCarte).totale;
        const finale = banco > 21 ? t('bancoSballa') : t('bancoHa', { n: banco });
        const esito = saldo > 0 ? Lingua.plurale(saldo, 'blackjack.vince', { nome: nome(g) }) : saldo < 0 ? Lingua.plurale(-saldo, 'blackjack.perde', { nome: nome(g) }) : t('restituita');
        return `${finale} ${esito}`;
    }
    function applica(mossa) {
        if (!B.gioca(stato, mossa)) return;
        disegna(); scrivi(testoFase());
    }
    function nuovaPartita() { stato = B.crea(due() ? 'due' : 'uno'); disegna(); scrivi(testoFase()); }
    select.addEventListener('change', nuovaPartita);
    nuova.addEventListener('click', nuovaPartita);
    nomiPulsante.addEventListener('click', async () => { nomi = await Giocatori.chiediNomi(); disegna(); scrivi(testoFase()); });
    nuovaPartita();
})();
