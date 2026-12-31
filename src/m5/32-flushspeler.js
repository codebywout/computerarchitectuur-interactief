/* Module 5 · speler: een exception en een branch die springt, klokcyclus per klokcyclus */
/* Elke instructie: { t, kort, soort, van: eerste cyclus, tot: laatste stage (0 = IF), doe: tekst per stage }.
   flush: in cyclus c gaan de instructies in deze stages weg. kies: wat de mux voor de PC dan doorlaat. */
const FLUSH = {
  exception: {
    knop: 'Exception', flush: { c: 5, stages: 3, kies: 'handler' }, begin: 'x1 = 5, x2 = 20, x5 = 12, x6 = 3 en x7 = 100',
    code: [['0x44', 'and x12, x2, x5'], ['0x48', 'or x13, x2, x6'], ['0x4C', 'add x1, x2, x1'], ['0x50', 'sub x15, x6, x7'], ['0x54', 'lw x16, 100(x7)'], ['…', ''], ['0x1C090000', 'sw x26, 1000(x0)']],
    I: [
      { kort: 'and x12', soort: 'R', van: 1, tot: 4, doe: ['ophalen op adres 0x44', 'leest x2 = 20 en x5 = 12', `20 AND 12 = ${20 & 12}`, `geeft ${20 & 12} door`, `x12 wordt ${20 & 12}`] },
      { kort: 'or x13', soort: 'R', van: 2, tot: 4, doe: ['ophalen op adres 0x48', 'leest x2 = 20 en x6 = 3', `20 OR 3 = ${20 | 3}`, `geeft ${20 | 3} door`, `x13 wordt ${20 | 3}`] },
      { kort: 'add x1', soort: 'R', van: 3, tot: 2, doe: ['ophalen op adres 0x4C', 'leest x2 = 20 en x1 = 5', '<b>exception in de ALU</b>, wordt geflusht'] },
      { kort: 'sub x15', soort: 'R', van: 4, tot: 1, doe: ['ophalen op adres 0x50', 'wordt geflusht'] },
      { kort: 'lw x16', soort: 'lw', van: 5, tot: 0, doe: ['wordt geflusht'] },
      { kort: 'handler', soort: 'sw', van: 6, tot: 4, doe: ['ophalen op adres 0x1C090000', 'leest x0 = 0 en x26', '0 + 1000 = 1000', 'bewaart x26 op adres 1000', 'niets'] },
    ],
  },
  branch: {
    knop: 'Branch', flush: { c: 3, stages: 1, kies: 'doel' }, begin: 'x1 = 5, x3 = 5, x4 = 30, x7 = 100 en x8 = 8. Op adres 150 staat 9',
    code: [['36', 'sub x10, x4, x8'], ['40', 'beq x1, x3, doel'], ['44', 'and x12, x2, x5'], ['…', ''], ['72', 'doel: lw x4, 50(x7)']],
    I: [
      { kort: 'sub x10', soort: 'R', van: 1, tot: 4, doe: ['ophalen op adres 36', 'leest x4 = 30 en x8 = 8', `30 − 8 = ${30 - 8}`, `geeft ${30 - 8} door`, `x10 wordt ${30 - 8}`] },
      { kort: 'beq', soort: 'beq', van: 2, tot: 4, doe: ['ophalen op adres 40', '<b>x1 en x3 zijn gelijk</b>, dus springen naar 40 + 32 = 72', 'niets meer', 'niets', 'niets'] },
      { kort: 'and x12', soort: 'R', van: 3, tot: 0, doe: ['wordt geflusht'] },
      { kort: 'lw x4', soort: 'lw', van: 4, tot: 4, doe: ['ophalen op adres 72', 'leest x7 = 100', '100 + 50 = 150', 'leest 9 op adres 150', 'x4 wordt 9'] },
    ],
  },
};
/* Wat zit er in cyclus c in elke stage? Achter een flush schuiven bubbles door. */
const flushstand = (P, c) => Pijp.FASEN.map((_, s) => P.I.find(i => c - i.van === s && s <= i.tot) || (P.I.some(i => c - i.van === s && s > i.tot) ? 'bubble' : undefined));

/* De pipeline met flushsignalen, SEPC en SCAUSE, 430 breed. Rood: wordt geflusht. Groen: slaat op de flank iets op voor de handler. */
function flushpad(P, c, aria) {
  const stand = flushstand(P, c), [F, D, E, M, W] = stand.map(o => o === 'bubble' ? undefined : o), nu = c === P.flush.c, weg5 = s => nu && s < P.flush.stages, exc = P === FLUSH.exception, na = exc && c > P.flush.c;
  const kies = !F ? '' : nu ? P.flush.kies : 'plus', is = (o, ...s) => !!o && s.includes(o.soort), beq = is(D, 'beq'), fout = exc && nu, reg = o => is(o, 'R', 'lw');
  const lijnen = [
    ['M53 138V77H56', F], ['M84 77H88V57H7V118H12', kies === 'plus'], ['M8 188V158H12', kies === 'handler'], ['M131 226V262H3V138H12', kies === 'doel'], ['M26 138H32', F], ['M50 138H56', F], ['M88 138H92', F], ['M53 138V184H92', F],
    ['M102 138H107V104H112', D], ['M107 138V218H116', beq], ['M102 184H186', D], ['M111 184V206H116', beq], ['M158 100H186', D && !beq], ['M158 136H186', is(D, 'R', 'sw')], ['M158 100H169V110M158 136H169V126', beq],
    ['M196 100H232', E && !is(E, 'beq')], ['M196 140H232', E && !is(E, 'beq')], ['M274 120H286', E && !is(E, 'beq') && !weg5(2)], ['M196 184H214', fout],
    ['M296 120H314', is(M, 'lw', 'sw')], ['M301 120V172H359', is(M, 'R')], ['M350 128H359', is(M, 'lw')], ['M369 128H384', is(W, 'lw')], ['M369 172H384', is(W, 'R')], ['M398 150H410V248H154V150', reg(W)],
  ].map(([d, a]) => [d, +!!a]).sort((p, q) => p[1] - q[1]).map(([d, a]) => draad(d, a)).join('');
  const rood = 'style="fill:var(--laat-l);stroke:var(--laat)"', rh = (x, y, b, h, k, r) => `<rect ${r ? rood : `class="${k}"`} x="${x}" y="${y}" width="${b}" height="${h}" rx="3"/>`, kl = a => a ? 'blauw' : 'vol';
  const vlak = (x, y, b, h, t, o, a) => rh(x, y, b, h, kl(a)) + label(x + b / 2, y + h / 2 - (o ? 6 : 0), t, 'mini') + (o ? label(x + b / 2, y + h / 2 + 7, o, 'mini') : ''), mux = (x, y, h, a) => `<path class="vol ${a ? 'kleur' : ''}" d="M${x} ${y}l14 8v${h - 16}l-14 8z"/>`;
  const bewaar = (y, n, w) => rh(214, y, 62, 22, fout ? 'groen' : kl(na)) + label(245, y + 11, `${n}${na ? ` <tspan class="b vet">${w}</tspan>` : ''}`, 'mini');
  return circuit(430, 274, aria, lijnen + knoop5([53, 138], [107, 138], [111, 184], [301, 120])
    + [[92, D, 'IF.Flush'], [186, E, 'ID.Flush'], [286, M, 'EX.Flush'], [359, W, '']].map(([x, o, n], s) => (n && (exc || !s) ? `<path ${weg5(s) ? 'style="stroke:var(--laat);stroke-width:3.5"' : ''} d="M${x + 5} 54V62"/>` + rh(x - 21, 40, 52, 15, 'vol', weg5(s)) + label(x + 5, 48, n, `mini ${weg5(s) ? 'r vet' : ''}`) : '') + rh(x, 62, 10, 174, kl(o), weg5(s))).join('')
    + [[47, 'IF'], [144, 'ID'], [241, 'EX'], [328, 'MEM'], [401, 'WB']].map(([x, n], s) => label(x, 9, n, 'as vet') + (stand[s] === 'bubble' ? wolk(x, 26, 48) + label(x, 27, 'bubble', 'mini') : label(x, 26, stand[s] ? stand[s].kort : '–', `c mini ${stand[s] ? `${weg5(s) ? 'r' : 'b'} vet` : 'grijs'}`))).join('')
    + mux(12, 104, 68, F) + vlak(32, 116, 18, 44, 'PC', '', F) + vlak(56, 108, 32, 60, 'instr.', 'mem.', F) + vlak(56, 66, 28, 22, '+ 4', '', F) + (exc ? label(9, 197, '1C090000', `c mini links ${kies === 'handler' ? 'b vet' : ''}`) : label(9, 197, 'handler', 'mini links grijs'))
    + vlak(112, 86, 46, 64, 'registers', '', D || reg(W)) + vlak(162, 110, 14, 16, '=', '', beq) + vlak(116, 200, 30, 26, 'doel', '', beq)
    + `<path class="vol ${E && !is(E, 'beq') ? 'kleur' : ''}" ${fout ? rood : ''} d="M232 82L274 106V134L232 158V130L242 120L232 110Z"/>` + label(258, 120, 'ALU', 'mini') + bewaar(173, 'SEPC', '4C') + bewaar(204, 'SCAUSE', '12')
    + vlak(314, 100, 36, 50, 'data', 'mem.', is(M, 'lw', 'sw')) + mux(384, 110, 80, reg(W)) + label(390, 129, 1, `mini ${is(W, 'lw') ? 'b vet' : ''}`) + label(390, 172, 0, `mini ${is(W, 'R') ? 'b vet' : ''}`));
}

deel(5, 'flushspeler', 'Een flush in werking', {
  lead: 'Bij een exception en bij een branch die springt, zitten er al instructies in de pipeline die niet verder mogen. Hier zie je in de processor zelf hoe die verdwijnen, en waar de volgende instructie vandaan komt.',
  bron: 'Opname 05 Les 2, 2:04:51–2:07:34 en 2:20:00–2:28:39 · slides 5, p. 80–81 en 86–88 · boek §4.9 en §4.10',
  bouw(root) {
    tekst(root, `<p>De figuur toont de pipeline met vier dingen die we nodig hebben. De mux links kiest de volgende PC uit drie mogelijkheden, van boven naar onder PC + 4, het doel van een branch en het adres van de handler. In ID staan een vergelijker en een adder, want daar beslist onze pipeline over een branch. In EX staan SEPC en SCAUSE. Bovenaan staan de signalen die een pipeline register leegmaken.</p>
      <p>De forwarding unit en de hazard detection unit zijn weggelaten, want in deze voorbeelden heeft geen enkele instructie een waarde nodig die nog onderweg is. Ook de control en de Imm Gen staan er niet bij.</p>
      <p>Elke stap is één klokcyclus. Rood is wat geflusht wordt, en groen is wat op de flank iets bewaart voor de handler.</p>`);
    const vak = add(root, '<section class="vak"></section>'); let stop, box;
    keuze(vak, 'Situatie', Object.entries(FLUSH).map(([k, p]) => [k, p.knop]), 'exception', k => {
      stop?.(); box?.remove(); box = add(vak, '<div style="margin-top:12px"></div>');
      const P = FLUSH[k], n = P.I.at(-1).van + 4;
      add(box, `<div>${tabel(['Adres', 'Instructie'], P.code.map(([a, t]) => [a, t ? `<code>${t}</code>` : '']), { cls: 'smal' })}<p>Vooraf is ${P.begin}.</p></div>`);
      const balk = add(box, '<div></div>'), v = add(box, '<div class="toestand"><h3 aria-live="polite" style="margin:0"></h3><div data-f></div><div data-t></div></div>');
      stop = speler(balk, n, s => {
        const c = s + 1, st = flushstand(P, c), flush = c === P.flush.c;
        $('h3', v).textContent = `Cyclus ${c}${flush ? ': flush' : ''}`;
        $('[data-f]', v).innerHTML = flushpad(P, c, `De pipeline in cyclus ${c}. ${Pijp.FASEN.map((f, i) => `${f}: ${st[i]?.kort || st[i] || 'leeg'}`).join('. ')}.${flush ? ' De flush maakt van de rode instructies bubbles.' : ''}`);
        $('[data-t]', v).innerHTML = tabel(['Stage', 'Instructie', 'Wat gebeurt er?'], Pijp.FASEN.map((f, i) => [`<b>${f}</b>`, ...(st[i] === 'bubble' ? ['bubble', 'niets, alle signalen zijn 0'] : st[i] ? [`<code>${st[i].kort}</code>`, st[i].doe[i]] : ['–', '–'])]), { cls: 'pijpstand drie' });
      }, 3500);
    });
    tekst(root, `<h2>De exception</h2>
      <p>Ga bij ‘Exception’ naar cyclus 5. De <code>add</code> zit in EX, en de ALU merkt een fout in de hardware. In die ene cyclus zet de processor alles klaar.</p>
      <ul><li><code>IF.Flush</code>, <code>ID.Flush</code> en <code>EX.Flush</code> zijn 1. De <code>lw</code>, de <code>sub</code> en de <code>add</code> zelf mogen niet verder.</li><li>Het adres van de <code>add</code> staat klaar voor SEPC. Het is met de instructie meegereisd door IF/ID en ID/EX.</li><li>De oorzaak staat klaar voor SCAUSE. Het boek gebruikt 12 voor een hardwarefout.</li><li>De mux laat het adres van de handler door.</li></ul>
      <p>Op de flank gebeurt dat allemaal tegelijk. In cyclus 6 zitten er bubbles in ID, EX en MEM, en haalt IF de eerste instructie van de handler op. De <code>or</code> zit dan in WB en schrijft gewoon x13. De <code>add</code> komt nooit in WB, dus x1 blijft 5. Dat is precies wat de handler verwacht.</p>
      <p>De speler toont enkel de eerste instructie van de handler, een <code>sw</code> die x26 bewaart. De handler wil dat register zelf gebruiken, en moet het later kunnen terugzetten. In het echt volgen er meteen meer instructies.</p>
      <h2>De branch</h2>
      <p>Bij ‘Branch’ valt de beslissing in cyclus 3. De <code>beq</code> zit in ID en de registers zijn gelijk. De <code>and</code> is dan net opgehaald, en verdwijnt met <code>IF.Flush</code>. De mux kiest het doel, en in cyclus 4 haalt IF de <code>lw</code> op adres 72 op.</p>
      <h2>Het verschil</h2>
      ${tabel(['', 'Branch', 'Exception in EX'], [['Beslist in', 'ID', 'EX'], ['Bubbles', 1, 3], ['De instructie zelf', 'werkt af', 'wordt geflusht'], ['Volgende PC', 'het doel', 'de handler'], ['Bewaart', 'niets', 'SEPC en SCAUSE']], { cls: 'smal' })}
      <p>Het mechanisme is hetzelfde. Een flush zet de stuursignalen op 0, zodat een instructie niets meer kan veranderen. Enkel hoeveel instructies er weg moeten, hangt af van de stage waarin het misgaat. Bij een exception in MEM, bijvoorbeeld een ongeldig adres, zijn dat er vier.</p>`);
    kern(root, ['Een <b>flush</b> werkt op de flank. De instructies zitten er in die cyclus nog, en zijn een cyclus later bubbles.', 'Bij een branch in ID verdwijnt enkel de instructie in <b>IF</b>. De branch zelf werkt af.', 'Bij een exception in EX verdwijnen de instructies in <b>IF, ID en EX</b>, dus ook de schuldige.', 'De PC reist mee door de pipeline registers, zodat <b>SEPC</b> het juiste adres krijgt.']);
    return () => stop?.();
  },
});
