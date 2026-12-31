/* Module 5 · speler: de pipelined processor, klokcyclus per klokcyclus */
/* Datapath met pipeline registers, 430 breed. v: per stage (IF tot WB) de waarden uit draden(), of niets als de stage leeg is.
   Blauw is wat de instructie in die stage deze cyclus gebruikt. */
function pijppad(v, aria) {
  const [F, D, E, M, W] = v, S = v.map(w => w && Datapath.CTL[w.soort]), is = (w, ...s) => +(!!w && s.includes(w.soort));
  const spring = +(M?.doel !== undefined), schrijft = w => is(w, 'R', 'lw');
  const draden5 = [
    /* IF. Een branch die springt, zet in MEM het doel op de PC. */
    ['M296 92H303V46H3V150H10', spring], ['M84 77H88V57H7V126H10', F && !spring], ['M22 138H28', F || spring], ['M46 138H54M50 138V77H56', F], ['M50 98H92', is(F, 'beq')], ['M88 138H92', F],
    /* ID */
    ['M102 98H186', is(D, 'beq')], ['M102 138H107', D], ['M107 138V120H116', D], ['M107 138H116', is(D, 'R', 'sw', 'beq')], ['M107 138V222H114M148 222H186', is(D, 'lw', 'sw', 'beq')], ['M107 138V248H186', schrijft(D)], ['M107 138V308H114M170 308H186', D],
    ['M170 122H186', D], ['M170 160H186', is(D, 'R', 'sw', 'beq')],
    /* EX */
    ['M196 98H240M205 222V86H240', is(E, 'beq')], ['M196 222H205V185H212', is(E, 'lw', 'sw')], ['M196 222H205', is(E, 'beq')], ['M196 122H238', E], ['M196 160H212', is(E, 'R', 'beq')], ['M196 160H200V207H286', is(E, 'sw')], ['M226 172H238', E],
    ['M272 92H286M276 136H286', is(E, 'beq')], ['M276 154H286', is(E, 'R', 'lw', 'sw')], ['M196 248H286', schrijft(E)],
    /* MEM */
    ['M296 136H308V108H316', is(M, 'beq')], ['M296 154H314', is(M, 'lw', 'sw')], ['M296 154H301V222H359', is(M, 'R')], ['M296 207H307V186H314', is(M, 'sw')], ['M350 166H359', is(M, 'lw')], ['M296 248H359', schrijft(M)],
    /* WB */
    ['M369 166H384', is(W, 'lw')], ['M369 222H384', is(W, 'R')], ['M398 194H408V275H165V180', schrijft(W)], ['M369 248H378V262H156V180', schrijft(W)],
  ].map(([d, a]) => [d, +!!a]).sort((p, q) => p[1] - q[1]).map(([d, a]) => draad(d, a)).join('');
  const kl = a => a ? 'blauw' : 'vol', vlak = (x, y, b, h, t, o, a) => `<rect class="${kl(a)}" x="${x}" y="${y}" width="${b}" height="${h}" rx="3"/>` + label(x + b / 2, y + h / 2 - (o ? 6 : 0), t, 'mini') + (o ? label(x + b / 2, y + h / 2 + 7, o, 'mini') : '');
  const mux5 = (x, y, h, b, a) => `<path class="vol ${a ? 'kleur' : ''}" d="M${x} ${y}l${b} 8v${h - 16}l-${b} 8z"/>`, cijfer = (x, y, n, k) => label(x, y, n, `mini ${k ? 'b vet' : ''}`);
  const signalen = (x, w, s, l) => l.map((n, i) => label(x, 293 + i * 15, n === 'MemRead' || s?.[n] !== undefined || !w ? `${n}${w ? ` <tspan class="b vet">${n === 'MemRead' ? is(w, 'lw') : s[n]}</tspan>` : ''}` : n, `mini nauw links ${w ? '' : 'grijs'}`)).join('');
  return circuit(430, 334, aria, draden5 + knoop5([50, 138], [107, 138], [200, 160], [205, 222], [301, 154])
    + [[92, D, 'IF/ID'], [186, E, 'ID/EX'], [286, M, 'EX/MEM'], [359, W, 'MEM/WB']].map(([x, w], i) => `<rect class="${kl(w)}" x="${x}" y="62" width="10" height="194" rx="2"/>` + (i ? `<rect class="${kl(w)}" x="${x}" y="284" width="10" height="46" rx="2"/>` : '')).join('')
    + [[47, 'IF'], [144, 'ID'], [241, 'EX'], [329, 'MEM'], [401, 'WB']].map(([x, n], i) => label(x, 9, n, 'as vet') + label(x, 27, v[i] ? v[i].kort : '–', `c mini ${v[i] ? 'b vet' : 'grijs'}`)).join('')
    + mux5(10, 112, 52, 12, F || spring) + cijfer(16, 128, 0, F && !spring) + cijfer(16, 148, 1, spring) + vlak(28, 114, 18, 48, 'PC', '', F) + vlak(54, 108, 34, 60, 'instr.', 'mem.', F) + vlak(56, 66, 28, 22, '+ 4', '', F)
    + vlak(116, 106, 54, 74, 'registers', '', D || schrijft(W)) + vlak(114, 206, 34, 32, 'Imm', 'Gen', is(D, 'lw', 'sw', 'beq')) + vlak(114, 292, 56, 32, 'control', '', D)
    + vlak(240, 76, 32, 30, '+', '', is(E, 'beq')) + mux5(212, 148, 50, 14, E) + cijfer(218, 162, 0, is(E, 'R', 'beq')) + cijfer(218, 184, 1, is(E, 'lw', 'sw')) + `<path class="vol ${E ? 'kleur' : ''}" d="M238 110L276 128V166L238 184V156L246 147L238 138Z"/>` + label(261, 147, 'ALU', 'mini')
    + vlak(316, 98, 34, 20, 'AND', '', is(M, 'beq')) + label(333, 88, `PCSrc${M ? ` ${spring}` : ''}`, `mini ${spring ? 'b vet' : ''}`) + vlak(314, 138, 36, 62, 'data', 'mem.', is(M, 'lw', 'sw')) + mux5(384, 150, 88, 14, schrijft(W)) + cijfer(390, 168, 1, is(W, 'lw')) + cijfer(390, 220, 0, is(W, 'R'))
    + signalen(200, E, S[2], ['ALUOp', 'ALUSrc']) + signalen(300, M, S[3], ['Branch', 'MemRead', 'MemWrite']) + signalen(371, W, S[4], ['RegWrite', 'memToReg']));
}

/* Eén rij per stage: [wat er in het pipeline register links staat, wat de stage doet] */
function pijprijen(v) {
  const g = x => min(x), c = x => `<code>${x}</code>`, r = (n, w) => `${n} = ${g(w)}`;
  const doe = [
    w => [`PC = ${w.pc}`, `instructie op adres ${w.pc} ophalen`],
    w => [w.soort === 'beq' ? `de instructie, PC = ${w.pc}` : 'de instructie', `lezen: ${[r(w.rs1, w.a), ...(w.rs2 ? [r(w.rs2, w.b)] : []), ...(w.imm !== undefined ? [r('imm', w.imm)] : [])].join(', ')}`],
    w => [[...(w.soort === 'beq' ? [`PC = ${w.pc}`] : []), g(w.a), ...(w.rs2 ? [g(w.b)] : []), ...(w.imm !== undefined ? [`imm = ${g(w.imm)}`] : []), ...(w.rd ? [`rd = ${w.rd.slice(1)}`] : [])].join(', '), `${w.a} ${w.op} ${w.alu2} = ${g(w.alu)}${w.soort === 'beq' ? `, en het doel ${w.pc} − ${-w.imm} = ${w.pc + w.imm}` : ''}`],
    w => w.soort === 'beq' ? [`doel ${w.pc + w.imm}, ${c('isZero')} = ${+(w.alu === 0)}`, w.doel !== undefined ? `springen: PC wordt ${w.doel} op de flank` : 'niet springen'] : [`${g(w.alu)}${w.soort === 'sw' ? `, ${g(w.b)}` : ''}${w.rd ? `, rd = ${w.rd.slice(1)}` : ''}`, w.soort === 'lw' ? `adres ${w.alu} lezen: ${w.mem}` : w.soort === 'sw' ? `${w.b} bewaren op adres ${w.alu}` : 'niets, enkel doorgeven'],
    w => w.rd ? [`${g(w.wb)}, rd = ${w.rd.slice(1)}`, `${w.rd} wordt ${g(w.wb)}`] : ['niets nodig', 'niets'],
  ];
  return Pijp.FASEN.map((f, i) => [`<b>${f}</b>`, ...(v[i] ? [c(v[i].kort), ...doe[i](v[i])] : ['–', '–', '–'])]);
}

deel(5, 'pijpspeler', 'De pipeline in werking', {
  lead: 'Je kent de vijf stages, de registers ertussen en de diagrammen. Hier zie je de volledige pipelined processor, en volg je cyclus per cyclus hoe vijf instructies er samen doorheen schuiven.',
  bron: 'Opname 05 Les 2, 51:07–1:20:50 · slides 5, p. 48–57, 61 en 63–64 · boek §4.7',
  bouw(root) {
    /* Alle beginwaarden. De vijf instructies hangen niet van elkaar af, dus ze mogen na elkaar berekend worden. */
    const begin = { x: { 1: 100, 2: 20, 3: 5, 4: 3, 5: 30, 6: 12, 11: VOORAF.x11, 12: VOORAF.x12 }, m: { 140: 7, 148: 9 } };
    const loop = (bron, pc = 0) => { let z = { pc, ...begin }; return bron.split('\n').map(t => { const [w, na] = draden(t, z); z = na; w.kort = w.soort === 'beq' ? 'beq' : `${t.split(' ')[0]} ${w.rd || w.rs2}`; return w; }); };
    const vijf = loop(VIJF), keus = [['Alle vijf', vijf], ['Enkel lw', vijf.slice(0, 1)], ['Enkel sw', loop('sw x12, 48(x1)')], ['Enkel beq', loop(VOLG.beq.t, VOLG.beq.pc)]];
    tekst(root, `<p>Het circuit is dat van de single-cycle processor, met vier pipeline registers ertussen. Elk onderdeel staat nu in de stage waar het gebruikt wordt. De register file staat in ID, maar een instructie schrijft er pas in als ze in WB zit.</p>
      <p>Dit zijn de vijf instructies van het vorige deel, met hun adres.</p>
      ${tabel(['Adres', 'Instructie'], vijf.map(w => [w.pc, `<code>${w.t}</code>`]), { cls: 'smal' })}
      <p>In het begin is x1 = 100, x2 = 20, x3 = 5, x4 = 3, x5 = 30 en x6 = 12. Op adres 140 staat 7 en op adres 148 staat 9.</p>
      <p>Elke stap is één klokcyclus. Boven elke stage staat welke instructie erin zit, en wat ze gebruikt is blauw. Wil je eerst één instructie volgen, kies dan ‘Enkel lw’.</p>`);
    const vak = add(root, '<section class="vak"></section>'); let stop, box;
    keuze(vak, 'Instructies', keus.map(([n], k) => [k, n]), 0, k => {
      stop?.(); box?.remove(); box = add(vak, '<div style="margin-top:12px"></div>');
      const I = keus[k][1], balk = add(box, '<div></div>'), v = add(box, '<div class="toestand"><h3 aria-live="polite" style="margin:0"></h3><div data-f></div><div data-t></div></div>');
      stop = speler(balk, I.length + 4, s => {
        const nu = [0, 1, 2, 3, 4].map(f => I[s - f]);
        $('h3', v).textContent = `Cyclus ${s + 1}`;
        $('[data-f]', v).innerHTML = pijppad(nu, `De pipelined processor in cyclus ${s + 1}. ${Pijp.FASEN.map((f, i) => `${f}: ${nu[i] ? nu[i].t : 'leeg'}`).join('. ')}.`);
        $('[data-t]', v).innerHTML = tabel(['Stage', 'Instructie', 'Krijgt', 'Doet'], pijprijen(nu), { cls: 'pijpstand' });
      }, 3500);
    });
    tekst(root, `<p>De kolom ‘Krijgt’ toont wat er tijdens deze cyclus in het register links van de stage staat. Voor ID is dat IF/ID, voor EX is dat ID/EX, en zo verder. IF heeft links geen pipeline register en krijgt zijn adres van de PC. De tabel vermeldt enkel wat de instructie nog nodig heeft. De stuursignalen staan onderaan in de figuur, bij de stage die ze gebruikt.</p>
      <h2>Cyclus 5 van dichtbij</h2>
      <p>Ga bij ‘Alle vijf’ naar cyclus 5. Alle stages zijn bezig, elk met een andere instructie. Rechts schrijft de <code>lw x10</code> zijn waarde in de register file. De 7 en het nummer 10 komen daarvoor samen uit MEM/WB en lopen onderaan terug naar links.</p>
      <p>Op hetzelfde moment leest de <code>lw x13</code> in ID het register x1. De register file werkt dus voor twee instructies tegelijk. In MEM zit de <code>sub</code>, en die gebruikt het data memory niet. Zijn resultaat loopt eronderdoor naar MEM/WB.</p>
      <h2>De load, de store en de branch</h2>
      <p>De <code>lw</code> gebruikt elke stage. De <code>sw</code> neemt de waarde van x12 mee tot in MEM, en doet in WB niets meer.</p>
      <p>De <code>beq</code> staat op adres ${VOLG.beq.pc} en vergelijkt x11 en x12, die allebei ${VOORAF.x11} zijn. In EX trekt de ALU ze van elkaar af, en berekent de adder erboven het doel. Pas in MEM wordt <code>PCSrc</code> 1 en gaat het doel naar de PC. Ondertussen zijn er al andere instructies opgehaald. Wat daarmee gebeurt, lees je in ‘<a href="#m5-branches">Wat komt er na een branch?</a>’.</p>`);
    kern(root, ['In elke cyclus schuift elke instructie één stage op, en neemt ze haar gegevens en stuursignalen mee.', 'De <b>register file</b> wordt in ID gelezen en in WB geschreven, door twee verschillende instructies.', 'De waarde en <b>rd</b> komen samen uit MEM/WB terug.', 'In deze pipeline krijgt de PC het doel van een <code>beq</code> pas na <b>MEM</b>.']);
    return () => stop?.();
  },
});
