const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const eventi = new Map();
let prossimo, aggiornamenti = 0, disegni = 0;
const contesto = vm.createContext({
    document: { hidden: false, addEventListener: (k, f) => eventi.set(k, f), removeEventListener: k => eventi.delete(k) },
    requestAnimationFrame: f => { prossimo = f; }
});
vm.runInContext(fs.readFileSync(require.resolve('./arcade'), 'utf8'), contesto);
contesto.aggiorna = () => { aggiornamenti++; if (aggiornamenti === 1) vm.runInContext('ciclo.pausa()', contesto); };
contesto.disegna = () => { disegni++; };
vm.runInContext('const ciclo = Arcade.avvia({ aggiorna, disegna });', contesto);
prossimo(0); prossimo(200);
assert.equal(aggiornamenti, 1, 'pausa richiesta dentro aggiorna interrompe i sottopassi');
vm.runInContext('ciclo.riprendi()', contesto);
prossimo(10000);
assert.equal(aggiornamenti, 1, 'riprendere non recupera il tempo della pausa');
prossimo(10020); assert.equal(aggiornamenti, 2);
vm.runInContext('document.hidden = true', contesto); eventi.get('visibilitychange')();
prossimo(10040); assert.equal(aggiornamenti, 2);
const prima = disegni; vm.runInContext('ciclo.ferma()', contesto); prossimo(10060);
assert.equal(disegni, prima); assert.equal(eventi.has('visibilitychange'), false);
console.log('OK Arcade: pausa durante aggiornamento, ripresa senza recupero, scheda nascosta e arresto');

// Tappa 46: in pausa si disegna una volta sola (dopo pausa() o ridisegna()), in gioco a ogni fotogramma
{
    let disegniPausa = 0, prossimo2;
    const c = vm.createContext({
        document: { hidden: false, addEventListener: () => {}, removeEventListener: () => {} },
        requestAnimationFrame: f => { prossimo2 = f; }
    });
    vm.runInContext(fs.readFileSync(require.resolve('./arcade'), 'utf8'), c);
    c.aggiorna = () => {}; c.disegna = () => { disegniPausa++; };
    vm.runInContext('const ciclo = Arcade.avvia({ aggiorna, disegna }); ciclo.pausa();', c);
    for (let t = 0; t <= 1000; t += 16) prossimo2(t);
    assert.equal(disegniPausa, 1, 'in pausa: un solo disegno');
    vm.runInContext('ciclo.ridisegna()', c); prossimo2(1016); prossimo2(1032);
    assert.equal(disegniPausa, 2, 'ridisegna(): un disegno in più');
    vm.runInContext('ciclo.riprendi()', c); prossimo2(1048); prossimo2(1064); prossimo2(1080);
    assert.equal(disegniPausa, 5, 'in gioco: un disegno per fotogramma');
    vm.runInContext('ciclo.pausa()', c); prossimo2(1096); prossimo2(1112);
    assert.equal(disegniPausa, 6, 'la pausa mostra subito l\'ultimo stato, poi basta');
    console.log('OK Arcade: in pausa il campo si disegna una volta sola');
}
