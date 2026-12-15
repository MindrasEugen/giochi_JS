ArcadePagina.avvia({
    chiave: 'ping_pong', larghezza: PingPong.LARGHEZZA, altezza: PingPong.ALTEZZA,
    istruzioni: Lingua.t('ping_pong.istruzioni'), // testi in ping_pong/testi.js (Tappa 42)
    istruzioniGesti: Lingua.t('ping_pong.istruzioniGesti'),
    tasti: ['ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'],
    // Sul telefono il campo si gira (Tappa 29.2): la tua racchetta in basso, quella dell'avversario in alto.
    // La logica resta 720 × 440; js/arcade-pagina.js ruota il disegno e i tocchi.
    forma: ({ telefono }) => telefono ? { larghezza: PingPong.ALTEZZA, altezza: PingPong.LARGHEZZA, girato: true } : null,
    crea: (due, forma) => ({ ...PingPong.crea(due), girato: !!forma?.girato }),
    passo(s, dt, tasti, due) {
        const asse = (su, giu) => Number(tasti.has(giu)) - Number(tasti.has(su));
        PingPong.passo(s, dt, due ? [asse('KeyW', 'KeyS'), asse('ArrowUp', 'ArrowDown')] : [asse('ArrowUp', 'ArrowDown') || asse('KeyW', 'KeyS'), 0]);
    },
    dati(s, due, nome) { return { etichetta1: nome(0), punti1: s.punti[0], etichetta2: nome(1), punti2: s.punti[1], fase: Lingua.t('ping_pong.fase') }; },
    punti: s => s.punti[0],
    esito: (s, due, nome) => Lingua.t('arcade.vincePunteggio', { nome: nome(s.punti[0] >= 7 ? 0 : 1), a: s.punti[0], b: s.punti[1] }),
    // Gesto: la racchetta segue il dito; in due ognuno muove la racchetta della sua metà
    gesti: { trascina(s, p, due, lato) { s.racchette[due ? lato : 0] = Math.max(0, Math.min(PingPong.ALTEZZA - PingPong.RACCHETTA, p.y - PingPong.RACCHETTA / 2)); } },
    disegna(ctx, s, c) {
        ctx.strokeStyle = c.primarioChiaro; ctx.lineWidth = 3; ctx.setLineDash([10, 12]);
        ctx.beginPath(); ctx.moveTo(360, 0); ctx.lineTo(360, 440); ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(360, 220, 65, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = c.superficie; ctx.fillRect(28, s.racchette[0], 14, PingPong.RACCHETTA);
        ctx.fillStyle = c.accento; ctx.fillRect(678, s.racchette[1], 14, PingPong.RACCHETTA);
        ctx.fillStyle = c.superficie; ctx.beginPath(); ctx.arc(s.palla.x, s.palla.y, PingPong.RAGGIO, 0, Math.PI * 2); ctx.fill();
        if (s.attesa > 0) {
            ctx.font = '600 22px system-ui'; ctx.textAlign = 'center'; ctx.fillStyle = c.accento;
            if (!s.girato) ctx.fillText(Lingua.t('ping_pong.servizio'), 360, 320);
            // Nel campo girato il testo si ruota al contrario per restare dritto, sopra la palla
            else { ctx.save(); ctx.translate(450, 220); ctx.rotate(Math.PI / 2); ctx.fillText(Lingua.t('ping_pong.servizio'), 0, 0); ctx.restore(); }
        }
    }
});
