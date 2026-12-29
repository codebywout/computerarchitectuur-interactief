/* Module 4 · aanvullingen uit het boek */
deel(4, 'delen', 'Delen in hardware', {
  lead: 'Delen is herhaald <b>proberen af te trekken</b>, zoals bij een staartdeling.',
  bron: 'Aanvulling uit het boek §3.4',
  bouw(root) {
        tekst(root, `<p>Delen is het omgekeerde van vermenigvuldigen. Je zoekt hoeveel keer de <b>divisor</b> (deler) in het <b>dividend</b> past. Dat aantal is het <b>quotient</b>, en wat overschiet is de <b>remainder</b> (rest):</p>
      <p class="formule">dividend = quotient × divisor + remainder</p>
      <p>De hardware lijkt op die van de vermenigvuldiger. De divisor begint in de linkerhelft van zijn register en schuift elke ronde naar rechts, en het remainder-register begint met het dividend. Een circuit kan niet op het zicht zien of de divisor erin past. Het probeert het daarom: het trekt de divisor af van de remainder. Is het resultaat niet negatief, dan paste hij, en schuift er een 1 in het quotient. Is het wel negatief, dan telt het de divisor er weer bij op en schuift er een 0 in. Daarna schuift de divisor een plaats naar rechts. Volg 7 / 2:</p>`);
    const b = (v, n) => (v < 0 ? v + 2 ** n : v).toString(2).padStart(n, '0'), A = 7, D = 2, N = 4, st = []; let d = D << N, r = A, q = 0;
    const rij = nu => tabel(['Register', 'Bits', 'Waarde'], [['Quotient', `<code>${b(q, 4)}</code>`, q], ['Divisor', `<code>${b(d, 8)}</code>`, d], ['Remainder', `<code>${b(r, 8)}</code>`, komma(r)]], { rij: i => nu.includes(i) ? 'hier' : '' });
    st.push([`Laad 7 in de remainder en zet de divisor 2 in de linkerhelft: 2 · 16 = 32.`, rij([1, 2])]);
    for (let i = 1; i <= N + 1; i++) { const o = r; r -= d; st.push([`<b>Ronde ${i}.</b> Trek af: ${o} − ${d} = ${komma(r)}.`, rij([2])]); if (r < 0) { r += d; q = q << 1; st.push([`<b>Ronde ${i}.</b> Negatief. Tel ${d} weer op en schuif een 0 in de quotient.`, rij([0, 2])]); } else { q = q << 1 | 1; st.push([`<b>Ronde ${i}.</b> Niet negatief. Schuif een 1 in de quotient.`, rij([0])]); } d >>= 1; st.push([`<b>Ronde ${i}.</b> Schuif de divisor naar rechts.${i > N ? ` Klaar: 7 / 2 = ${q}, rest ${r}.` : ''}`, rij([1])]); }
    const el = demo(root, '7 / 2 met 4 bits'), balk = add(el, '<div></div>'), v = add(el, '<div class="toestand" style="margin-top:12px"><div class="bericht" aria-live="polite"></div><div data-m></div></div>');
    const stop = speler(balk, st.length, i => { $('.bericht', v).innerHTML = `<div>${st[i][0]}</div>`; $('[data-m]', v).innerHTML = st[i][1]; });
        tekst(root, `<p>Met n bits zijn er n + 1 rondes nodig, één meer dan bij vermenigvuldigen. Met negatieve getallen rekent men eerst met de positieve waarden en zet men daarna de tekens goed. Het quotient is negatief als de tekens verschillen, en de remainder krijgt het teken van het dividend:</p>
      ${tabel(['Deling', 'Quotient', 'Remainder'], [[7, 2], [-7, 2], [7, -2], [-7, -2]].map(([x, y]) => [`${komma(x)} / ${komma(y)}`, komma(Math.trunc(x / y)), komma(x % y)]))}
      <p>RISC-V meldt geen fout bij delen door 0 of bij overflow. De software moet de divisor dus zelf controleren.</p>
      <p>Beide circuits kunnen beter. De vermenigvuldiger kan zuiniger: in plaats van de multiplicand naar links te schuiven, schuif je het product naar rechts. Dan volstaan een multiplicand en een adder van 32 bits, en kan de multiplier in de rechterhelft van het productregister staan. Optellen en schuiven kunnen bovendien in dezelfde cyclus. Hij kan ook veel sneller: geef elke bit van de multiplier een eigen adder en tel de tussenresultaten twee per twee op, in de vorm van een <b>boom</b>. Bij 32 bits staan er dan maar log₂(32) = 5 adders na elkaar. Bij delen lukt dat niet, omdat je het teken van een aftrekking moet kennen voor je verder kan. Snelle delers <b>voorspellen</b> daarom meerdere bits van het quotient tegelijk en verbeteren een foute gok later.</p>
      <p>Vermenigvuldigen en delen kunnen dezelfde hardware gebruiken, want beide hebben een register van 64 bits nodig dat schuift en een ALU van 32 bits. Negatieve getallen vermenigvuldig je zoals je ze deelt: eerst de positieve waarden, daarna het teken. In RISC-V geeft <code>mul</code> de onderste 32 bits van het product. De bovenste 32 bits vraag je op met <code>mulh</code> (beide signed), <code>mulhu</code> (beide unsigned) of <code>mulhsu</code> (één van elk), en daarmee kan je ook nagaan of het product in 32 bits past. Voor delen zijn er <code>div</code> en <code>divu</code>, en voor de rest <code>rem</code> en <code>remu</code>. Ook over de opbouw van zulke schakelingen vertelt het boek nog iets.</p>`);
    check(root, 'Wat geeft rem voor −7 en 2?', [['1', 'Dan zou de quotient −4 zijn.'], ['−1', ''], ['0', '']], 1, '−7 = −3 · 2 + (−1).');
    return stop;
  },
});

deel(4, 'structuur', 'Two-level logic, ROM en de ALU afwerken', {
  lead: 'Elke truth table past in een vaste structuur: een laag <b>AND</b> en daarna een laag <b>OR</b>.',
  bron: 'Aanvulling uit het boek §A.3 en §A.5',
  bouw(root) {
        tekst(root, `<p>De formule die uit de minterms kwam, heeft altijd dezelfde vorm: een aantal AND-termen (products) verbonden met OR (sum). Dat heet <b>sum of products</b>. Buiten het omkeren van de ingangen zijn er dan maar twee lagen poorten nodig, en dat kan je als een vast rooster op een chip zetten. Een <b>PLA</b> (programmable logic array) heeft een laag AND-poorten die de nodige termen maakt, en een laag OR-poorten die ze per uitgang combineert. Een <b>ROM</b> (read-only memory) bewaart gewoon de hele truth table: de ingangen zijn het adres, en op dat adres staan de uitgangen. Een PLA heeft enkel werk voor de rijen die een 1 geven, en een term die bij meerdere uitgangen hoort, maakt ze maar één keer. Haar grootte groeit met het aantal ingangen en uitgangen maal het aantal termen. Een ROM bewaart alle 2ⁿ rijen, elk zo breed als het aantal uitgangen, en verdubbelt dus met elke ingang erbij. Daar staat tegenover dat je bij een andere functie enkel de inhoud hoeft te veranderen.</p>
      <p>Soms maakt een waarde niet uit, en dan schrijf je X in de truth table. Een <b>output don’t care</b> betekent dat de uitgang bij die ingangen vrij te kiezen is, een <b>input don’t care</b> dat de uitgang niet van die ingang afhangt. Met die vrijheid maakt een tool een kleiner circuit. Bij een store bijvoorbeeld maakt het niet uit welke waarde klaarstaat om in een register te schrijven, want er wordt toch niets geschreven.</p>
      <p>Met deze middelen kan je de ALU van daarnet afwerken. Voor <b>aftrekken</b> keert één signaal, <b>Bnegate</b>, alle bits van b om en zet het ook de eerste CarryIn op 1. Voor <b>slt</b> (set less than) berekent de ALU a − b en kijkt ze naar de tekenbit: is die 1, dan is a &lt; b. Die bit gaat naar bit 0 van het resultaat en alle andere bits worden 0. Bij overflow is de tekenbit fout, en dan is een correctie nodig. Voor <code>beq</code> is er een uitgang <b>Zero</b>, de NOR van alle 32 resultaatbits, die enkel 1 is als het resultaat 0 is.</p>
      ${tabel(['ALU control', 'Ainvert', 'Bnegate', 'Operation', 'Functie'], [['0000', 0, 0, '00', 'AND'], ['0001', 0, 0, '01', 'OR'], ['0010', 0, 0, '10', 'add'], ['0110', 0, 1, '10', 'subtract'], ['0111', 0, 1, '11', 'set less than'], ['1100', 1, 1, '00', 'NOR']])}
      <p>De tabel in het boek noemt enkel de codes voor AND, OR, add en subtract. De laatste twee rijen volgen uit de stuursignalen van de figuur. NOR komt er gratis bij: keer beide ingangen om en neem de AND, want a′ AND b′ is hetzelfde als NOT (a OR b). Eén zwakte blijft. De overdracht moet van bit 0 door elke cel tot bij bit 31 lopen, wat <b>ripple carry</b> heet. Hoe meer bits, hoe langer het duurt. Snellere adders berekenen de overdracht vooraf. Blijft over hoe snel zo’n schakeling mag tikken.</p>`);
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
        tekst(root, `<p>Een flip-flop neemt op de flank de waarde van d over, maar dat lukt niet als d op datzelfde moment nog verandert. De ingang moet al even stil staan <b>voor</b> de flank: de <b>setup time</b>. Ook <b>na</b> de flank moet hij nog even stil blijven: de <b>hold time</b>, die meestal 0 of heel klein is. Ook het doorgeven van de nieuwe waarde naar q duurt even. In één klokperiode moeten dus drie dingen na elkaar passen:</p>
      <p class="formule">periode ≥ vertraging flip-flop + traagste logica + setup time</p>`);
    const d = demo(root, 'Hoe snel mag de klok?');
    regelaars(d, [['p', 'Vertraging flip-flop (ps)', 10, 100, 10, 30], ['c', 'Traagste logica (ps)', 50, 900, 10, 400], ['s', 'Setup time (ps)', 10, 100, 10, 20]], v => { const t = v.p + v.c + v.s; let u = $('[data-u]', d); u ??= add(d, '<div data-u style="margin-top:12px"></div>'); u.innerHTML = `<p>${v.p} + ${v.c} + ${v.s} = <b>${t} ps</b>. De klok mag hoogstens ${komma(1000 / t, 2)} GHz zijn.</p>`; }, 0);
        tekst(root, `<p>Met de bouwstenen van deze module maak je nu ook de <b>register file</b> van RISC-V. Ze heeft 32 registers, waarvan je er per cyclus twee kan lezen en één schrijven. Lezen gaat zonder klok. Elke <b>read port</b> is een grote mux: het registernummer kiest welk van de 32 registers naar buiten komt. Twee read ports zijn dus twee muxen. Schrijven gebeurt op de flank. Een decoder maakt van het registernummer 32 lijnen waarvan er één 1 is, en elke lijn gaat samen met het signaal <code>RegWrite</code> door een AND. Alleen het gekozen register neemt de nieuwe waarde over.</p>
      <p>Lees en schrijf je hetzelfde register in dezelfde cyclus, dan lees je de <b>oude</b> waarde, want de nieuwe verschijnt pas na de flank. Bij de pipeline in module 5 is een andere afspraak nodig: daar schrijft men in de eerste helft van de cyclus en leest men in de tweede. Met registers, een ALU en een klok heb je alle onderdelen om een processor te bouwen.</p>`);
    check(root, 'Welk onderdeel kiest het register waarin geschreven wordt?', [['Een mux', 'Die gebruik je bij het lezen.'], ['Een decoder', ''], ['De ALU', '']], 1);
  },
});
