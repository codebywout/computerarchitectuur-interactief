/* Examen · hulpjes voor de extra vragen */
const EIGEN = '<p>De opgaven en oplossingen zijn eigen werk van deze site, geen officiële examenvragen.</p>';
/* Vraag zoals op de slides: enkele versies van dezelfde functie. versies: [[code, juist?, uitleg]] */
const versies = (opgave, lijst, slot = '') => [
  `${opgave}${lijst.map(([c], i) => code(c, { titel: `Versie ${i + 1}` })).join('')}`,
  `${tabel(['Versie', '', 'Waarom'], lijst.map(([, ok, w], i) => [i + 1, ok ? '<span class="ja">juist</span>' : '<span class="nee">fout</span>', w]))}${slot}`];
/* Stellingen: [[stelling, juist?, uitleg]] */
const stellingen = (root, titel, lijst) => vragen(root, titel, lijst.map(([s, ok, w]) => [s, `<p><b>${ok ? 'Juist.' : 'Fout.'}</b> ${w}</p>`]), 'Zeg telkens of de stelling juist of fout is, en leg uit waarom.');
/* Voert code uit op RV32 of RV64 en geeft de machine terug */
const draai = (bron, start = {}, xlen = 32, max = 2000) => { const m = Riscv.machine(Riscv.assembleer(bron, xlen), start); while (!m.klaar && max--) m.stap(); return m; };
/* Pipeline-diagram uit echte code */
const pijpVan = (bron, forward = true) => Pijp.plan(Riscv.assembleer(bron, 32).instr, forward);
/* Toegangen als tabel, en de inhoud van de cache op het einde */
const toegangen = (cfg, adressen) => { const r = Cache.loop(cfg, adressen); return { r, mis: Cache.missen(r), tabel: tabel(['Adres', 'Block', cfg.ways > 1 ? 'Set' : 'Index', 'Tag', ''], r.map(s => [s.adres, s.blok, s.index, s.tag, s.raak ? '<span class="ja">hit</span>' : `<span class="nee">miss</span>${s.verdrongen ? `, block ${s.verdrongen.blok} weg` : ''}`]), { cls: 'smal' }), eind: Cache.tabelVan(cfg, r.at(-1).na) }; };
const bin = (v, n) => BigInt.asUintN(n, BigInt(v)).toString(2).padStart(n, '0');
const hexG = (v, n = 8) => `0x${BigInt.asUintN(n * 4, BigInt(v)).toString(16).toUpperCase().padStart(n, '0')}`;
/* Eén vraag van een proefexamen: de opgave zichtbaar, elke deelvraag uitklapbaar. delen: [[vraag, antwoord]] */
const examenvraag = (root, titel, opgave, delen) => vak(root, titel, `${opgave}${delen.map(([v, a]) => `<details><summary>${v}</summary><div class="antwoord">${a}</div></details>`).join('')}`);
/* Volledig proefexamen: vraag 1 haalt zijn definities uit BEGRIPPEN, maak() geeft de drie andere als [titel, opgave, delen] */
const proef = (nr, namen, hoofdstukken, maak) => deel(7, `proef${nr}`, `Proefexamen ${nr}`, {
  lead: `Vier vragen, zoals op het echte examen. Vraag 1 vraagt definities, en de andere gaan over ${hoofdstukken}.`,
  bron: 'Eigen proefexamen · opbouw volgens 06 Les 1, 1:30:20–1:43:50',
  bouw(root) {
    tekst(root, `<p>Leg je notities weg en schrijf alle antwoorden op papier. Je mag enkel de cheat sheets gebruiken${nr === 3 ? ', en de <a href="#m5-cpu">code van de single-cycle processor</a>' : ''}. Klap de oplossingen pas open als je de vier vragen hebt gemaakt.</p>${EIGEN}`);
    examenvraag(root, 'Vraag 1: definities', '<p>Geef van elk begrip een definitie in ongeveer zes regels.</p>', namen.map(n => { const b = BEGRIPPEN.find(x => x[1] === n); return [`<b>${n}</b>`, `<p>${b[2]} <a href="#m${b[0]}-${b[3]}">Lees meer</a></p>`]; }));
    maak().forEach(([titel, opgave, delen], i) => examenvraag(root, `Vraag ${i + 2}: ${titel}`, opgave, delen));
  },
});
