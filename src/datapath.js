/* Single-cycle datapath van de cursus. teken({ aan: Set van draden, w: { draad: waarde }, ctl: { RegWrite: 1 } }) */
const Datapath = (() => {
  /* naam: [pad, x en y van de waarde] */
  const D = {
    pc: ['M66 300H100', 0], pcadd: ['M80 300V92H168', 0], vier: ['M150 128H168', 0], pc4: ['M206 110H752', [470, 101]],
    pcbr: ['M80 200H590V166H612', 0], instr: ['M196 300H226', 0],
    op: ['M226 300V172H300', 0], rs1: ['M226 300V262H318', [272, 254]], rs2: ['M226 300V294H318', [272, 286]], rd: ['M226 300V326H318', [272, 318]], inimm: ['M226 300V420H340', 0], funct: ['M226 420V462H520V440', 0],
    a: ['M438 270H560', [478, 261]], b: ['M438 318H494', [466, 309]], wd: ['M470 318V392H668', [580, 383]], bmem: ['M668 392H684', 0],
    imm: ['M412 420H480V352H494', [447, 411]], immbr: ['M480 420V198H612', 0], alu2: ['M516 335H560', [538, 326]],
    alu: ['M616 304H684', [650, 295]], aluwb: ['M656 304V440H812V352H826', 0], mem: ['M784 318H826', [806, 309]],
    wb: ['M848 336H868V488H290V348H318', [580, 479]], nul: ['M602 280V258H700V228', 0],
    br: ['M650 182H740V140H752', 0], sel: ['M724 206H763V160', 0], npc: ['M774 125H880V40H20V300H42', [470, 31]],
  };
  const blok = (x, y, w, h, t, c = '') => `<g class="blok ${c}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>${t.split('|').map((r, i, a) => `<text x="${x + w / 2}" y="${y + h / 2 + (i - (a.length - 1) / 2) * 16}">${r}</text>`).join('')}</g>`;
  const mux = (x, y, h, c = '') => `<g class="blok mux ${c}"><rect x="${x}" y="${y}" width="22" height="${h}" rx="11"/><text x="${x + 11}" y="${y + h / 2}">M</text></g>`;
  const alu = (x, y, w, h, t, c = '') => `<g class="blok ${c}"><path d="M${x} ${y}L${x + w} ${y + h * .25}V${y + h * .75}L${x} ${y + h}V${y + h * .6}L${x + w * .2} ${y + h / 2}L${x} ${y + h * .4}Z"/><text x="${x + w * .58}" y="${y + h / 2}">${t}</text></g>`;
  function teken({ aan = null, w = {}, ctl = {}, aria = 'Datapath van de single-cycle processor' } = {}) {
    const on = k => aan?.has(k), kl = k => aan ? on(k) ? 'aan' : 'uit' : '', bk = (...k) => aan ? k.some(on) ? 'aan' : 'uit' : '';
    const ct = (n, x, y, anker = 'middle') => `<text class="ctl ${aan ? +ctl[n] ? 'een' : 'nul' : ''}" x="${x}" y="${y}" style="text-anchor:${anker}">${n}${ctl[n] !== undefined ? ` = ${ctl[n]}` : ''}</text>`;
    const orde = Object.keys(D).sort((p, q) => !!on(p) - !!on(q));
    const sw = `<svg class="beeld datapad" style="--min:760px" viewBox="8 14 888 492" role="img" aria-label="${aria}">
      ${orde.map(k => `<path class="draad ${kl(k)}" d="${D[k][0]}"/>`).join('')}
      ${blok(42, 268, 24, 64, 'PC', 'aan')}${blok(100, 262, 96, 76, 'Instruction|memory', bk('instr'))}${alu(168, 78, 38, 64, '+', bk('pcadd'))}<text x="140" y="128">4</text>
      <g class="blok control ${bk('op')}"><ellipse cx="352" cy="172" rx="52" ry="26"/><text x="352" y="172">Control</text></g>
      ${blok(318, 246, 120, 116, 'Registers', bk('rs1', 'rs2', 'rd', 'wb'))}${blok(340, 398, 72, 44, 'Imm Gen', bk('imm'))}
      ${mux(494, 304, 62, bk('alu2'))}${alu(560, 252, 56, 104, 'ALU', bk('alu', 'nul'))}${blok(494, 412, 60, 36, 'ALU ctrl', bk('funct', 'op'))}
      ${blok(684, 284, 100, 124, 'Data|memory', bk('mem', 'bmem'))}${mux(826, 304, 62, bk('wb'))}
      ${alu(612, 150, 38, 64, '+', bk('br'))}<g class="blok ${bk('nul')}"><path d="M690 192h16a14 14 0 0 1 0 28h-16z"/><text x="703" y="206">&amp;</text></g>${mux(752, 96, 64, 'aan')}
      ${orde.filter(k => on(k) && w[k] !== undefined && D[k][1]).map(k => `<text class="waarde" x="${D[k][1][0]}" y="${D[k][1][1]}">${w[k]}</text>`).join('')}
      ${ct('RegWrite', 378, 236)}${ct('ALUSrc', 505, 378)}${ct('MemWrite', 734, 274)}${ct('memToReg', 850, 290)}${ct('Branch', 686, 236, 'start')}${ct('PCSrc', 780, 178, 'start')}${ct('ALUOp', 524, 402)}
    </svg>`;
    return `<div class="schuif">${sw}</div>`;
  }
  const BASIS = ['pc', 'pcadd', 'vier', 'instr', 'op', 'npc', 'funct'];
  /* Draden die ertoe doen, per soort instructie */
  const PAD = {
    R: [...BASIS, 'pc4', 'rs1', 'rs2', 'rd', 'a', 'b', 'alu2', 'alu', 'aluwb', 'wb'],
    lw: [...BASIS, 'pc4', 'rs1', 'rd', 'inimm', 'imm', 'a', 'alu2', 'alu', 'mem', 'wb'],
    sw: [...BASIS, 'pc4', 'rs1', 'rs2', 'inimm', 'imm', 'a', 'b', 'alu2', 'alu', 'wd', 'bmem'],
    beq: [...BASIS, 'rs1', 'rs2', 'inimm', 'imm', 'immbr', 'pcbr', 'a', 'b', 'alu2', 'nul', 'sel', 'br', 'pc4'],
  };
  const CTL = {
    R: { ALUOp: '10', RegWrite: 1, ALUSrc: 0, memToReg: 0, Branch: 0, MemWrite: 0 }, lw: { ALUOp: '00', RegWrite: 1, ALUSrc: 1, memToReg: 1, Branch: 0, MemWrite: 0 },
    sw: { ALUOp: '00', RegWrite: 0, ALUSrc: 1, memToReg: 0, Branch: 0, MemWrite: 1 }, beq: { ALUOp: '01', RegWrite: 0, ALUSrc: 0, memToReg: 0, Branch: 1, MemWrite: 0 },
  };
  return { teken, PAD, CTL };
})();
