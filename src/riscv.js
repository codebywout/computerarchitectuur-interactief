/* RISC-V: assembler, encoder en simulator voor RV32I en RV64I met de M-extensie.
   const p = Riscv.assembleer(bron, 64); const m = Riscv.machine(p); while (!m.klaar) m.stap(); */
const Riscv = (() => {
  const ABI = ['zero', 'ra', 'sp', 'gp', 'tp', 't0', 't1', 't2', 's0', 's1', 'a0', 'a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 's10', 's11', 't3', 't4', 't5', 't6'];
  const TEKST = 0x10000, DATA = 0x20000, MALLOC = 0x30000, FREE = 0x30004, HEAP = 0x40000, STAPEL = 0x80000;
  /* naam: [formaat, opcode, funct3, funct7] */
  const I = {
    lui: ['U', 0x37], auipc: ['U', 0x17], jal: ['J', 0x6f], jalr: ['I', 0x67, 0], ecall: ['E', 0x73, 0],
    addiw: ['I', 0x1b, 0], slli: ['Is', 0x13, 1, 0], srli: ['Is', 0x13, 5, 0], srai: ['Is', 0x13, 5, 0x20],
    addw: ['R', 0x3b, 0, 0], subw: ['R', 0x3b, 0, 0x20], sub: ['R', 0x33, 0, 0x20], sra: ['R', 0x33, 5, 0x20],
  };
  ['add', 'sll', 'slt', 'sltu', 'xor', 'srl', 'or', 'and'].forEach((n, i) => { I[n] = ['R', 0x33, i, 0]; });
  ['mul', 'mulh', 'mulhsu', 'mulhu', 'div', 'divu', 'rem', 'remu'].forEach((n, i) => { I[n] = ['R', 0x33, i, 1]; });
  Object.entries({ addi: 0, slti: 2, sltiu: 3, xori: 4, ori: 6, andi: 7 }).forEach(([n, f]) => { I[n] = ['I', 0x13, f]; });
  Object.entries({ lb: 0, lh: 1, lw: 2, ld: 3, lbu: 4, lhu: 5, lwu: 6 }).forEach(([n, f]) => { I[n] = ['L', 0x03, f]; });
  Object.entries({ sb: 0, sh: 1, sw: 2, sd: 3 }).forEach(([n, f]) => { I[n] = ['S', 0x23, f]; });
  Object.entries({ beq: 0, bne: 1, blt: 4, bge: 5, bltu: 6, bgeu: 7 }).forEach(([n, f]) => { I[n] = ['B', 0x63, f]; });
  const ENKEL64 = ['ld', 'sd', 'lwu', 'addw', 'subw', 'addiw'], MAAT = { b: 1, h: 2, w: 4, d: 8 };

  const fout = t => { throw new Error(t); };
  const reg = s => { s = (s || '').trim(); const i = s === 'fp' ? 8 : /^x\d+$/.test(s) ? +s.slice(1) : ABI.indexOf(s); if (i < 0 || i > 31) fout(`‘${s}’ is geen register.`); return i; };

  /* Encodeert een instructie als woord van 32 bits */
  function codeer({ naam, rd = 0, rs1 = 0, rs2 = 0, imm = 0 }) {
    const [f, op, f3 = 0, f7 = 0] = I[naam], b = (v, hoog, laag) => (v >> laag) & ((1 << (hoog - laag + 1)) - 1);
    const w = f === 'R' ? f7 << 25 | rs2 << 20 | rs1 << 15 | f3 << 12 | rd << 7
      : f === 'I' || f === 'L' ? b(imm, 11, 0) << 20 | rs1 << 15 | f3 << 12 | rd << 7
      : f === 'Is' ? f7 << 25 | (imm & 63) << 20 | rs1 << 15 | f3 << 12 | rd << 7
      : f === 'S' ? b(imm, 11, 5) << 25 | rs2 << 20 | rs1 << 15 | f3 << 12 | b(imm, 4, 0) << 7
      : f === 'B' ? b(imm, 12, 12) << 31 | b(imm, 10, 5) << 25 | rs2 << 20 | rs1 << 15 | f3 << 12 | b(imm, 4, 1) << 8 | b(imm, 11, 11) << 7
      : f === 'U' ? (imm & 0xfffff) << 12 | rd << 7
      : f === 'J' ? b(imm, 20, 20) << 31 | b(imm, 10, 1) << 21 | b(imm, 11, 11) << 20 | b(imm, 19, 12) << 12 | rd << 7 : 0;
    return (w | op) >>> 0;
  }

  function assembleer(bron, xlen = 64) {
    const labels = {}, equ = {}, items = [], data = []; let sectie = 'text', da = DATA, ta = TEKST;
    const getal = s => {
      s = (s ?? '').trim();
      if (s in equ) return equ[s];
      if (/^'(\\?.)'$/.test(s)) { const c = s.slice(1, -1); return ({ '\\n': 10, '\\0': 0, '\\t': 9 })[c] ?? c.charCodeAt(0); }
      if (!/^[-+]?(0x[\da-f]+|0b[01]+|\d+)$/i.test(s)) fout(`‘${s}’ is geen getal.`);
      const neg = s[0] === '-', v = Number(s.replace(/^[-+]/, '')); return neg ? -v : v;
    };
    const splits = v => { const hoog = (v + 0x800) >> 12; return [hoog & 0xfffff, ((v & 0xfff) << 20) >> 20]; };
    const zet = (naam, a, regel, tekst) => { items.push({ naam, a, regel, tekst, adres: ta }); ta += 4; };

    bron.split('\n').forEach((ruw, regel) => {
      let s = ruw.replace(/(#|\/\/).*$/, m => /"[^"]*$/.test(ruw.slice(0, ruw.length - m.length)) ? m : '').trim();
      try {
        for (let m; (m = s.match(/^([A-Za-z_.][\w.]*)\s*:/)); s = s.slice(m[0].length).trim()) { if (m[1] in labels) fout(`Het label ‘${m[1]}’ bestaat al.`); labels[m[1]] = sectie === 'text' ? ta : da; }
        if (!s) return;
        const [, naam, rest] = s.match(/^(\S+)\s*(.*)$/), a = rest ? rest.split(',').map(x => x.trim()) : [];
        if (naam[0] === '.') {
          const bytes = (v, n) => { const w = typeof v === 'number' ? BigInt.asUintN(64, BigInt(v)) : v; for (let i = 0; i < n; i++) data.push({ a: da++, v: Number(w >> BigInt(8 * i) & 255n) }); };
          if (naam === '.text' || naam === '.data') sectie = naam.slice(1);
          else if (naam === '.equ') equ[a[0]] = getal(a[1]);
          else if (['.global', '.globl', '.extern'].includes(naam)) return;
          else if (sectie === 'text') fout(`${naam} hoort in .data.`);
          else if (naam === '.zero') bytes(0n, 0), Array.from({ length: getal(a[0]) }, () => bytes(0, 1));
          else if (naam === '.align') while (da % 2 ** getal(a[0])) bytes(0, 1);
          else if (naam === '.string' || naam === '.asciz') { const t = rest.match(/^"(.*)"$/) || fout('Zet de tekst tussen aanhalingstekens.'); [...new TextEncoder().encode(t[1].replace(/\\n/g, '\n').replace(/\\t/g, '\t'))].forEach(b => bytes(b, 1)); bytes(0, 1); }
          else if (['.word', '.half', '.byte', '.dword'].includes(naam)) a.forEach(x => bytes(x in labels ? labels[x] : getal(x), { '.word': 4, '.half': 2, '.byte': 1, '.dword': 8 }[naam]));
          else fout(`De directive ${naam} ken ik niet.`);
          return;
        }
        if (sectie !== 'text') fout('Instructies horen in .text.');
        const n = (k, ...b) => zet(k, b, regel, s), z = 'zero';
        const P = {
          nop: () => n('addi', z, z, '0'), mv: () => n('addi', a[0], a[1], '0'), neg: () => n('sub', a[0], z, a[1]), not: () => n('xori', a[0], a[1], '-1'),
          seqz: () => n('sltiu', a[0], a[1], '1'), snez: () => n('sltu', a[0], z, a[1]),
          beqz: () => n('beq', a[0], z, a[1]), bnez: () => n('bne', a[0], z, a[1]), blez: () => n('bge', z, a[0], a[1]), bgez: () => n('bge', a[0], z, a[1]), bltz: () => n('blt', a[0], z, a[1]), bgtz: () => n('blt', z, a[0], a[1]),
          bgt: () => n('blt', a[1], a[0], a[2]), ble: () => n('bge', a[1], a[0], a[2]), bgtu: () => n('bltu', a[1], a[0], a[2]), bleu: () => n('bgeu', a[1], a[0], a[2]),
          j: () => n('jal', z, a[0]), jr: () => n('jalr', z, `0(${a[0]})`), call: () => n('jal', 'ra', a[0]), ret: () => n('jalr', z, '0(ra)'),
          li: () => {
            const v = getal(a[1]); if (v >= -2048 && v < 2048) return n('addi', a[0], z, `${v}`);
            if (v < -(2 ** 31) || v >= (xlen === 64 ? 2 ** 31 : 2 ** 32)) fout(`${a[1]} past niet in 32 bits.`);
            const [h, l] = splits(v | 0); n('lui', a[0], `${h}`); if (l) n(xlen === 64 && v >= 0x7ffff800 ? 'addiw' : 'addi', a[0], a[0], `${l}`);
          },
          la: () => { n('lui', a[0], `%hi(${a[1]})`); n('addi', a[0], a[0], `%lo(${a[1]})`); },
        };
        if (P[naam]) P[naam](); else if (I[naam]) { if (xlen === 32 && ENKEL64.includes(naam)) fout(`${naam} bestaat niet op RV32.`); zet(naam, a, regel, s); } else fout(`De instructie ‘${naam}’ ken ik niet.`);
      } catch (e) { e.regel ??= regel; throw e; }
    });

    const plek = s => s in labels ? labels[s] : s === 'malloc' ? MALLOC : s === 'free' ? FREE : fout(`Het label ‘${s}’ bestaat niet.`);
    const instr = items.map(({ naam, a, regel, tekst, adres }) => {
      try {
        const f = I[naam][0], o = { naam, fmt: f[0] === 'L' || f === 'Is' ? 'I' : f, regel, tekst, adres };
        const nodig = { R: 3, I: naam === 'jalr' ? 0 : 3, Is: 3, L: 2, S: 2, B: 3, U: 2, J: 0, E: 0 }[f]; if (nodig && a.length !== nodig) fout(`${naam} verwacht ${nodig} operanden.`);
        const g = s => { const m = /^%(hi|lo)\((.+)\)$/.exec(s); return m ? splits(plek(m[2]))[m[1] === 'hi' ? 0 : 1] : getal(s); };
        const basis = s => { const m = /^(.*)\((\w+)\)$/.exec(s || '') || fout('Schrijf het adres als offset(register), bijvoorbeeld 8(sp).'); o.imm = m[1].trim() ? g(m[1].trim()) : 0; o.rs1 = reg(m[2]); };
        if (f === 'R') { o.rd = reg(a[0]); o.rs1 = reg(a[1]); o.rs2 = reg(a[2]); }
        else if (naam === 'jalr') { if (a.length === 1 && !a[0].includes('(')) { o.rd = 1; o.rs1 = reg(a[0]); o.imm = 0; } else { o.rd = reg(a[0]); basis(a[1]); } }
        else if (f === 'I' || f === 'Is') { o.rd = reg(a[0]); o.rs1 = reg(a[1]); o.imm = g(a[2]); }
        else if (f === 'L') { o.rd = reg(a[0]); basis(a[1]); }
        else if (f === 'S') { o.rs2 = reg(a[0]); basis(a[1]); }
        else if (f === 'B') { o.rs1 = reg(a[0]); o.rs2 = reg(a[1]); o.doel = a[2]; o.imm = plek(a[2]) - adres; }
        else if (f === 'U') { o.rd = reg(a[0]); o.imm = g(a[1]); }
        else if (f === 'J') { if (a.length < 2) a = ['ra', a[0]]; o.rd = reg(a[0]); o.doel = a[1]; o.imm = plek(a[1]) - adres; }
        if (f === 'Is' && (o.imm < 0 || o.imm >= xlen)) fout(`Je kan van 0 tot ${xlen - 1} plaatsen schuiven.`);
        if (['I', 'L', 'S'].includes(f) && (o.imm < -2048 || o.imm > 2047)) fout(`${o.imm} past niet in de 12 bits van de immediate (−2048 tot 2047).`);
        o.woord = codeer(o); return o;
      } catch (e) { e.regel ??= regel; throw e; }
    });
    return { instr, data, labels, xlen, bron, eindeData: da };
  }

  const hex = (v, n = 8) => `0x${BigInt.asUintN(n * 4, BigInt(v)).toString(16).padStart(n, '0')}`;

  function machine(p, regs = {}) {
    const X = BigInt(p.xlen), W = p.xlen, S = v => BigInt.asIntN(W, v), U = v => BigInt.asUintN(W, v);
    const x = Array(32).fill(0n), mem = new Map(p.data.map(d => [d.a, d.v]));
    x[2] = BigInt(STAPEL); Object.entries(regs).forEach(([r, v]) => { x[reg(r)] = S(BigInt(v)); });
    const m = { x, mem, pc: p.labels.main ?? p.labels._start ?? TEKST, uit: '', klaar: !p.instr.length, stappen: 0, invoer: '' }; let heap = HEAP;
    const mag = a => a >= DATA && a < Math.max(p.eindeData, DATA) || a >= HEAP && a < heap || a >= STAPEL - 0x10000 && a < STAPEL;
    const lees = (a, n) => { let v = 0n; for (let i = 0; i < n; i++) { if (!mag(a + i)) fout(`Fault: adres ${hex(a)} is niet geldig.`); v |= BigInt(mem.get(a + i) || 0) << BigInt(8 * i); } return v; };
    const schrijf = (a, v, n) => { for (let i = 0; i < n; i++) { if (!mag(a + i)) fout(`Fault: adres ${hex(a)} is niet geldig.`); mem.set(a + i, Number(v >> BigInt(8 * i) & 255n)); } };
    const zet = (r, v) => { if (r) x[r] = S(v); };
    m.lees = lees; m.mag = mag;
    m.stap = () => {
      if (m.klaar) return null;
      if (m.pc === 0) { m.klaar = true; return null; }
      if (m.pc === MALLOC || m.pc === FREE) { // ingebouwde malloc en free
        const n = Number(x[10]); m.pc = Number(x[1]); if (n < 0) fout('malloc met een negatieve grootte.');
        return null;
      }
      const i = p.instr[(m.pc - TEKST) / 4]; if (!i) { m.klaar = true; return null; }
      const { naam: k, rd, rs1, rs2, imm } = i, a = x[rs1], b = x[rs2], c = BigInt(imm ?? 0), ea = Number(U((a ?? 0n) + c)), pc = m.pc, r = { i, pc, sprong: false };
      let doel = pc + 4; const sh = v => v & (X - 1n), delen = (p1, q) => q === 0n ? -1n : p1 / q, rest = (p1, q) => q === 0n ? p1 : p1 % q;
      const reken = { add: () => a + b, sub: () => a - b, and: () => a & b, or: () => a | b, xor: () => a ^ b, sll: () => a << sh(b), srl: () => U(a) >> sh(b), sra: () => a >> sh(b), slt: () => a < b ? 1n : 0n, sltu: () => U(a) < U(b) ? 1n : 0n,
        addw: () => BigInt.asIntN(32, a + b), subw: () => BigInt.asIntN(32, a - b), mul: () => a * b, mulh: () => a * b >> X, mulhu: () => U(a) * U(b) >> X, mulhsu: () => a * U(b) >> X, div: () => delen(a, b), divu: () => b === 0n ? -1n : U(a) / U(b), rem: () => rest(a, b), remu: () => b === 0n ? a : U(a) % U(b),
        addi: () => a + c, addiw: () => BigInt.asIntN(32, a + c), andi: () => a & c, ori: () => a | c, xori: () => a ^ c, slti: () => a < c ? 1n : 0n, sltiu: () => U(a) < U(c) ? 1n : 0n, slli: () => a << c, srli: () => U(a) >> c, srai: () => a >> c,
        lui: () => BigInt.asIntN(32, c << 12n), auipc: () => BigInt(pc) + BigInt.asIntN(32, c << 12n) };
      if (reken[k]) { zet(rd, reken[k]()); }
      else if (i.fmt === 'I' && k[0] === 'l') { const n = MAAT[k[1]], v = lees(ea, n); zet(rd, k[2] === 'u' ? v : BigInt.asIntN(8 * n, v)); r.lees = [ea, n]; }
      else if (i.fmt === 'S') { const n = MAAT[k[1]]; schrijf(ea, U(b), n); r.schrijf = [ea, n]; }
      else if (i.fmt === 'B') { r.sprong = { beq: a === b, bne: a !== b, blt: a < b, bge: a >= b, bltu: U(a) < U(b), bgeu: U(a) >= U(b) }[k]; if (r.sprong) doel = pc + imm; }
      else if (k === 'jal') { zet(rd, BigInt(pc + 4)); doel = pc + imm; r.sprong = true; }
      else if (k === 'jalr') { doel = Number(U(a + c)) & ~1; zet(rd, BigInt(pc + 4)); r.sprong = true; }
      else if (k === 'ecall') {
        const nr = Number(x[17]), n = Number(x[12]), adr = Number(U(x[11]));
        if (nr === 64) { const t = new Uint8Array(n); for (let q = 0; q < n; q++) t[q] = Number(lees(adr + q, 1)); m.uit += new TextDecoder().decode(t); zet(10, BigInt(n)); r.ecall = 'write'; }
        else if (nr === 63) { const t = [...new TextEncoder().encode(m.invoer)].slice(0, n); t.forEach((v, q) => schrijf(adr + q, BigInt(v), 1)); m.invoer = m.invoer.slice(t.length); zet(10, BigInt(t.length)); r.ecall = 'read'; }
        else if (nr === 93) { m.klaar = true; m.uitgang = Number(x[10]); r.ecall = 'exit'; }
        else fout(`System call ${nr} (in a7) ken ik niet. Gebruik 63, 64 of 93.`);
      }
      if (doel === MALLOC) { const n = Number(x[10]); r.malloc = n; x[10] = BigInt(heap); heap += Math.max(16, Math.ceil(n / 16) * 16); doel = pc + 4; }
      else if (doel === FREE) { r.free = true; doel = pc + 4; }
      r.rd = rd && x[rd] !== undefined ? rd : r.malloc || ['read', 'write'].includes(r.ecall) ? 10 : 0;
      m.pc = doel; m.stappen++;
      if (doel === 0) m.klaar = true; else if (!p.instr[(doel - TEKST) / 4]) m.klaar = true;
      return r;
    };
    return m;
  }

  const getal = v => `${v}`.replace('-', '−');
  /* Wat deed deze stap? In gewone taal, met de getallen van nu. voor = registers vóór de stap */
  function vertel(r, voor, m, xlen) {
    const { naam: k, rd, rs1, rs2, imm, doel } = r.i, n = q => `<code>${ABI[q]}</code>`, w = v => v >= 0x10000n && v < 0x90000n ? hex(v, 5) : getal(v), a = w(voor[rs1] ?? 0n), b = w(voor[rs2] ?? 0n), c = getal(imm ?? 0), uit = rd === undefined ? '' : w(m.x[rd]);
    const T = { add: '+', addi: '+', addw: '+', addiw: '+', sub: '−', subw: '−', mul: '×', and: '&amp;', andi: '&amp;', or: '|', ori: '|', xor: '^', xori: '^', sll: '&lt;&lt;', slli: '&lt;&lt;', srl: '&gt;&gt;', srli: '&gt;&gt;', sra: '&gt;&gt;', srai: '&gt;&gt;', div: '/', rem: '%' }[k];
    if (r.malloc !== undefined) return `malloc(${r.malloc}) geeft het adres ${hex(m.x[10], 5)} terug in <code>a0</code>.`;
    if (r.free) return 'free geeft het blok terug, zodat malloc het opnieuw kan gebruiken.';
    if (rd === 0 && ['I', 'R', 'U'].includes(r.i.fmt) && k !== 'jalr') return 'Het resultaat gaat naar <code>zero</code>, dus er verandert niets.';
    /* li en la zijn pseudo-instructions: zeg wat de student schreef, niet de instructies erachter */
    const geschreven = /^(?:\s*\w+:)?\s*(li|la)\b/.exec(r.i.tekst)?.[1];
    if (geschreven === 'li' && k === 'addi' && rs1 === 0) return `<code>li</code> zet het getal ${c} in ${n(rd)}.`;
    if (geschreven && k === 'lui') return `<code>${geschreven}</code> zet eerst het bovenste stuk in ${n(rd)}: ${hex(m.x[rd])}.`;
    if (geschreven === 'la') return `Daarmee is <code>la</code> klaar: in ${n(rd)} staat het adres ${hex(m.x[rd], 5)}.`;
    if (geschreven) return `De tweede instructie van <code>${geschreven}</code> telt de rest erbij: ${n(rd)} = ${hex(m.x[rd])}.`;
    if (k === 'addi' && rs1 === 0) return `${n(rd)} krijgt de waarde ${c}.`;
    if (k === 'addi' && imm === 0) return `${n(rd)} krijgt de waarde van ${n(rs1)}: ${a}.`;
    if (T) return `${n(rd)} krijgt ${a} ${T} ${rs2 === undefined ? c : b} = ${uit}.`;
    if (k.startsWith('slt')) return `Is ${a} kleiner dan ${rs2 === undefined ? c : b}${k.endsWith('u') ? ' (unsigned)' : ''}? ${m.x[rd] ? 'Ja' : 'Nee'}, dus ${n(rd)} wordt ${uit}.`;
    if (k === 'lui') return `De 20 bovenste bits van ${n(rd)} worden ${hex(imm, 5)}: ${n(rd)} = ${hex(m.x[rd])}.`;
    if (k === 'auipc') return `${n(rd)} krijgt PC + ${hex(imm, 5)}000.`;
    if (r.lees) return `Adres: ${a} + ${c} = ${hex(r.lees[0], 5)}. Daar ${r.lees[1] === 1 ? 'staat 1 byte' : `staan ${r.lees[1]} bytes`} met waarde ${uit}. Die gaan naar ${n(rd)}.`.replace('Die gaan', r.lees[1] === 1 ? 'Die gaat' : 'Die gaan');
    if (r.schrijf) return `Adres: ${a} + ${c} = ${hex(r.schrijf[0], 5)}. Daar komt de waarde van ${n(rs2)}: ${b}.`;
    if (r.i.fmt === 'B') return `Is ${a} ${{ beq: 'gelijk aan', bne: 'verschillend van', blt: 'kleiner dan', bge: 'groter dan of gelijk aan', bltu: 'kleiner dan', bgeu: 'groter dan of gelijk aan' }[k]} ${b}${k.endsWith('u') ? ' (unsigned)' : ''}? ${r.sprong ? `Ja, dus spring naar <code>${doel}</code>.` : 'Nee, dus ga verder met de volgende instructie.'}`;
    if (k === 'jal') return rd ? `${n(rd)} onthoudt het adres van de volgende instructie (${hex(m.x[rd], 5)}). Spring dan naar <code>${doel}</code>.` : `Spring naar <code>${doel}</code>.`;
    if (k === 'jalr') return m.pc === 0 ? 'Keer terug naar de oproeper. Het programma is klaar.' : `Spring naar het adres in ${n(rs1)}: ${hex(m.pc, 5)}.`;
    if (r.ecall === 'write') return `System call 64 (write): schrijf ${getal(voor[12])} bytes vanaf adres ${hex(voor[11], 5)} naar file descriptor ${getal(voor[10])}.`;
    if (r.ecall === 'read') return 'System call 63 (read): lees bytes van de invoer naar het geheugen.';
    if (r.ecall === 'exit') return `System call 93 (exit): stop het programma met status ${getal(voor[10])}.`;
    return '';
  }
  return { ABI, I, TEKST, DATA, HEAP, STAPEL, reg, codeer, assembleer, machine, vertel, hex, getal, MAAT };
})();
