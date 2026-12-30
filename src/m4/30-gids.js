/* Module 4 · aanvullingen uit de gids over SystemVerilog */
/* Stukken die enkel in de gids staan, krijgen deze zin */
const BUITEN = t => `<p class="zacht">${t} De slides gebruiken dit niet. Het helpt wel om andere code te lezen.</p>`;

deel(4, 'svcombi', 'SystemVerilog: modules en valkuilen', {
  lead: 'Verbind poorten <b>op naam</b>, en geef elke uitgang op <b>elk pad</b> een waarde.',
  bron: 'Aanvulling uit de gids over SystemVerilog, hoofdstuk 3 en 4',
  bouw(root) {
        tekst(root, `<p>Een grote schakeling bouw je uit kleinere modules. Een exemplaar van een module plaatsen heet <b>instantiation</b>. Elk exemplaar krijgt een eigen naam, en de draden verbind je op positie of op naam:</p>
      ${code('mux m1(x, y, s, f);                          // op positie\nmux m2(.i0(x), .i1(y), .sel(s), .o(f));      // op naam')}
      <p>Op naam is veiliger. Komt er later een poort bij, dan blijven de andere verbindingen juist. Alleen bij een ingebouwde poort zoals <code>and</code> moet het op positie, met de uitgang eerst.</p>
      <p>Een veelgemaakte fout zit in de operatoren. <code>&amp;</code> en <code>&amp;&amp;</code> lijken op elkaar, maar doen iets anders. De <b>bitwise</b> operator werkt bit per bit en geeft een vector. De <b>logical</b> operator leest een hele vector als waar (niet 0) of onwaar (0) en geeft 1 bit. De gids raadt aan de logical operatoren enkel te gebruiken voor signalen van 1 bit:</p>
      ${tabel(['Soort', 'Operatoren', 'Resultaat', 'Met a = 4\'b0110 en b = 4\'b0001'], [['Bitwise', '<code>&amp; | ^ ~</code>', 'vector, bit per bit', '<code>a &amp; b</code> = 4\'b0000'], ['Logical', '<code>&amp;&amp; || !</code>', '1 bit: waar of onwaar', '<code>a &amp;&amp; b</code> = 1, want beide zijn niet 0'], ['Reduction', '<code>&amp;a |a ^a</code>', '1 bit uit één vector', '<code>|a</code> = 1']])}
      <p>Ook breedtes verrassen. Een getal zonder breedte, zoals <code>5</code>, is 32 bits en signed. Met een basis erbij, zoals <code>4'd5</code>, is het unsigned. Is het doel breder dan zo’n unsigned getal, dan vult SystemVerilog aan met <b>nullen</b>, ook als je de bits zelf als een negatief getal bedoelt. Sign extension schrijf je dus zelf: <code>{{16{a[15]}}, a}</code> maakt van 16 bits er 32. Bij schuiven is het net zo: <code>&gt;&gt;</code> vult links aan met nullen, en <code>&gt;&gt;&gt;</code> herhaalt de tekenbit, maar enkel als het getal signed is.</p>
      <p>Bij elke <code>if</code> en <code>case</code> kan je je afvragen welke hardware eruit komt. Een <code>if</code> met <code>else</code> wordt een mux. Een keten van <code>else if</code> wordt een rij muxen na elkaar, waarin de eerste ware voorwaarde wint. Een <code>case</code> met gevallen die elkaar uitsluiten, wordt één grote mux. Weet jij dat de gevallen volledig zijn en elkaar uitsluiten, maar kan de tool dat niet zien, dan zeg je het met <code>unique case</code>. In een simulatie wordt die belofte nagekeken. En een <code>if</code> zonder <code>else</code>? Vergelijk:</p>
      ${naast('always_comb\n  if (add) z = x + y;', 'always_comb begin\n  z = x - y;          // standaardwaarde\n  if (add) z = x + y;\nend', 'Fout: latch', 'Juist')}
      <p>Links staat niet wat z is als add 0 is. Het circuit moet dan de oude z onthouden, en zo sluipt er een <b>latch</b> in je ontwerp. Rechts krijgt z eerst een standaardwaarde, die de <code>if</code> daarna kan overschrijven. Met <code>=</code> gelden de regels immers na elkaar en wint de laatste toekenning. Als je elk <code>always_comb</code>-blok met standaardwaarden begint, kan je dit niet vergeten.</p>
      <p>Ten slotte kan je een module geschikt maken voor elke breedte met een <b>parameter</b>:</p>
      ${code('module adder #(parameter N = 32) (\n  input  logic [N-1:0] a, b,\n  output logic [N-1:0] y\n);\n  assign y = a + b;\nendmodule')}
      <p>Met <code>adder #(.N(8)) a8(...)</code> maak je er een adder van 8 bits van. Een <code>localparam</code> is een constante die je van buitenaf niet kan veranderen. De slides gebruiken <code>casez</code> met <code>?</code> voor ‘maakt niet uit’. De gids noemt dat verouderd en raadt <code>case (x) inside</code> aan, dat hetzelfde circuit geeft.</p>
      ${BUITEN('Parameters en <code>case inside</code> staan enkel in de gids.')}
      <p>Daarna volgt hetzelfde voor circuits met geheugen.</p>`);
    quiz(root, 'Even controleren', [
      { v: "a = 4'b0100 en b = 4'b0010. Wat is a &amp; b, en wat is a &amp;&amp; b?", juist: 2, uitleg: 'Bit per bit is er nergens twee keer 1. Als waarheidswaarde zijn beide getallen waar, want ze zijn niet 0.', opties: [['0 en 0'], ['1 en 1'], ['0 en 1']] },
      { v: "a is 16 bits en bevat 16'hFFFE (−2 als signed getal). Je schrijft assign y = a met y van 32 bits. Wat is y?", juist: 0, uitleg: 'logic is standaard unsigned, dus er komen nullen bij.', opties: [["32'h0000FFFE"], ["32'hFFFFFFFE", 'Dat is sign extension, en die moet je zelf schrijven.'], ['X']] },
    ]);
  },
});

deel(4, 'svseq', 'SystemVerilog: het patroon met volgende toestand', {
  lead: 'Splits een circuit met geheugen in drie stukken: <b>state register</b>, <b>next-state logic</b> en <b>output logic</b>.',
  bron: 'Aanvulling uit de gids over SystemVerilog, hoofdstuk 5',
  bouw(root) {
        tekst(root, `<p>Bij de teller stond alles in één <code>always_ff</code>-blok. Wordt de logica ingewikkelder, dan blijft je ontwerp leesbaar als je het in drie stukken splitst. Het <b>state register</b> onthoudt. De <b>next-state logic</b> berekent uit de ingangen en de huidige toestand wat er bij de volgende flank in het register komt. De <b>output logic</b> leidt de uitgangen uit de toestand af. Alleen het middelste stuk hieronder heeft een klok.</p>
      ${keten([['Next-state logic', 'combinational'], ['State register', 'flip-flops'], ['Output logic', 'combinational']])}
      <p>Neem een shift register van 4 bits dat drie dingen kan. Een stuursignaal <code>ctrl</code> kiest wat er op de flank gebeurt:</p>
      ${tabel(['ctrl', 'Wat gebeurt er op de flank?'], [['00', 'niets: de inhoud blijft'], ['01', 'schuif naar rechts, <code>s_in</code> komt links binnen'], ['10', 'laad <code>d</code>']])}
      ${code("module shift_reg(\n  input  logic clk, rst, s_in,\n  input  logic [1:0] ctrl,\n  input  logic [3:0] d,\n  output logic [3:0] q,\n  output logic s_out\n);\n  logic [3:0] state, next;\n\n  always_ff @(posedge clk)      // state register\n    if (rst) state <= 0;\n    else     state <= next;\n\n  always_comb                   // next-state logic\n    case (ctrl)\n      2'b01:   next = {s_in, state[3:1]};\n      2'b10:   next = d;\n      default: next = state;\n    endcase\n\n  assign q = state;             // output logic\n  assign s_out = state[0];\nendmodule")}
      <p>Met zo’n register zet je vier bits die tegelijk binnenkomen om in vier bits na elkaar op <code>s_out</code>, of omgekeerd.</p>`);
    const d = demo(root, 'Stuur het shift register', '<p>d is altijd 1101. Klik op de bits van ctrl (c1 is de linkerbit) en op s_in. Voorspel q.</p>'), S = { c1: [1, 0, 0, 0, 0, 0], c0: [0, 1, 1, 0, 1, 1], s_in: [0, 0, 1, 0, 0, 0] };
    bitraster(d, ['c1', 'c0', 's_in'], S, uit => {
      const q = [0]; S.c1.forEach((a, t) => { const k = a * 2 + S.c0[t], v = q[t]; q.push(k === 1 ? S.s_in[t] << 3 | v >> 1 : k === 2 ? 13 : v); });
      uit.innerHTML = golf([{ naam: 'clk', klok: true }, { naam: 'ctrl', bus: S.c1.map((a, t) => `${a}${S.c0[t]}`) }, { naam: 's_in', bit: S.s_in }, { naam: 'q', bus: q.map(v => v.toString(2).padStart(4, '0')), na: true, cls: 'uit' }, { naam: 's_out', bit: q.map(v => v & 1), na: true, cls: 'uit' }], { n: 6, B: 92, aria: 'Golfvorm van het shift register' });
    });
        tekst(root, `<p>Het register begint op 0000, na een reset. De stand 11 staat niet in de tabel. De <code>default</code> vangt ze op en houdt de inhoud.</p>
      <p>Waarom <code>&lt;=</code> en geen <code>=</code>, zag je al bij de registers. Staan de twee toekenningen in aparte blokken, dan wordt het nog erger:</p>
      ${naast('always_ff @(posedge clk) a = b;\nalways_ff @(posedge clk) b = a;', 'always_ff @(posedge clk) a <= b;\nalways_ff @(posedge clk) b <= a;', 'Fout', 'Juist: wisselen')}
      <p>Alle blokken werken tegelijk, dus welk blok links eerst aan de beurt komt, ligt niet vast. Het resultaat hangt van dat toeval af. Dat heet een <b>race condition</b>. Met <code>&lt;=</code> lezen beide blokken eerst de oude waarden, en maakt de volgorde niet uit. Ken wel elk signaal in maar één blok toe, want twee blokken die hetzelfde register schrijven, geven opnieuw een race. Gebruik ook nooit een gewoon <code>always</code>-blok: met <code>always_comb</code>, <code>always_ff</code> en <code>always_latch</code> zeg je wat je bedoelt, en kan de tool je waarschuwen.</p>
      <p>De gids laat ook een andere soort reset zien:</p>
      ${naast('always_ff @(posedge clk)\n  if (rst) q <= 0;\n  else     q <= d;', 'always_ff @(posedge clk, posedge rst)\n  if (rst) q <= 0;\n  else     q <= d;', 'Synchronous', 'Asynchronous')}
      <p>Links werkt de reset op de volgende klokflank. Rechts staat rst mee in de <b>sensitivity list</b>, de lijst van signalen waarop het blok reageert, en werkt hij onmiddellijk. De cursus gebruikt de synchronous reset, de gids meestal de asynchronous. Volgens de gids ziet men de asynchronous vooral in zelf ontworpen chips (ASIC) en de synchronous vooral op herprogrammeerbare chips (FPGA). Wil je ten slotte echt een latch, schrijf dan <code>always_latch</code>, zodat de tool weet dat het geen vergissing is:</p>
      ${code('always_latch\n  if (clk) q <= d;      // geen else: q onthoudt')}
      ${BUITEN('De asynchronous reset en <code>always_latch</code> staan enkel in de gids.')}
      <p>Het duidelijkste voorbeeld van dat patroon is de finite state machine.</p>`);
    const N = v => v.toString(2).padStart(4, '0');
    vragen(root, 'Ontwerp zelf', [
      ['Schrijf een teller van N bits met deze voorrang. syn_clr zet op 0, anders laadt load de waarde d, anders telt en omhoog (up = 1) of omlaag (up = 0). Dit is een oefening uit de gids; de oplossing is een eigen uitwerking.', code("module teller #(parameter N = 8) (\n  input  logic clk, rst, syn_clr, load, en, up,\n  input  logic [N-1:0] d,\n  output logic [N-1:0] q\n);\n  always_ff @(posedge clk)\n    if (rst || syn_clr) q <= 0;\n    else if (load)      q <= d;\n    else if (en)        q <= up ? q + 1 : q - 1;\nendmodule")],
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
        tekst(root, `<p>Het shift register onthoudt een getal. Soms moet een circuit alleen onthouden <b>in welke situatie</b> het zit, en zijn er daar maar een paar van. Zo’n circuit heet een <b>finite state machine</b> (FSM). Neem een circuit dat moet opmerken wanneer een ingang <code>in</code> van 0 naar 1 gaat, en dan precies één keer 1 moet geven. Het moet dus weten of <code>in</code> daarvoor al 1 was.</p>
      <p>Je tekent een FSM als een <b>state diagram</b>, met een cirkel per toestand en een pijl per overgang. Er zijn twee stijlen. Bij een <b>Moore</b>-machine hangt de uitgang enkel af van de toestand, en staat hij in de cirkel. Bij een <b>Mealy</b>-machine hangt hij ook af van de ingang, en staat hij bij de pijl, als ingang / uitgang.</p>`);
    add(root, `<section class="vak"><h2>Moore: drie toestanden</h2><p>S1: in was 0. S2: in werd net 1. S3: in is al langer 1. Onder de naam staat de uitgang.</p>${fig(480, 190, lus(80, '0') + lus(400, '1') + pijl('M110 90H208', 159, 78, '1') + pijl('M270 90H368', 319, 78, '1') + pijl('M222 114Q160 150 104 111', 162, 117, '0') + pijl('M384 116Q235 210 84 121', 235, 180, '0') + knoop(80, 'S1', 0) + knoop(240, 'S2', 1) + knoop(400, 'S3', 0), 'State diagram van de Moore-machine met S1, S2 en S3')}</section>`);
    add(root, `<section class="vak"><h2>Mealy: twee toestanden</h2><p>S1: in was 0. S2: in was 1. Enkel de pijl van S1 naar S2 geeft 1.</p>${fig(360, 160, lus(80, '0 / 0') + lus(280, '1 / 0') + pijl('M110 90H248', 179, 78, '1 / 1') + pijl('M264 116Q180 160 98 116', 180, 151, '0 / 0') + knoop(80, 'S1') + knoop(280, 'S2'), 'State diagram van de Mealy-machine met S1 en S2')}</section>`);
    const d = demo(root, 'Vergelijk de uitgangen', '<p>Klik op de waarden van in en kijk wanneer elke uitgang 1 wordt.</p>');
    bitraster(d, ['in'], { in: [0, 1, 1, 1, 0, 1, 0] }, uit => {
      const w = [...uit.previousElementSibling.querySelectorAll('button')].map(b => +b.textContent), mo = [1], me = [1], u = [];
      w.forEach((v, t) => { mo.push(v ? mo[t] === 1 ? 2 : 3 : 1); u.push(v && me[t] === 1 ? 1 : 0); me.push(v ? 2 : 1); u.push(v && me[t + 1] === 1 ? 1 : 0); });
      uit.innerHTML = golf([{ naam: 'clk', klok: true }, { naam: 'in', bit: w }, { naam: 'Moore', bus: mo.map(x => `S${x}`), na: true, cls: 'uit' }, { naam: 'uit', bit: mo.map(x => +(x === 2)), na: true, cls: 'uit' }, { naam: 'Mealy', bus: me.map(x => `S${x}`), na: true }, { naam: 'uit', bit: u, per: .5 }], { n: 7, B: 64, aria: 'Toestand en uitgang van de Moore- en de Mealy-machine' });
    });
        tekst(root, `<p>De Moore-uitgang verandert enkel na een klokflank en blijft precies één cyclus 1. De Mealy-uitgang reageert meteen op <code>in</code>, dus vroeger, maar hoe lang hij 1 blijft, hangt af van wanneer <code>in</code> verandert. Een Mealy-machine heeft vaak minder toestanden nodig. Een Moore-machine is makkelijker na te gaan en wordt daarom vaker gebruikt.</p>
      <p>In SystemVerilog volgt een FSM hetzelfde patroon van state register, next-state logic en output logic. Met <code>enum</code> geef je de toestanden een naam:</p>
      ${code("module edge_detect_moore(input logic clk, rst, in, output logic out);\n  typedef enum logic [1:0] {S1, S2, S3} state_t;\n  state_t state, next;\n\n  always_ff @(posedge clk)\n    if (rst) state <= S1;\n    else     state <= next;\n\n  always_comb begin\n    next = state;               // standaard: blijf\n    out  = 1'b0;                // standaard: uitgang 0\n    case (state)\n      S1: if (in) next = S2;\n      S2: begin\n        out = 1'b1;\n        if (in) next = S3; else next = S1;\n      end\n      S3: if (!in) next = S1;\n      default: next = S1;\n    endcase\n  end\nendmodule")}
            <p>FSM’s dienen vooral als <b>control</b>. Ze sturen een datapath over meerdere cycli, zoals bij de vermenigvuldiger, die moet weten in welke stap hij zit.</p>
      ${BUITEN('FSM’s als apart onderwerp en <code>enum</code> staan enkel in de gids.')}
      <p>Naast toestanden beschrijf je in SystemVerilog ook hele geheugens.</p>`);
    vragen(root, 'Oefen zelf', [
      ['Schrijf de Mealy-versie. Dit is een oefening uit de gids; de oplossing is een eigen uitwerking.', `${code("module edge_detect_mealy(input logic clk, rst, in, output logic out);\n  logic was;                    // toestand: was in 1?\n  always_ff @(posedge clk)\n    if (rst) was <= 0;\n    else     was <= in;\n  assign out = in & ~was;\nendmodule")}<p>De twee toestanden passen in één bit. S1 is was = 0, S2 is was = 1.</p>`],
      ['Verkeerslichten staan op het kruispunt van straat A en B. A blijft groen zolang daar verkeer is (TA = 1). Daarna wordt A 5 seconden geel en dan rood, en B wordt groen. Voor B gebeurt daarna hetzelfde. Welke toestanden heeft de Moore-machine? Dit is een oefening uit de gids; de oplossing is een eigen uitwerking.', `${tabel(['Toestand', 'Licht A', 'Licht B', 'Volgende toestand'], [['S0', 'groen', 'rood', 'S1 als TA = 0, anders S0'], ['S1', 'geel', 'rood', 'S2 na 5 seconden'], ['S2', 'rood', 'groen', 'S3 als TB = 0, anders S2'], ['S3', 'rood', 'geel', 'S0 na 5 seconden']])}<p>De 5 seconden kan de FSM niet zelf meten. Je hebt er een teller bij nodig die klokcycli telt en een signaal geeft als de tijd om is.</p>`],
      ['Hoeveel flip-flops heeft een FSM met 5 toestanden minstens nodig?', '3, want 2 bits geven maar 4 combinaties. Met een one-hot codering (één bit per toestand) zijn het er 5.'],
    ]);
  },
});

deel(4, 'svgeheugen', 'SystemVerilog: geheugen beschrijven', {
  lead: 'Een geheugen is een <b>array van vectoren</b>. Het grote verschil zit in <b>wanneer</b> je leest.',
  bron: 'Aanvulling uit de gids over SystemVerilog, hoofdstuk 7',
  bouw(root) {
        tekst(root, `<p>Een register file (de verzameling registers van een processor) en een geheugen zijn rijen van vele registers naast elkaar. In SystemVerilog schrijf je dat als een array van vectoren:</p>
      ${code('logic [31:0] mem [0:127];      // 128 plaatsen van 32 bits')}
      <p>Links van de naam staat de breedte van één element, rechts het aantal elementen. De index mag een signaal zijn, zoals in <code>mem[addr]</code>, en de tool maakt daar een decoder en muxen van. Schrijven gebeurt op de klokflank. Voor lezen zijn er twee mogelijkheden:</p>
      ${naast('always_ff @(posedge clk)\n  if (we) mem[addr] <= wd;\n\nassign rd = mem[addr];', 'always_ff @(posedge clk) begin\n  if (we) mem[addr] <= wd;\n  rd <= mem[addr];\nend', 'Lezen zonder klok', 'Lezen op de flank')}`);
    const d = demo(root, 'Wanneer verschijnt de data?', '<p>mem[0] is 10 en mem[1] is 20. Klik op de waarden van addr.</p>');
    bitraster(d, ['addr'], { addr: [0, 1, 1, 0, 1, 0] }, uit => {
      const w = [...uit.previousElementSibling.querySelectorAll('button')].map(b => +b.textContent), r = w.map(a => a ? '20' : '10');
      uit.innerHTML = golf([{ naam: 'clk', klok: true }, { naam: 'addr', bus: w.map(String) }, { naam: 'links', bus: r, cls: 'uit' }, { naam: 'rechts', bus: ['X', ...r], na: true, cls: 'uit' }], { n: 6, B: 72, aria: 'Lezen zonder klok en lezen op de flank' });
    });
        tekst(root, `<p>Links volgt <code>rd</code> meteen op <code>addr</code>. Zo werkt de register file, en in de single-cycle processor van module 5 ook het geheugen, want daar moet alles in één cyclus gebeuren. Rechts verandert <code>rd</code> pas na de flank. Zo werken echte <b>RAM</b>-blokken, die veel meer bits op dezelfde oppervlakte kwijt kunnen dan flip-flops. Om zo’n blok te krijgen, volg je dit patroon precies en zet je het geheugen in een aparte module, die je elders plaatst. Een geheugen met twee poorten (<b>dual-port</b>) heeft twee adressen, en kan dus op twee plaatsen tegelijk lezen of schrijven. Hoeveel adresbits nodig zijn, laat je uitrekenen met <code>$clog2(SIZE)</code>.</p>
      <p>Voor RISC-V heeft de register file een aanpassing nodig, want register x0 moet altijd 0 geven. Dat regel je bij het lezen:</p>
      ${code("assign rd1 = (ra1 != 5'b0) ? rf[ra1] : 32'b0;")}
      <p>Voor een simulatie wil je het geheugen vooraf vullen, bijvoorbeeld met machine code. Met <code>initial $readmemh("mem.txt", mem);</code> lees je hexadecimale getallen uit een bestand in.</p>
      ${BUITEN('Lezen op de flank en <code>$readmemh</code> staan enkel in de gids.')}
      <p>De laatste paragrafen zijn aanvullingen uit het boek, te beginnen met delen.</p>`);
    check(root, 'Hoeveel adresbits heeft mem met 128 plaatsen nodig?', [['7', ''], ['32', 'Dat is de breedte van een element.'], ['128', '']], 0, '2⁷ = 128.');
  },
});
