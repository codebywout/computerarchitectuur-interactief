/* Module 2 · hulpjes voor getallen in bits en voor uitgewerkte voorbeelden */
const tweeB = (v, n) => BigInt.asUintN(n, BigInt(v)).toString(2).padStart(n, '0');
const signedVan = (v, n) => v >= 2 ** (n - 1) ? v - 2 ** n : v;
const hoog = t => `<sup>${t}</sup>`;
/* Bits in groepen van vier */
const perVier = b => b.replace(/(.{4})(?=.)/g, '$1 ');
const bits8 = v => `<code>${perVier(tweeB(v, 8))}</code>`;

const toonGetal = v => v >= 0x10000n && v < 0x90000n ? Riscv.hex(v, 5) : Riscv.getal(v);
/* Geheugenplaatsen als kolommen: [[kop, label of adres, afstand in bytes, grootte]] */
const plaatsen = (p, m, mem) => mem.map(([, label, af, n]) => { let v = 0n; for (let i = 0; i < n; i++) v |= BigInt(m.mem.get((p.labels[label] ?? label) + af + i) || 0) << BigInt(8 * i); return Riscv.getal(BigInt.asIntN(8 * n, v)); });
/* Voert een programma uit en toont na elke regel de registers. Wat verandert, staat vet. 'PC' mag ook in regs.
   Een pseudo-instruction die uit twee instructies bestaat, krijgt één rij. */
function verloop(bron, regs, { start = {}, mem = [], max = 40 } = {}) {
  const p = Riscv.assembleer(bron, 64), m = Riscv.machine(p, start), nr = regs.map(r => r === 'PC' ? r : Riscv.reg(r)), rijen = [];
  const stand = () => [...nr.map(r => r === 'PC' ? Riscv.hex(m.pc, 5) : toonGetal(m.x[r])), ...plaatsen(p, m, mem)];
  let vorig = stand(), regel = -1; rijen.push(['<span class="zacht">begin</span>', ...vorig]);
  for (let k = 0; k < max && !m.klaar; k++) {
    const r = m.stap(); if (!r) break; const nu = stand();
    if (r.i.regel === regel && !r.sprong) { rijen.pop(); vorig = rijen.at(-1).slice(1).map(t => t.replace(/<\/?b>/g, '')); }
    rijen.push([`<code>${r.i.tekst}</code>`, ...nu.map((t, i) => t === vorig[i] ? t : `<b>${t}</b>`)]); vorig = nu; regel = r.i.regel;
  }
  return tabel(['Na', ...regs.map(r => r === 'PC' ? r : `<code>${r}</code>`), ...mem.map(q => q[0])], rijen);
}
/* Registers telkens als het programma bij een label komt: één rij per ronde van een lus */
function rondes(bron, label, regs, { start = {}, mem = [], kop = regs, max = 300 } = {}) {
  const p = Riscv.assembleer(bron, 64), m = Riscv.machine(p, start), nr = regNamen(regs), rijen = [];
  for (let k = 0; k < max && !m.klaar; k++) { if (m.pc === p.labels[label]) rijen.push([`${rijen.length + 1}`, ...nr.map(r => toonGetal(m.x[r])), ...plaatsen(p, m, mem)]); m.stap(); }
  return tabel(['Test', ...kop, ...mem.map(q => q[0])], rijen);
}
