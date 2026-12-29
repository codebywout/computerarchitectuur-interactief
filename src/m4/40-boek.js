/* Module 4 · aanvullingen uit het boek */
deel(4, 'delen', 'Delen in hardware', {
  lead: 'Delen is herhaald <b>proberen af te trekken</b>, zoals bij een staartdeling.',
  bron: 'Aanvulling uit het boek §3.4',
  bouw(root) {
    tekst(root, `<p class="formule">dividend = quotient × divisor + remainder</p>
      <p>De hardware lijkt op die van de vermenigvuldiger. De divisor begint in de linkerhelft van zijn register en schuift elke ronde naar rechts. Het remainder-register begint met het dividend.</p>
      <ol><li>Trek de divisor af van de remainder.</li><li>Is het resultaat niet negatief? Schuif een 1 in de quotient. Is het wel negatief? Tel de divisor weer op en schuif een 0 in de quotient.</li><li>Schuif de divisor één plaats naar rechts.</li></ol>`);
    const b = (v, n) => (v < 0 ? v + 2 ** n : v).toString(2).padStart(n, '0'), A = 7, D = 2, N = 4, st = []; let d = D << N, r = A, q = 0;
    const rij = nu => tabel(['Register', 'Bits', 'Waarde'], [['Quotient', `<code>${b(q, 4)}</code>`, q], ['Divisor', `<code>${b(d, 8)}</code>`, d], ['Remainder', `<code>${b(r, 8)}</code>`, komma(r)]], { rij: i => nu.includes(i) ? 'hier' : '' });
    st.push([`Laad 7 in de remainder en zet de divisor 2 in de linkerhelft: 2 · 16 = 32.`, rij([1, 2])]);
    for (let i = 1; i <= N + 1; i++) { const o = r; r -= d; st.push([`<b>Ronde ${i}.</b> Trek af: ${o} − ${d} = ${komma(r)}.`, rij([2])]); if (r < 0) { r += d; q = q << 1; st.push([`<b>Ronde ${i}.</b> Negatief. Tel ${d} weer op en schuif een 0 in de quotient.`, rij([0, 2])]); } else { q = q << 1 | 1; st.push([`<b>Ronde ${i}.</b> Niet negatief. Schuif een 1 in de quotient.`, rij([0])]); } d >>= 1; st.push([`<b>Ronde ${i}.</b> Schuif de divisor naar rechts.${i > N ? ` Klaar: 7 / 2 = ${q}, rest ${r}.` : ''}`, rij([1])]); }
    const el = demo(root, '7 / 2 met 4 bits'), balk = add(el, '<div></div>'), v = add(el, '<div class="toestand" style="margin-top:12px"><div class="bericht" aria-live="polite"></div><div data-m></div></div>');
    const stop = speler(balk, st.length, i => { $('.bericht', v).innerHTML = `<div>${st[i][0]}</div>`; $('[data-m]', v).innerHTML = st[i][1]; });
    tekst(root, `<p>Met n bits zijn er n + 1 rondes nodig, één meer dan bij vermenigvuldigen.</p>
      <h2>Negatieve getallen</h2>
      <p>De quotient is negatief als de tekens verschillen. De remainder krijgt het teken van het <b>dividend</b>:</p>
      ${tabel(['Deling', 'Quotient', 'Remainder'], [[7, 2], [-7, 2], [7, -2], [-7, -2]].map(([x, y]) => [`${komma(x)} / ${komma(y)}`, komma(Math.trunc(x / y)), komma(x % y)]))}
      <h2>Delen door 0</h2>
      <p>RISC-V geeft geen exception bij delen door 0 of bij overflow. De software moet de divisor dus zelf controleren.</p>
      <h2>Sneller vermenigvuldigen en delen</h2>
      <p>De vermenigvuldiger kan zuiniger: product en multiplier delen één register, en optellen en schuiven gebeuren in dezelfde cyclus. Hij kan ook sneller: gebruik voor elke bit een eigen adder en tel de tussenresultaten op in een <b>boom</b>. Met 32 bits volstaan dan log₂(32) = 5 optellingen na elkaar.</p>
      <p>Bij delen lukt dat niet, want je moet het teken van de aftrekking kennen voor je verder kan. Snelle delers <b>voorspellen</b> daarom meerdere bits van de quotient, en verbeteren een foute gok later.</p>`);
    check(root, 'Wat geeft rem voor −7 en 2?', [['1', 'Dan zou de quotient −4 zijn.'], ['−1', ''], ['0', '']], 1, '−7 = −3 · 2 + (−1).');
    return stop;
  },
});

deel(4, 'structuur', 'Two-level logic, ROM en de ALU afwerken', {
  lead: 'Elke truth table past in een vaste structuur: een laag <b>AND</b> en daarna een laag <b>OR</b>.',
  bron: 'Aanvulling uit het boek §A.3 en §A.5',
  bouw(root) {
    tekst(root, `${kader('Sum of products', '<p>Een formule die bestaat uit AND-termen (products), verbonden met OR (sum). Buiten het omkeren van de ingangen zijn er maar twee lagen poorten nodig.</p>')}
      ${tabel(['Structuur', 'Hoe', 'Grootte'], [['<b>PLA</b> (programmable logic array)', 'een AND-laag maakt de nodige product terms, een OR-laag combineert ze per uitgang', 'enkel rijen die een 1 geven, en elke term maar één keer'], ['<b>ROM</b> (read-only memory)', 'de ingangen zijn een adres, de inhoud is de truth table', 'alle 2ⁿ rijen, dus verdubbelt per extra ingang']])}
      <h2>Don’t cares</h2>
      <p>Soms maakt een waarde niet uit. Dan schrijf je X in de truth table. Een <b>output don’t care</b> betekent dat de uitgang bij die ingangen vrij is. Een <b>input don’t care</b> betekent dat de uitgang niet van die ingang afhangt. Met die vrijheid maken tools een kleiner circuit. Voorbeeld: memToReg bij een store, want er wordt toch niets naar een register geschreven.</p>
      <h2>De ALU afwerken</h2>
      <p>Een ALU van 32 bits heeft nog drie toevoegingen nodig:</p>
      <ul><li><b>Aftrekken.</b> Eén signaal, <b>Bnegate</b>, keert b om én zet de eerste CarryIn op 1.</li><li><b>slt.</b> Bereken a − b. Is dat negatief, dan is a &lt; b. De tekenbit van het resultaat gaat naar bit 0, en alle andere bits worden 0. Bij overflow is de tekenbit fout, dus daar is een correctie nodig.</li><li><b>Zero.</b> Neem de NOR van alle 32 resultaatbits. Die is enkel 1 als alles 0 is. Zo test <code>beq</code> of twee registers gelijk zijn.</li></ul>
      ${tabel(['ALU control', 'Ainvert', 'Bnegate', 'Operation', 'Functie'], [['0000', 0, 0, '00', 'AND'], ['0001', 0, 0, '01', 'OR'], ['0010', 0, 0, '10', 'add'], ['0110', 0, 1, '10', 'subtract'], ['0111', 0, 1, '11', 'set less than'], ['1100', 1, 1, '00', 'NOR']])}
      <p>NOR komt gratis: a′ AND b′ is hetzelfde als NOT (a OR b).</p>
      ${kader('Ripple carry', '<p>In deze ALU loopt de overdracht van bit 0 tot bit 31 door elke cel. Hoe meer bits, hoe langer het duurt. Snelle adders berekenen de overdracht vooraf.</p>')}`);
    quiz(root, 'Even controleren', [
      { v: 'Een functie heeft 10 ingangen en 4 uitgangen. Hoeveel bits telt de ROM?', juist: 2, uitleg: '2¹⁰ = 1024 rijen van 4 bits.', opties: [['40'], ['1024'], ['4096']] },
      { v: 'Welke ALU-bewerking gebruikt beq?', juist: 1, uitleg: 'Is a − b gelijk aan 0, dan is Zero 1.', opties: [['OR'], ['subtract'], ['set less than']] },
    ]);
  },
});

deel(4, 'timing', 'Setup time en de register file', {
  lead: 'Een flip-flop heeft even <b>rust</b> nodig rond de flank. Met flip-flops, muxen en een decoder bouw je een register file.',
  bron: 'Aanvulling uit het boek §A.7 en §A.8',
  bouw(root) {
    tekst(root, `${kader('Setup time en hold time', '<p><b>Setup time</b>: hoe lang de ingang al stabiel moet zijn <b>voor</b> de flank.<br><b>Hold time</b>: hoe lang de ingang stabiel moet blijven <b>na</b> de flank. Die is meestal 0 of heel klein.</p>')}
      <p>De klokperiode moet dus lang genoeg zijn voor drie dingen: de flip-flop geeft zijn nieuwe waarde, de combinational logic rekent, en het resultaat is op tijd stabiel.</p>
      <p class="formule">periode ≥ vertraging flip-flop + traagste logica + setup time</p>`);
    const d = demo(root, 'Hoe snel mag de klok?');
    regelaars(d, [['p', 'Vertraging flip-flop (ps)', 10, 100, 10, 30], ['c', 'Traagste logica (ps)', 50, 900, 10, 400], ['s', 'Setup time (ps)', 10, 100, 10, 20]], v => { const t = v.p + v.c + v.s; let u = $('[data-u]', d); u ??= add(d, '<div data-u style="margin-top:12px"></div>'); u.innerHTML = `<p>${v.p} + ${v.c} + ${v.s} = <b>${t} ps</b>. De klok mag hoogstens ${komma(1000 / t, 2)} GHz zijn.</p>`; }, 0);
    tekst(root, `<h2>De register file</h2>
      <p>De register file van RISC-V heeft 32 registers. Per cyclus kan je er twee lezen en één schrijven.</p>
      <ul><li><b>Lezen</b> is combinational. Elke read port is een grote mux: het registernummer kiest welk van de 32 registers naar buiten komt. Twee read ports zijn dus twee muxen.</li><li><b>Schrijven</b> gebeurt op de flank. Een decoder maakt van het registernummer 32 lijnen, waarvan er één 1 is. Elke lijn gaat door een AND met RegWrite. Enkel het gekozen register neemt de data over.</li></ul>
      <p>Lees en schrijf je hetzelfde register in dezelfde cyclus, dan krijg je bij het lezen de <b>oude</b> waarde. De nieuwe verschijnt pas na de flank. Bij de pipeline in module 5 is een andere afspraak nodig: daar schrijft men in de eerste helft van de cyclus en leest men in de tweede.</p>`);
    check(root, 'Welk onderdeel kiest het register waarin geschreven wordt?', [['Een mux', 'Die gebruik je bij het lezen.'], ['Een decoder', ''], ['De ALU', '']], 1);
  },
});
