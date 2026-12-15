// Pagina della Guerra: un pulsante per battaglia, oppure gioco automatico fino alla fine.
(() => {
    const G = Guerra;
    const select = document.querySelector('#modalitaGioco');
    const nomiPulsante = document.querySelector('#nomiGiocatori');
    const gira = document.querySelector('#gira');
    const automatico = document.querySelector('#automatico');
    const nuova = document.querySelector('#nuovaPartita');
    const messaggi = document.querySelector('#messaggi');
    let stato, timer = null, nomi = Giocatori.leggiNomi();
    const due = () => select.value === 'due';
    const t = (chiave, valori) => Lingua.t(`guerra.${chiave}`, valori); // testi in guerra/testi.js (Tappa 40)
    const nome = g => due() ? nomi[g] : Lingua.t(g === 0 ? 'giocatori.tu' : 'giocatori.computer');
    function disegna() {
        const s = stato;
        for (const g of [0, 1]) {
            document.querySelector(`#nomeP${g}`).textContent = nome(g);
            document.querySelector(`#puntiP${g}`).textContent = s.mazzi[g].length;
            document.querySelector(`#titolo${g}`).textContent = nome(g);
            const zona = document.querySelector(`#carte${g}`); zona.textContent = '';
            // Le carte scoperte dell'ultima battaglia (più di una se c'è stata guerra)
            (s.ultimo?.scontri || []).forEach(scontro => zona.appendChild(Carte.crea(scontro[g])));
            if (!s.ultimo) zona.appendChild(Carte.crea({ tipo: 'francese' }, { coperta: true }));
        }
        document.querySelector('#tipoPunti').textContent = t('tipoPunti', { n: s.battaglie, limite: G.LIMITE });
        gira.disabled = s.finita || timer !== null;
        automatico.textContent = t(timer !== null ? 'ferma' : 'automatico');
        automatico.disabled = s.finita;
        nomiPulsante.hidden = !due();
        const risultati = document.querySelector('#risultati');
        risultati.hidden = !s.finita; risultati.textContent = '';
        if (s.finita) {
            const h = document.createElement('h2'); h.textContent = t('fine');
            const p = document.createElement('p');
            p.textContent = Lingua.plurale(s.battaglie, 'guerra.riepilogo', { nome0: nome(0), c0: s.mazzi[0].length, nome1: nome(1), c1: s.mazzi[1].length });
            risultati.append(h, p);
        }
    }
    function racconta() {
        const s = stato, u = s.ultimo;
        if (!u) return t('inizio');
        const [a, b] = u.scontri.at(-1).map(c => Mazzo.nome(c));
        let testo = Lingua.plurale(u.prese, 'guerra.battaglia', { a, b, nome: nome(u.vincitore) });
        if (u.guerre) testo = `${u.guerre > 1 ? t('guerre', { n: u.guerre }) : t('guerra')} ${testo}`;
        if (s.finita) testo += ` ${s.vincitore === null ? t('pareggio') : t('vince', { nome: nome(s.vincitore) })}`;
        return testo;
    }
    function battaglia() { G.gira(stato); if (stato.finita) ferma(); disegna(); messaggi.textContent = racconta(); }
    function ferma() { clearInterval(timer); timer = null; }
    function nuovaPartita() { ferma(); stato = G.crea(); disegna(); messaggi.textContent = racconta(); }
    gira.addEventListener('click', battaglia);
    automatico.addEventListener('click', () => {
        if (timer !== null) { ferma(); disegna(); return; }
        timer = setInterval(battaglia, 120); disegna();
    });
    // Aprendo il pannello (js/tavola.js) il gioco automatico si ferma
    document.addEventListener('tavola:aperta', () => { if (timer !== null) { ferma(); disegna(); } });
    select.addEventListener('change', nuovaPartita);
    nuova.addEventListener('click', nuovaPartita);
    nomiPulsante.addEventListener('click', async () => { nomi = await Giocatori.chiediNomi(); disegna(); messaggi.textContent = racconta(); });
    nuovaPartita();
})();
