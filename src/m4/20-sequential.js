/* Module 4 · sequential logic */
/* Raster met aanklikbare 0/1-waarden per cyclus */
function bitraster(root, namen, stand, vers) {
  const el = add(root, `<div class="schuif" style="margin-bottom:12px"><table class="regs" style="width:auto"><tr><th scope="col">Cyclus</th>${stand[namen[0]].map((_, i) => `<th scope="col" style="text-align:center">${i + 1}</th>`).join('')}</tr>${namen.map(n => `<tr><th scope="row">${n}</th>${stand[n].map((_, i) => `<td><button type="button" style="width:40px;padding:0" data-n="${n}" data-i="${i}" aria-label="${n} in cyclus ${i + 1}"></button></td>`).join('')}</tr>`).join('')}</table></div>`);
  const uit = add(root, '<div></div>'), t = () => { el.querySelectorAll('button').forEach(b => { const v = stand[b.dataset.n][b.dataset.i]; b.textContent = v; b.className = v ? 'gekozen' : ''; }); vers(uit); };
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { stand[b.dataset.n][b.dataset.i] ^= 1; t(); } }); t();
}

deel(4, 'flipflop', 'De klok en de flip-flop', {
  lead: 'Een <b>sequential</b> circuit heeft geheugen. Een klok bepaalt <b>wanneer</b> dat geheugen verandert.',
  bron: 'Slides 4 · boek §A.7–A.8',
  bouw(root) {
    tekst(root, `${kader('Sequential logic', '<p>Een circuit waarvan de uitgang afhangt van de huidige én de vroegere ingangen. Het heeft een toestand (state).</p>')}
      <h2>De klok</h2>
      <p>Een <b>clock</b> is een signaal dat op een vast ritme wisselt tussen 0 en 1. De overgang van 0 naar 1 is de <b>stijgende flank</b> (rising edge). In onze circuits verandert elk geheugenelement enkel op die flank. Dat heet <b>edge-triggered</b>, en omdat iedereen dezelfde klok volgt, is het circuit <b>synchronous</b>.</p>
      <h2>De D flip-flop</h2>
      <p>De <b>D flip-flop</b> bewaart één bit. Op elke stijgende flank neemt hij de waarde van ingang d over op uitgang q. Daartussen verandert q niet, wat d ook doet.</p>`);
    const D = [0, 0, 0, 1, 1, 1, 0, 0, 1, 0, 0, 0, 1, 1, 1], q = ['X', ...[0, 1, 2, 3, 4].map(t => D[3 * t + 1])];
    add(root, `<section class="vak">${golf([{ naam: 'clk', klok: true }, { naam: 'd', bit: D, per: 1 / 3 }, { naam: 'q', bit: [null, ...q.slice(1)], na: true, cls: 'uit' }], { n: 5, B: 90, aria: 'q volgt d enkel op de stijgende flank' })}<p>De stippellijnen zijn de stijgende flanken. De korte puls op d in cyclus 3 valt niet op een flank, dus q ziet hem nooit.</p></section>`);
    const d = demo(root, 'Voorspel q', '<p>Wat is q na elke flank? Klik op de waarden van d.</p>');
    const W = { d: [1, 0, 1, 1, 0, 0, 1] };
    bitraster(d, ['d'], W, uit => { uit.innerHTML = golf([{ naam: 'clk', klok: true }, { naam: 'd', bit: W.d }, { naam: 'q', bit: [null, ...W.d], na: true, cls: 'uit' }], { n: 7 }); });
    tekst(root, `<p>Voor de eerste flank is q onbekend.</p>
      <h2>Hoe lang moet een cyclus duren?</h2>
      ${keten([['register'], ['combinational logic'], ['register']])}
      <p>Na een flank komen er nieuwe waarden uit het linkerregister. Die lopen door de combinational logic en moeten <b>stabiel</b> zijn voor de volgende flank. De klok mag dus niet sneller tikken dan het traagste pad door de logica toelaat.</p>
      <p>Omdat enkel de flank telt, mag een circuit een register in dezelfde cyclus lezen én schrijven. Het leest de oude waarde, en de nieuwe verschijnt pas na de flank.</p>
      <p>Een <b>register</b> van n bits is niets anders dan n flip-flops met dezelfde klok.</p>`);
    check(root, 'De langste weg door de logica duurt 2 ns. Wat is de hoogste klokfrequentie (zonder andere vertragingen)?', [['2 GHz', ''], ['500 MHz', ''], ['5 GHz', '']], 1, 'De cyclus duurt minstens 2 ns, en 1 / 2 ns = 0,5 GHz.');
  },
});

deel(4, 'latches', 'Van poorten naar een flip-flop', {
  lead: 'Ook geheugen kan je met poorten bouwen, door een uitgang <b>terug te koppelen</b> naar een ingang.',
  bron: 'Slides 4 · boek §A.8',
  bouw(root) {
    tekst(root, `<h2>Stap 1: de S-R latch</h2><p>Twee NOR-poorten voeden elkaar. S (set) maakt Q gelijk aan 1, R (reset) maakt Q gelijk aan 0. Zijn beide 0, dan blijft Q wat hij was. Dat is het geheugen.</p>`);
    const d = demo(root, 'Zet, reset en onthoud', '<p>Zet S op 1 en daarna terug op 0. Doe dan hetzelfde met R.</p>'); let Q = 0, Qn = 1;
    schakeling(d, { R: 0, S: 0 }, 420, 210, s => {
      for (let i = 0; i < 4; i++) { Q = POORT.NOR(s.R, Qn); Qn = POORT.NOR(s.S, Q); }
      return `${draad('M64 41H170', s.R)}${draad('M64 169H170', s.S)}${draad('M222 50H300M262 50V88L140 122V151H170', Q)}${draad('M222 160H300M242 160V122L140 88V59H170', Qn)}<circle class="knoopje" cx="262" cy="50" r="4"/><circle class="knoopje" cx="242" cy="160" r="4"/>${poort('NOR', 170, 50, Q)}${poort('NOR', 170, 160, Qn)}${ingang('R', 50, 41, s.R)}${ingang('S', 50, 169, s.S)}${uitgang(314, 50, Q, 'Q')}${uitgang(314, 160, Qn, 'Q′')}`;
    }, s => `<p style="margin-top:8px">${s.R && s.S ? '<b>Niet toegelaten.</b> Beide uitgangen zijn 0, terwijl Q′ het omgekeerde van Q moet zijn.' : s.S ? '<b>Set.</b> Q wordt 1.' : s.R ? '<b>Reset.</b> Q wordt 0.' : `<b>Onthouden.</b> Q blijft ${Q}.`}</p>`);
    tekst(root, `<h2>Stap 2: de D latch</h2>
      <p>Twee AND-poorten ervoor maken van S en R één data-ingang D en een klok C. Is C = 1, dan volgt Q de ingang D: S = D en R = D′. Zo kunnen S en R nooit samen 1 zijn. Is C = 0, dan zijn S en R allebei 0 en onthoudt de latch zijn waarde.</p>
      <p>Er blijft een probleem: zolang C = 1 loopt elke verandering van D meteen door. We willen maar één moment per cyclus.</p>
      <h2>Stap 3: de edge-triggered D flip-flop</h2>
      ${keten([['D'], ['latch 1', 'open als clk = 0'], ['latch 2', 'open als clk = 1'], ['Q']])}
      <p>Zet twee D latches na elkaar en geef ze een omgekeerde klok. Is clk 0, dan volgt latch 1 de ingang D, terwijl latch 2 dicht is. Gaat clk naar 1, dan sluit latch 1 en geeft latch 2 de bewaarde waarde door. Er is nooit een open weg van D naar Q. Q neemt dus enkel de waarde over die D op de stijgende flank had.</p>
      <p>De figuur in het boek (en in de slides) reageert op de dalende flank. Daar staat de klok net andersom.</p>`);
    check(root, 'Wat is het verschil tussen een D latch en een D flip-flop?', [['Een latch bewaart geen waarde', ''], ['Een latch is doorlatend zolang de klok hoog is, een flip-flop kijkt enkel op de flank', ''], ['Een flip-flop heeft geen klok nodig', '']], 1);
  },
});

deel(4, 'registers', 'Registers en tellers', {
  lead: 'Elk synchronous circuit heeft dezelfde vorm: een <b>register</b> plus logica die de <b>volgende toestand</b> berekent.',
  bron: 'Slides 4 · boek §A.8 en §A.10',
  bouw(root) {
    tekst(root, `<h2>Een flip-flop in SystemVerilog</h2>
      ${code('module d_ff(input logic clk, d, output logic q);\n  always_ff @(posedge clk)\n    q <= d;\nendmodule')}
      <p><code>always_ff @(posedge clk)</code> betekent: doe dit op elke stijgende flank. Elk signaal dat je erin toekent, wordt een register.</p>
      ${kader('Non-blocking assignment &lt;=', '<p>Gebruik in <code>always_ff</code> altijd <code>&lt;=</code>. Alle rechterkanten gebruiken dan de waarden van <b>voor</b> de flank. Pas daarna veranderen alle linkerkanten tegelijk. Zo gedragen echte flip-flops zich ook.</p>')}
      ${naast('always_ff @(posedge clk) begin\n  q <= r;    // oude r\n  r <= q;    // oude q\nend', '// Voor de flank: q = 1, r = 0\n// Na de flank:   q = 0, r = 1\n// De waarden zijn gewisseld.', 'Wisselen', 'Wat er gebeurt')}
      <h2>Enable en reset</h2>
      <p>Vaak moet een register zijn waarde enkele cycli houden, en moet het in een bekende toestand beginnen:</p>
      ${code('always_ff @(posedge clk)\n  if      (rst) q <= 0;   // reset heeft voorrang\n  else if (en)  q <= d;   // laad een nieuwe waarde\n  // anders: q blijft gelijk')}
      <p>Dit is een gewone flip-flop met twee muxen ervoor. De reset is hier <b>synchronous</b>: ook die werkt pas op de flank.</p>`);
    const d = demo(root, 'Speel met rst, en en d', '<p>Voorspel q en controleer in de golfvorm.</p>'), S = { rst: [1, 0, 0, 0, 0, 1, 0], en: [0, 1, 0, 1, 0, 1, 1], d: [1, 1, 0, 0, 1, 1, 1] };
    bitraster(d, ['rst', 'en', 'd'], S, uit => { const q = [null]; S.d.forEach((v, t) => q.push(S.rst[t] ? 0 : S.en[t] ? v : q[t])); uit.innerHTML = golf([{ naam: 'clk', klok: true }, { naam: 'rst', bit: S.rst }, { naam: 'en', bit: S.en }, { naam: 'd', bit: S.d }, { naam: 'q', bit: q, na: true, cls: 'uit' }], { n: 7 }); });
    tekst(root, `<h2>Een teller</h2>
      <p>De nieuwe waarde mag je berekenen uit de huidige. Dan krijg je een teller:</p>
      ${code("module counter(input logic clk, rst, output logic [3:0] count);\n  always_ff @(posedge clk)\n    if (rst) count <= 0;\n    else     count <= count + 1;\nendmodule")}
      <p>Vier bits tellen van 0 tot 15 en beginnen dan weer bij 0.</p>
      <h2>Fibonacci</h2>
      <p>Twee registers onthouden twee opeenvolgende getallen. Op elke flank schuiven ze op:</p>
      ${code("always_ff @(posedge clk)\n  if (rst) begin current <= 0; next <= 1; end\n  else {current, next} <= {next, current + next};")}`);
    const f = [['X', 'X']]; let a = 0, b = 1; for (let i = 0; i < 7; i++) { f.push([a, b]); [a, b] = [b, a + b]; }
    add(root, `<section class="vak">${golf([{ naam: 'clk', klok: true }, { naam: 'rst', bit: [1, 0, 0, 0, 0, 0, 0] }, { naam: 'current', bus: f.map(x => `${x[0]}`), na: true, cls: 'uit' }, { naam: 'next', bus: f.map(x => `${x[1]}`), na: true, cls: 'uit' }], { n: 7, aria: 'current en next over 7 cycli' })}<p>Twee keer 1 na elkaar bij current zijn twee cycli met dezelfde waarde.</p></section>`);
    quiz(root, 'Even controleren', [
      { v: 'a = 1, b = 2. Na één flank van a <= b; b <= a + b; is …', juist: 1, uitleg: 'Beide rechterkanten gebruiken de oude waarden: a wordt 2 en b wordt 1 + 2.', opties: [['a = 2 en b = 4', 'Dan zou b de nieuwe a gebruiken.'], ['a = 2 en b = 3'], ['a = 2 en b = 2']] },
      { v: 'Hoeveel flip-flops heeft de teller nodig om tot 1000 te tellen?', juist: 2, uitleg: '2⁹ = 512 is te weinig, 2¹⁰ = 1024 volstaat.', opties: [['4'], ['9'], ['10']] },
    ]);
  },
});

deel(4, 'vermenigvuldiger', 'Vermenigvuldigen in hardware', {
  lead: 'Een vermenigvuldiger combineert alles: registers, een adder, een teller en <b>control</b>.',
  bron: 'Slides 4 · boek §3.3',
  bouw(root) {
    tekst(root, `<h2>Zoals op papier</h2>
      <p>Binair vermenigvuldigen is eenvoudig. Voor elke bit van de tweede factor schuif je de eerste factor op. Is de bit 1, dan tel je hem op. Is hij 0, dan niet.</p>
      <p>De hardware gebruikt drie registers:</p>
      <ul><li><b>Multiplicand</b>: de eerste factor. Schuift elke ronde naar links.</li><li><b>Multiplier</b>: de tweede factor. Schuift elke ronde naar rechts, zodat de volgende bit op plaats 0 komt.</li><li><b>Product</b>: begint op 0.</li></ul>`);
    const A = 6, B = 5, n = 4, st = []; let c = A, m = B, p = 0;
    const rij = (nu) => tabel(['Register', 'Bits', 'Waarde'], [['Multiplicand', `<code>${tweeB4(c, 8)}</code>`, c], ['Multiplier', `<code>${tweeB4(m, 4)}</code>`, m], ['Product', `<code>${tweeB4(p, 8)}</code>`, p]], { rij: i => nu.includes(i) ? 'hier' : '' });
    st.push([`Laad de factoren: ${A} en ${B}. Het product is 0.`, rij([0, 1, 2])]);
    for (let r = 1; r <= n; r++) { const b = m & 1; if (b) p += c; st.push([`<b>Ronde ${r}.</b> Bit 0 van de multiplier is ${b}. ${b ? `Tel de multiplicand op bij het product: ${p - c} + ${c} = ${p}.` : 'Tel niets op.'}`, rij(b ? [2] : [1])]); c <<= 1; m >>= 1; st.push([`<b>Ronde ${r}.</b> Schuif de multiplicand naar links en de multiplier naar rechts.${r === n ? ` Dat was de laatste ronde: ${A} × ${B} = ${p}.` : ''}`, rij([0, 1])]); }
    const el = demo(root, `${A} × ${B} met 4 bits`), balk = add(el, '<div></div>'), v = add(el, '<div class="toestand" style="margin-top:12px"><div class="bericht" aria-live="polite"></div><div data-m></div></div>');
    const stop = speler(balk, st.length, i => { $('.bericht', v).innerHTML = `<div>${st[i][0]}</div>`; $('[data-m]', v).innerHTML = st[i][1]; });
    tekst(root, `<p>Het product van twee getallen van 32 bits heeft tot 64 bits nodig. Daarom zijn de multiplicand en het product in de oefening registers van 64 bits.</p>
      <h2>Datapath en control</h2>
      <p>De registers en de adder vormen het <b>datapath</b>. Het <b>control</b>-deel kijkt naar bit 0 (het signaal <code>test</code>) en stuurt <code>write</code>, <code>shiftleft</code> en <code>shiftright</code>. Je ziet dezelfde opdeling terug in de processor van module 5.</p>
      <h2>Het load/valid-protocol</h2>
      <ol><li>De gebruiker zet de factoren op de ingangen en maakt <code>load</code> 1.</li><li>Zodra load weer 0 is, begint de berekening.</li><li>Is het product klaar, dan maakt de hardware <code>valid</code> 1.</li></ol>
      <p>Zo hoeft de gebruiker niet te weten hoeveel cycli de berekening duurt.</p>`);
    check(root, 'Waarom schuift de multiplier naar rechts?', [['Om hem te halveren', 'Dat is het effect op het getal, niet de reden.'], ['Zo staat de volgende bit telkens op plaats 0', ''], ['Om overflow te vermijden', '']], 1, 'Control hoeft dan enkel bit 0 te bekijken.');
    return stop;
  },
});
const tweeB4 = (v, n) => v.toString(2).padStart(n, '0').slice(-n);

deel(4, 'begrip', 'Begrip toetsen', {
  lead: 'Combinational logic berekent, flip-flops onthouden. Meer heb je niet nodig om een processor te bouwen.',
  bron: 'Module 4 herhaald',
  bouw(root) {
    waarOnwaar(root, [
      ['Met enkel NOR-poorten kan je elk combinational circuit bouwen.', 1, 'Met NOR kan je NOT maken, en daarmee OR en AND.'],
      ['Een mux is een sequential circuit.', 0, 'De uitgang hangt enkel af van de ingangen van nu.'],
      ['In always_comb gebruik je =, in always_ff &lt;=.', 1, 'Zo komt de simulatie overeen met de hardware.'],
      ['Een synchronous reset werkt onmiddellijk, ook zonder flank.', 0, 'Hij werkt pas op de volgende stijgende flank.'],
      ['Een case zonder default kan een circuit met geheugen beschrijven.', 1, 'Voor de vergeten gevallen moet het circuit de oude waarde onthouden.'],
      ['De for-lus in een always_comb-blok kost één klokcyclus per herhaling.', 0, 'De lus wordt uitgerold tot hardware die alles tegelijk doet.'],
    ]);
    vragen(root, 'Ontwerp zelf', [
      ['Schrijf een one_bit_adder in SystemVerilog.', code('module one_bit_adder(input  logic a, b, CarryIn,\n                     output logic Sum, CarryOut);\n  assign Sum      = a ^ b ^ CarryIn;\n  assign CarryOut = a & b | a & CarryIn | b & CarryIn;\nendmodule')],
      ['Schrijf een register van 8 bits dat bij shift = 1 één plaats naar rechts schuift en links din binnenlaat.', code('always_ff @(posedge clk)\n  if (shift) q <= {din, q[7:1]};')],
      ['Schrijf een teller die van 0 tot 9 telt en dan herbegint.', code("always_ff @(posedge clk)\n  if (rst || count == 4'd9) count <= 0;\n  else                      count <= count + 1;")],
    ]);
  },
});
