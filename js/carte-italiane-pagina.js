// Tavolo condiviso dei giochi con il mazzo italiano: turni PC, scelta delle prese, mosse senza carta (asta, seme)
// e passaggio delle mani coperte. Da 2 a 5 posti; a 4 si gioca in coppie (0+2 contro 1+3).
// Opzioni di config (tutte facoltative tranne motore):
//   briscola / giro: le carte si giocano a giro e la presa si raccoglie (Briscola, Tressette, Briscola chiamata)
//   ruba: punteggio in carte (Rubamazzetto) · crea(modalita): crea lo stato secondo la modalità scelta
//   tabellone, info, descrivi, descriviInizio, descriviRaccolta, righeFinali, messaggioFinale: testi propri del gioco
const CarteItalianePagina = (() => {
    function avvia(config) {
        const motore = config.motore;
        const aGiro = Boolean(config.briscola || config.giro);
        const select = document.querySelector('#modalitaGioco');
        const nomiPulsante = document.querySelector('#nomiGiocatori');
        const nuova = document.querySelector('#nuovaPartita');
        const continua = document.querySelector('#continua');
        const mano = document.querySelector('#mano');
        const tavolo = document.querySelector('#carteTavolo');
        const opzioni = document.querySelector('#opzioniPresa');
        const messaggi = document.querySelector('#messaggi');
        let stato, timer, versione = 0, occupato = true, coperto = true, inPassaggio = false, selezionata = null, cronaca = '', ultimaVista = 0;
        let nomi = Giocatori.leggiNomi();
        const due = () => select.value === 'due';
        const posti = () => stato.mani.length;
        // Testi nella lingua scelta (js/testi-carte.js, Tappa 37)
        const t = (chiave, valori) => Lingua.t(chiave, valori);
        const tu = () => t('giocatori.tu');
        function nome(i) {
            if (posti() === 5) return i === 0 ? tu() : t('italiane.pc', { n: i });
            if (posti() === 4) return due() ? [nomi[0], nomi[1], t('italiane.compagnoPCdi', { nome: nomi[0] }), t('italiane.compagnoPCdi', { nome: nomi[1] })][i]
                : [tu(), t('italiane.avversarioPC', { n: 1 }), t('italiane.compagnoPC'), t('italiane.avversarioPC', { n: 2 })][i];
            return due() ? nomi[i] : [tu(), t('giocatori.computer')][i];
        }
        // Nome di una squadra (a 2 posti coincide con il giocatore)
        function etichetta(i) {
            if (posti() === 4) return due() ? t('italiane.squadraConPC', { nome: nomi[i] }) : t(i === 0 ? 'italiane.tuConCompagno' : 'italiane.avversariPC');
            return nome(i);
        }
        const umani = () => due() ? [0, 1] : [0];
        const umano = () => umani().includes(stato.turno);
        // Mano mostrata: quella di chi gioca, se è una persona; durante i turni PC resta l'ultima persona che ha giocato
        const vista = () => umano() ? stato.turno : ultimaVista;
        const aiuti = { nome, etichetta, due };
        function scrivi(testo) { messaggi.textContent = testo; }
        // Con il pannello della tavola aperto (js/tavola.js) i PC aspettano
        // Mentre il pannello del telefono è aperto i PC aspettano; valida() annulla l'attesa se la partita è cambiata
        const dopoPannello = (fn, valida) => (typeof Tavola !== 'undefined' ? Tavola.dopoPannello(fn, valida) : valida() && fn());
        // Colonne per mano e tavolo sul telefono: fino a 5 carte su una riga, oltre su due righe
        const colonne = n => String(n <= 5 ? Math.max(n, 1) : Math.ceil(n / 2));
        function etichettaMossa(m) { return (config.etichettaMossa || motore.etichettaMossa)(stato, m); }
        function disegna() {
            const risultati = motore.risultato(stato);
            const tabellone = config.tabellone?.(stato, risultati, aiuti);
            for (let i = 0; i < 2; i++) {
                document.querySelector(`#nomeP${i}`).textContent = tabellone ? tabellone.voci[i].nome : etichetta(i);
                document.querySelector(`#puntiP${i}`).textContent = tabellone ? tabellone.voci[i].valore
                    : config.briscola || stato.finita ? risultati.punti[i] : stato.catturate[i].length;
            }
            document.querySelector('#tipoPunti').textContent = tabellone ? tabellone.tipo
                : t(config.briscola ? 'italiane.puntiPrese' : stato.finita ? (config.ruba ? 'italiane.carteRaccolte' : 'italiane.puntiSmazzata') : 'italiane.provvisorio');
            document.querySelector('#rimaste').textContent = stato.mazzo.length;
            document.querySelector('#titoloMano').textContent = coperto ? t('carte.manoCoperta') : due() ? t('carte.manoDi', { nome: nome(vista()) }) : t('carte.tuaMano');
            const avversari = document.querySelector('#avversari'); avversari.textContent = '';
            stato.mani.forEach((carte, i) => {
                if (i === vista()) return;
                const zona = document.createElement('div'); zona.className = 'avversario-carte';
                // Sul telefono si vede un solo dorso con nome e numero di carte; il bordo indica chi sta giocando
                if (i === stato.turno && !stato.finita && !stato.presaCompleta) zona.classList.add('avversario-carte--turno');
                const titolo = document.createElement('span'); titolo.textContent = Lingua.plurale(carte.length, 'italiane.pagina.avversarioCarte', { nome: nome(i) });
                zona.appendChild(titolo);
                carte.forEach(c => zona.appendChild(Carte.crea(c, { coperta: true })));
                avversari.appendChild(zona);
            });
            const legali = stato.finita ? [] : motore.mosseLegali(stato);
            const giocabili = new Set(legali.map(m => m.carta).filter(c => c !== undefined));
            mano.textContent = '';
            mano.style.setProperty('--colonne', colonne(stato.mani[vista()].length));
            stato.mani[vista()].forEach((carta, i) => {
                const bottone = document.createElement('button'); bottone.type = 'button'; bottone.className = 'carta-pulsante';
                const immagine = Carte.crea(carta, { coperta: coperto });
                if (i === selezionata) immagine.classList.add('carta--selezionata');
                bottone.appendChild(immagine);
                bottone.disabled = occupato || coperto || stato.finita || !umano() || !giocabili.has(i);
                bottone.setAttribute('aria-label', coperto ? t('carta.coperta') : t('italiane.giocaCarta', { carta: Mazzo.nome(carta) }));
                bottone.setAttribute('aria-pressed', String(i === selezionata));
                bottone.addEventListener('click', () => scegli(i)); mano.appendChild(bottone);
            });
            tavolo.textContent = '';
            tavolo.style.setProperty('--colonne', colonne(stato.tavolo.length));
            if (aGiro) {
                stato.tavolo.forEach(p => {
                    const figura = document.createElement('figure'), didascalia = document.createElement('figcaption');
                    didascalia.textContent = nome(p.giocatore); figura.append(Carte.crea(p.carta), didascalia); tavolo.appendChild(figura);
                });
            } else stato.tavolo.forEach(c => tavolo.appendChild(Carte.crea(c)));
            document.querySelector('#tavoloVuoto').hidden = stato.tavolo.length > 0;
            const riquadro = document.querySelector('#briscola'); riquadro.textContent = '';
            const info = config.info ? config.info(stato, aiuti)
                : config.briscola ? { testo: t(stato.mazzo.length ? 'italiane.briscola' : 'italiane.briscolaEsaurito', { seme: t(`carta.seme.${stato.briscola.seme}`) }), carta: stato.mazzo.length ? stato.briscola : null } : null;
            riquadro.hidden = !info;
            if (info) {
                const testo = document.createElement('p'); testo.textContent = info.testo; riquadro.appendChild(testo);
                if (info.carta) riquadro.appendChild(Carte.crea(info.carta));
            }
            const pile = document.querySelector('#mazzetti'); pile.textContent = '';
            stato.catturate.forEach((carte, i) => {
                const zona = document.createElement('div'); zona.className = 'mazzetto-carte';
                const chi = stato.catturate.length === posti() ? nome(i) : etichetta(i);
                const titolo = document.createElement('p'); titolo.textContent = Lingua.plurale(carte.length, 'italiane.mazzetto', { chi }) + (stato.scope ? ` · ${Lingua.plurale(stato.scope[i], 'italiane.scope')}` : '');
                zona.appendChild(titolo);
                if (carte.length) zona.appendChild(Carte.crea(carte.at(-1), { coperta: !config.ruba }));
                pile.appendChild(zona);
            });
            opzioni.textContent = '';
            const attivo = !occupato && !coperto && umano();
            const bottoneOpzione = (testo, azione) => {
                const bottone = document.createElement('button'); bottone.type = 'button'; bottone.className = 'pulsante pulsante--secondario scelta-presa';
                bottone.textContent = testo; bottone.addEventListener('click', azione); opzioni.appendChild(bottone);
            };
            if (selezionata !== null && attivo) {
                legali.filter(m => m.carta === selezionata).forEach(m => bottoneOpzione(
                    m.ruba !== undefined ? Lingua.plurale(stato.catturate[m.ruba].length, 'italiane.ruba', { nome: nome(m.ruba) })
                        : m.presa.length ? t('italiane.prendi', { carte: m.presa.map(i => Mazzo.nome(stato.tavolo[i])).join(' + ') }) : t('italiane.posa'),
                    () => { if (!occupato && !coperto) applica(m); }));
            } else if (attivo && legali.length && !giocabili.size) {
                // Mosse senza carta: asta, scelta del seme
                legali.forEach(m => bottoneOpzione(etichettaMossa(m), () => { if (!occupato && !coperto) applica(m); }));
            }
            // Molte opzioni (l'asta): il CSS le dispone su più colonne
            opzioni.classList.toggle('opzioni-prese--molte', opzioni.children.length > 4);
            document.querySelector('#annullaScelta').hidden = selezionata === null;
            continua.hidden = !stato.presaCompleta || stato.finita;
            nuova.disabled = inPassaggio; select.disabled = inPassaggio; nomiPulsante.disabled = occupato || inPassaggio;
            const dettagli = document.querySelector('#risultati'); dettagli.textContent = ''; dettagli.hidden = !stato.finita;
            if (stato.finita) {
                const titolo = document.createElement('h2'); titolo.textContent = t('italiane.conteggioFinale'); dettagli.appendChild(titolo);
                const elenco = document.createElement('ul');
                const righe = config.righeFinali ? config.righeFinali(stato, risultati, aiuti) : [0, 1].map(i => {
                    let testo = Lingua.plurale(risultati.punti[i], config.ruba ? 'italiane.rigaCarte' : 'italiane.rigaPunti', { chi: etichetta(i) });
                    if (!config.briscola && !config.ruba) {
                        const d = risultati.dettaglio[i], valori = risultati.dati[i];
                        testo += t('italiane.dettaglio', { scope: d.scope, carte: d.carte, valoreCarte: valori.carte, denari: d.denari,
                            valoreDenari: valori.denari, settebello: d.settebello, primiera: d.primiera, valorePrimiera: valori.primiera });
                        if (stato.variante === 'scopone') testo += t('italiane.napola', { n: d.napola });
                        if (stato.variante === 'cirulla') testo += t('italiane.grandePiccola', { grande: d.grande, piccola: d.piccola });
                        testo += '.';
                    }
                    return testo;
                });
                righe.forEach(testo => { const riga = document.createElement('li'); riga.textContent = testo; elenco.appendChild(riga); });
                dettagli.appendChild(elenco);
            }
        }
        function scegli(indice) {
            if (occupato || coperto || !umano() || stato.finita) return;
            const mosse = motore.mosseLegali(stato).filter(m => m.carta === indice);
            if (mosse.length === 1) { applica(mosse[0]); return; }
            if (!mosse.length) return;
            selezionata = indice; disegna(); scrivi(t('italiane.piuPrese'));
            opzioni.querySelector('button')?.focus();
        }
        function applica(mossa) {
            if (!mossa) return;
            const io = stato.turno, carta = mossa.carta !== undefined ? stato.mani[io][mossa.carta] : null;
            const testoMossa = carta ? '' : etichettaMossa(mossa);
            if (!motore.gioca(stato, mossa)) return;
            cronaca = carta ? t('italiane.giocaLaCarta', { nome: nome(io), carta: Mazzo.nome(carta) }) : t('italiane.mossa', { nome: nome(io), mossa: testoMossa });
            if (carta && !aGiro) {
                if (stato.ultimo.ruba) cronaca += ` ${t('italiane.mazzettoRubato')}`;
                else if (stato.ultimo.scopa) cronaca += ` ${t('italiane.scopa')}`;
                else if (stato.ultimo.prese.length) cronaca += ` ${Lingua.plurale(stato.ultimo.prese.length, 'italiane.prendeDalTavolo')}`;
                else cronaca += ` ${t('italiane.restaSulTavolo')}`;
            }
            const extra = config.descrivi?.(stato, aiuti);
            if (extra) cronaca += ` ${extra}`;
            preparaTurno();
        }
        function pianifica(azione, attesa = 650) {
            const corrente = versione;
            timer = setTimeout(() => { timer = null; dopoPannello(azione, () => corrente === versione); }, attesa);
        }
        async function preparaTurno() {
            const corrente = versione;
            occupato = true; coperto = due(); selezionata = null;
            if (stato.finita) {
                coperto = true; disegna();
                const risultato = motore.risultato(stato);
                scrivi(config.messaggioFinale ? config.messaggioFinale(stato, risultato, aiuti)
                    : risultato.vincitore === null ? t('italiane.pareggio')
                        : Lingua.plurale(risultato.punti[risultato.vincitore], config.ruba ? 'italiane.vinceCarte' : 'italiane.vincePunti', { chi: etichetta(risultato.vincitore) }));
                return;
            }
            if (stato.presaCompleta) {
                const vince = motore.vincitorePresa(stato.tavolo, stato.briscola?.seme);
                continua.textContent = t('italiane.raccoglie', { nome: nome(vince) });
                scrivi(`${cronaca} ${t('italiane.presaA', { nome: nome(vince) })}`); disegna();
                if (!due()) pianifica(raccogli, 1100);
                return;
            }
            disegna();
            if (due() && umano()) {
                inPassaggio = true; disegna();
                await Giocatori.passaDispositivo(nome(stato.turno));
                if (corrente !== versione) return;
                ultimaVista = stato.turno;
                inPassaggio = false; coperto = false; occupato = false; disegna();
                scrivi(`${cronaca} ${t('italiane.toccaA', { nome: nome(stato.turno) })}`);
            } else if (umano()) {
                ultimaVista = stato.turno;
                coperto = false; occupato = false; disegna(); scrivi(`${cronaca} ${config.invito?.(stato, aiuti) || t('italiane.scegliCarta')}`);
            } else {
                // Turno di un PC: in due la mano dell'ultima persona resta coperta
                coperto = due(); disegna(); scrivi(`${cronaca} ${t('italiane.staScegliendo', { nome: nome(stato.turno) })}`);
                pianifica(() => applica(motore.mossaPC(stato)));
            }
        }
        function raccogli() {
            clearTimeout(timer); timer = null;
            if (!motore.raccogli?.(stato)) return;
            cronaca = config.descriviRaccolta ? config.descriviRaccolta(stato, aiuti) : Lingua.plurale(stato.ultimo.punti, 'italiane.raccogliePunti', { nome: nome(stato.ultimo.giocatore) });
            preparaTurno();
        }
        function nuovaPartita() {
            if (inPassaggio) return;
            clearTimeout(timer); timer = null; versione++; ultimaVista = 0;
            stato = config.crea ? config.crea(select.value) : config.briscola ? motore.crea(select.value === 'quattro' ? 4 : 2) : motore.crea();
            cronaca = config.descriviInizio?.(stato, aiuti) || ''; preparaTurno();
        }
        nuova.addEventListener('click', nuovaPartita);
        continua.addEventListener('click', raccogli);
        document.querySelector('#annullaScelta').addEventListener('click', () => { selezionata = null; disegna(); scrivi(t('italiane.scegliCarta')); });
        Giocatori.collegaBarra({ select, pulsanteNomi: nomiPulsante, suCambioModalita: nuovaPartita,
            suCambioNomi: nuovi => { nomi = nuovi; disegna(); scrivi(t('italiane.toccaA', { nome: nome(stato.turno) })); } });
        nuovaPartita();
    }
    return { avvia };
})();
