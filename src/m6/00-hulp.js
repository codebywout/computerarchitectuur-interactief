/* Module 6 · vaste figuren en berekeningen over caches */
const bin6 = (v, n) => n ? v.toString(2).padStart(n, '0') : '';
const circuit = (b, h, aria, inhoud) => tekening(b, h, aria, inhoud).replace('beeld teken', 'beeld teken circuit');
const uitkomst = s => s.raak ? '<b class="ja">hit</b>' : 'miss';
const getal = v => duizend(String(v));

/* ---- Een lus over een array: welke adressen spreekt de processor aan? ---- */
const LUS = { code: 1000, data: 2000, instr: ['lw   t0, 0(a0)', 'add  a1, a1, t0', 'addi a0, a0, 4', 'blt  a0, a2, lus'] };
/* Een punt per toegang: tijd naar rechts, adres naar boven */
function toegangfiguur(rondes = 4) {
  const X = 58, W = 17, H = 17, n = LUS.instr.length, rij = { data: i => 26 + (rondes - 1 - i) * H, code: i => 26 + rondes * H + 16 + (n - 1 - i) * H }; let s = '', t = 0;
  for (let i = 0; i < rondes; i++) s += label(52, rij.data(i) + 6, LUS.data + 4 * i, 'rechts mini c');
  for (let i = 0; i < n; i++) s += label(52, rij.code(i) + 6, LUS.code + 4 * i, 'rechts mini c');
  const punt = (y, k) => { s += `<rect class="${k}" x="${X + t * W}" y="${y}" width="12" height="12" rx="2"/>`; t++; }, onder = rij.code(0) + 16;
  for (let r = 0; r < rondes; r++) {
    s += label(X + (r + .5) * (n + 1) * W - 2, 10, `ronde ${r + 1}`, 'as') + (r ? `<path class="stip" d="M${X + r * (n + 1) * W - 2.5} 20V${onder}"/>` : '');
    for (let i = 0; i < n; i++) { punt(rij.code(i), 'blauw'); if (!i) punt(rij.data(r), 'vol'); }
  }
  return tekening(410, onder + 26, `De adressen van ${rondes} rondes. De instructies komen telkens van dezelfde vier adressen, de data telkens van het volgende adres.`, s + pijl([[X, onder + 6], [X + t * W, onder + 6]]) + label(X + t * W / 2, onder + 19, 'tijd', 'as'));
}
/* Processor, cache en hoofdgeheugen. De blauwe vakjes zijn de blocks die nu in gebruik zijn. */
function cachefiguur() {
  const U = 18, nu = [9, 10, 15, 16], vak = (x, y, k) => `<rect class="${k}" x="${x}" y="${y}" width="${U}" height="${U}"/>`;
  return tekening(420, 172, 'De processor vraagt data aan de cache. De cache bevat een kopie van vier blocks uit het hoofdgeheugen.', doos(4, 46, 84, 60, 'processor')
    + nu.map((_, i) => vak(178 + i % 2 * U, 58 + (i > 1) * U, 'blauw')).join('') + label(196, 24, 'cache', 'vet') + label(196, 112, 'klein, snel', 'as')
    + Array.from({ length: 36 }, (_, i) => vak(306 + i % 6 * U, 22 + Math.floor(i / 6) * U, nu.includes(i) ? 'blauw' : '')).join('') + label(360, 10, 'hoofdgeheugen', 'vet') + label(360, 146, 'groot, traag', 'as')
    + pijl([[92, 76], [172, 76]]) + label(132, 62, 'elke keer', 'as') + pijl([[220, 76], [300, 76]]) + label(260, 62, 'bij een miss', 'as'));
}
/* De niveaus van een computer, van klein naar groot */
function niveaufiguur() {
  const N = ['registers', 'cache', 'hoofdgeheugen', 'SSD of schijf'], O = ['', 'SRAM', 'DRAM', 'flash of magnetisch'];
  return tekening(420, 206, 'Van boven naar onder: registers, cache, hoofdgeheugen, en SSD of schijf. Elk niveau is groter en trager dan het vorige.', N.map((n, i) => { const w = 90 + i * 52; return doos(210 - w / 2, 6 + i * 50, w, 42, n, i === 1 ? 'blauw' : '', O[i]); }).join('')
    + pijl([[40, 196], [40, 26]]) + label(40, 10, 'sneller', 'as') + pijl([[380, 10], [380, 180]]) + label(380, 196, 'groter', 'as'));
}
/* De words van het geheugen in rijen van 8: de kolom is de plaats in de cache, de rij is de tag */
function plaatsfiguur(word = 22) {
  const X = 52, Y = 98, W = 45, H = 28, k = word % 8;
  return tekening(420, 222, `Een cache met 8 plaatsen boven 32 words. Word ${word} staat in kolom ${k} en hoort dus op plaats ${k}.`, label(44, 38, 'cache', 'rechts as') + Array.from({ length: 8 }, (_, i) => label(X + (i + .5) * W, 10, bin6(i, 3), `c as ${i === k ? 'b' : ''}`) + doos(X + i * W, 22, W, H, i === k ? `${word}` : '', i === k ? 'blauw' : '')).join('')
    + pijl([[X + (k + .5) * W, Y - 6], [X + (k + .5) * W, 54]], 'b') + label(44, 78, 'words', 'rechts as')
    + Array.from({ length: 32 }, (_, i) => doos(X + i % 8 * W, Y + Math.floor(i / 8) * H, W, H, `${i}`, i % 8 === k ? 'blauw' : '', '', i === word ? 'vet' : '')).join('') + [0, 1, 2, 3].map(i => label(44, Y + (i + .5) * H, bin6(i, 2), `rechts c as ${i === Math.floor(word / 8) ? 'b' : ''}`)).join(''));
}
/* Een adres in stukken. stukken: [[naam, aantal bits, klasse, inhoud]] */
function adresfiguur(stukken, aria) {
  const w = stukken.map(s => 40 + s[1] * 9.2), f = 410 / w.reduce((a, b) => a + b); let x = 5;
  return tekening(420, 70, aria, stukken.map(([n, b, k, t], i) => { const q = w[i] * f, r = label(x + q / 2, 10, n, 'vet') + doos(x, 20, q, 28, t, k, '', 'c as') + label(x + q / 2, 60, `${b} bits`, 'as'); x += q; return r; }).join(''));
}
/* Hoe een direct-mapped cache leest */
const leesfiguur = () => circuit(420, 274, 'De index kiest een rij. De tag uit die rij wordt vergeleken met de tag van het adres. Is ze gelijk en is de valid bit 1, dan is het een hit.', doos(100, 4, 130, 26, 'tag (20)') + doos(230, 4, 110, 26, 'index (10)', 'blauw') + doos(340, 4, 46, 26, '2', '', '', 'as')
  + label(145, 78, 'V', 'as') + label(204, 78, 'tag', 'as') + label(318, 78, 'data', 'as') + [0, 1, 2, 3].map(i => [[130, 30], [160, 88], [248, 140]].map(([x, w]) => `<rect class="${i === 2 ? 'blauw' : ''}" x="${x}" y="${88 + i * 22}" width="${w}" height="22"/>`).join('')).join('')
  + pijl([[285, 30], [285, 60], [110, 60], [110, 143], [128, 143]], 'b') + pijl([[165, 30], [165, 46], [50, 46], [50, 212], [184, 212]]) + pijl([[204, 176], [204, 196]]) + `<rect x="186" y="198" width="36" height="26" rx="3"/>` + label(204, 211, '=', 'vet')
  + draad('M204 224V242H254') + draad('M145 176V260H254') + poort('AND', 250, 251) + label(308, 251, 'hit', 'links vet') + pijl([[318, 176], [318, 204]]) + label(318, 216, 'data', 'vet'));
/* Hetzelfde voor twee ways */
const waysfiguur = () => circuit(420, 252, 'De index kiest dezelfde rij in beide ways. Van elke way worden valid bit en tag gecontroleerd. De data van de way die klopt, gaat naar buiten.', doos(80, 4, 150, 26, 'tag (21)') + doos(230, 4, 100, 26, 'index (9)', 'blauw') + doos(330, 4, 46, 26, '2', '', '', 'as')
  + [0, 1].map(w => { const x = 62 + w * 186; return label(x + 80, 66, `way ${w}`, 'as') + [0, 1, 2].map(i => [[0, 24, 'V'], [24, 60, 'tag'], [84, 76, 'data']].map(([d, b, t]) => `<rect class="${i === 1 ? 'blauw' : ''}" x="${x + d}" y="${76 + i * 22}" width="${b}" height="22"/>${i === 1 ? label(x + d + b / 2, 109, t, 'as') : ''}`).join('')).join('')
    + pijl([[x + 42, 142], [x + 42, 162]]) + doos(x, 164, 84, 26, 'klopt?') + pijl([[x + 42, 190], [x + 42, 210]]) + pijl([[x + 122, 142], [x + 122, 210]]); }).join('')
  + pijl([[46, 48], [46, 109], [60, 109]], 'b') + pijl([[234, 48], [234, 109], [246, 109]], 'b') + `<path class="b" d="M280 30V48H46"/>`
  + doos(62, 212, 346, 30, 'neem de data van de way die klopt', 'blauw'));
/* 16 words na elkaar lezen, met steeds grotere blocks. Een blauw vakje is een hit. */
function blockfiguur(maten = [1, 2, 4, 8]) {
  const X = 70, U = 18, r = maten.map(w => Cache.loop({ sets: 16 / w, ways: 1, woorden: w }, Array.from({ length: 16 }, (_, i) => i * 4), true));
  return tekening(420, maten.length * 32 + 30, `Aantal misses bij 16 words na elkaar: ${maten.map((w, i) => `${Cache.missen(r[i])} met blocks van ${w}`).join(', ')}.`, label(X - 10, 10, 'block', 'rechts as') + label(X + 8 * U, 10, 'word 0 tot 15', 'as') + label(382, 10, 'misses', 'as')
    + maten.map((w, i) => { const y = 24 + i * 32; return label(X - 10, y + 10, w === 1 ? '1 word' : `${w} words`, 'rechts as') + r[i].map((s, k) => `<rect class="${s.raak ? 'blauw' : 'vol'}" x="${X + k * U}" y="${y}" width="${U - 3}" height="20" rx="2"/>${s.raak ? '' : label(X + k * U + 7.5, y + 10.5, '×', 'as')}`).join('') + label(382, y + 10, Cache.missen(r[i]), 'vet'); }).join(''));
}
/* Waar mag een block staan? Dezelfde 8 plaatsen, verdeeld in sets van 1, 2, 4 en 8 ways */
function setfiguur(blok = 22) {
  const X = 116, U = 32, N = ['direct-mapped', '2-way', '4-way', 'fully associative'];
  return tekening(420, 214, `De plaatsen waar block ${blok} mag staan, bij 1, 2, 4 en 8 ways.`, [1, 2, 4, 8].map((w, i) => { const sets = 8 / w, y = 18 + i * 52; return label(X - 10, y + 13, N[i], 'rechts as') + Array.from({ length: 8 }, (_, k) => { const s = Math.floor(k / w); return `<rect class="${s === blok % sets ? 'blauw' : ''}" x="${X + k * U + s * 5}" y="${y}" width="${U}" height="26"/>`; }).join('')
    + Array.from({ length: sets }, (_, s) => label(X + (s + .5) * w * U + s * 5, y - 9, w === 1 ? s : `set ${s}`, `mini ${s === blok % sets ? 'b' : ''}`)).join(''); }).join(''));
}
/* Hoeveel van 1000 instructies elk niveau bereiken */
const niveaus = ([a, b, c]) => tekening(420, 96, `Van ${a} instructies missen er ${b} in L1 en ${c} ook in L2.`, [['L1', 'elke keer', 70], ['L2', '20 cycli', 90], ['DRAM', '400 cycli', 100]].map(([n, o, w], i) => doos([46, 176, 316][i], 30, w, 46, n, i < 2 ? 'blauw' : '', o)).join('')
  + pijl([[4, 53], [42, 53]]) + label(22, 38, a, 'as') + pijl([[118, 53], [172, 53]]) + label(146, 38, b, 'as') + pijl([[268, 53], [312, 53]]) + label(290, 38, c, 'as'));
/* Een matrix van 8 bij 8 doorlopen, rij per rij of kolom per kolom. Cache: 4 blocks van 4 elementen, fully associative. */
const doorloop = rij => { const V = Array.from({ length: 64 }, (_, i) => rij ? i : i % 8 * 8 + Math.floor(i / 8)); return Cache.loop({ sets: 1, ways: 4, woorden: 4 }, V.map(e => e * 4), true); };
function matrixfiguur() {
  const U = 21, deel = (x, rij) => { const r = doorloop(rij); return label(x + 4 * U, 10, rij ? 'rij per rij' : 'kolom per kolom', 'vet') + r.map(s => { const e = s.adres / 4, a = x + e % 8 * U, b = 40 + Math.floor(e / 8) * U; return `<rect class="${s.raak ? 'blauw' : 'vol'}" x="${a}" y="${b}" width="${U - 2}" height="${U - 2}" rx="2"/>${s.raak ? '' : label(a + 9.5, b + 10, '×', 'as')}`; }).join('') + label(x + 4 * U, 222, `${Cache.missen(r)} misses`, 'as') + (rij ? pijl([[x, 28], [x + 80, 28]], 'b') : pijl([[x - 10, 40], [x - 10, 120]], 'b')); };
  return tekening(420, 230, 'Rij per rij is enkel het eerste element van elk block een miss. Kolom per kolom is elke toegang een miss.', deel(10, true) + deel(240, false));
}
/* Drie matrices, elk in stukken verdeeld; het blauwe stuk is in gebruik */
const stukfiguur = () => tekening(420, 128, 'Een stuk van C wordt berekend met een stuk van A en een stuk van B.', [['C', 1, 2], ['A', 1, 0], ['B', 0, 2]].map(([n, r, k], m) => { const x = 8 + m * 150; return label(x + 52, 10, n, 'vet') + Array.from({ length: 16 }, (_, i) => `<rect class="${Math.floor(i / 4) === r && i % 4 === k ? 'blauw' : ''}" x="${x + i % 4 * 26}" y="${22 + Math.floor(i / 4) * 26}" width="26" height="26"/>`).join('') + (m ? label(x - 23, 74, m === 1 ? '=' : '×', 'vet') : ''); }).join(''));
/* De eerste zes stappen van het blocked algorithm: welke stukken van C, A en B zijn aan de beurt? Lusvolgorde sj, si, sk. */
function stapfiguur(n = 4, stappen = 6) {
  const U = 13, M = n * U, orde = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) orde.push([[i, j], [i, k], [k, j]]);
  return tekening(424, 18 + Math.ceil(stappen / 2) * 92, `De eerste ${stappen} stappen. Tijdens stap 1 tot 4 blijft het stuk van C linksboven, terwijl A een stuk naar rechts gaat en B een stuk naar onder. In stap 5 begint het tweede stuk van C.`, orde.slice(0, stappen).map((s, q) => {
    const x = 4 + q % 2 * 222, y = 12 + Math.floor(q / 2) * 92; return label(x, y, `stap ${q + 1}`, 'as vet links') + s.map(([r, k], m) => { const a = x + m * 70; return Array.from({ length: n * n }, (_, v) => `<rect ${Math.floor(v / n) === r && v % n === k ? 'style="fill:var(--stam)"' : ''} x="${a + v % n * U}" y="${y + 12 + Math.floor(v / n) * U}" width="${U}" height="${U}"/>`).join('') + label(a + M / 2, y + 73, 'CAB'[m], 'mini'); }).join('');
  }).join(''));
}
/* Eén plaats van een write-back cache. Words 22 en 14 delen plaats 6. Geeft de toestand na elke toegang. */
function terugschrijven() {
  const mem = { 22: 5, 14: 3 }; let vak = null;
  return [['lees', 22], ['schrijf', 22, 9], ['lees', 14], ['lees', 22]].map(([soort, w, v]) => {
    const raak = vak?.w === w, terug = !raak && !!vak?.dirty; if (terug) mem[vak.w] = vak.data; if (!raak) vak = { w, data: mem[w], dirty: 0 };
    if (soort === 'schrijf') Object.assign(vak, { data: v, dirty: 1 });
    return { t: soort === 'schrijf' ? `schrijf ${v} in ${w}` : `lees ${w}`, raak, terug, dirty: vak.dirty, tag: bin6(w >> 3, 2), data: vak.data, geheugen: mem[22] };
  });
}
/* De derde toegang: eerst terugschrijven, dan ophalen */
const terugfiguur = () => tekening(424, 150, 'De cache schrijft eerst de 9 terug naar word 22 in het hoofdgeheugen. Daarna haalt ze word 14 op, met waarde 3.', label(82, 10, 'plaats 6 in de cache', 'vet') + [[4, 48, 'dirty', '1'], [52, 48, 'tag', '10'], [100, 64, 'data', '9']].map(([x, b, n, t]) => label(x + b / 2, 40, n, 'as') + doos(x, 52, b, 36, t, 'geel', '', 'c')).join('')
  + label(350, 10, 'hoofdgeheugen', 'vet') + label(300, 45, 'word 22', 'as rechts') + doos(308, 26, 84, 36, '5 → 9', 'groen', '', 'c') + label(300, 113, 'word 14', 'as rechts') + doos(308, 94, 84, 36, '3', 'blauw', '', 'c')
  + pijl([[166, 62], [200, 62], [200, 30], [304, 30]], 'g') + label(205, 16, '1. terugschrijven', 'as links g') + pijl([[304, 124], [132, 124], [132, 92]], 'b') + label(140, 138, '2. word 14 ophalen', 'as links b'));
/* Misses van de matrixvermenigvuldiging op n × n doubles, gewoon (B = n) of in stukken van B */
function vermenigvuldig(n, B) {
  const l = [], t = (i, j, q) => l.push((q + i + j * n) * 8);
  for (let sj = 0; sj < n; sj += B) for (let si = 0; si < n; si += B) for (let sk = 0; sk < n; sk += B) for (let i = si; i < si + B; i++) for (let j = sj; j < sj + B; j++) { t(i, j, 2 * n * n); for (let k = sk; k < sk + B; k++) { t(i, k, 0); t(k, j, n * n); } t(i, j, 2 * n * n); }
  return [l.length, Cache.missen(Cache.loop({ sets: 1, ways: 16, woorden: 8 }, l, true))];
}
/* Soort van elke miss: de eerste toegang, ook een miss in een even grote fully associative cache, of anders een conflict */
function soorten(c, adressen) {
  const vol = Cache.loop({ ...c, sets: 1, ways: c.sets * c.ways }, adressen, true), gezien = new Set();
  return Cache.loop(c, adressen).map((s, i) => { const eerst = !gezien.has(s.blok); gezien.add(s.blok); return { ...s, vol: vol[i].raak, soort: s.raak ? '' : eerst ? 'compulsory' : vol[i].raak ? 'conflict' : 'capacity' }; });
}
