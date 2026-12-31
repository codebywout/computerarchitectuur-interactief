/* Module 5 · speler: één klokcyclus van de single-cycle processor, stap voor stap */
/* Voer één instructie uit en geef alle waarden op de draden terug, in de vorm die padfiguur gebruikt */
function draden(t, z) {
  /* De assembler wil een label. Drie instructies ervoor geven de sprong van −12. */
  const i = instr5(t.startsWith('beq') ? `lus:\nnop\nnop\nnop\n${t.replace('-12', 'lus')}` : t).at(-1), bits = bit5(i.woord >>> 0, 32), soort = { add: 'R', sub: 'R', and: 'R', or: 'R' }[i.naam] || i.naam, S = Datapath.CTL[soort];
  const veld = (h, l) => parseInt(bits.slice(31 - h, 32 - l), 2), rs1 = veld(19, 15), rs2 = veld(24, 20), rd = veld(11, 7), a = z.x[rs1], b = z.x[rs2];
  const w = { t, soort, opcode: bits.slice(25), pc: z.pc, rs1: `x${rs1}`, a };
  if (soort !== 'lw') Object.assign(w, { rs2: `x${rs2}`, b });
  if (soort !== 'R') w.imm = i.imm;
  w.alu2 = S.ALUSrc ? i.imm : b;
  const doe = soort === 'beq' ? 'sub' : soort === 'R' ? i.naam : 'add';
  [w.op, w.alucode, w.alu] = { add: ['+', '0010', a + w.alu2], sub: ['−', '0110', a - w.alu2], and: ['AND', '0000', a & w.alu2], or: ['OR', '0001', a | w.alu2] }[doe];
  if (soort === 'lw') w.mem = z.m[w.alu];
  if (S.RegWrite) { w.rd = `x${rd}`; w.wb = S.memToReg ? w.mem : w.alu; }
  if (S.Branch && w.alu === 0) w.doel = z.pc + i.imm; else w.pc4 = z.pc + 4;
  w.npc = w.doel ?? w.pc4;
  const na = { pc: w.npc, x: { ...z.x }, m: { ...z.m } }; if (S.RegWrite) na.x[rd] = w.wb; if (S.MemWrite) na.m[w.alu] = b;
  return [w, na];
}
const SPELSTAPPEN = ['Instructie ophalen', 'Stuursignalen bepalen', 'Registers en immediate lezen', 'Rekenen met de ALU', 'Het data memory', 'Terug naar de registers', 'De volgende PC', 'De klok tikt'];
/* Uitleg en SystemVerilog bij elke stap: [[tekst, code]] */
function spelteksten(w) {
  const S = Datapath.CTL[w.soort], c = x => `<code>${x}</code>`, naam = { R: 'een rekeninstructie van het R-type', lw: 'een load', sw: 'een store', beq: 'een branch' }[w.soort], som = `${w.a} ${w.op} ${w.alu2 < 0 ? `(${min(w.alu2)})` : w.alu2} = ${min(w.alu)}`;
  return [
    [`De PC bevat ${w.pc}. Dat adres gaat naar het instruction memory, en daar komen de 32 bits van ${c(w.t)} uit.`, 'IMemory IMemory(outPC, instruction);'],
    [`De control kijkt enkel naar de opcode, ${c(w.opcode)}. Dat is ${naam}, en daarmee liggen alle signalen in het kader vast.`, 'Control Control(instruction[6:0],\n  ALUOp, RegWrite, ALUSrc, memToReg,\n  Branch, MemWrite);'],
    [`${w.rs2 ? `Uit de instructie komen de nummers van ${w.rs1} en ${w.rs2}. De register file toont hun inhoud, ${w.a} en ${w.b}.` : `Uit de instructie komt het nummer van ${w.rs1}. De register file toont de inhoud, ${w.a}.`}${w.imm !== undefined ? ` De Imm Gen haalt er het getal ${min(w.imm)} uit.` : ''}`, `assign ra1 = instruction[19:15];\n${w.rs2 ? 'assign ra2 = instruction[24:20];\n' : ''}${w.imm !== undefined ? 'ImmGen ImmGen(instruction, imm);' : ''}`.trim()],
    [`${c('ALUSrc')} is ${S.ALUSrc}, dus de tweede ingang van de ALU is ${S.ALUSrc ? 'de immediate' : `de inhoud van ${w.rs2}`}. De ALU control geeft de code ${w.alucode}, en de ALU berekent ${som}.${w.soort === 'beq' ? ` ${c('isZero')} is dus ${+(w.alu === 0)}.` : ''}`, 'assign alu2 = ALUSrc ? imm : rd2;\nAlu Alu(aluCntrl, rd1, alu2, ALUout,\n  isZero);'],
    [w.soort === 'lw' ? `Wat de ALU berekende, is hier een adres. Op adres ${w.alu} staat ${w.mem}, en die waarde komt uit het data memory.` : w.soort === 'sw' ? `Wat de ALU berekende, is hier een adres. De ${w.b} uit ${w.rs2} staat klaar aan de ingang. ${c('MemWrite')} is 1, dus op de flank komt ze op adres ${w.alu}.` : `Deze instructie heeft het data memory niet nodig. ${c('MemWrite')} is 0, dus er verandert niets.`, 'DataMemory DataMemory(clk, MemWrite,\n  ALUout, rd2, memOut);'],
    [S.RegWrite ? `${c('memToReg')} is ${S.memToReg}, dus de mux kiest de waarde ${S.memToReg ? 'uit het geheugen' : 'van de ALU'}. De ${w.wb} staat nu klaar aan de ingang van de register file, samen met het nummer van ${w.rd}.` : `${c('RegWrite')} is 0, want ${naam} schrijft geen register. Wat er op de draad terug staat, telt dus niet.`, 'assign wd3 = memToReg ? memOut\n                      : ALUout;'],
    [S.Branch ? w.doel !== undefined ? `${c('Branch')} en ${c('isZero')} zijn allebei 1, dus ${c('PCSrc')} is 1. De mux kiest het doel van de sprong, ${w.pc} − ${-w.imm} = ${w.doel}.` : `${c('Branch')} is 1, maar ${c('isZero')} is 0. ${c('PCSrc')} is dus 0, en de mux kiest gewoon ${w.pc} + 4 = ${w.pc4}.` : `${c('Branch')} is 0, dus ${c('PCSrc')} ook. De mux kiest ${w.pc} + 4 = ${w.pc4}.`, 'assign PCSrc = Branch & isZero;\nassign newPC = PCSrc ? branchPC\n                     : normalPC;'],
    [`${S.RegWrite ? `${w.rd} wordt ${w.wb}. ` : S.MemWrite ? `Op adres ${w.alu} komt ${w.b}. ` : ''}De PC wordt ${w.npc}. De groene onderdelen slaan hun nieuwe waarde op, allemaal op dezelfde flank.`, 'always_ff @(posedge clk)'],
  ];
}

deel(5, 'speler', 'De processor in werking', {
  lead: 'Je kent nu elk onderdeel van de single-cycle processor en de code die ze verbindt. Hier volg je hoe een instructie er in één klokcyclus doorheen gaat, van de PC tot de klokflank.',
  bron: 'Opname 05 Les 1, 9:11–32:19 en 1:14:00–1:18:06 · slides 5, p. 6–8, 16 en 22–25 · boek §4.4',
  bouw(root) {
    /* De toestand voor de eerste instructie. Elke volgende instructie begint waar de vorige stopte. */
    let z = { pc: VOLG.add.pc, x: { 3: 0, 6: 0, 7: VOORAF.x7, 11: VOORAF.x11, 12: VOORAF.x12 }, m: { [VOLG.lw.alu]: GELEZEN, [VOLG.sw.alu]: 0 } };
    const I = [['add', VOLG.add.t], ['lw', VOLG.lw.t], ['sw', VOLG.sw.t], ['beq springt', VOLG.beq.t], ['beq springt niet', 'beq x7, x11, -12']].map(([knop, t], k) => { const [w, na] = draden(t, z), r = { knop, w, voor: z, na }; if (k < 3) z = na; return r; });
    tekst(root, `<p>De slides bouwen de processor op in lagen. Eerst zie je enkel de onderdelen en hun draden, op slide 6. Op slide 7 komen de muxen en de control erbij, en slide 16 toont het volledige datapath. Op slides 24 en 25 staat hetzelfde circuit als code. De figuur hieronder brengt dat samen.</p>
      <p>Kies een instructie en ga stap voor stap vooruit. Wat in deze stap gebeurt, is dik blauw. Wat al gebeurd is, blijft dun blauw. Een grijze draad is nog niet aan de beurt, of telt niet mee voor deze instructie. Probeer telkens eerst zelf te voorspellen welke draad de volgende is.</p>`);
    const vak = add(root, '<section class="vak"></section>'); let stop, box;
    keuze(vak, 'Instructie', I.map((r, k) => [k, r.knop]), 0, k => {
      stop?.(); box?.remove(); box = add(vak, '<div style="margin-top:12px"></div>');
      const { w, voor, na } = I[k], T = spelteksten(w), adres = w.soort === 'lw' ? VOLG.lw.alu : VOLG.sw.alu;
      const balk = add(box, '<div></div>'), v = add(box, '<div class="toestand"><div class="stapuitleg" aria-live="polite"></div><div data-f></div><div data-t></div></div>');
      const rij = (n, q, toon = true) => [n, ...[['pc'], ['x', 3], ['x', 6], ['x', 7], ['x', 11], ['x', 12], ['m', adres]].map(([g, i]) => { const f = s => i === undefined ? s[g] : s[g][i]; return toon ? q === na && f(na) !== f(voor) ? `<span class="nieuw">${f(q)}</span>` : f(q) : '·'; })];
      stop = speler(balk, T.length, s => {
        $('.stapuitleg', v).innerHTML = `<h3>${SPELSTAPPEN[s]}</h3><div>${T[s][0]}</div>${code(T[s][1])}`;
        $('[data-f]', v).innerHTML = padfiguur(w, { stap: s });
        $('[data-t]', v).innerHTML = tabel(['', 'PC', 'x3', 'x6', 'x7', 'x11', 'x12', `op ${adres}`], [rij('nu', voor), rij('na de flank', na, s === T.length - 1)], { cls: 'waarheid smal' });
      }, 4500);
    });
    tekst(root, `<p>Onder de figuur staat de toestand, met rechts het word op één adres in het data memory. Die verandert pas in de laatste stap. Tot dan rekent de processor enkel, en staat het resultaat klaar aan de ingangen.</p>
      <h2>Alles gebeurt tegelijk</h2>
      <p>De stappen zijn er om het te kunnen volgen. In het echte circuit wacht geen enkel onderdeel op zijn beurt. De adder berekent PC + 4 al terwijl de instructie nog opgehaald wordt, en de ALU rekent voortdurend met wat er toevallig op haar ingangen staat.</p>
      <p>Na de flank verandert de PC, en die verandering loopt door de draden. Een onderdeel verderop heeft even een foute uitkomst, tot zijn ingangen juist zijn. Dat geeft niet, zolang alles stilstaat voor de volgende flank, want enkel dan wordt er iets opgeslagen.</p>
      <h2>Vier wegen door hetzelfde circuit</h2>
      <p>Vergelijk de instructies met elkaar. Het circuit blijft hetzelfde, en enkel de signalen van de control verschillen.</p>
      ${tabel(['', 'De ALU berekent', 'Op de flank verandert'], [['<code>add</code>', 'de som', 'rd en de PC'], ['<code>lw</code>', 'een adres', 'rd en de PC'], ['<code>sw</code>', 'een adres', 'het geheugen en de PC'], ['<code>beq</code>', 'een verschil', 'enkel de PC']])}
      <p>Bij <code>sub</code>, <code>and</code> en <code>or</code> loopt alles zoals bij de <code>add</code>. Enkel de code van de ALU control is anders.</p>
      <p>De <code>lw</code> heeft de langste weg, want hij gaat door het instruction memory, de register file, de ALU, het data memory en dan terug. De klok moet op hem wachten, ook als er net een <code>beq</code> bezig is.</p>`);
    kern(root, ['Elke instructie volgt dezelfde weg: ophalen, signalen bepalen, lezen, rekenen, geheugen, en terug.', 'De <b>control</b> kiest met de muxen welke waarden meetellen.', 'De toestand verandert enkel op de <b>klokflank</b>, overal tegelijk.', '<code>sw</code> en <code>beq</code> schrijven geen register. De PC verandert bij elke instructie, tenzij een <code>beq</code> naar zichzelf springt.']);
    return () => stop?.();
  },
});
