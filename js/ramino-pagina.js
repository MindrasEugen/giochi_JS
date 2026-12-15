// Pagina condivisa di Scala 40 e Ramino. Si selezionano le carte della mano e poi si sceglie l'azione:
// cala (o prepara l'apertura), attacca (toccando una combinazione sul tavolo), scarta.
// In due si passa il dispositivo a ogni turno e la mano dell'altro resta coperta.
const RaminoPagina = (() => {
    function avvia(variante) {
        const R = Ramino, C = Combinazioni;
        const select = document.querySelector('#modalitaGioco');
        const nomiPulsante = document.querySelector('#nomiGiocatori');
        const nuova = document.querySelector('#nuovaPartita');
        const opzioni = document.querySelector('#opzioniPresa');
        const messaggi = document.querySelector('#messaggi');
        let stato, timer = null, versione = 0, coperto = true, occupato = true, inPassaggio = false, vista = 0;
        let selezionate = new Set(), ordine = 'valore', cronaca = '';
        let nomi = Giocatori.leggiNomi();
        const due = () => select.value === 'due';
        const nome = g => due() ? nomi[g] : Lingua.t(g === 0 ? 'giocatori.tu' : 'giocatori.computer');
        const t = (chiave, valori) => Lingua.t(chiave, valori); // testi in js/testi-carte.js (Tappa 37)
        const umano = g => due() || g === 0;
        const scrivi = testo => { messaggi.textContent = testo; };
        // Il jolly non ha un'immagine: è disegnato in HTML e CSS
        // Sul telefono le carte scoperte diventano semplificate (valore e seme grandi): un'opzione del pannello riporta le immagini
        let immagini = false;
        const semplici = () => !immagini && typeof Tavola !== 'undefined' && Tavola.telefono();
        // Mentre il pannello del telefono è aperto i PC aspettano; valida() annulla l'attesa se la partita è cambiata
        const dopoPannello = (fn, valida) => (typeof Tavola !== 'undefined' ? Tavola.dopoPannello(fn, valida) : valida() && fn());
        function carta(c, opzioniCarta = {}) {
            if (!c.jolly && !opzioniCarta.coperta && semplici()) return Carte.semplice(c);
            if (!c.jolly || opzioniCarta.coperta) return Carte.crea(c, opzioniCarta);
            const el = document.createElement('span'); el.className = 'carta carta--jolly'; el.setAttribute('role', 'img'); el.setAttribute('aria-label', t('carta.jolly'));
            el.textContent = '★'; return el;
        }
        const ordina = carte => [...carte].sort(ordine === 'valore'
            ? (a, b) => (a.jolly - b.jolly) || a.numero - b.numero || a.seme.localeCompare(b.seme)
            : (a, b) => (a.jolly - b.jolly) || a.seme.localeCompare(b.seme) || a.numero - b.numero);
        function bottone(testo, azione, principale = false) {
            const b = document.createElement('button'); b.type = 'button'; b.className = `pulsante ${principale ? '' : 'pulsante--secondario'} scelta-presa`.replace('  ', ' ');
            b.textContent = testo; b.addEventListener('click', azione); opzioni.appendChild(b); return b;
        }
        function disegna() {
            const s = stato, io = vista, altro = 1 - vista, mioTurno = !occupato && !coperto && umano(s.turno) && s.turno === io && !s.finita;
            for (const g of [0, 1]) { document.querySelector(`#nomeP${g}`).textContent = nome(g); document.querySelector(`#puntiP${g}`).textContent = s.punti[g]; }
            document.querySelector('#tipoPunti').textContent = t('ramino.tipoPunti', { uscita: s.regole.uscita, mano: s.numeroMano, soglia: s.regole.soglia });
            const avversario = document.querySelector('#avversari'); avversario.textContent = '';
            const zona = document.createElement('div'); zona.className = 'avversario-carte';
            const titolo = document.createElement('span'); const carte = Lingua.plurale(s.mani[altro].length, 'italiane.pagina.avversarioCarte', { nome: nome(altro) });
            titolo.textContent = s.aperto[altro] ? `${carte} · ${t('ramino.haAperto')}` : carte;
            zona.appendChild(titolo);
            const finita = s.fase === 'fineMano';
            ordina(s.mani[altro]).forEach(c => zona.appendChild(carta(c, { coperta: !finita })));
            avversario.appendChild(zona);
            // Tallone e scarto
            const tallone = document.querySelector('#tallone'); tallone.textContent = '';
            tallone.appendChild(Carte.crea({ tipo: 'francese' }, { coperta: true }));
            document.querySelector('#contaTallone').textContent = t('ramino.nelTallone', { n: s.tallone.length });
            const pozzo = document.querySelector('#pozzo'); pozzo.textContent = '';
            if (s.pozzo.length) pozzo.appendChild(carta(s.pozzo.at(-1)));
            // Combinazioni sul tavolo: si toccano per attaccare la carta selezionata
            const tavolo = document.querySelector('#combinazioni'); tavolo.textContent = '';
            s.tavolo.forEach(comb => {
                const b = document.createElement('button'); b.type = 'button'; b.className = 'combinazione-tavolo';
                b.setAttribute('aria-label', t('ramino.combinazioneDi', { nome: nome(comb.giocatore), carte: comb.carte.map(x => C.nome(x.carta)).join(', ') }));
                comb.carte.forEach(x => b.appendChild(carta(x.carta)));
                b.disabled = !(mioTurno && s.fase === 'gioca' && s.aperto[io] && selezionate.size === 1);
                b.addEventListener('click', () => esegui(() => R.attaccaCarta(stato, [...selezionate][0], comb.id), 'attacca'));
                tavolo.appendChild(b);
            });
            document.querySelector('#tavoloVuoto').hidden = s.tavolo.length > 0;
            // Combinazioni preparate per l'apertura
            const prep = document.querySelector('#preparazione'); prep.textContent = '';
            prep.hidden = !s.preparazione.length || coperto;
            if (s.preparazione.length && !coperto) {
                const pronte = document.createElement('p'); pronte.textContent = t('ramino.pronte', { punti: R.puntiPreparazione(s), soglia: s.regole.soglia }); prep.appendChild(pronte);
                s.preparazione.forEach(p => { const g = document.createElement('div'); g.className = 'combinazione-preparata'; p.carte.forEach(c => g.appendChild(carta(c))); prep.appendChild(g); });
            }
            // La mano
            document.querySelector('#titoloMano').textContent = coperto ? t('carte.manoCoperta') : due() ? t('carte.manoDi', { nome: nome(io) }) : t('carte.tuaMano');
            const mano = document.querySelector('#mano'); mano.textContent = '';
            mano.style.setProperty('--colonne', Carte.colonne(s.mani[io].length, 7));
            document.querySelector('.tavolo-ramino').classList.toggle('tavolo-ramino--semplici', semplici());
            ordina(s.mani[io]).forEach(c => {
                const b = document.createElement('button'); b.type = 'button'; b.className = 'carta-pulsante';
                if (selezionate.has(c.id)) b.classList.add('carta-pulsante--selezionata');
                if (s.obbligo === c.id && !coperto) b.classList.add('carta-pulsante--obbligo');
                b.appendChild(carta(c, { coperta: coperto && !finita }));
                b.setAttribute('aria-pressed', String(selezionate.has(c.id)));
                b.setAttribute('aria-label', coperto ? t('carta.coperta') : C.nome(c));
                b.disabled = !mioTurno || s.fase !== 'gioca';
                b.addEventListener('click', () => { selezionate.has(c.id) ? selezionate.delete(c.id) : selezionate.add(c.id); disegna(); });
                mano.appendChild(b);
            });
            // Pulsanti delle azioni
            opzioni.textContent = '';
            if (finita && !s.finita && !occupato) bottone(t('ramino.manoSuccessiva'), () => { R.prossimaMano(stato); selezionate.clear(); cronaca = ''; prepara(); }, true);
            if (mioTurno && s.fase === 'pesca') {
                bottone(t('ramino.pescaTallone'), () => esegui(() => R.pesca(stato, false), 'pesca'), true);
                bottone(t('ramino.prendiScarto'), () => esegui(() => R.pesca(stato, true), 'scarto')).disabled = !R.puoPrendereScarto(s);
            }
            if (mioTurno && s.fase === 'gioca') {
                const scelte = [...selezionate];
                bottone(t(s.aperto[io] ? 'ramino.cala' : 'ramino.prepara'), () => esegui(() => R.cala(stato, scelte), 'cala')).disabled = scelte.length < 3;
                if (s.preparazione.length) { bottone(t('ramino.apri', { punti: R.puntiPreparazione(s) }), () => esegui(() => R.apri(stato), 'apri'), true); bottone(t('ramino.annullaPreparate'), () => esegui(() => R.annulla(stato), 'annulla')); }
                bottone(t('ramino.scartaSelezionata'), () => esegui(() => R.scarta(stato, scelte[0]), 'scarta')).disabled = scelte.length !== 1;
                bottone(t(ordine === 'valore' ? 'ramino.ordinaSeme' : 'ramino.ordinaValore'), () => { ordine = ordine === 'valore' ? 'seme' : 'valore'; disegna(); });
            }
            nuova.disabled = inPassaggio; select.disabled = inPassaggio; nomiPulsante.hidden = !due(); nomiPulsante.disabled = inPassaggio;
            const risultati = document.querySelector('#risultati'); risultati.hidden = !s.finita; risultati.textContent = '';
            if (s.finita) {
                const h = document.createElement('h2'); h.textContent = t('ramino.fine');
                const p = document.createElement('p'); p.textContent = t('ramino.vinceFinale', { vincitore: nome(s.vincitore), nome0: nome(0), punti0: s.punti[0], nome1: nome(1), punti1: s.punti[1], uscita: s.regole.uscita });
                risultati.append(h, p);
            }
        }
        function descrivi(u) {
            if (!u) return '';
            const chi = nome(u.giocatore);
            switch (u.tipo) {
                case 'tallone': return t('ramino.pescaDalTallone', { chi });
                case 'scarto': return t('ramino.prendeScartoCarta', { chi, carta: C.nome(u.carta) });
                case 'apre': return t('ramino.apreCon', { chi, punti: u.punti });
                case 'cala': return t('ramino.calaUna', { chi });
                case 'attacca': return t('ramino.attacca', { chi, carta: C.nome(u.carta) });
                case 'scarta': return t('ramino.scarta', { chi, carta: C.nome(u.carta) });
                default: return '';
            }
        }
        function testoFineMano() {
            const e = stato.esito;
            const conto = `${nome(0)} +${e.pagati[0]}, ${nome(1)} +${e.pagati[1]}.`;
            return e.chiude === null ? t('ramino.talloneEsaurito', { conto }) : t('ramino.chiude', { nome: nome(e.chiude), conto });
        }
        // Azione della persona di turno: se va male si mostra il motivo
        function esegui(azione) {
            const prima = stato.turno;
            if (!azione()) { scrivi(stato.errore); return; }
            selezionate = new Set([...selezionate].filter(id => stato.mani[vista].some(c => c.id === id)));
            cronaca = descrivi(stato.ultimo);
            if (stato.turno !== prima || stato.fase === 'fineMano') { selezionate.clear(); prepara(); } else { disegna(); scrivi(`${cronaca} ${invito()}`.trim()); }
        }
        function invito() {
            const s = stato;
            if (s.fase === 'pesca') return t('ramino.invitoPesca');
            if (s.obbligo !== null) return t('ramino.invitoObbligo');
            if (s.preparazione.length) return t('ramino.invitoAggiungi', { soglia: s.regole.soglia });
            return s.aperto[s.turno] ? t('ramino.invitoAperto') : t('ramino.invitoPrepara', { soglia: s.regole.soglia });
        }
        function pianifica(azione, attesa = 900) {
            const corrente = versione;
            timer = setTimeout(() => { timer = null; dopoPannello(azione, () => corrente === versione); }, attesa);
        }
        async function prepara() {
            const corrente = versione, s = stato;
            occupato = true; coperto = due();
            if (s.fase === 'fineMano') { occupato = false; coperto = false; disegna(); scrivi(`${cronaca} ${testoFineMano()}${s.finita ? ` ${t('ramino.partitaFinita', { nome: nome(s.vincitore) })}` : ''}`.trim()); return; }
            const g = s.turno;
            if (umano(g)) {
                if (due()) {
                    inPassaggio = true; disegna();
                    await Giocatori.passaDispositivo(nome(g));
                    if (corrente !== versione) return;
                    inPassaggio = false;
                }
                vista = g; coperto = false; occupato = false; disegna();
                scrivi(`${cronaca} ${due() ? `${nome(g)}: ` : ''}${invito()}`.trim());
            } else {
                coperto = false; disegna(); scrivi(`${cronaca} ${t('ramino.staGiocando', { nome: nome(g) })}`.trim());
                pianifica(() => {
                    const azioni = R.turnoPC(stato);
                    const testi = [];
                    testi.push(t(azioni.includes('scarto') ? 'ramino.prendeScarto' : 'ramino.pescaDalTallone', { nome: nome(g), chi: nome(g) }));
                    if (azioni.includes('apre')) testi.push(t('ramino.apre', { nome: nome(g) }));
                    if (stato.ultimo?.tipo === 'scarta') testi.push(t('ramino.scartaCarta', { carta: C.nome(stato.ultimo.carta) }));
                    cronaca = testi.join(' ');
                    prepara();
                });
            }
        }
        function nuovaPartita() {
            if (inPassaggio) return;
            clearTimeout(timer); timer = null; versione++;
            stato = R.crea(variante); vista = 0; selezionate = new Set(); cronaca = '';
            prepara();
        }
        select.addEventListener('change', nuovaPartita);
        nuova.addEventListener('click', nuovaPartita);
        if (typeof Tavola !== 'undefined') Tavola.opzione({ chiave: 'giochi_js_carte_immagini', etichetta: t('carte.immaginiPiccole'),
            suCambio: v => { immagini = v; if (stato) disegna(); } });
        document.addEventListener('tavola:schermo', () => { if (stato) disegna(); });
        nomiPulsante.addEventListener('click', async () => { nomi = await Giocatori.chiediNomi(); disegna(); });
        nuovaPartita();
    }
    return { avvia };
})();
