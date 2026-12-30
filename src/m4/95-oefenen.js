/* Module 4 · extra oefeningen met uitgewerkte oplossing */
deel(4, 'oefenen', 'Oefeningen met oplossing', {
  lead: 'Een module in SystemVerilog lezen lukt pas goed als je zelf de waarden invult, flank na flank. In deze oefeningen doe je dat, en zoek je ook fouten in code die er op het eerste gezicht goed uitziet.',
  bron: 'Eigen oefeningen bij module 4',
  bouw(root) {
    const b4 = v => v.toString(2).padStart(4, '0');
    const SOM = 'module som(\n  input  logic clk, rst, en,\n  input  logic [3:0] d,\n  output logic [3:0] s\n);\n  always_ff @(posedge clk)\n    if      (rst) s <= 0;\n    else if (en)  s <= s + d;\nendmodule';
    const inS = { rst: [1, 0, 0, 0, 0], en: [1, 1, 1, 0, 1], d: [6, 5, 9, 4, 3] }, uitS = ['X']; inS.d.forEach((d, i) => { const o = uitS[i]; uitS.push(inS.rst[i] ? 0 : inS.en[i] ? (o + d) % 16 : o); });
    const FLANK = 'module begin_van(\n  input  logic clk, a,\n  output logic p\n);\n  logic x, y;\n  always_ff @(posedge clk)\n  begin\n    x <= a;\n    y <= x;\n  end\n  assign p = x & ~y;\nendmodule';
    const A = [0, 1, 1, 1, 0, 1], X = [0], Y = [0]; A.forEach((a, i) => { X.push(a); Y.push(X[i]); }); const P = X.map((x, i) => x & (1 - Y[i]));
    const RIJ = 'always_ff @(posedge clk)\n  if (rst) q <= 4\'b0001;\n  else     q <= {q[2:0], q[3] ^ q[2]};', Q = [1]; for (let i = 0; i < 6; i++) { const q = Q[i]; Q.push(q << 1 & 15 | (q >> 3 ^ q >> 2) & 1); }
    const FOUT = 'module teller(\n  input  logic clk, rst, en,\n  output logic [7:0] n\n);\n  logic [3:0] next;\n\n  always_comb\n    if (en) next = n + 1;\n\n  always_ff @(posedge clk)\n    if (rst) n = 0;\n    else     n = next;\nendmodule';
    const GOED = 'module teller(\n  input  logic clk, rst, en,\n  output logic [7:0] n\n);\n  logic [7:0] next;\n\n  always_comb\n    if (en) next = n + 1;\n    else    next = n;\n\n  always_ff @(posedge clk)\n    if (rst) n <= 0;\n    else     n <= next;\nendmodule';
    const TIMER = 'module timer(\n  input  logic clk, start,\n  input  logic [7:0] d,\n  output logic klaar\n);\n  logic [7:0] n;\n  always_ff @(posedge clk)\n    if      (start)  n <= d;\n    else if (n != 0) n <= n - 1;\n  assign klaar = (n == 0);\nendmodule';
    const REEKS = 'module twee(\n  input  logic clk, rst, in,\n  output logic out\n);\n  typedef enum logic [1:0]\n    {S0, S1, S2} state_t;\n  state_t state, next;\n\n  always_ff @(posedge clk)\n    if (rst) state <= S0;\n    else     state <= next;\n\n  always_comb\n    if (!in)              next = S0;\n    else if (state == S0) next = S1;\n    else                  next = S2;\n\n  assign out = (state == S2);\nendmodule';
    tekst(root, `<p>Neem pen en papier, en klik de oplossing pas open als je zelf een antwoord hebt. De opgaven en oplossingen zijn eigen werk van deze site, geen officiële examenvragen.</p>`);
    vragen(root, 'Circuits', [
      ['Een brandkast heeft twee sleutels, A en B, en een alarm C. De uitgang Y moet 1 zijn als er precies één sleutel gebruikt wordt terwijl het alarm uit staat (C = 0). Maak de truth table en schrijf de formule op.',
        `${tabel(['A', 'B', 'C', 'Y', 'Term'], Array.from({ length: 8 }, (_, i) => { const a = i >> 2, b = i >> 1 & 1, c = i & 1, y = (a ^ b) & (1 - c); return [a, b, c, y ? '<b>1</b>' : 0, y ? (a ? 'A · B′ · C′' : 'A′ · B · C′') : '']; }), { cls: 'smal' })}<p>Er zijn twee rijen met een 1, dus twee mintermen. Verbind ze met een OR.</p><p class="formule">Y = A′ · B · C′ + A · B′ · C′</p><p>Met een XOR kan het korter. Die geeft net 1 als A en B verschillen, dus Y = (A XOR B) · C′.</p>`],
      ['Een ALU van 4 bits trekt af door B om te keren en er 1 bij te tellen. Reken zo 5 − 7 uit.',
        `<p>A is ${b4(5)}. B is ${b4(7)}, en omgekeerd is dat ${b4(8)}. De 1 komt binnen als eerste carry.</p><p class="formule">${b4(5)} + ${b4(8)} + 1 = ${b4(14)}</p><p>De hoogste bit is 1, dus signed is dit een negatief getal. Het is 14 − 16 = −2, en dat klopt.</p>`],
      ['Van een register gaat een waarde door een optelling (1,5 ns) en een mux (0,5 ns) naar een ander register. Een tweede pad gaat enkel door een schakeling van 1,2 ns. Hoe snel mag de klok tikken? Wat win je als die schakeling dubbel zo snel wordt? De tijd die de flip-flops zelf nodig hebben, laten we weg.',
        '<p>Het eerste pad duurt 1,5 + 0,5 = 2 ns en het tweede 1,2 ns. De klok moet wachten op het traagste, dus een cyclus duurt minstens 2 ns. Dat is 500 MHz.</p><p>Een snellere schakeling in het tweede pad levert niets op, want het eerste bepaalt de klok. Je moet dus de optelling of de mux sneller maken.</p>'],
    ]);
    vragen(root, 'Lees de code', [
      [`Vul s aan na elke flank, met de ingangen uit de tabel. ${code(SOM)}${tabel(['Flank', 'rst', 'en', 'd'], inS.d.map((d, i) => [i + 1, inS.rst[i], inS.en[i], d]), { cls: 'smal' })}`,
        `${golf([{ naam: 'clk', klok: true }, { naam: 'd', bus: inS.d.map(String) }, { naam: 's', bus: uitS.map(String), na: true, cls: 'uit' }], { n: 5, B: 52, aria: `s is na de flanken achtereenvolgens ${uitS.slice(1).join(', ')}` })}<p>Voor de eerste flank is s onbekend, en dat toont de X. Flank 1 zet s op 0, want de reset gaat voor op enable. Daarna komt er 5 bij en dan 9, samen 14.</p><p>Op flank 4 is en 0, dus blijft s gelijk. Op flank 5 is 14 + 3 = 17, en dat past niet in 4 bits. Er blijft 17 − 16 = ${uitS[5]} over.</p>`],
      [`x en y beginnen op 0, en a is achtereenvolgens ${A.join(', ')}. Teken x, y en p. Wat doet dit circuit? ${code(FLANK)}`,
        `${golf([{ naam: 'clk', klok: true }, { naam: 'a', bit: A }, { naam: 'x', bit: X, na: true }, { naam: 'y', bit: Y, na: true }, { naam: 'p', bit: P, na: true, cls: 'uit' }], { n: 6, B: 44, aria: `p is 1 na flank 2 en na flank 6` })}<p>x neemt op elke flank a over. y krijgt op diezelfde flank de oude x, en loopt dus één cyclus achter. p is 1 als x al 1 is en y nog 0.</p><p>Het circuit geeft dus één cyclus een 1 telkens als a van 0 naar 1 gaat. Blijft a langer 1, dan wordt p vanzelf weer 0.</p>`],
      [`Schrijf q op na de reset en na de zes volgende flanken. Wat gebeurt er als q ooit 0000 wordt? ${code(RIJ)}`,
        `${tabel(['Flank', 'q', 'q[3] ^ q[2]'], Q.map((q, i) => [i ? i : 'reset', `<code>${b4(q)}</code>`, (q >> 3 ^ q >> 2) & 1]), { cls: 'smal' })}<p>Bij elke flank schuift q één plaats naar links. Rechts komt de XOR van de twee hoogste bits binnen, en dat is de laatste kolom van de rij erboven.</p><p>Bij 0000 is die XOR 0, dus blijft q voor altijd 0000. Daarom zet de reset q op 0001 en niet op 0.</p>`],
      [`Hoeveel flip-flops maakt de tool hiervan? ${code('logic [7:0] a, b, c;\n\nalways_ff @(posedge clk)\nbegin\n  a <= d;\n  b <= a;\nend\n\nassign c = a + b;')}`,
        '<p>Zestien. a en b krijgen hun waarde in <code>always_ff</code>, en tellen elk 8 bits. c wordt telkens berekend uit a en b. Dat is combinational logic, dus er is geen geheugen voor nodig.</p>'],
    ]);
    vragen(root, 'Zoek de fouten', [
      [`Deze teller van 8 bits moet enkel tellen als en 1 is. Er zitten drie soorten fouten in. ${code(FOUT)}`,
        `<ol><li><b>next is te smal.</b> Hij telt 4 bits, dus de teller komt nooit verder dan 15.</li><li><b>De <code>else</code> ontbreekt.</b> Als en 0 is, krijgt next geen waarde. Hij moet dan zijn oude waarde onthouden, en dat maakt een latch.</li><li><b>In <code>always_ff</code> staat <code>=</code>.</b> Daar hoort <code>&lt;=</code>, zodat alle registers tegelijk veranderen.</li></ol><p>Dit is een juiste versie.</p>${code(GOED)}`],
      [`Deze twee regels moeten a en b bij elke flank van plaats wisselen. Wat gebeurt er echt? ${code('always_ff @(posedge clk)\n  a <= b;\nassign b = a;')}`,
        `<p>De <code>assign</code> is een vaste draad. b is dus op elk moment gelijk aan a, en heeft geen eigen geheugen. Op de flank krijgt a dan zijn eigen waarde, en er verandert nooit iets.</p><p>Om te wisselen moeten beide waarden in een register staan, met beide regels in <code>always_ff</code>.</p>${code('always_ff @(posedge clk)\nbegin\n  a <= b;\n  b <= a;\nend')}`],
    ]);
    vragen(root, 'Ontwerp zelf', [
      ['Schrijf een module die het verschil tussen twee unsigned getallen van 8 bits geeft, en altijd het kleinste van het grootste aftrekt. Voor 5 en 9 is dat dus 4.',
        `${code('module verschil(\n  input  logic [7:0] a, b,\n  output logic [7:0] y\n);\n  assign y = (a > b) ? a - b\n                     : b - a;\nendmodule')}<p>In hardware zijn dat twee aftrekkingen, een vergelijking en een mux. Beide verschillen worden altijd berekend, en de mux kiest het juiste.</p>`],
      ['Schrijf een timer. Is start 1 op een flank, dan laadt hij d. Daarna telt hij bij elke flank af tot 0, en blijft daar staan. De uitgang klaar is 1 zolang de teller op 0 staat.',
        `${code(TIMER)}<p>Er is een register nodig voor n, dus een <code>always_ff</code>. Zonder de test <code>n != 0</code> zou hij na 0 verder tellen met 255. De uitgang klaar volgt meteen uit n en krijgt daarom een <code>assign</code>.</p>`],
      [`Schrijf een Moore-machine waarvan de uitgang 1 is als de ingang minstens twee flanken na elkaar 1 was. Welke toestanden heb je nodig? ${NIET}`,
        `<p>De machine moet weten hoeveel enen er net na elkaar kwamen. Meer dan twee onderscheiden hoeft niet, dus volstaan drie toestanden.</p>${tabel(['Toestand', 'Betekenis', 'in = 0', 'in = 1', 'out'], [['S0', 'laatst een 0', 'S0', 'S1', 0], ['S1', 'één 1', 'S0', 'S2', 0], ['S2', 'twee of meer', 'S0', 'S2', 1]])}${code(REEKS)}`],
    ]);
  },
});
