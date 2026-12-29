/* Bouwt dist/index.html: één zelfstandig bestand met alle CSS en JS ingevoegd.
   Gebruik:  node build.js

   Elke module is een map in src/ (bv. src/m2/) met één bestand per groep delen.
   Een module toevoegen: maak de map aan, zet ze in MODULES hieronder en in COURSE in src/core.js. */
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, 'src');
const MODULES = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'examen', 'sim'];
const GEDEELD = ['iconen', 'core', 'vast', 'hulp', 'les', 'riscv', 'programma', 'figuren', 'datapath', 'pipeline', 'cache', 'zoekbalk'];

const read = f => fs.readFileSync(path.join(SRC, f), 'utf8');

function moduleScript(dir) {
  const files = fs.readdirSync(path.join(SRC, dir)).filter(f => f.endsWith('.js')).sort();
  if (!files.length) throw new Error(`Map src/${dir} bevat geen .js-bestanden.`);
  return `(() => {\n${files.map(f => `/* ---- ${dir}/${f} ---- */\n` + read(path.join(dir, f))).join('\n')}\n})();`;
}

const js = [...GEDEELD.map(f => read(`${f}.js`)), ...MODULES.filter(d => fs.existsSync(path.join(SRC, d)) && fs.readdirSync(path.join(SRC, d)).length).map(moduleScript), 'App.init();'].join('\n\n');
if (js.includes('</script')) throw new Error('Een bronbestand bevat "</script": dat breekt de pagina.');

const html = read('shell.html').replace('/*STYLES*/', () => read('ontwerp.css') + read('styles.css') + read('vak.css')).replace('/*SCRIPTS*/', () => js);

fs.mkdirSync(path.join(__dirname, 'dist'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'dist', 'index.html'), html);
console.log(`dist/index.html geschreven (${(html.length / 1024).toFixed(0)} kB)`);
