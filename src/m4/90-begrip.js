/* Module 4 · herhaling */
deel(4, 'begrip', 'Begrip toetsen', {
  lead: 'Met deze vragen ga je na of je module 4 zonder hulp kan uitleggen. Beantwoord elke vraag eerst zelf, en klik ze pas daarna open.',
  bron: 'Herhaling van module 4',
  bouw(root) {
    vragen(root, 'Poorten en combinational logic', [
      ['Waarom verdraagt een digitaal circuit storing beter dan een versterker voor muziek?', '<p>Een draad heeft maar twee geldige spanningen. Een onderdeel dat 4,5 V meet, weet dat het 5 V moest zijn, en geeft gewoon een 1 door.</p>'],
      ['Hoe herken je aan de beschrijving van een circuit of het combinational is?', '<p>De uitgang hangt enkel af van de ingangen van nu. Moet het iets van vroeger weten, dan is het sequential.</p>'],
      ['Een uitgang is 1 in de rijen 0, 1 en 1, 0 van een truth table met ingangen A en B. Welke formule hoort daarbij?', '<p>A′&nbsp;·&nbsp;B + A&nbsp;·&nbsp;B′. Dat is de XOR van A en B.</p>'],
      ['Kan je met enkel NOR-poorten elk combinational circuit bouwen?', '<p>Ja. Met twee keer dezelfde ingang is een NOR een NOT. Een NOR met een NOT erachter is een OR. Een NOR van A′ en B′ is A&nbsp;·&nbsp;B.</p>'],
      ['Hoeveel stuurbits heeft een mux met 32 ingangen nodig?', '<p>5, want 2⁵ = 32.</p>'],
      ['Tel 0111 en 0001 op met vier 1-bit adders. Wat zijn de carries en de som?', '<p>De drie rechtse kolommen geven elk een carry van 1, de linkse geeft 0. De som is 1000, dus 7 + 1 = 8.</p>'],
      ['Waarom berekent een ALU ook uitkomsten die niemand nodig heeft?', '<p>Alle poorten werken altijd. Een mux laat op het einde enkel de gevraagde uitkomst door.</p>'],
    ]);
    vragen(root, 'Geheugen en de klok', [
      ['Wat is het verschil tussen een D latch en een D flip-flop?', '<p>Een latch laat D door zolang de klok 1 is. Een flip-flop neemt D enkel over op de flank.</p>'],
      ['Het traagste pad duurt 4 ns. Hoe snel mag de klok tikken?', '<p>1 / 4 ns = 250 MHz, en met de setup time erbij nog iets trager.</p>'],
      ['Waarom mogen S en R van een S-R latch niet samen 1 zijn?', '<p>Q en Q′ zijn dan allebei 0. Laat je ze tegelijk los, dan ligt niet vast welke waarde de latch bewaart.</p>'],
      ['Hoeveel flip-flops heeft een teller tot 1000 nodig?', '<p>10. Met 9 bits raak je maar tot 511, met 10 bits tot 1023.</p>'],
      ['Kan je een register lezen en schrijven in dezelfde cyclus?', '<p>Ja. Je leest de oude waarde, en de nieuwe komt erin op de flank aan het einde.</p>'],
    ]);
    vragen(root, 'SystemVerilog lezen', [
      ['Maakt het uit in welke volgorde je twee <code>assign</code>-regels schrijft?', '<p>Nee. Ze beschrijven twee stukken circuit die allebei voortdurend werken.</p>'],
      ["d is 8'b1100_0101. Wat is <code>{d[3:0], d[7:4]}</code>?", "<p>0101 1100. De twee helften wisselen van plaats. Het streepje in 8'b1100_0101 telt niet mee, het maakt het getal leesbaar.</p>"],
      [`a is 1 en b is 2. Wat staat er na één flank? ${code('always_ff @(posedge clk)\nbegin\n  a <= b;\n  b <= a + b;\nend')}`, '<p>a is 2 en b is 3. Beide regels gebruiken de oude waarden.</p>'],
      [`Wat loopt hier mis? ${code("always_comb\n  case (op)\n    2'b00: y = a;\n    2'b01: y = b;\n  endcase")}`, '<p>Voor 10 en 11 staat er niet wat y is. Het circuit moet de oude waarde onthouden, en is niet meer combinational. Voeg een <code>default</code> toe.</p>'],
      ['Duurt een <code>for</code>-lus van 8 rondes in <code>always_comb</code> ook 8 klokcycli?', '<p>Nee. De lus wordt uitgerold tot hardware. Alles gebeurt binnen één cyclus, maar het pad wordt wel langer.</p>'],
      ['In de waveform staat een uitgang de hele tijd op X. Waar zoek je?', '<p>Naar een signaal dat nooit een waarde kreeg, zoals een register zonder reset.</p>'],
      ['Waarom zet een testbench de ingangen klaar op de dalende flank, terwijl het circuit op de stijgende flank reageert?', '<p>De ingangen staan dan al een halve cyclus stil als de stijgende flank komt. Zo ligt vast welke waarde de flip-flops overnemen.</p>'],
    ]);
    vragen(root, 'Ontwerp zelf', [
      ['Schrijf een module die van drie bits a, b en c zegt of er minstens twee 1 zijn.', `${code('module meerderheid(\n  input  logic a, b, c,\n  output logic y\n);\n  assign y = a & b | a & c | b & c;\nendmodule')}<p>Van twee bits die allebei 1 zijn, bestaan er drie paren, en één zo’n paar volstaat. De <code>&amp;</code> gaat voor op de <code>|</code>, dus haakjes zijn niet nodig. Dit is precies de CarryOut van een 1-bit adder.</p>`],
      ['Schrijf een teller die van 0 tot 9 telt en dan herbegint.', `${code("module teller10(\n  input  logic clk, rst,\n  output logic [3:0] count\n);\n  always_ff @(posedge clk)\n    if (rst || count == 4'd9) count <= 0;\n    else count <= count + 1;\nendmodule")}<p>Voor 9 zijn 4 bits nodig, en die tellen uit zichzelf door tot 15. Daarom ga je bij 9 zelf terug naar 0.</p>`],
      ['Schrijf een teller van 8 bits met deze voorrang: <code>rst</code> zet op 0, <code>load</code> laadt d, en met <code>en</code> telt hij. Dat is omhoog als <code>up</code> 1 is, en anders omlaag. Dit is een vereenvoudigde oefening uit de gids; de oplossing is een eigen uitwerking.', `${code("module teller(\n  input  logic clk, rst,\n  input  logic load, en, up,\n  input  logic [7:0] d,\n  output logic [7:0] q\n);\n  always_ff @(posedge clk)\n    if (rst)       q <= 0;\n    else if (load) q <= d;\n    else if (en)\n      if (up) q <= q + 1;\n      else    q <= q - 1;\nendmodule")}<p>De voorrang volgt uit de volgorde van de <code>else if</code>. Zijn <code>rst</code>, <code>load</code> en <code>en</code> alle drie 0, dan staat er niets over q, en houdt het register zijn waarde.</p>`],
      [`Schrijf de Mealy-versie van de drukknop. Dit is een oefening uit de gids; de oplossing is een eigen uitwerking. ${NIET}`, `${code("module druk_mealy(\n  input  logic clk, rst, in,\n  output logic out\n);\n  logic was;\n  always_ff @(posedge clk)\n    if (rst) was <= 0;\n    else     was <= in;\n  assign out = in & ~was;\nendmodule")}<p>De twee toestanden passen in één bit. Die onthoudt of <code>in</code> daarnet 1 was.</p>`],
      [`Straat A en straat B kruisen. A blijft groen zolang daar verkeer is. Dan wordt A 5 seconden geel, daarna rood, en krijgt B groen. Voor B geldt hetzelfde. Welke toestanden heeft de Moore-machine? Dit is een oefening uit de gids; de oplossing is een eigen uitwerking. ${NIET}`, `${tabel(['Toestand', 'A', 'B', 'Verder naar'], [['S0', 'groen', 'rood', 'S1 als er in A geen verkeer is'], ['S1', 'geel', 'rood', 'S2 na 5 seconden'], ['S2', 'rood', 'groen', 'S3 als er in B geen verkeer is'], ['S3', 'rood', 'geel', 'S0 na 5 seconden']])}<p>Voor de 5 seconden heb je een teller nodig die klokcycli telt. De vier toestanden passen in twee flip-flops.</p>`],
    ]);
    kern(root, [
      '<b>Combinational logic</b> berekent, <b>flip-flops</b> onthouden. Een synchronous circuit is een combinatie van de twee.',
      'Op elke stijgende flank gaat de toestand één stap verder. De klokcyclus moet lang genoeg zijn voor het traagste pad.',
      'In <code>always_comb</code> gebruik je <code>=</code> en krijgt elke uitgang altijd een waarde. In <code>always_ff</code> gebruik je <code>&lt;=</code>.',
      'Lees SystemVerilog als een beschrijving van een circuit, niet als een programma.',
    ]);
  },
});
