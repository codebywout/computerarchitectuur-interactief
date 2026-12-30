/* Code tonen en stap voor stap uitvoeren. */
const veiligTekst = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
const kleurCode = s => { const m = /(#(?!include|\().*|\/\/.*|\/\*.*?\*\/)$/.exec(s), a = m ? s.slice(0, m.index) : s; return veiligTekst(a).replace(/^(\s*)([\w.]+:)/, '$1<b>$2</b>') + (m ? `<i>${veiligTekst(m[0])}</i>` : ''); };
/* Codeblok. merk = regels die oplichten (vanaf 0) */
const code = (t, { merk = [], titel = '' } = {}) => `${titel ? `<p class="codetitel">${titel}</p>` : ''}<pre class="code" tabindex="0">${t.replace(/^\n|\s+$/g, '').split('\n').map((r, i) => `<span class="${merk.includes(i) ? 'nu' : ''}">${kleurCode(r) || ' '}</span>`).join('')}</pre>`;
/* Twee codeblokken naast elkaar: C links, assembly rechts */
const naast = (a, b, ta = 'C', tb = 'RISC-V') => `<div class="naast"><div>${code(a, { titel: ta })}</div><div>${code(b, { titel: tb })}</div></div>`;

const regNamen = l => l.map(r => typeof r === 'string' ? Riscv.reg(r) : r);

/* Uitgewerkte voorbeelden: tabellen die de simulator berekent */
const toonGetal = v => v >= 0x10000n && v < 0x90000n ? Riscv.hex(v, 5) : Riscv.getal(v);
/* Geheugenplaatsen als kolommen: [[kop, label of adres, afstand in bytes, grootte]] */
const plaatsen = (p, m, mem) => mem.map(([, label, af, n]) => { let v = 0n; for (let i = 0; i < n; i++) v |= BigInt(m.mem.get((p.labels[label] ?? label) + af + i) || 0) << BigInt(8 * i); return toonGetal(BigInt.asIntN(8 * n, v)); });
/* Voert een programma uit en toont na elke regel de registers. Wat verandert, staat vet.
   Een pseudo-instruction die uit twee instructies bestaat, krijgt één rij. Met van en tot (labels) toon je enkel dat stuk. */
function verloop(bron, regs, { start = {}, mem = [], max = 40, van, tot } = {}) {
  const p = Riscv.assembleer(bron, 64), m = Riscv.machine(p, start), nr = regNamen(regs), rijen = [];
  while (van && m.pc !== p.labels[van] && !m.klaar) m.stap();
  const stand = () => [...nr.map(r => toonGetal(m.x[r])), ...plaatsen(p, m, mem)];
  let vorig = stand(), regel = -1; rijen.push(['<span class="zacht">begin</span>', ...vorig]);
  for (let k = 0; k < max && !m.klaar && !(tot && m.pc === p.labels[tot]); k++) {
    const r = m.stap(); if (!r) break; const nu = stand();
    if (r.i.regel === regel && !r.sprong) { rijen.pop(); vorig = rijen.at(-1).slice(1).map(t => t.replace(/<\/?b>/g, '')); }
    rijen.push([`<code>${r.i.tekst}</code>`, ...nu.map((t, i) => t === vorig[i] ? t : `<b>${t}</b>`)]); vorig = nu; regel = r.i.regel;
  }
  return tabel(['Na', ...regs.map(r => `<code>${r}</code>`), ...mem.map(q => q[0])], rijen);
}
/* Registers telkens als het programma bij een label komt: één rij per ronde van een lus */
function rondes(bron, label, regs, { start = {}, mem = [], kop = regs, max = 300, eerste = 'Test' } = {}) {
  const p = Riscv.assembleer(bron, 64), m = Riscv.machine(p, start), nr = regNamen(regs), rijen = [];
  for (let k = 0; k < max && !m.klaar; k++) { if (m.pc === p.labels[label]) rijen.push([`${rijen.length + 1}`, ...nr.map(r => toonGetal(m.x[r])), ...plaatsen(p, m, mem)]); m.stap(); }
  return tabel([eerste, ...kop, ...mem.map(q => q[0])], rijen);
}
const regTabel = (x, lijst, { nieuw = 0, x1 = false } = {}) => `<table class="regs">${lijst.map(r => `<tr class="${r === nieuw ? 'nieuw' : ''}"><th scope="row">${x1 ? `x${r}` : Riscv.ABI[r]}</th><td>${r === 2 || r === 8 && x[r] > 0x70000n || x[r] >= 0x10000n && x[r] < 0x90000n ? Riscv.hex(x[r], 5) : Riscv.getal(x[r])}</td></tr>`).join('')}</table>`;
/* Stukken geheugen. zicht: [{ naam, adres (getal of label), n, maat, namen, hex, omlaag }] */
function geheugen(p, m, zicht, { schrijf, lees } = {}) {
  return zicht.map(z => {
    const start = typeof z.adres === 'string' ? p.labels[z.adres] : z.adres, maat = z.maat || 4;
    let rij = Array.from({ length: z.n }, (_, i) => {
      const a = start + i * maat; let v = 0n; for (let q = 0; q < maat; q++) v |= BigInt(m.mem.get(a + q) || 0) << BigInt(8 * q);
      const raak = t => t && t[0] < a + maat && t[0] + t[1] > a, s = BigInt.asIntN(8 * maat, v), sp = Number(m.x[2]);
      const w = z.tekst ? (v >= 32n && v < 127n ? `'${veiligTekst(String.fromCharCode(Number(v)))}'` : `${v}`) : z.hex || s > 0xffffn && s < 0x90000n ? Riscv.hex(v, z.hex ? maat * 2 : 5) : Riscv.getal(s);
      return `<tr class="${raak(schrijf) ? 'nieuw' : raak(lees) ? 'lees' : ''}"><th scope="row">${Riscv.hex(a, 5)}</th><td>${z.stapel && a < sp ? '<span class="zacht">vrij</span>' : w}</td><td class="zacht">${z.namen?.[i] ?? ''}${z.stapel && a === sp ? ' ← sp' : ''}${z.stapel && m.x[8] === BigInt(a) ? ' ← fp' : ''}</td></tr>`;
    });
    if (z.omlaag) rij = rij.reverse();
    return `<div><p class="codetitel">${z.naam}</p><table class="regs">${rij.join('')}</table></div>`;
  }).join('');
}

/* Kaart die een programma stap voor stap uitvoert.
   o = { bron, xlen, start: { a0: 3 }, regs: ['a0'], mem: [...], uit: true, extra(r): eigen uitleg per regel } */
function programma(root, titel, o, intro = '') {
  const el = demo(root, titel, intro ? `<p>${intro}</p>` : ''), balk = add(el, '<div></div>');
  const v = add(el, `<div class="draai"><div data-code></div><div class="toestand"><div class="bericht" aria-live="polite"></div><div class="stukken" data-regs></div>${o.uit ? '<div><p class="codetitel">Uitvoer</p><pre class="uitvoer"></pre></div>' : ''}</div></div>`);
  const p = Riscv.assembleer(o.bron.replace(/^\n|\s+$/g, ''), o.xlen || 64), m = Riscv.machine(p, o.start), regs = regNamen(o.regs), st = [];
  const beeld = (r, uitleg) => ({ regel: r?.i.regel ?? -1, uitleg, regs: regTabel(m.x, regs, { nieuw: r?.rd || 0 }), mem: o.mem ? geheugen(p, m, o.mem, r || {}) : '', uit: m.uit });
  st.push(beeld(null, o.begin || 'Zo ziet de toestand eruit voor de eerste instructie.'));
  for (let i = 0; i < (o.max || 80) && !m.klaar; i++) { const voor = [...m.x], nu = p.instr[(m.pc - Riscv.TEKST) / 4]; let r; try { r = m.stap(); } catch (e) { st.push({ ...beeld(null, `<b>${e.message}</b> Het programma stopt hier.`), regel: nu.regel }); break; } if (r) st.push(beeld(r, (o.extra?.(r, voor, m) || '') + Riscv.vertel(r, voor, m, p.xlen))); }
  const c = $('[data-code]', v); c.innerHTML = code(p.bron); const regels = [...c.querySelectorAll('span')];
  return speler(balk, st.length, i => {
    const s = st[i]; regels.forEach((x, k) => { x.className = k === s.regel ? 'nu' : ''; });
    $('.bericht', v).innerHTML = `<div>${s.uitleg}</div>`;
    $('[data-regs]', v).innerHTML = `<div><p class="codetitel">Registers</p>${s.regs}</div>${s.mem}`;
    if (o.uit) $('.uitvoer', v).textContent = s.uit || ' ';
  }, 2600, st.length);
}

/* Velden van een instructie als gekleurde bits: [[hoog, laag, naam, waarde als tekst]] */
const VELDEN = {
  R: [[31, 25, 'funct7'], [24, 20, 'rs2'], [19, 15, 'rs1'], [14, 12, 'funct3'], [11, 7, 'rd'], [6, 0, 'opcode']],
  I: [[31, 20, 'imm[11:0]'], [19, 15, 'rs1'], [14, 12, 'funct3'], [11, 7, 'rd'], [6, 0, 'opcode']],
  S: [[31, 25, 'imm[11:5]'], [24, 20, 'rs2'], [19, 15, 'rs1'], [14, 12, 'funct3'], [11, 7, 'imm[4:0]'], [6, 0, 'opcode']],
  B: [[31, 25, 'imm[12|10:5]'], [24, 20, 'rs2'], [19, 15, 'rs1'], [14, 12, 'funct3'], [11, 7, 'imm[4:1|11]'], [6, 0, 'opcode']],
  U: [[31, 12, 'imm[31:12]'], [11, 7, 'rd'], [6, 0, 'opcode']],
  J: [[31, 12, 'imm[20|10:1|11|19:12]'], [11, 7, 'rd'], [6, 0, 'opcode']],
};
const veldKlasse = n => n.startsWith('imm') ? 'v-imm' : `v-${n}`;
const bitsVan = (w, h, l) => (w >>> 0).toString(2).padStart(32, '0').slice(31 - h, 32 - l);
const VELDKLEUR = { 'v-imm': 'geel', 'v-rd': 'groen', 'v-rs1': 'blauw', 'v-rs2': 'blauw' };
/* Eén rij velden vanaf x, U breed per bit: de namen, of de bits van een woord */
const veldrij = (fmt, woord, x, y, U, H = 28) => VELDEN[fmt].map(([h, l, n]) => { const b = (h - l + 1) * U - 2, t = woord === undefined ? n : bitsVan(woord, h, l); return doos(x + (31 - h) * U, y, b, H, t, VELDKLEUR[veldKlasse(n)] || '', '', woord !== undefined ? 'c as' : n.length * 6.2 > b - 4 ? 'mini' : 'as'); }).join('');
const veldlabels = (fmt, x, y, U, f) => VELDEN[fmt].map(([h, l, n]) => label(x + (31.5 - (h + l) / 2) * U - 1, y, f(h, l, n), 'mini grijs')).join('');
const velden = (fmt, woord) => { const U = 13.3, x = 3; return tekening(430, 66, `${fmt}-type: ${VELDEN[fmt].map(([h, l, n]) => `bits ${h} tot ${l} ${n}${woord === undefined ? '' : ` = ${bitsVan(woord, h, l)}`}`).join(', ')}`, veldlabels(fmt, x, 8, U, (h, l) => `${h}–${l}`) + veldrij(fmt, woord, x, 18, U) + veldlabels(fmt, x, 57, U, (h, l, n) => woord === undefined ? `${h - l + 1} bits` : n)); };
/* Formaten onder elkaar, zodat je ziet welke velden op dezelfde plaats blijven. rijen: [[naam, formaat]] */
const formaten = rijen => { const U = 12.35, x = 34; return tekening(430, 20 + rijen.length * 36, `De formaten ${rijen.map(r => r[0]).join(', ')} onder elkaar. rs1 en rs2 staan telkens op dezelfde bits, de immediate niet.`, veldlabels('R', x, 8, U, (h, l) => `${h}–${l}`) + rijen.map(([n, k], i) => label(2, 34 + i * 36, n, 'links vet') + veldrij(k, undefined, x, 20 + i * 36, U)).join('')); };
