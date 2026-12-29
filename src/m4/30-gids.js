/* Module 4 · aanvullingen uit de gids over SystemVerilog */
const BUITEN = t => kader('Buiten de selectie van de cursus', `<p>${t} De slides gebruiken dit niet. Het helpt wel om andere code te lezen.</p>`, 'let');

deel(4, 'svcombi', 'SystemVerilog: modules en valkuilen', {
  lead: 'Verbind poorten <b>op naam</b>, en geef elke uitgang op <b>elk pad</b> een waarde.',
  bron: 'Aanvulling uit de gids over SystemVerilog, hoofdstuk 3 en 4',
  bouw(root) {
    tekst(root, `<h2>Een module gebruiken</h2>
      <p>Een module gebruiken heet <b>instantiation</b>. Je geeft elk exemplaar een eigen naam. De draden verbind je op positie of op naam:</p>
      ${code('mux m1(x, y, s, f);                          // op positie\nmux m2(.i0(x), .i1(y), .sel(s), .o(f));      // op naam')}
      <p>Kies liever <b>op naam</b>. Komt er later een poort bij, dan blijven de andere verbindingen juist. Bij een ingebouwde poort zoals <code>and</code> staat de uitgang altijd eerst.</p>
      <h2>Bitwise of logical?</h2>
      ${tabel(['Soort', 'Operatoren', 'Resultaat', 'Met a = 4\'b0110 en b = 4\'b0001'], [['Bitwise', '<code>&amp; | ^ ~</code>', 'vector, bit per bit', '<code>a &amp; b</code> = 4\'b0000'], ['Logical', '<code>&amp;&amp; || !</code>', '1 bit: waar of onwaar', '<code>a &amp;&amp; b</code> = 1, want beide zijn niet 0'], ['Reduction', '<code>&amp;a |a ^a</code>', '1 bit uit één vector', '<code>|a</code> = 1']])}
      <p>Gebruik logical operatoren enkel voor signalen van 1 bit die waar of onwaar betekenen.</p>
      <h2>Getallen en breedtes</h2>
      <ul><li>Een getal zonder breedte, zoals <code>5</code>, is 32 bits en signed. Met een basis erbij, zoals <code>4'd5</code>, is het unsigned.</li><li>Is het doel breder, dan vult SystemVerilog zo’n unsigned getal aan met <b>nullen</b>. Dat is geen sign extension. Die schrijf je zelf: <code>{{16{a[15]}}, a}</code> maakt van 16 bits er 32.</li><li><code>&gt;&gt;</code> vult links aan met nullen. <code>&gt;&gt;&gt;</code> herhaalt de tekenbit, maar enkel als het getal signed is.</li></ul>
      <h2>Wat wordt een if?</h2>
      <ul><li>Een <code>if</code> met <code>else</code> wordt een <b>mux</b>.</li><li>Een keten van <code>else if</code> wordt een rij muxen na elkaar: de eerste ware voorwaarde wint. Dat heet een <b>priority routing network</b>.</li><li>Een <code>case</code> waarvan de gevallen elkaar uitsluiten, wordt één grote mux.</li></ul>
      <h2>De vergeten else</h2>
      ${naast('always_comb\n  if (add) z = x + y;', 'always_comb begin\n  z = x - y;          // standaardwaarde\n  if (add) z = x + y;\nend', 'Fout: latch', 'Juist')}
      <p>Links staat niet wat z is als add 0 is. Het circuit moet dan de oude z onthouden, en dat geeft een <b>latch</b>. Rechts krijgt z eerst een standaardwaarde. Dat is een handige gewoonte: elk pad heeft dan zeker een waarde.</p>
      <p>Dit werkt omdat <code>=</code> een <b>blocking assignment</b> is: de regels gelden na elkaar, zoals in C. De laatste toekenning wint.</p>
      ${kader('casez of case inside', '<p>De slides gebruiken <code>casez</code> met <code>?</code> voor “maakt niet uit”. De gids noemt dat verouderd en raadt <code>case (x) inside</code> aan. Beide geven hetzelfde circuit.</p>')}
      <h2>Parameters</h2>
      ${code('module adder #(parameter N = 32) (\n  input  logic [N-1:0] a, b,\n  output logic [N-1:0] y\n);\n  assign y = a + b;\nendmodule')}
      <p>Met een <b>parameter</b> werkt één module voor elke breedte. <code>adder #(.N(8)) a8(...)</code> maakt een adder van 8 bits. Een <code>localparam</code> is een constante die je van buitenaf niet kan veranderen.</p>
      ${BUITEN('Parameters en <code>case inside</code> staan enkel in de gids.')}`);
    quiz(root, 'Even controleren', [
      { v: "a = 4'b0100 en b = 4'b0010. Wat is a & b, en wat is a && b?".replace(/&/g, '&amp;'), juist: 2, uitleg: 'Bit per bit is er nergens twee keer 1. Als waarheidswaarde zijn beide getallen waar, want ze zijn niet 0.', opties: [['0 en 0'], ['1 en 1'], ['0 en 1']] },
      { v: "a is 16 bits en bevat 16'hFFFE (−2 als signed getal). Je schrijft assign y = a met y van 32 bits. Wat is y?", juist: 0, uitleg: 'logic is standaard unsigned, dus er komen nullen bij.', opties: [["32'h0000FFFE"], ["32'hFFFFFFFE", 'Dat is sign extension, en die moet je zelf schrijven.'], ['X']] },
    ]);
  },
});

deel(4, 'svseq', 'SystemVerilog: het patroon met volgende toestand', {
  lead: 'Splits een circuit met geheugen in drie stukken: <b>state register</b>, <b>next-state logic</b> en <b>output logic</b>.',
  bron: 'Aanvulling uit de gids over SystemVerilog, hoofdstuk 5',
  bouw(root) {
    tekst(root, `${keten([['Next-state logic', 'combinational'], ['State register', 'flip-flops'], ['Output logic', 'combinational']])}
      <p>De next-state logic gebruikt de ingangen én de huidige toestand. Ze berekent wat er bij de volgende flank in het register komt.</p>
      <h2>Voorbeeld: een shift register met drie standen</h2>
      ${tabel(['ctrl', 'Wat gebeurt er op de flank?'], [['00', 'niets: de inhoud blijft'], ['01', 'schuif naar rechts, <code>s_in</code> komt links binnen'], ['10', 'laad <code>d</code>']])}
      ${code("module shift_reg(\n  input  logic clk, rst, s_in,\n  input  logic [1:0] ctrl,\n  input  logic [3:0] d,\n  output logic [3:0] q,\n  output logic s_out\n);\n  logic [3:0] state, next;\n\n  always_ff @(posedge clk)      // state register\n    if (rst) state <= 0;\n    else     state <= next;\n\n  always_comb                   // next-state logic\n    case (ctrl)\n      2'b01:   next = {s_in, state[3:1]};\n      2'b10:   next = d;\n      default: next = state;\n    endcase\n\n  assign q = state;             // output logic\n  assign s_out = state[0];\nendmodule")}
      <p>Dit circuit zet een getal om in een rij bits: laad 4 bits tegelijk en schuif ze daarna één voor één naar buiten. Omgekeerd kan ook: schuif 4 bits binnen en lees ze tegelijk.</p>`);
    const d = demo(root, 'Stuur het shift register', '<p>d is altijd 1101. Klik op de bits van ctrl (c1 is de linkerbit) en op s_in. Voorspel q.</p>'), S = { c1: [1, 0, 0, 0, 0, 0], c0: [0, 1, 1, 0, 1, 1], s_in: [0, 0, 1, 0, 0, 0] };
    bitraster(d, ['c1', 'c0', 's_in'], S, uit => {
      const q = [0]; S.c1.forEach((a, t) => { const k = a * 2 + S.c0[t], v = q[t]; q.push(k === 1 ? S.s_in[t] << 3 | v >> 1 : k === 2 ? 13 : v); });
      uit.innerHTML = golf([{ naam: 'clk', klok: true }, { naam: 'ctrl', bus: S.c1.map((a, t) => `${a}${S.c0[t]}`) }, { naam: 's_in', bit: S.s_in }, { naam: 'q', bus: q.map(v => v.toString(2).padStart(4, '0')), na: true, cls: 'uit' }, { naam: 's_out', bit: q.map(v => v & 1), na: true, cls: 'uit' }], { n: 6, B: 92, aria: 'Golfvorm van het shift register' });
    });
    tekst(root, `<p>Het register begint hier op 0000, na een reset. Stand 11 gebruikt de tabel niet. De <code>default</code> houdt dan de inhoud.</p>
      <h2>Waarom &lt;= en niet = ?</h2>
      ${naast('always_ff @(posedge clk) a = b;\nalways_ff @(posedge clk) b = a;', 'always_ff @(posedge clk) a <= b;\nalways_ff @(posedge clk) b <= a;', 'Fout', 'Juist: wisselen')}
      <p>Links verandert het eerste blok a meteen. Het tweede blok ziet dan al de nieuwe a. Welk blok eerst komt, ligt niet vast. Dat heet een <b>race condition</b>. Met <code>&lt;=</code> lezen beide blokken eerst de oude waarden.</p>
      <h2>Synchronous of asynchronous reset</h2>
      ${naast('always_ff @(posedge clk)\n  if (rst) q <= 0;\n  else     q <= d;', 'always_ff @(posedge clk, posedge rst)\n  if (rst) q <= 0;\n  else     q <= d;', 'Synchronous', 'Asynchronous')}
      <p>Links werkt de reset op de volgende klokflank. Rechts staat rst mee in de <b>sensitivity list</b>, de lijst van signalen waarop het blok reageert. De reset werkt dan onmiddellijk. De cursus gebruikt de synchronous reset. De gids gebruikt meestal de asynchronous.</p>
      <h2>Een latch schrijven</h2>
      ${code('always_latch\n  if (clk) q <= d;      // geen else: q onthoudt')}
      <p>Wil je echt een latch, gebruik dan <code>always_latch</code>. Dan weten de tools dat het geen vergissing is.</p>
      ${BUITEN('De asynchronous reset en <code>always_latch</code> staan enkel in de gids.')}`);
    const N = v => v.toString(2).padStart(4, '0');
    vragen(root, 'Ontwerp zelf', [
      ['Schrijf een teller van N bits met deze voorrang: syn_clr zet op 0, anders laadt load de waarde d, anders telt en omhoog (up = 1) of omlaag (up = 0). Dit is een oefening uit de gids; de oplossing is een eigen uitwerking.', code("module teller #(parameter N = 8) (\n  input  logic clk, rst, syn_clr, load, en, up,\n  input  logic [N-1:0] d,\n  output logic [N-1:0] q\n);\n  always_ff @(posedge clk)\n    if (rst || syn_clr) q <= 0;\n    else if (load)      q <= d;\n    else if (en)        q <= up ? q + 1 : q - 1;\nendmodule")],
      ['Het shift register bevat 1101 en schuift drie keer met s_in = 0. Wat staat er telkens in?', `${[1, 2, 3].map(k => N(13 >> k)).join(', ')}. s_out geeft vooraf 1, en daarna ${[1, 2, 3].map(k => 13 >> k & 1).join(', ')}.`],
    ]);
  },
});

deel(4, 'fsm', 'Finite state machines', {
  lead: 'Een <b>finite state machine</b> (FSM) is altijd in één van een vast aantal toestanden. De ingangen bepalen de volgende.',
  bron: 'Aanvulling uit de gids over SystemVerilog, hoofdstuk 6',
  bouw(root) {
    const knoop = (x, n, u) => `<circle cx="${x}" cy="90" r="30" style="fill:var(--stam-l);stroke:var(--stam);stroke-width:1.5"/><text x="${x}" y="${u === undefined ? 90 : 81}" style="font-weight:600">${n}</text>${u === undefined ? '' : `<text x="${x}" y="101">${u}</text>`}`;
    const pijl = (d, x, y, t) => `<path d="${d}" style="fill:none;stroke:var(--inkt);stroke-width:1.5" marker-end="url(#fsmpunt)"/><text x="${x}" y="${y}">${t}</text>`;
    const lus = (x, t) => pijl(`M${x - 13} 63C${x - 28} 22 ${x + 28} 22 ${x + 13} 61`, x, 19, t);
    const fig = (w, h, s, a) => `<svg class="beeld" style="max-width:${w}px" viewBox="0 0 ${w} ${h}" role="img" aria-label="${a}"><defs><marker id="fsmpunt" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8Z" style="fill:var(--inkt)"/></marker></defs>${s}</svg>`;
    tekst(root, `<p>Voorbeeld: een circuit dat een <b>stijgende flank</b> op ingang <code>in</code> ontdekt. Gaat in van 0 naar 1, dan moet de uitgang één keer 1 worden. Het circuit moet dus onthouden of in al 1 was.</p>
      <p>Je tekent een FSM als een <b>state diagram</b>: een cirkel per toestand, een pijl per overgang.</p>
      ${kader('Moore en Mealy', '<p><b>Moore</b>: de uitgang hangt enkel af van de toestand. Hij staat in de cirkel.<br><b>Mealy</b>: de uitgang hangt af van de toestand én de ingang. Hij staat bij de pijl, als ingang / uitgang.</p>')}`);
    add(root, `<section class="vak"><h2>Moore: drie toestanden</h2><p>S1: in was 0. S2: in werd net 1. S3: in is al langer 1. Onder de naam staat de uitgang.</p>${fig(480, 190, lus(80, '0') + lus(400, '1') + pijl('M110 90H208', 159, 78, '1') + pijl('M270 90H368', 319, 78, '1') + pijl('M222 114Q160 150 104 111', 162, 117, '0') + pijl('M384 116Q235 210 84 121', 235, 180, '0') + knoop(80, 'S1', 0) + knoop(240, 'S2', 1) + knoop(400, 'S3', 0), 'State diagram van de Moore-machine met S1, S2 en S3')}</section>`);
    add(root, `<section class="vak"><h2>Mealy: twee toestanden</h2><p>S1: in was 0. S2: in was 1. Enkel de pijl van S1 naar S2 geeft 1.</p>${fig(360, 160, lus(80, '0 / 0') + lus(280, '1 / 0') + pijl('M110 90H248', 179, 78, '1 / 1') + pijl('M264 116Q180 160 98 116', 180, 151, '0 / 0') + knoop(80, 'S1') + knoop(280, 'S2'), 'State diagram van de Mealy-machine met S1 en S2')}</section>`);
    const d = demo(root, 'Vergelijk de uitgangen', '<p>Klik op de waarden van in en kijk wanneer elke uitgang 1 wordt.</p>');
    bitraster(d, ['in'], { in: [0, 1, 1, 1, 0, 1, 0] }, uit => {
      const w = [...uit.previousElementSibling.querySelectorAll('button')].map(b => +b.textContent), mo = [1], me = [1], u = [];
      w.forEach((v, t) => { mo.push(v ? mo[t] === 1 ? 2 : 3 : 1); u.push(v && me[t] === 1 ? 1 : 0); me.push(v ? 2 : 1); u.push(v && me[t + 1] === 1 ? 1 : 0); });
      uit.innerHTML = golf([{ naam: 'clk', klok: true }, { naam: 'in', bit: w }, { naam: 'Moore', bus: mo.map(x => `S${x}`), na: true, cls: 'uit' }, { naam: 'uit', bit: mo.map(x => +(x === 2)), na: true, cls: 'uit' }, { naam: 'Mealy', bus: me.map(x => `S${x}`), na: true }, { naam: 'uit', bit: u, per: .5 }], { n: 7, B: 64, aria: 'Toestand en uitgang van de Moore- en de Mealy-machine' });
    });
    tekst(root, `<ul><li>De <b>Moore</b>-uitgang verandert enkel na een klokflank, en blijft precies één cyclus 1.</li><li>De <b>Mealy</b>-uitgang reageert meteen op in, dus vroeger. Hoe lang hij 1 blijft, hangt af van wanneer in verandert.</li><li>Een Mealy-machine heeft vaak minder toestanden nodig. Een Moore-machine is meestal makkelijker en wordt vaker gebruikt.</li></ul>
      <h2>In SystemVerilog</h2>
      <p>Dit is hetzelfde patroon als in het vorige deel. Een <b>enum</b> geeft de toestanden een naam:</p>
      ${code("module edge_detect_moore(input logic clk, rst, in, output logic out);\n  typedef enum logic [1:0] {S1, S2, S3} state_t;\n  state_t state, next;\n\n  always_ff @(posedge clk)\n    if (rst) state <= S1;\n    else     state <= next;\n\n  always_comb begin\n    next = state;               // standaard: blijf\n    out  = 1'b0;                // standaard: uitgang 0\n    case (state)\n      S1: if (in) next = S2;\n      S2: begin\n        out = 1'b1;\n        if (in) next = S3; else next = S1;\n      end\n      S3: if (!in) next = S1;\n      default: next = S1;\n    endcase\n  end\nendmodule")}
      <p>FSM’s dienen vooral als <b>control</b>: ze sturen een datapath over meerdere cycli. Denk aan een vermenigvuldiger die moet weten in welke stap hij zit.</p>
      ${BUITEN('FSM’s als apart onderwerp en <code>enum</code> staan enkel in de gids.')}`);
    vragen(root, 'Oefen zelf', [
      ['Schrijf de Mealy-versie. Dit is een oefening uit de gids; de oplossing is een eigen uitwerking.', `${code("module edge_detect_mealy(input logic clk, rst, in, output logic out);\n  logic was;                    // toestand: was in 1?\n  always_ff @(posedge clk)\n    if (rst) was <= 0;\n    else     was <= in;\n  assign out = in & ~was;\nendmodule")}<p>De twee toestanden passen in één bit. S1 is was = 0, S2 is was = 1.</p>`],
      ['Hoeveel flip-flops heeft een FSM met 5 toestanden minstens nodig?', '3, want 2 bits geven maar 4 combinaties. Met een one-hot codering (één bit per toestand) zijn het er 5.'],
    ]);
  },
});

deel(4, 'svgeheugen', 'SystemVerilog: geheugen beschrijven', {
  lead: 'Een geheugen is een <b>array van vectoren</b>. Het grote verschil zit in <b>wanneer</b> je leest.',
  bron: 'Aanvulling uit de gids over SystemVerilog, hoofdstuk 7',
  bouw(root) {
    tekst(root, `${code('logic [31:0] mem [0:127];      // 128 plaatsen van 32 bits')}
      <p>Links staat de breedte van één element, rechts het aantal elementen. De index mag een signaal zijn: <code>mem[addr]</code>. De tools maken daar een decoder en muxen van.</p>
      ${naast('always_ff @(posedge clk)\n  if (we) mem[addr] <= wd;\n\nassign rd = mem[addr];', 'always_ff @(posedge clk) begin\n  if (we) mem[addr] <= wd;\n  rd <= mem[addr];\nend', 'Lezen zonder klok', 'Lezen op de flank')}`);
    const d = demo(root, 'Wanneer verschijnt de data?', '<p>mem[0] is 10 en mem[1] is 20. Klik op de waarden van addr.</p>');
    bitraster(d, ['addr'], { addr: [0, 1, 1, 0, 1, 0] }, uit => {
      const w = [...uit.previousElementSibling.querySelectorAll('button')].map(b => +b.textContent), r = w.map(a => a ? '20' : '10');
      uit.innerHTML = golf([{ naam: 'clk', klok: true }, { naam: 'addr', bus: w.map(String) }, { naam: 'links', bus: r, cls: 'uit' }, { naam: 'rechts', bus: ['X', ...r], na: true, cls: 'uit' }], { n: 6, B: 72, aria: 'Lezen zonder klok en lezen op de flank' });
    });
    tekst(root, `<ul><li><b>Links</b>: rd volgt addr meteen. Zo werkt de register file. In de single-cycle processor leest ook het geheugen zo, want alles moet in één cyclus gebeuren.</li><li><b>Rechts</b>: rd verandert pas na de flank. Zo werken echte <b>RAM</b>-blokken, die veel dichter gebouwd zijn dan flip-flops.</li></ul>
      <p>Schrijven gebeurt in beide gevallen op de flank.</p>
      <h2>Bij RISC-V: x0</h2>
      <p>De register file van de gids is algemeen. Voor RISC-V is er een aanpassing nodig: register x0 moet altijd 0 geven. De slides doen dat bij het lezen:</p>
      ${code("assign rd1 = (ra1 != 5'b0) ? rf[ra1] : 32'b0;")}
      <h2>Een bestand inladen</h2>
      <p><code>initial $readmemh("mem.txt", mem);</code> vult het geheugen met hexadecimale getallen uit een bestand. Zo zet je bijvoorbeeld machine code in het instruction memory voor een simulatie.</p>
      ${BUITEN('Lezen op de flank en <code>$readmemh</code> staan enkel in de gids.')}`);
    check(root, 'Hoeveel adresbits heeft mem met 128 plaatsen nodig?', [['7', ''], ['32', 'Dat is de breedte van een element.'], ['128', '']], 0, '2⁷ = 128.');
  },
});
