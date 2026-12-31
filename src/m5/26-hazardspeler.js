/* Module 5 · speler: forwarding en stalls, klokcyclus per klokcyclus */
/* Voer een programma uit in de pipeline met forwarding. Geeft per cyclus wat er in elke stage zit. begin: { x, m } */
function hazardloop(bron, begin) {
  const pl = Pijp.plan(instr5(bron), true), x = { ...begin.x }, m = { ...begin.m }, reken = { sub: ['−', (a, b) => a - b], add: ['+', (a, b) => a + b], and: ['AND', (a, b) => a & b], or: ['OR', (a, b) => a | b], lw: ['+', (a, b) => a + b], sw: ['+', (a, b) => a + b] };
  const L = pl.map((o, k) => {
    const { i } = o, rs = i.fmt === 'I' ? [i.rs1] : [i.rs1, i.rs2], [teken, f] = reken[i.naam];
    /* Wat de register file in ID toont: het resultaat van de laatste schrijver die dan al in WB zit, of de beginwaarde */
    const lees = r => { const p = pl.slice(0, k).findLastIndex(q => q.i.rd === r && q.i.fmt !== 'S' && q.WB <= o.ID); return p < 0 ? begin.x[r] : pl[p].res; };
    const bron5 = rs.map(r => ({ r, oud: lees(r), nu: x[r], van: o.fw.find(q => q.r === r)?.van || 'ID/EX' }));
    const tweede = i.fmt === 'R' ? bron5[1].nu : i.imm, uit = f(bron5[0].nu, tweede);
    o.res = i.naam === 'lw' ? m[uit] : uit;
    if (i.naam === 'sw') m[uit] = bron5[1].nu; else x[i.rd] = o.res;
    return Object.assign(o, { kort: `${i.naam} x${i.naam === 'sw' ? i.rs2 : i.rd}`, bron5, teken, tweede, uit });
  });
  /* Een cyclus wachten in ID laat een bubble na in EX, MEM en WB */
  const bubble = (c, d) => L.some(o => c - d >= o.start && c - d < o.ID);
  return Array.from({ length: Pijp.cycli(L) }, (_, n) => {
    const c = n + 1, stall = L.find(o => c >= o.start && c < o.ID);
    return { stall, in: [L.find(o => c >= o.IF && c < o.start), L.find(o => c >= o.start && c <= o.ID), ...['EX', 'MEM', 'WB'].map((f, j) => L.find(o => o[f] === c) || (bubble(c, j + 1) ? 'bubble' : undefined))] };
  });
}

/* De pipeline met forwarding unit en hazard detection unit, 430 breed. Dik blauw: deze waarde wordt doorgegeven. Geel: deze stage wacht. */
function hazardpad({ in: v, stall }, aria) {
  const [F, D, E, M, W] = v.map(o => o === 'bubble' ? undefined : o), [A, B] = E ? E.bron5 : [], van = q => q ? ({ 'EX/MEM': '10', 'MEM/WB': '01' }[q.van] || '00') : '', a = van(A), b = van(B), load = o => o?.i.naam === 'lw', store = o => o?.i.naam === 'sw', schrijft = o => !!o && !store(o), geeft = [a, b].includes('01');
  /* [pad, gebruikt, doorgegeven] */
  const D5 = [
    ['M24 155H34M68 155H78', F], ['M88 155H106', D], ['M160 104H176', D], ['M160 174H176', D && !load(D)], ['M186 104H214', a === '00'], ['M186 174H214', b === '00'],
    ['M308 155H314V78H200V120', a === '10' || b === '10', 1], ['M200 120H214', a === '10', 1], ['M200 120V190H214', b === '10', 1],
    ['M192 244V206', geeft, 1], ['M192 206H214', b === '01', 1], ['M192 206V136H214', a === '01', 1],
    ['M230 120H244', E], ['M230 190H244', E && !load(E) && !store(E)], ['M237 190V226H298', store(E)], ['M284 155H298', E],
    ['M308 155H322', load(M) || store(M)], ['M308 155H314V212H370', M && !load(M) && !store(M)], ['M308 226H318V186H322', store(M)], ['M358 164H370', load(M)],
    ['M380 164H392', load(W)], ['M380 212H392', schrijft(W) && !load(W)], ['M406 188H418V244H192', schrijft(W) || geeft, geeft], ['M192 244H133V204', schrijft(W)],
    ['M186 274H212', E], ['M308 274H316V308H262V300', M], ['M380 274H388V316H240V300', W],
  ].map(([d, aan, door]) => [d, +!!aan, +!!(aan && door)]).sort((p, q) => p[1] - q[1] || p[2] - q[2]).map(([d, aan, door]) => draad(d, aan).replace('draad aan', door ? 'draad aan' : 'draad aan eerder')).join('');
  const wacht = 'M92 49H83V62M83 49H14V130M172 53H181V62', kl = o => o ? 'blauw' : 'vol', vast = o => stall ? 'geel' : kl(o), vlak = (x, y, br, h, t, o, k) => `<rect class="${k}" x="${x}" y="${y}" width="${br}" height="${h}" rx="3"/>` + label(x + br / 2, y + h / 2 - (o ? 6 : 0), t, 'mini') + (o ? label(x + br / 2, y + h / 2 + 7, o, 'mini') : '');
  const mux = (x, y, h, br, aan) => `<path class="vol ${aan ? 'kleur' : ''}" d="M${x} ${y}l${br} 8v${h - 16}l-${br} 8z"/>`, kies = (y, s) => ['00', '10', '01'].map((n, i) => label(222, y + i * 16, n, `c mini ${n === s ? 'b vet' : ''}`)).join('');
  const balk = (x, o, onder) => `<rect class="${o}" x="${x}" y="62" width="10" height="174" rx="2"/>` + (onder ? `<rect class="${o}" x="${x}" y="254" width="10" height="48" rx="2"/>` : ''), rd = (x, o) => o ? label(x, 262, schrijft(o) ? `rd = x${o.i.rd}` : 'geen rd', `mini links ${schrijft(o) ? '' : 'grijs'}`) : '';
  return circuit(430, 322, aria, D5 + draad(wacht, 0).replace('<path', `<path${stall ? ' style="stroke:var(--let);stroke-width:3.5"' : ''}`) + draad('M186 70H196V45H172', stall ? 1 : 0).replace('draad aan', 'draad aan eerder')
    + knoop5([200, 120], [192, 206], [237, 190], [314, 155], [192, 244])
    + balk(78, vast(D)) + balk(176, kl(E), 1) + balk(298, kl(M), 1) + balk(370, kl(W), 1)
    + [[40, 'IF'], [133, 'ID'], [245, 'EX'], [339, 'MEM'], [404, 'WB']].map(([x, n], i) => label(x, 9, n, 'as vet') + (v[i] === 'bubble' ? wolk(x, 27, 48) + label(x, 28, 'bubble', 'mini') : label(x, 27, v[i] ? v[i].kort : '–', `c mini ${v[i] ? 'b vet' : 'grijs'}`))).join('')
    + vlak(92, 40, 80, 18, 'hazard detection', '', stall ? 'geel' : 'vol') + vlak(4, 130, 20, 50, 'PC', '', vast(F)) + vlak(34, 118, 34, 74, 'instr.', 'mem.', kl(F)) + vlak(106, 90, 54, 114, 'registers', '', kl(D || schrijft(W)))
    + mux(214, 90, 60, 16, a) + kies(104, a) + mux(214, 160, 60, 16, b) + kies(174, b) + `<path class="vol ${E ? 'kleur' : ''}" d="M244 102L284 132V178L244 208V168L254 155L244 142Z"/>` + label(268, 155, 'ALU', 'mini')
    + vlak(322, 135, 36, 63, 'data', 'mem.', kl(load(M) || store(M))) + mux(392, 148, 80, 14, schrijft(W)) + label(398, 165, 1, `mini ${load(W) ? 'b vet' : ''}`) + label(398, 212, 0, `mini ${schrijft(W) && !load(W) ? 'b vet' : ''}`)
    + `<rect class="${kl(E)}" x="212" y="252" width="78" height="48" rx="3"/>` + label(251, 262, 'forwarding unit', 'mini') + ['A', 'B'].map((n, i) => label(251, 276 + i * 14, `Forward${n}${[a, b][i] ? ` <tspan class="b vet">${[a, b][i]}</tspan>` : ''}`, 'mini')).join('')
    + rd(320, M) + rd(383, W));
}

/* Eén rij per stage: [stage, instructie, wat er gebeurt] */
function hazardrijen({ in: v, stall }) {
  const g = x => min(x), haak = x => x < 0 ? `(${g(x)})` : x, doe = [
    () => stall ? 'blijft staan, want de PC staat stil' : 'ophalen',
    o => o === stall ? `wacht: x${o.door.r} komt uit de load in EX` : `leest ${o.bron5.map(q => `x${q.r} = ${g(q.oud)}${q.oud !== q.nu ? ' (nog de oude)' : ''}`).join(' en ')}`,
    o => { const door = o.bron5.filter(q => q.van !== 'ID/EX'); return `${door.map(q => `<b>x${q.r} = ${g(q.nu)} uit ${q.van}</b>`).join(' en ')}${door.length ? '<br>' : ''}${g(o.bron5[0].nu)} ${o.teken} ${haak(o.tweede)} = ${g(o.uit)}`; },
    o => o.i.naam === 'lw' ? `leest ${g(o.res)} op adres ${o.uit}` : o.i.naam === 'sw' ? `bewaart ${g(o.bron5[1].nu)} op adres ${g(o.uit)}` : `geeft ${g(o.uit)} door`,
    o => o.i.naam === 'sw' ? 'niets' : `x${o.i.rd} wordt ${g(o.res)}`,
  ];
  return Pijp.FASEN.map((f, i) => [`<b>${f}</b>`, ...(v[i] === 'bubble' ? ['bubble', 'niets, alle signalen zijn 0'] : v[i] ? [`<code>${v[i].kort}</code>`, doe[i](v[i])] : ['–', '–'])]);
}

deel(5, 'hazardspeler', 'Forwarding en stalls in werking', {
  lead: 'De vorige twee delen gaven de regels om een waarde door te geven of een instructie te laten wachten. Hier zie je in de processor zelf wanneer elke regel toeslaat, en langs welke draad de waarde loopt.',
  bron: 'Opname 05 Les 2, 1:27:32–1:55:49 · slides 5, p. 68–74 · boek §4.8',
  bouw(root) {
    const keus = [
      ['Forwarding', KETEN, { x: { 1: 5, 2: 10, 3: 25, 5: 12, 6: 3, 15: 6 }, m: {} }],
      ['Load-use', 'lw x2, 20(x1)\nand x4, x2, x5\nor x8, x2, x6\nadd x9, x4, x2', { x: { 1: 100, 2: 10, 4: 1, 5: 12, 6: 3 }, m: { 120: 9 } }],
      ['Twee kandidaten', 'add x1, x1, x2\nadd x1, x1, x3\nadd x1, x1, x4', { x: { 1: 1, 2: 2, 3: 3, 4: 4 }, m: {} }],
    ].map(([n, bron, begin]) => ({ n, bron, begin, C: hazardloop(bron, begin) }));
    tekst(root, `<p>De figuur toont de pipeline van daarnet, met twee onderdelen erbij. De forwarding unit staat onderaan en stelt de twee muxen voor de ALU in. De hazard detection unit staat bovenaan en kan de PC en IF/ID tegenhouden. Om plaats te maken zijn enkele onderdelen weggelaten, zoals de control, de Imm Gen en de mux die voor de ALU een immediate kiest.</p>
      <p>De drie programma’s ken je al. ‘Forwarding’ is de <code>sub</code> met vier instructies die x2 lezen, en ‘Load-use’ is de <code>lw</code> waarop een <code>and</code> moet wachten. Bij ‘Twee kandidaten’ schrijven drie instructies na elkaar x1.</p>
      <p>Elke stap is één klokcyclus. Een dikke blauwe draad geeft een waarde door aan de ALU. Wat geel is, moet wachten.</p>`);
    const vak = add(root, '<section class="vak"></section>'); let stop, box;
    keuze(vak, 'Programma', keus.map((q, k) => [k, q.n]), 0, k => {
      stop?.(); box?.remove(); box = add(vak, '<div style="margin-top:12px"></div>');
      const { bron, begin, C } = keus[k]; add(box, `${code(bron)}<p>Vooraf is ${Object.entries(begin.x).map(([r, w]) => `x${r} = ${w}`).join(', ').replace(/, ([^,]*)$/, ' en $1')}.${Object.entries(begin.m).map(([p, w]) => ` Op adres ${p} staat ${w}.`).join('')}</p>`.replace(/^/, '<div>') + '</div>');
      const balk = add(box, '<div></div>'), v = add(box, '<div class="toestand"><h3 aria-live="polite" style="margin:0"></h3><div data-f></div><div data-t></div></div>');
      stop = speler(balk, C.length, s => {
        $('h3', v).textContent = `Cyclus ${s + 1}${C[s].stall ? ': stall' : ''}`;
        $('[data-f]', v).innerHTML = hazardpad(C[s], `De pipeline met forwarding in cyclus ${s + 1}. ${Pijp.FASEN.map((f, i) => `${f}: ${C[s].in[i]?.kort || C[s].in[i] || 'leeg'}`).join('. ')}.${C[s].stall ? ' De PC en IF/ID houden hun waarde.' : ''}`);
        $('[data-t]', v).innerHTML = tabel(['Stage', 'Instructie', 'Wat gebeurt er?'], hazardrijen(C[s]), { cls: 'pijpstand drie' });
      }, 3500);
    });
    tekst(root, `<h2>Een waarde doorgeven</h2>
      <p>Ga bij ‘Forwarding’ naar cyclus 3. De <code>and</code> leest x2 in ID en krijgt nog de oude 10. In cyclus 4 zit hij in EX, en de <code>sub</code> in MEM. De forwarding unit ziet dat rd in EX/MEM gelijk is aan rs1 in ID/EX, en zet <code>ForwardA</code> op 10. De ALU rekent dus met −20, en de 10 telt niet meer mee.</p>
      <p>In cyclus 5 heeft de <code>or</code> x2 nodig als tweede getal. De <code>sub</code> is ondertussen in WB, dus wordt <code>ForwardB</code> 01. De waarde komt nu uit MEM/WB. Ze loopt over dezelfde draad die ook naar de register file gaat.</p>
      <h2>Een bubble maken</h2>
      <p>Bij ‘Load-use’ grijpt in cyclus 3 de hazard detection unit in. De <code>lw</code> zit in EX, en de <code>and</code> in ID wil x2 lezen. De PC en IF/ID worden geel, want ze houden op de flank hun oude waarde.</p>
      <p>In cyclus 4 zitten de <code>and</code> en de <code>or</code> daarom nog op dezelfde plaats. De <code>lw</code> is wel verder gegaan, en in EX zit nu een bubble. In cyclus 5 staat de waarde van de <code>lw</code> in MEM/WB, en krijgt de <code>and</code> ze via <code>ForwardA</code>. Er is dus één cyclus gewacht, en de forwarding deed de rest.</p>
      <h2>De jongste telt</h2>
      <p>Bij ‘Twee kandidaten’ staat er in cyclus 5 twee keer x1 klaar. In EX/MEM is dat 6 en in MEM/WB is dat 3. De derde <code>add</code> neemt de 6, want die komt van de instructie vlak ervoor.</p>`);
    kern(root, ['De <b>forwarding unit</b> vergelijkt registernummers en stelt de twee muxen voor de ALU in.', 'Wat in ID gelezen werd, mag oud zijn. Enkel wat de ALU in EX krijgt, telt.', 'De <b>hazard detection unit</b> houdt de PC en IF/ID één cyclus vast. Zo ontstaat er een <b>bubble</b> in EX.', 'Na die ene stall komt de waarde van de load via forwarding uit <b>MEM/WB</b>.']);
    return () => stop?.();
  },
});
