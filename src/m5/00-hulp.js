/* Module 5 · vaste figuren: het datapath, de pipeline en zijn diagrammen */
const instr5 = t => Riscv.assembleer(t).instr;
const bit5 = (v, n) => (v < 0 ? v + 2 ** n : v).toString(2).padStart(n, '0');
const circuit = (b, h, aria, inhoud) => tekening(b, h, aria, inhoud).replace('beeld teken', 'beeld teken circuit');
const min = v => String(v).replace('-', '−');

/* ---- Het datapath ---- */
/* De vier instructies die we in het hele hoofdstuk volgen, met x7 = 100, x11 = 8 en x12 = 8 */
const VOORAF = { x7: 100, x11: 8, x12: 8 }, GELEZEN = 42;
const VOLG = (() => {
  const x3 = VOORAF.x7 + VOORAF.x11;
  return {
    add: { t: 'add x3, x7, x11', soort: 'R', pc: 16, pc4: 20, npc: 20, rs1: 'x7', rs2: 'x11', rd: 'x3', a: VOORAF.x7, b: VOORAF.x11, alu2: VOORAF.x11, alu: x3, wb: x3, op: '+' },
    lw: { t: 'lw x6, 16(x3)', soort: 'lw', pc: 20, pc4: 24, npc: 24, rs1: 'x3', rd: 'x6', a: x3, imm: 16, alu2: 16, alu: x3 + 16, mem: GELEZEN, wb: GELEZEN, op: '+' },
    sw: { t: 'sw x6, 20(x3)', soort: 'sw', pc: 24, pc4: 28, npc: 28, rs1: 'x3', rs2: 'x6', a: x3, b: GELEZEN, imm: 20, alu2: 20, alu: x3 + 20, op: '+' },
    beq: { t: 'beq x11, x12, -12', soort: 'beq', pc: 28, npc: 28 - 12, doel: 28 - 12, rs1: 'x11', rs2: 'x12', a: VOORAF.x11, b: VOORAF.x12, imm: -12, alu2: VOORAF.x12, alu: VOORAF.x11 - VOORAF.x12, op: '−' },
  };
})();
/* Datapath van 430 breed. w: de waarden van VOLG; draden met een waarde zijn dik en blauw. namen: toon de stuursignalen.
   stap: 0 tot 7, voor de speler. Dan komen ook de control en de ALU control in beeld, en is enkel getekend wat tot die stap gebeurd is. */
function padfiguur(w = {}, { namen = false, stap } = {}) {
  const S0 = Datapath.CTL[w.soort], los = stap === undefined, bij = n => los || stap >= n; namen ||= !los;
  const VAN = { pc: 0, rs1: 2, rs2: 2, rd: 5, a: 2, b: 2, imm: 2, alu2: 3, alu: 3, mem: 4, wb: 5, pc4: 6, doel: 6, npc: 6 };
  const S = bij(1) ? S0 : undefined, leeg = !w.t, h = k => leeg ? 0 : +(w[k] !== undefined), v = (x, y, k, c = '') => h(k) && bij(VAN[k]) ? label(x, y, min(w[k]), `c as b ${c}`) : '', bl = (x, y, b, hh, t, o = '', k = 'vol') => `<rect class="${k}" x="${x}" y="${y}" width="${b}" height="${hh}" rx="3"/>${label(x + b / 2, y + hh / 2 - (o ? 8 : 0), t)}${o ? label(x + b / 2, y + hh / 2 + 9, o, 'as') : ''}`;
  const wanneer = { PCSrc: 6, ALUSrc: 3, memToReg: 5 }, kies = (k, m) => S && bij(wanneer[k]) ? +(k === 'PCSrc' ? w.doel !== undefined : S[k]) === m ? 'as b vet' : 'as grijs' : 'as', nu = +!leeg;
  const muxL = (x, y, hh) => `<path class="vol" d="M${x + 26} ${y}l-26 14v${hh - 28}l26 14z"/>`, muxR = (x, y, hh) => `<path class="vol" d="M${x} ${y}l26 14v${hh - 28}l-26 14z"/>`;
  const uit = [
    /* grijze draden eerst, zodat de blauwe erbovenop liggen */
    ['M58 90H272V37', h('doel'), 6], ['M280 281H298V37', h('doel'), 6], ['M262 22H78', h('doel'), 6], ['M122 90V67M58 90H122', h('pc4'), 6], ['M100 52H78', h('pc4'), 6],
    ['M52 37H26V150', nu, 6], ['M58 175V90', nu, 6], ['M44 175H72', nu, 0], ['M148 175H160', nu, 0],
    ['M160 175V142H196', h('rs1'), 2], ['M160 175V164H196', h('rs2'), 2], ['M160 175V186H196', h('rd'), 5], ['M160 175V281H196', h('imm'), 2],
    ['M280 146H352', h('a'), 2], ['M280 194H306', +(S?.ALUSrc === 0), 2], ['M280 194H286V240H370V250', +(S?.MemWrite === 1), 4], ['M280 281H298V206H306', +(S?.ALUSrc === 1), 2], ['M332 193H356', h('alu2'), 3],
    ['M412 173H421V280H412', h('alu') & +(S?.memToReg === 1 || S?.MemWrite === 1), 4], ['M412 173H421V350H316', +(w.soort === 'R'), 5], ['M350 310V324H316', h('mem'), 4], ['M290 336H178V208H196', h('wb'), 5],
    ...(los ? [] : [['M160 175V292H146', 1, 1], ['M382 101V137', 1, 3]]),
  ].map(([d, a, n]) => [d, +(a && bij(n)), n === stap]).sort((p, q) => p[1] - q[1] || p[2] - q[2]).map(([d, a, nieuw]) => draad(d, a).replace('draad aan', los || nieuw ? 'draad aan' : 'draad aan eerder')).join('');
  /* Kleur van een onderdeel in de speler: blauw als het nu werkt, groen als het op de flank iets nieuws opslaat */
  const kl = (n, schrijft) => los ? 'vol' : stap === 7 && schrijft ? 'groen' : n.includes(stap) ? 'blauw' : 'vol';
  return circuit(430, namen ? 384 : 372, leeg ? 'Het datapath: van de PC naar het instruction memory, de registers, de ALU en het data memory, en terug naar de registers. Bovenaan wordt de volgende PC berekend.' : `Het datapath tijdens ${w.t}. De draden met een waarde die telt, zijn dik en blauw.`,
    uit + knoop5([58, 175], [122, 90], [160, 164], [160, 175], [160, 186], [286, 194], [298, 206], [421, 280], ...(los ? [] : [[160, 281]])) + bl(8, 150, 36, 50, 'PC', '', kl([0], 1)) + bl(72, 145, 76, 60, 'instruction', 'memory', kl([0])) + bl(196, 126, 84, 94, 'registers', namen && S ? `RegWrite ${S.RegWrite}` : '', kl([2, ...(S0?.RegWrite ? [5] : [])], S0?.RegWrite)) + bl(196, 262, 84, 38, 'Imm Gen', '', kl(h('imm') ? [2] : [])) + bl(328, 250, 84, 60, namen ? 'data mem.' : 'data', namen && S ? `MemWrite ${S.MemWrite}` : namen ? '' : 'memory', kl(h('mem') || S0?.MemWrite ? [4] : [], S0?.MemWrite))
    + (los ? '' : `<rect class="${kl([1])}" x="8" y="226" width="138" height="130" rx="3"/>` + label(77, 240, 'control') + [['opcode', w.opcode], ...['ALUOp', 'ALUSrc', 'memToReg', 'MemWrite', 'RegWrite', 'Branch'].map(k => [k, S?.[k]])].map(([n, x], i) => label(16, 257 + i * 15, n, 'c mini links') + (bij(1) ? label(138, 257 + i * 15, x, 'c mini rechts b vet') : '')).join('') + bl(322, 60, 102, 40, 'ALU control', bij(3) ? w.alucode : '', kl([3])))
    + bl(100, 38, 44, 28, '+ 4', '', kl(h('pc4') ? [6] : [])) + bl(262, 8, 44, 28, '+', '', kl(h('doel') ? [6] : [])) + `<path class="${kl([3])} ${stap === 3 ? 'kleur' : ''}" d="M352 124L412 148V198L352 222V184L364 173L352 162Z"/>` + label(390, w.op && bij(3) ? 165 : 173, 'ALU') + (w.op && bij(3) ? label(390, 183, w.op, 'vet') : '')
    + muxL(52, 6, 62) + label(69, 22, '1', kies('PCSrc', 1)) + label(69, 52, '0', kies('PCSrc', 0)) + muxR(306, 168, 50) + label(315, 184, '0', kies('ALUSrc', 0)) + label(315, 204, '1', kies('ALUSrc', 1)) + muxL(290, 312, 50) + label(307, 326, '1', S && !S.RegWrite ? 'as grijs' : kies('memToReg', 1)) + label(307, 348, '0', S && !S.RegWrite ? 'as grijs' : kies('memToReg', 0))
    + (stap === 7 ? label(26, 210, w.npc, 'c as g vet') : v(26, 210, 'pc')) + v(30, 24, 'npc') + v(88, 42, 'pc4') + v(180, 12, 'doel') + v(178, 132, 'rs1') + v(178, 154, 'rs2') + v(178, 177, 'rd') + v(318, 136, 'a') + v(281, 184, 'b', 'links') + v(283, 292, 'imm', 'links') + v(341, 184, 'alu2') + v(428, 136, 'alu', 'rechts') + v(334, 338, 'mem', 'links') + v(236, 326, 'wb')
    + (namen ? label(66, 78, `PCSrc${S && bij(6) ? ` ${+(w.doel !== undefined)}` : ''}`, 'as') + label(334, 232, `ALUSrc${S ? ` ${S.ALUSrc}` : ''}`, 'as') + label(303, 374, `memToReg${S ? ` ${S.memToReg}` : ''}`, 'as') : ''));
}

/* De 12 bits van een I-type immediate komen achteraan, en de linkse bit wordt herhaald */
const immfiguur = woord => {
  const b = bit5(woord, 32), W = 12.6, x = i => 12 + i * W, vak = (van, n, y, t, k, o) => doos(x(van), y, n * W - 2, 30, t, k, '', 'c as') + (o ? label(x(van) + n * W / 2, y + (y < 40 ? -12 : 44), o, 'as') : '');
  return tekening(428, 160, `De immediate ${b.slice(0, 12)} staat vooraan in de instructie. Ze komt achteraan in de uitgang, en haar linkse bit wordt 20 keer herhaald.`, vak(0, 12, 26, b.slice(0, 12), 'geel', 'immediate') + vak(12, 5, 26, b.slice(12, 17), 'blauw', 'rs1') + vak(17, 3, 26, b.slice(17, 20), '') + vak(20, 5, 26, b.slice(20, 25), 'groen', 'rd') + vak(25, 7, 26, b.slice(25), '', 'opcode')
    + pijl([[x(8), 58], [x(26), 102]], 'b') + pijl([[x(.5), 58], [x(4), 102]], 'b') + vak(0, 20, 104, `20 × ${b[0]}`, '', '') + vak(20, 12, 104, b.slice(0, 12), 'geel', '') + label(x(16), 148, 'uitgang van de Imm Gen: 32 bits', 'as'));
};

/* Van opcode naar bewerking in twee stappen */
const alustapfiguur = () => tekening(430, 142, 'De control maakt van de opcode 0110011 de ALUOp 10. De ALU control maakt daar met bit 30 en funct3 de code 0010 van, en de ALU telt op.', label(30, 28, 'opcode', 'as') + label(30, 64, '0110011', 'c as b vet') + pijl([[4, 46], [66, 46]], 'b') + doos(67, 22, 74, 48, 'control') + label(174, 28, 'ALUOp', 'c as') + label(174, 64, '10', 'c b vet') + pijl([[142, 46], [207, 46]], 'b') + doos(208, 22, 90, 48, 'ALU control') + label(334, 28, 'aluControl', 'c mini') + label(334, 64, '0010', 'c b vet') + pijl([[299, 46], [369, 46]], 'b') + doos(370, 22, 56, 48, 'ALU', '', 'telt op') + pijl([[253, 112], [253, 71]], 'b') + label(253, 122, 'bit 30 en funct3: 0 000', 'as'));

/* ---- Pipelinediagrammen: een rij per instructie, een kolom per klokcyclus ---- */
/* rijen: [[tekst, [[cyclus, stage, klasse]]]]. pijlen: [[rij, cyclus, rij, cyclus]] van het einde van een stage naar het begin van een andere. */
/* Wolkje voor een bubble, met (x, y) als midden en b als breedte */
const wolk = (x, y, b) => { const u = b / 30, f = n => +(n * u).toFixed(1); return `<path class="wolk" d="M${(x - f(9)).toFixed(1)} ${y + 10}a${f(6)} 6 0 0 1 ${f(-3)} -11a${f(6.5)} 6.5 0 0 1 ${f(8)} -7a${f(7)} 6.5 0 0 1 ${f(11)} 1a${f(6)} 6 0 0 1 ${f(5)} 8a${f(5)} 5 0 0 1 ${f(-3)} 9z"/>`; };
function rooster(rijen, n, aria, pijlen = [], { L = 124, H = 36 } = {}) {
  const U = (428 - L) / n, X = c => L + (c - 1) * U, y = i => 22 + i * H;
  return tekening(430, 24 + rijen.length * H, aria, Array.from({ length: n }, (_, c) => label(X(c + 1) + U / 2, 9, c + 1, 'as')).join('')
    + rijen.map(([t, cel], i) => label(2, y(i) + 12, t, 'c as links') + cel.map(([c, s, k = '']) => `${k === 'wolk' ? wolk(X(c) + U / 2, y(i) + 12, U - 3) : `<rect class="${k}" x="${X(c) + 2.5}" y="${y(i)}" width="${U - 5}" height="24" rx="3"/>`}${label(X(c) + U / 2, y(i) + 12, s, `${U < 32 || (U < 36 && s === 'MEM') ? 'mini' : 'as'} ${k === 'leeg' ? 'grijs' : ''}`)}`).join('')).join('')
    + pijlen.map(([p, c, q, d]) => { const x = X(c + 1), z = X(d); return pijl([[x - 3, y(p) + 18], [x, y(p) + 26], ...(q - p > 1 ? [[x, y(q) - 11]] : []), [z + 9, y(q)]], 'b'); }).join(''));
}
/* Diagram van een programma, berekend door Pijp. Blauw = krijgt een waarde via forwarding, geel = wacht. */
function pijpfiguur(bron, forward, aria, { n = 0, pijlen = true, bubbles = false, kleur = {} } = {}) {
  const pl = Pijp.plan(instr5(bron), forward), N = Math.max(n, Pijp.cycli(pl));
  const rijen = pl.map(o => { const c = [[o.IF, 'IF']]; for (let k = o.IF + 1; k < o.start; k++) c.push([k, 'IF', 'geel']); for (let k = o.start; k < o.ID; k++) c.push([k, 'ID', 'geel']); c.push([o.ID, 'ID'], [o.EX, 'EX', o.fw.length && pijlen ? 'blauw' : ''], [o.MEM, 'MEM'], [o.WB, 'WB']); return [o.i.tekst.replace(/\s+/g, ' '), c]; });
  rijen.forEach(([, c], i) => c.forEach(v => { v[2] = kleur[`${i} ${v[1]}`] || v[2]; }));
  /* Elke cyclus wachten in ID laat een bubble na in EX, MEM en WB. Die krijgt een eigen rij boven de wachtende instructie. */
  const plaats = pl.map((_, k) => k); if (bubbles) for (let k = pl.length - 1; k >= 0; k--) for (let c = pl[k].ID - 1; c >= pl[k].start; c--) { rijen.splice(k, 0, ['bubble', ['EX', 'MEM', 'WB'].map((s, j) => [c + 1 + j, s, 'wolk'])]); for (let q = k; q < plaats.length; q++) plaats[q]++; }
  return rooster(rijen, N, `${aria} In totaal ${Pijp.cycli(pl)} cycli.`, pijlen ? pl.flatMap((o, k) => o.fw.map(f => [plaats[f.p], f.van === 'EX/MEM' ? pl[f.p].EX : pl[f.p].MEM, plaats[k], o.EX])) : []);
}
const pijpcycli = (bron, forward) => Pijp.cycli(Pijp.plan(instr5(bron), forward));

/* Hetzelfde diagram met onderdelen in plaats van namen van stages. rijen: [[tekst, gebruikt data memory ('lees', 'schrijf' of ''), schrijft een register]] */
const onderdelenfiguur = rijen => {
  const L = 116, n = rijen.length + 4, U = (428 - L) / n, H = 46;
  const vak = (x, y, t, kant) => `<rect x="${x}" y="${y}" width="28" height="24" rx="2"/>` + (kant ? `<rect class="blauw" x="${x + (kant === 'rechts' ? 14 : 0)}" y="${y}" width="14" height="24" style="stroke:none;fill:var(--stam);opacity:.35"/><rect class="kaal" x="${x}" y="${y}" width="28" height="24" rx="2"/>` : '') + label(x + 14, y + 12, t, 'mini');
  return tekening(430, 24 + rijen.length * H, `Een pipeline-diagram met onderdelen. Elke instructie gaat door IM, Reg, ALU, DM en opnieuw Reg: ${rijen.map(r => r[0]).join('; ')}.`, Array.from({ length: n }, (_, c) => label(L + (c + .5) * U, 9, c + 1, 'as')).join('') + rijen.map(([t, dm, wb], i) => {
    const y = 26 + i * H, x = k => L + (i + k) * U + (U - 28) / 2;
    return label(2, y + 12, t, 'c as links') + `<path d="M${x(0) + 28} ${y + 12}H${x(4)}"/>` + vak(x(0), y, 'IM', 'rechts') + vak(x(1), y, 'Reg', 'rechts')
      + `<path class="vol" style="fill:var(--stam-l);stroke:var(--stam)" d="M${x(2)} ${y - 4}l28 9v14l-28 9z"/>` + label(x(2) + 13, y + 12, 'ALU', 'mini') + vak(x(3), y, 'DM', { lees: 'rechts', schrijf: 'links' }[dm]) + vak(x(4), y, 'Reg', wb ? 'links' : '')
      + [1, 2, 3, 4].map(k => `<rect x="${L + (i + k) * U - 2.5}" y="${y - 7}" width="5" height="38"/>`).join('');
  }).join(''));
};

/* ---- De onderdelen apart, telkens met een voorbeeld. Links komt binnen, rechts gaat buiten. ---- */
const poortin = (y, naam, w, tot, k = 'b') => label(4, y - 9, naam, 'c links as') + label(4, y + 9, w, `c links vet ${k}`) + pijl([[74, y], [tot, y]], k);
const poortuit = (y, naam, w, van) => pijl([[van, y], [van + 34, y]], 'b') + label(van + 40, y - 9, naam, 'c links as') + label(van + 40, y + 9, w, 'c links vet b');
/* Geheugen als tabel van words. rijen: [plaats, inhoud], i: de gekozen rij */
const woordfiguur = (adres, rijen, i, naam, aria, { schrijf = '' } = {}) => {
  const y = k => 26 + k * 32, my = y(i) + 16, uit = my - (schrijf ? 7 : 0), h = y(rijen.length) + (schrijf ? 40 : 8);
  return tekening(424, h, aria, label(277, 10, naam, 'c as') + label(4, my - 9, 'a', 'c links as') + label(4, my + 9, adres, 'c links vet b') + pijl([[36, my], [60, my]], 'b') + doos(61, my - 18, 66, 36, 'a >> 2', '', '', 'c') + pijl([[128, my], [168, my]], 'b')
    + rijen.map(([n, t], k) => label(196, y(k) + 16, n, `c rechts ${k === i ? 'b vet' : 'grijs'}`) + doos(204, y(k), 146, 30, t, k === i ? 'blauw' : '')).join('') + pijl([[351, uit], [384, uit]], 'b') + label(390, uit, 'rd', 'c links')
    + (schrijf ? label(4, h - 28, 'wd', 'c links as') + label(4, h - 10, schrijf, 'c links vet g') + pijl([[36, h - 19], [394, h - 19], [394, my + 9], [351, my + 9]], 'g') + label(277, h - 31, 'MemWrite = 1', 'c as') : ''));
};
const registerfiguur = () => {
  const rij = (y, h, n, w, k) => doos(150, y, 130, h, '', k) + label(162, y + h / 2, n, 'c links') + label(268, y + h / 2, w, 'c rechts vet');
  return tekening(400, 236, 'De register file. ra1 is 7 en rd1 toont 100, de inhoud van x7. ra2 is 11 en rd2 toont 8, de inhoud van x11. wa3 is 3 en wd3 is 108, dus x3 wordt 108 op de flank.', `<rect class="kaal" x="138" y="24" width="154" height="206" rx="4"/>` + label(215, 11, 'RegWrite = 1', 'c as')
    + poortin(56, 'ra1', 7, 149) + rij(38, 36, 'x7', VOORAF.x7, 'blauw') + poortuit(56, 'rd1', VOORAF.x7, 281) + poortin(104, 'ra2', 11, 149) + rij(86, 36, 'x11', VOORAF.x11, 'blauw') + poortuit(104, 'rd2', VOORAF.x11, 281)
    + poortin(156, 'wa3', 3, 149, 'g') + poortin(200, 'wd3', VOLG.add.wb, 149, 'g') + rij(136, 84, 'x3', VOLG.add.wb, 'groen') + label(215, 208, 'vanaf de flank', 'as'));
};
const alufiguur = () => tekening(400, 190, 'De ALU trekt 8 af van 8. aluControl is 0110, aluOut is 0 en isZero is 1.', label(196, 10, 'aluControl', 'c as') + label(196, 28, '0110', 'c vet b') + pijl([[196, 38], [196, 61]], 'b') + '<path class="vol" d="M150 40L250 78V136L150 174V124L166 107L150 90Z"/>' + label(208, 107, 'ALU') + poortin(66, 'op1', VOORAF.x11, 149) + poortin(148, 'op2', VOORAF.x12, 149) + poortuit(87, 'aluOut', 0, 251) + poortuit(131, 'isZero', 1, 251));
const pcfiguur = () => tekening(400, 120, 'De PC toont 8. De adder maakt er 12 van, en dat gaat terug naar de ingang van de PC.', doos(90, 14, 84, 50, 'PC', 'blauw') + doos(270, 14, 84, 50, '+ 4') + pijl([[175, 39], [269, 39]], 'b') + label(222, 24, 'outPC', 'c as') + label(222, 54, '8', 'c vet b') + pijl([[355, 39], [380, 39], [380, 100], [40, 100], [40, 39], [89, 39]], 'b') + label(222, 86, '12', 'c vet b') + label(60, 24, 'inPC', 'c as'));

/* Vier manden was: na elkaar en overlappend */
const wasfiguur = () => {
  const L = 54, rij = (y, s) => label(4, y + 10, `mand ${s + 1}`, 'as links');
  let t = label(4, 8, 'Mand na mand: 8 uur', 'links vet'), y = 22;
  for (let m = 0; m < 4; m++, y += 24) { t += rij(y, m); for (let k = 0; k < 4; k++) t += `<rect class="${k ? '' : 'blauw'}" x="${L + (m * 4 + k) * 23}" y="${y}" width="21" height="20" rx="2"/>`; }
  y += 14; t += label(4, y, 'Overlappend: 3,5 uur', 'links vet'); y += 14;
  for (let m = 0; m < 4; m++, y += 24) { t += rij(y, m); for (let k = 0; k < 4; k++) t += `<rect class="${k ? '' : 'blauw'}" x="${L + (m + k) * 23}" y="${y}" width="21" height="20" rx="2"/>`; }
  return tekening(424, y, 'Vier manden na elkaar duren 8 uur. Begint elke mand een halfuur na de vorige, dan duurt het 3,5 uur.', t);
};
/* Drie loads: single-cycle tegenover pipeline, op schaal */
const STAGE = [['IF', 200], ['ID', 100], ['EX', 200], ['MEM', 200], ['WB', 100]];
const tijdfiguur = () => {
  const s = 0.172, L = 4, som = STAGE.reduce((a, b) => a + b[1], 0); let t = label(L, 8, `Single-cycle: elke ${som} ps een instructie`, 'links vet'), y = 22;
  const bak = (x, b, n, yy) => `<rect class="${n === 'IF' ? 'blauw' : ''}" x="${(L + x * s + 1).toFixed(1)}" y="${yy}" width="${(b * s - 2).toFixed(1)}" height="24" rx="2"/>` + label(L + (x + b / 2) * s, yy + 12, n, b < 150 ? 'mini nauw' : 'as');
  for (let i = 0; i < 3; i++, y += 28) { let x = i * som; for (const [n, d] of STAGE) { t += bak(x, d, n, y); x += d; } }
  y += 14; t += label(L, y, 'Pipeline: elke 200 ps een instructie', 'links vet'); y += 14;
  for (let i = 0; i < 3; i++, y += 28) STAGE.forEach(([n, d], k) => { const v = (i + k) * 200 + (n === 'ID' ? 100 : 0); if (d < 200) t += `<rect class="leeg" x="${(L + (i + k) * 200 * s + 1).toFixed(1)}" y="${y}" width="${(200 * s - 2).toFixed(1)}" height="24" rx="2"/>`; t += bak(v, d, n, y); });
  t += `<path d="M${L} ${y + 4}H${L + 2400 * s}"/>`; for (let x = 0; x <= 2400; x += 400) t += `<path d="M${L + x * s} ${y + 4}v5"/>` + label(L + x * s, y + 18, x, `as ${x ? x === 2400 ? 'rechts' : '' : 'links'}`);
  return tekening(420, y + 26, 'Drie loads. Zonder pipeline zijn ze klaar na 2400 ps, met een pipeline na 1400 ps.', t);
};
/* De vijf stages met de pipeline registers ertussen. in: per stage wat er zit */
const stagesfiguur = (inhoud = ['IF', 'ID', 'EX', 'MEM', 'WB'].map((s, i) => [s, ['ophalen', 'lezen', 'rekenen', 'geheugen', 'schrijven'][i]]), aria = 'Tussen de vijf stages staan vier pipeline registers: IF/ID, ID/EX, EX/MEM en MEM/WB') => tekening(430, 112, aria, inhoud.map(([t, o], i) => { const x = 2 + i * 89; return doos(x, 24, 62, 48, t, '', o) + (i < 4 ? pijl([[x + 63, 48], [x + 70, 48]]).replace(/<path class="punt[^>]*>/, '') + `<rect class="blauw" x="${x + 70}" y="8" width="12" height="80" rx="2"/>` + label(x + 76, 101, ['IF/ID', 'ID/EX', 'EX/MEM', 'MEM/WB'][i], 'as') + `<path d="M${x + 82} 48H${x + 89}"/>` : ''); }).join(''));
/* Eén cyclus van dichtbij: welke instructie zit in welke stage? */
const momentfiguur = (bron, c) => { const pl = Pijp.plan(instr5(bron), true), l = Pijp.FASEN.map(f => { const o = pl.find(q => q[f] === c); return [f, o ? `${o.i.naam} x${o.i.rd}` : '–']; }); return stagesfiguur(l, `Cyclus ${c}: ${l.map(([f, o]) => `${o} in ${f}`).join(', ')}`); };

/* De mux voor de eerste ingang van de ALU. keuze: '00' | '10' | '01' */
const forwardfiguur = keuze => {
  const bar = (x, t) => `<rect class="blauw" x="${x}" y="24" width="14" height="172" rx="2"/>` + label(x + 7, 12, t, 'as'), a = +(keuze === '00'), b = +(keuze === '10'), c = +(keuze === '01'), D = [['M34 74H112', a], ['M248 98H258V212H74V98H112', b], ['M388 98H402V236H92V122H112', c]].sort((p, q) => p[1] - q[1]);
  return circuit(424, 262, `De eerste ingang van de ALU komt uit ${{ '00': 'ID/EX', 10: 'EX/MEM', '01': 'MEM/WB' }[keuze]}.`, D.map(([d, k]) => draad(d, k)).join('') + draad('M138 98H168', 1) + draad('M34 156H168M218 125H234M248 98H272M334 98H374', 0) + knoop5([258, 98])
    + bar(20, 'ID/EX') + bar(234, 'EX/MEM') + bar(374, 'MEM/WB') + `<path class="vol" d="M112 56l26 14v56l-26 14z"/>` + [['00', 74, a], ['10', 98, b], ['01', 122, c]].map(([t, y, k]) => label(116, y, t, `links mini c ${k ? 'b vet' : ''}`)).join('')
    + `<path class="vol" d="M168 78L218 102V148L168 172V136L178 125L168 114Z"/>` + label(198, 125, 'ALU') + doos(272, 74, 62, 48, 'data', '', 'memory') + label(125, 46, 'ForwardA', 'as') + label(166, 199, '1 instructie ouder', 'as') + label(246, 250, '2 instructies ouder', 'as'));
};
const knoop5 = (...p) => p.map(([x, y]) => `<circle class="knoopje" cx="${x}" cy="${y}" r="3.5"/>`).join('');

/* 2-bit predictor: vier toestanden op een rij */
const voorspelfiguur = () => tekening(430, 100, 'Vier toestanden: zeker N (00), misschien N (01), misschien T (10) en zeker T (11). Elke uitkomst schuift één plaats op, naar rechts bij T en naar links bij N.', ['zeker N', 'misschien N', 'misschien T', 'zeker T'].map((t, i) => { const x = 4 + i * 110; return `<rect class="${i > 1 ? 'blauw' : ''}" x="${x}" y="20" width="80" height="36" rx="18"/>` + label(x + 40, 31, t, 'as') + label(x + 40, 47, bit5(i, 2), 'c mini vet') + (i < 3 ? pijl([[x + 81, 30], [x + 109, 30]], 'b') + pijl([[x + 109, 48], [x + 81, 48]]) + label(x + 95, 16, 'T', 'as b') + label(x + 95, 64, 'N', 'as') : ''); }).join('') + label(99, 88, 'voorspel: niet springen', 'as') + label(319, 88, 'voorspel: springen', 'as b'));
/* Dynamic multiple issue: in volgorde binnen, door elkaar rekenen, in volgorde vastleggen */
const dynamischfiguur = () => { const e = [['ALU'], ['ALU'], ['float'], ['load/store']]; return tekening(420, 286, 'Instructies worden in volgorde opgehaald, wachten in een reservation station, worden in om het even welke volgorde uitgevoerd en door de commit unit in volgorde vastgelegd', doos(110, 6, 200, 36, 'ophalen en decoden', 'blauw') + e.map(([t], i) => { const x = 10 + i * 102; return pijl([[210, 43], [x + 47, 75]]) + doos(x, 76, 94, 38, 'reservation', '', 'station') + pijl([[x + 47, 115], [x + 47, 135]]) + doos(x, 136, 94, 32, t) + pijl([[x + 47, 169], [210, 203]]); }).join('') + doos(110, 204, 200, 36, 'commit unit', 'blauw') + label(318, 24, 'in volgorde', 'links as') + label(318, 222, 'in volgorde', 'links as') + pijl([[210, 241], [210, 261]]) + label(210, 273, 'registers en geheugen', 'as')); };
/* Voorbeelden die in meer dan één deel terugkomen */
const VIJF = 'lw x10, 40(x1)\nsub x11, x2, x3\nadd x12, x3, x4\nlw x13, 48(x1)\nadd x14, x5, x6', KETEN = 'sub x2, x1, x3\nand x12, x2, x5\nor x13, x6, x2\nadd x14, x2, x2\nsw x15, 100(x2)';
