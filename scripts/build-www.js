// Prepara la cartella www/ per l'app Android (Tappa 28, ADR 0013): una copia dei soli file che servono per giocare.
// Restano fuori la documentazione del progetto, i test, gli script e le cartelle di strumenti.
// Dalla Tappa 46 (ADR 0020) si copiano solo i file che git conosce (salvati, oppure nuovi ma non ignorati
// dal .gitignore) e mai quelli nascosti (nome che comincia con un punto, come .claude/ o .gitattributes):
// un file locale dimenticato nella cartella non finisce più nell'app.
// Uso: pnpm build (poi pnpm exec cap sync android)
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const radice = path.resolve(__dirname, '..');
const destinazione = path.join(radice, 'www');

// Cartelle e file della radice che non fanno parte dei giochi
const ESCLUSI = new Set([
    'node_modules', 'www', 'android',
    'PLAN', 'ADR', 'audit', 'scripts',
    'package.json', 'pnpm-lock.yaml', 'capacitor.config.json', 'README.md',
    'anteprima-componenti.html' // pagina di prova dei componenti, non un gioco
]);
// In tutte le cartelle: test, appunti in Markdown, file di sistema e file nascosti
const escluso = nome => /^test-.*\.js$/.test(nome) || nome.endsWith('.md') || nome === 'Thumbs.db' || nome.startsWith('.');

// Elenco dei file da git: --cached i file salvati, --others --exclude-standard quelli nuovi non ignorati
// (per esempio un'immagine appena aggiunta, prima del commit). -z separa i nomi con un carattere nullo.
function fileDiGit() {
    const risultato = spawnSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: radice, encoding: 'utf8' });
    if (risultato.error || risultato.status !== 0) {
        throw new Error(`impossibile leggere l'elenco dei file da git: ${risultato.error?.message || risultato.stderr}`);
    }
    const nuovi = spawnSync('git', ['ls-files', '-z', '--others', '--exclude-standard'], { cwd: radice, encoding: 'utf8' });
    return {
        tutti: risultato.stdout.split('\0').filter(Boolean),
        nonSalvati: new Set((nuovi.stdout || '').split('\0').filter(Boolean))
    };
}

// Un file va nell'app se la prima cartella non è esclusa e nessun pezzo del percorso è escluso
function daCopiare(relativo) {
    const pezzi = relativo.split('/');
    return !ESCLUSI.has(pezzi[0]) && !pezzi.some(escluso);
}

const { tutti, nonSalvati } = fileDiGit();
// Un file cancellato dal disco ma non ancora dal commit è ancora nell'elenco di git: si salta
const daMettere = [...new Set(tutti)].filter(daCopiare).filter(relativo => fs.existsSync(path.join(radice, relativo)));

fs.rmSync(destinazione, { recursive: true, force: true });
for (const relativo of daMettere) {
    const arrivo = path.join(destinazione, relativo);
    fs.mkdirSync(path.dirname(arrivo), { recursive: true });
    fs.copyFileSync(path.join(radice, relativo), arrivo);
}
if (!fs.existsSync(path.join(destinazione, 'index.html'))) throw new Error('www/index.html mancante');

// I file nuovi non ancora salvati in git vanno nell'app: si elencano, così si vede subito se ce n'è uno di troppo
const daControllare = daMettere.filter(relativo => nonSalvati.has(relativo));
if (daControllare.length) {
    console.log(`Attenzione: ${daControllare.length} file non ancora salvati in git copiati nell'app:`);
    for (const relativo of daControllare) console.log(`  ${relativo}`);
}
console.log(`www/ pronta: ${daMettere.length} file copiati.`);
