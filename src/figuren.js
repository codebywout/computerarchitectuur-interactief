/* Gedeelde figuren: golfvormen, poorten, stroken geheugen en lagen. */

/* Golfvorm. signalen: { naam, klok } | { naam, bit: [0, 1, …] } | { naam, bus: ['0', '1', …] }.
   Tijd in klokcycli; elke waarde geldt `per` cycli. Stijgende flanken liggen in het midden van een cyclus.
   na: het signaal komt uit een register. Waarde 0 geldt voor de eerste flank, waarde k vlak na flank k. */
function golf(signalen, { n, per = 1, B = 58, aria = 'Golfvorm', cls = '' } = {}) {
  const L = 74, H = 40, b = L + n * B + 10, h = signalen.length * H + 24; let s = '';
  for (let t = 0; t < n; t++) s += `<path class="flank" d="M${L + t * B + B / 2} 18V${h - 4}"/><text class="as" x="${L + t * B + B / 2}" y="9">${t + 1}</text>`;
  signalen.forEach((g, i) => {
    const y0 = 24 + i * H + 26, y1 = y0 - 20; s += `<text class="naam" x="${L - 12}" y="${y0 - 9}">${g.naam}</text>`;
    if (g.klok) { let p = `M${L} ${y0}`; for (let t = 0; t < n; t++) { const x = L + t * B; p += `H${x + B / 2}V${y1}H${x + B}V${y0}`; } s += `<path class="golf klok" d="${p}"/>`; return; }
    const p = g.per || per, w = g.bit || g.bus, X = k => Math.min(b - 10, L + (g.na ? k ? (k - .5) * B + 7 : 0 : k * p * B));
    if (g.bit) { let q = ''; w.forEach((v, k) => { if (v === null) return; const y = v ? y1 : y0; q += `${q && w[k - 1] !== null ? 'L' : 'M'}${X(k)} ${y}`; q += `L${X(k + 1)} ${y}`; }); s += `<path class="golf ${g.cls || ''}" d="${q}"/>`; }
    else for (let k = 0; k < w.length;) { let e = k; while (e + 1 < w.length && w[e + 1] === w[k]) e++; const x = X(k), z = X(e + 1); s += `<path class="golf ${g.cls || ''} ${w[k] === 'X' ? 'onbekend' : ''}" d="M${x} ${(y0 + y1) / 2}L${x + 4} ${y1}H${z - 4}L${z} ${(y0 + y1) / 2}L${z - 4} ${y0}H${x + 4}Z"/><text x="${(x + z) / 2}" y="${(y0 + y1) / 2}">${w[k] ?? ''}</text>`; k = e + 1; }
  });
  return `<div class="schuif"><svg class="beeld golven ${cls}" style="max-width:${b * 1.15}px;--min:${Math.min(b, 520)}px" viewBox="0 0 ${b} ${h}" role="img" aria-label="${aria}">${s}</svg></div>`;
}

/* Poortsymbolen van 44 breed. Ingangen links op y ± 9, uitgang rechts op x + 52. */
const POORT = {
  AND: (a, b) => a & b, OR: (a, b) => a | b, XOR: (a, b) => a ^ b, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b), NOT: a => 1 - a,
};
function poort(soort, x, y, aan = false) {
  const k = soort.replace('N', soort === 'NOT' ? 'N' : ''), basis = { NAND: 'AND', NOR: 'OR' }[soort] || soort, neg = ['NAND', 'NOR', 'NOT'].includes(soort);
  const d = { AND: `M${x} ${y - 18}h18a18 18 0 0 1 0 36h-18z`, OR: `M${x - 2} ${y - 18}h12q20 0 32 18q-12 18-32 18h-12q10-18 0-36z`, XOR: `M${x - 2} ${y - 18}h12q20 0 32 18q-12 18-32 18h-12q10-18 0-36zM${x - 8} ${y - 18}q10 18 0 36`, NOT: `M${x} ${y - 15}l32 15l-32 15z` }[basis];
  const e = { AND: 36, OR: 40, XOR: 40, NOT: 32 }[basis];
  return `<g class="poort ${aan ? 'aan' : ''}"><path d="M${x + e + (neg ? 8 : 0)} ${y}H${x + 52}" class="draad ${aan ? 'aan' : ''}"/><path d="${d}"/>${neg ? `<circle cx="${x + e + 4}" cy="${y}" r="4"/>` : ''}</g>`;
}
const draad = (d, aan) => `<path class="draad ${aan ? 'aan' : ''}" d="${d}"/>`;
/* Klikbare ingang: een rondje met 0 of 1 */
const ingang = (id, x, y, v, naam) => `<g class="ingang ${v ? 'aan' : ''}" role="button" tabindex="0" data-in="${id}" aria-label="${naam || id} is ${v}, klik om te wisselen"><circle cx="${x}" cy="${y}" r="14"/><text x="${x}" y="${y}">${v}</text>${naam === '' ? '' : `<text class="naam" x="${x - 22}" y="${y}">${naam || id}</text>`}</g>`;
const uitgang = (x, y, v, naam) => `<g class="uitgang ${v ? 'aan' : ''}"><circle cx="${x}" cy="${y}" r="14"/><text x="${x}" y="${y}">${v}</text>${naam ? `<text class="naam rechts" x="${x + 22}" y="${y}">${naam}</text>` : ''}</g>`;
/* Klikbare schakeling: teken(stand) geeft de svg-inhoud. stand = { A: 0 } */
function schakeling(root, stand, breed, hoog, teken, na) {
  const el = add(root, '<div></div>');
  const vers = () => { el.innerHTML = `<div class="schuif"><svg class="beeld circuit" style="max-width:${breed * 1.15}px;--min:${Math.min(breed, 420)}px" viewBox="0 0 ${breed} ${hoog}" role="group" aria-label="Schakeling">${teken(stand)}</svg></div>${na ? na(stand) : ''}`; };
  const wissel = g => { const k = g.dataset.in; stand[k] = 1 - stand[k]; vers(); $(`[data-in="${k}"]`, el)?.focus({ preventScroll: true }); };
  el.addEventListener('click', e => { const g = e.target.closest('[data-in]'); if (g) wissel(g); }); opToets(el, '[data-in]', wissel);
  vers(); return { el, vers, stand };
}

/* Strook bytes: vakjes [[tekst, breedte in bytes, klasse, onderschrift]], met adressen erboven */
function strook(vakjes, { van = 0, U = 44, adres = a => a, aria = 'Geheugen' } = {}) {
  let x = 8, a = van, s = ''; const tot = vakjes.reduce((q, v) => q + v[1], 0) * U;
  vakjes.forEach(([t, n, c = '', o = '']) => { s += `<text class="as" x="${x}" y="10">${adres(a)}</text><rect class="${c}" x="${x}" y="20" width="${n * U}" height="34"/><text x="${x + n * U / 2}" y="37.500">${t}</text>${o ? `<text class="as" x="${x + n * U / 2}" y="67">${o}</text>` : ''}`; x += n * U; a += n; });
  s += `<text class="as" x="${x}" y="10">${adres(a)}</text>`;
  return `<div class="schuif"><svg class="beeld strook" style="max-width:${(tot + 30) * 1.1}px;--min:${Math.min(tot + 30, 460)}px" viewBox="-8 0 ${tot + 34} 76" role="img" aria-label="${aria}">${s}</svg></div>`;
}

/* De abstractielagen van de cursus, met de actieve laag gemarkeerd */
const LAGEN = [['Structured programming language', 'C'], ['Compiler of interpreter', '', 1], ['Instruction Set Architecture', 'RISC-V'], ['Processor', '', 1], ['Hardware description language', 'SystemVerilog'], ['Technologie voor digitale circuits', '']];
const lagen = nu => `<ol class="lagen">${LAGEN.map(([n, v, tussen], i) => `<li class="${tussen ? 'tussen' : ''} ${nu === i ? 'nu' : ''}">${n}${v ? `<small>${v}</small>` : ''}</li>`).join('')}</ol>`;
/* Reeks blokken met pijlen ertussen */
const keten = (l, nu = -1) => `<div class="keten">${l.map(([t, s, soort], i) => `<div class="${soort || ''} ${i === nu ? 'nu' : ''}"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</div>`).join('')}</div>`;

/* ---- Rustige tekeningen in de hoofdstukken: vakken, pijlen en labels ---- */
/* Hou b op hoogstens 430, dan blijft de tekst leesbaar op 390 pixels. */
const tekening = (b, h, aria, inhoud, schaal = 1.2) => `<svg class="beeld teken" style="max-width:${Math.round(b * schaal)}px" viewBox="0 0 ${b} ${h}" role="img" aria-label="${aria}">${inhoud}</svg>`;
const label = (x, y, t, k = '') => `<text class="${k}" x="${x}" y="${y}">${t}</text>`;
/* Vak met een tekst en eventueel een kleine tweede regel. k: '' | 'blauw' | 'groen' | 'geel' | 'leeg' */
const doos = (x, y, w, h, t = '', k = '', o = '', tk = '') => `<rect class="${k}" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>${t === '' ? '' : label(x + w / 2, y + h / 2 - (o ? 8 : 0), t, tk)}${o ? label(x + w / 2, y + h / 2 + 10, o, 'as') : ''}`;
/* Pijl door de punten [x, y], met de kop op het laatste */
function pijl(punten, k = '') {
  const [x, y] = punten.at(-1), [a, b] = punten.at(-2), l = Math.hypot(x - a, y - b), u = (x - a) / l, v = (y - b) / l, f = n => +n.toFixed(1), q = [f(x - 7 * u), f(y - 7 * v)];
  return `<path class="${k}" d="M${[...punten.slice(0, -1), q].map(p => p.join(' ')).join('L')}"/><path class="punt ${k}" d="M${x} ${y}L${f(x - 9 * u - 5 * v)} ${f(y - 9 * v + 5 * u)}L${f(x - 9 * u + 5 * v)} ${f(y - 9 * v - 5 * u)}Z"/>`;
}
/* Instructies onder elkaar met hun adres, en ernaast een pijl per sprong.
   rijen: [[adres, tekst]], een label heeft geen adres. sprongen: [{ van, naar, uit, t, k, a, b }]: rijnummers, hoe ver de pijl uitsteekt,
   het bijschrift, de kleur, en een kleine verschuiving bij vertrek (a), aankomst (b) en bijschrift (l). */
function sprongkaart(rijen, sprongen, aria, { b = 400, R = 235 } = {}) {
  const H = 25, y = i => 16 + i * H;
  return tekening(b, rijen.length * H + 8, aria, `<rect class="veld" x="${rijen.some(r => r[0]) ? 74 : 4}" y="2" width="${R - (rijen.some(r => r[0]) ? 74 : 4)}" height="${rijen.length * H + 4}" rx="3"/>`
    + rijen.map(([a, t], i) => `${a ? label(66, y(i), a, 'c as rechts') : ''}${label((rijen.some(r => r[0]) ? 84 : 14) + (t.endsWith(':') ? 0 : 14), y(i), t, `c links ${t.endsWith(':') ? 'naam' : ''}`)}`).join('')
    + sprongen.map(({ van, naar, uit, t = '', k = '', a = 0, b: c = 0, l = 0 }) => { const p = y(van) + a, q = y(naar) + c; return pijl([[R + 2, p], [R + uit, p], [R + uit, q], [R + 2, q]], k) + (t ? label(R + uit + 6, (p + q) / 2 + l, t, `links as ${k}`) : ''); }).join(''));
}
/* Bits met hun plaatswaarde erboven; bits die 1 zijn, vallen op */
function plaatswaarde(bits, waarden, aria, extra = '', hoogte = 62) {
  const U = 44; return tekening(bits.length * U + 8, hoogte, aria, bits.map((v, i) => v === ',' ? label(4 + (i + .5) * U, 44, ',', 'groot') : label(4 + (i + .5) * U, 10, waarden[i], v === '1' ? '' : 'grijs') + doos(6 + i * U, 22, U - 4, 34, v, v === '1' ? 'blauw' : '', '', 'c')).join('') + extra);
}
