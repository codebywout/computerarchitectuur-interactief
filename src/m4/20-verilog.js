/* Module 4 · combinational logic in SystemVerilog */
const MUX = 'module mux(\n  input  logic i0, i1, sel,\n  output logic o\n);\n  logic not_sel, f1, f2;\n\n  not g4(not_sel, sel);\n  and g1(f1, i0, not_sel);\n  and g2(f2, i1, sel);\n  or  g3(o, f1, f2);\nendmodule';

deel(4, 'sv', 'Een circuit als tekst', {
  lead: 'Een tekening van vier poorten lees je vlot, maar een processor met miljoenen poorten kan je niet meer tekenen. Daarom beschrijf je grote circuits met tekst.',
  bron: 'Opnames 04 Les 1, 36:00–49:55 en 04 Les 2, 6:44–19:32 · slides 4, p. 14–15, 20, 43–44 en 52',
  bouw(root) {
    tekst(root, `<p>Dat doe je in een <b>hardware description language</b> (HDL). Tekst kan je bewaren, vergelijken en door een programma laten verwerken. Het boek blijft bij tekeningen. De les gebruikt ook <b>SystemVerilog</b>, een van de bekendste HDL’s. Andere zijn VHDL en Verilog, de voorloper van SystemVerilog. Je leert er maar een klein stuk van.</p>
      <p>Een circuit heet in SystemVerilog een <b>module</b>. Dit is de mux van daarnet, met dezelfde vier poorten.</p>
      ${code(MUX)}
      <p>Tussen de haakjes na <code>module mux</code> staat de buitenkant, met drie ingangen (<code>input</code>) en één uitgang (<code>output</code>). Die heten <b>ports</b>. Het woord <code>logic</code> betekent gewoon ‘een draad’. Daarna volgt de binnenkant, tot aan <code>endmodule</code>. Eerst krijgen de drie draden binnenin een naam. Dan plaatst elke regel één poort.</p>
      <p>Neem <code>and g1(f1, i0, not_sel);</code>. Dat is een AND-poort met de naam g1. Tussen haakjes staan de draden waaraan ze hangt, met <b>de uitgang eerst</b>. Ze zet dus i0 AND not_sel op draad f1.</p>
      <h2>Geen programma</h2>
      <p>In Python loopt regel 2 pas als regel 1 klaar is. Hier staan er vier poorten op een chip, en die werken allemaal tegelijk. De volgorde van de regels maakt dus niet uit. Je mag <code>not g4</code> ook onderaan zetten, en krijgt hetzelfde circuit. Vraag je bij zulke code altijd af welk circuit er staat, en niet wat er eerst gebeurt.</p>
      <h2>Zeggen wat het doet</h2>
      <p>De mux hierboven is <b>structural</b> beschreven, want je zegt uit welke onderdelen hij bestaat. Je kan ook enkel het gedrag beschrijven. Dat heet <b>behavioral</b>.</p>
      ${code('module mux(\n  input  logic i0, i1, sel,\n  output logic o\n);\n  assign o = sel ? i1 : i0;\nendmodule')}
      <p><code>assign</code> geeft een draad een waarde, en niet één keer maar voortdurend. Verandert er rechts iets, dan verandert o mee. Het stuk <code>sel ? i1 : i0</code> lees je als ‘i1 als sel 1 is, en anders i0’. Zo bestaat het ook in C.</p>
      <p>Je mag beide stijlen mengen. In één module kan je dus een poort plaatsen en een andere draad met <code>assign</code> beschrijven.</p>
      <h2>Modules in modules</h2>
      <p>Zodra je een module hebt, kan je ze als onderdeel gebruiken in een grotere. Dat heet <b>instantiation</b>. Met drie kleine muxen maak je een mux met vier ingangen.</p>
      ${mux4figuur()}
      ${code('module mux4(\n  input  logic i0, i1, i2, i3,\n  input  logic s1, s0,\n  output logic o\n);\n  logic w0, w1;\n\n  mux m0(i0, i1, s0, w0);\n  mux m1(i2, i3, s0, w1);\n  mux m2(.i0(w0), .i1(w1),\n         .sel(s1), .o(o));\nendmodule')}
      <p>Bij m0 en m1 staan de draden in de volgorde van de ports: i0, i1, sel, o. Bij m2 staat de naam van elke port erbij, met een punt ervoor. Zo betekent <code>.i0(w0)</code> dat de port i0 van deze kleine mux aan onze draad w0 hangt. Buiten de haakjes staat dus de naam in de kleine module, en erbinnen die in de grote. Dat is langer maar veiliger, want je kan de volgorde niet meer verwisselen. Bij een poort zoals <code>and</code> kan het enkel op volgorde.</p>
      <p>Een module die je zelf schreef, moet bij elk gebruik een naam krijgen, zoals m0. Bij de ingebouwde poorten mag je die naam weglaten.</p>
      ${code('and (f1, i0, not_sel);      // juist\nmux (i0, i1, s0, w0);       // fout\nmux m0(i0, i1, s0, w0);     // juist')}
      <h2>Drie soorten regels</h2>
      <p>Na de ports en de interne draden kan een module drie soorten regels bevatten. Ze heten <b>concurrent statements</b>, omdat ze allemaal tegelijk werken.</p>
      ${tabel(['Soort', 'Wat doet ze?', 'Voorbeeld'], [['instantiation', 'plaatst een poort of een module', '<code>mux m0(…)</code>'], ['continuous <wbr>assignment', 'geeft een draad voortdurend een waarde', '<code>assign</code>'], ['always-blok', 'beschrijft gedrag in meerdere regels', '<code>always_comb</code>']], { cls: 'smal' })}
      <p>De eerste twee ken je nu. Het always-blok komt verderop, eerst voor <a href="#m4-keuzes">keuzes</a> en daarna voor <a href="#m4-registers">registers</a>. Je mag de drie soorten in één module door elkaar gebruiken, in om het even welke volgorde.</p>
      <h2>Wat doe je ermee?</h2>
      <p>Met zo’n beschrijving kan je twee dingen. Bij <b>simulation</b> rekent je computer uit hoe het circuit zich zou gedragen. Zo vind je fouten voor je iets bouwt. Bij <b>synthesis</b> zoekt een programma een echt circuit dat aan de beschrijving voldoet. Dat lijkt op wat een compiler met C doet. We noemen dat programma verder kortweg de tool. In deze cursus simuleren we enkel.</p>`);
    kern(root, ['Een <b>module</b> beschrijft een circuit, met ports aan de buitenkant.', '<b>Structural</b>: uit welke onderdelen. <b>Behavioral</b>: welk gedrag.', 'Een module bevat instantiations, <code>assign</code>-regels en always-blokken, en die werken allemaal tegelijk.', 'De volgorde van die regels maakt niet uit.', 'Bij een poort staat de uitgang eerst. Enkel een ingebouwde poort mag zonder naam.']);
  },
});

deel(4, 'signalen', 'Signalen van meer dan één bit', {
  lead: 'Een getal in een register is 32 bits breed, en loopt dus over 32 draden. In SystemVerilog hoef je die gelukkig niet een voor een op te schrijven.',
  bron: 'Opnames 04 Les 1, 1:04:08–1:11:32 en 04 Les 2, 26:15–34:29 · slides 4, p. 45–46',
  bouw(root) {
    const d = '10100110', b = i => +d[7 - i];
    tekst(root, `<p>Je bundelt de draden tot een <b>vector</b>. Tussen de vierkante haken staan het hoogste en het laagste bitnummer.</p>
      ${code('logic        x;           // 1 draad\nlogic [31:0] data;        // 32 draden\nlogic [31:0] M [0:255];   // 256 vectoren\nlogic        c [8:0];     // 9 losse bits')}
      <p>Bit 0 staat rechts, zoals bij binaire getallen. De derde regel maakt een <b>array</b>, een rij van 256 vectoren van 32 bits. Zo beschrijf je een geheugen.</p>
      <p>De haken voor de naam zeggen dus hoe breed één element is, die erachter hoeveel elementen er zijn. In de laatste regel staat er niets voor de naam, en is elk element één bit. Met <code>c[2]</code> kies je er dan een van.</p>
      <h2>Getallen met een breedte</h2>
      <p>In hardware heeft elk getal een breedte. Je schrijft eerst het aantal bits, dan een accent, dan <code>b</code> voor binair, <code>h</code> voor hexadecimaal of <code>d</code> voor decimaal, en dan het getal zelf.</p>
      ${tabel(['Schrijfwijze', 'Bits', 'Waarde'], [["<code>2'b10</code>", '10', '2'], ["<code>8'h0F</code>", '00001111', '15'], ["<code>4'd9</code>", '1001', '9']])}
      <p>Past de breedte niet bij de draad waaraan je het getal toekent, dan krijg je geen fout. SystemVerilog knipt links bits weg, of vult links aan met nullen. Laat de breedtes dus altijd kloppen.</p>
      <h2>Stukken nemen en plakken</h2>
      <p>Je kan bits uit een vector nemen, en vectoren aan elkaar plakken met accolades. Dat plakken heet <b>concatenation</b>. Neem een vector d van 8 bits met de waarde ${d}.</p>
      ${tabel(['Schrijfwijze', 'Doet', 'Geeft'], [['<code>d[7]</code>', 'één bit', b(7)], ['<code>d[3:0]</code>', 'bit 3 tot 0', d.slice(4)], ["<code>{2'b11, d[7:6]}</code>", 'plakken', '11' + d.slice(0, 2)], ['<code>{4{d[1]}}</code>', 'vier keer herhalen', String(b(1)).repeat(4)]])}
      <p>Tel bij het plakken de breedtes op. Samen moeten ze evenveel bits geven als de draad waaraan je het resultaat toekent.</p>
      <p>Met <code>{d[3:0], d[7:4]}</code> wissel je de twee helften van plaats. In de figuur zie je dat dat geen enkele poort kost. Je legt gewoon de draden anders.</p>
      ${wisselfiguur(d)}
      <h2>Rekenen met vectoren</h2>
      <p>De meeste bewerkingen schrijf je zoals in Python.</p>
      ${tabel(['Bewerking', 'Schrijfwijze'], [['bit per bit', '<code>a &amp; b</code>, <code>a | b</code>, <code>a ^ b</code> (XOR), <code>~a</code> (NOT)'], ['rekenen', '<code>a + b</code>, <code>a - b</code>, <code>a * b</code>'], ['schuiven', '<code>a &lt;&lt; b</code>, <code>a &gt;&gt; b</code>'], ['vergelijken', '<code>a == b</code>, <code>a != b</code>, <code>a &lt; b</code>'], ['waar of onwaar', '<code>a &amp;&amp; b</code> (en), <code>a || b</code> (of), <code>!a</code> (niet)']])}
      <p>Nieuw zijn de <b>reduction operators</b>. Die staan voor één vector en combineren al zijn bits tot één bit. Met d = ${d} is <code>&amp;d</code> gelijk aan 0, want niet alle bits zijn 1. <code>|d</code> is 1, want er is minstens één 1. En <code>~|d</code> is enkel 1 als alle bits 0 zijn. Zo test je of een getal nul is. Ook een XOR kan, en <code>^d</code> is 1 bij een oneven aantal enen. Hier zijn het er vier, dus is <code>^d</code> gelijk aan 0.</p>
      <p>Staan er meerdere bewerkingen in één regel, dan gaat <code>~</code> voor op <code>&amp;</code>, en <code>&amp;</code> voor op <code>|</code>. De keuze met <code>? :</code> komt het laatst. Zet haakjes als je twijfelt.</p>
      <p>Schuiven over een vast aantal plaatsen kost geen poorten, maar optellen en vermenigvuldigen wel. Een korte regel kan dus een groot circuit zijn. Ook een decoder past op één regel. Die schuift een 1 evenveel plaatsen op als het nummer i zegt. Is i gelijk aan 5, dan wordt 00000001 zo 00100000, en is enkel uitgang 5 gelijk aan 1.</p>
      ${code("module decoder(\n  input  logic [2:0] i,\n  output logic [7:0] o\n);\n  assign o = 8'b1 << i;\nendmodule")}
      <h2>X en Z</h2>
      <p>In een simulatie kan een draad naast 0 en 1 nog twee waarden hebben. <b>X</b> betekent onbekend, want de draad kreeg nooit een waarde. <b>Z</b> betekent dat hij nergens mee verbonden is. In deze cursus wijzen ze allebei op een fout in je ontwerp.</p>`);
    kern(root, ['<code>logic [31:0] d</code> is een bundel van 32 draden, met bit 0 rechts.', "<code>4'b1010</code> is een getal van 4 bits, binair geschreven.", 'Bits kiezen, plakken en vast schuiven kost geen poorten.', 'Zie je X of Z in een simulatie, dan ben je iets vergeten.']);
  },
});

deel(4, 'keuzes', 'Keuzes en lussen in hardware', {
  lead: 'In SystemVerilog kan je ook <code>if</code>, <code>case</code> en <code>for</code> schrijven, net als in een programmeertaal. Ze worden niet stap voor stap uitgevoerd, maar beschrijven poorten en draden.',
  bron: 'Opnames 04 Les 1, 1:04:08–1:06:20 en 04 Les 2, 33:47–45:32 en 53:00–55:36 · slides 4, p. 21, 26, 47–48 en 51',
  bouw(root) {
    tekst(root, `<p>Met <code>assign</code> beschrijf je een circuit in één formule. Is er veel te kiezen, dan wordt die formule onleesbaar. Dan gebruik je een blok <code>always_comb</code>. Daarin mag je <code>if</code>, <code>case</code> en <code>for</code> schrijven. Zo ziet een mux met vier ingangen eruit.</p>
      ${code("module mux4(\n  input  logic i0, i1, i2, i3,\n  input  logic [1:0] op,\n  output logic o\n);\n  always_comb\n    case (op)\n      2'b00: o = i0;\n      2'b01: o = i1;\n      2'b10: o = i2;\n      2'b11: o = i3;\n    endcase\nendmodule")}
      <p>Binnen zo’n blok schrijf je geen <code>assign</code>, maar gewoon <code>o = i0</code>. <code>case</code> zoekt de regel die bij <code>op</code> past, en voert die uit. Je leest de code dus als een klein programma, van boven naar onder. Dat programma loopt niet op de chip. Het zegt enkel welke uitgang bij welke ingangen hoort, en de tool maakt daar één circuit van.</p>
      <h2>Vergeet geen geval</h2>
      <p>Er is één eis. Elke uitgang moet in elk geval een waarde krijgen. Laat je de regel voor 11 weg, dan staat er niet wat o dan is. Het circuit zou de vorige waarde moeten onthouden, en is niet meer combinational. Heb je maar drie ingangen, dan schrijf je voor de rest een <code>default</code>.</p>
      <p>Soms doen niet alle bits ertoe. In een <code>casez</code> schrijf je op die plaats een vraagteken. Dit blok geeft het nummer van de hoogste 1 in een signaal van drie bits.</p>
      ${code("always_comb\n  casez (inp)\n    3'b1??:  y = 2'd3;   // 100 tot 111\n    3'b01?:  y = 2'd2;   // 010 en 011\n    3'b001:  y = 2'd1;\n    default: y = 2'd0;   // 000\n  endcase")}
      <p>Past het signaal bij meerdere regels, dan wint de eerste.</p>
      <h2>Een lus is geen herhaling</h2>
      <p>Hoeveel van de 8 bits van x zijn er 1? Zo’n circuit heet een <b>population count</b>. De uitkomst gaat van 0 tot 8, en heeft dus 4 bits nodig. Met een lus lijkt het op Python.</p>
      ${code("always_comb begin\n  count = 4'b0;\n  for (int i = 0; i < 8; i++)\n    count += x[i];\nend")}
      <p><code>begin</code> en <code>end</code> houden de regels samen, zoals inspringen in Python. Op een chip bestaan geen lussen. De tool rolt de lus uit, zodat elke ronde een aparte opteller wordt, die op de vorige wacht.</p>
      <p>In de code krijgt <code>count</code> negen keer een waarde, eerst 0 en dan een keer per ronde. Toch wisselt de uitgang op de chip niet negen keer. De tussenstanden zijn gewoon de draden tussen de optellers, en enkel de laatste stand komt op <code>count</code>.</p>
      <p>Je kan de bits ook twee per twee optellen. De tussenresultaten p0 tot p3 hebben 2 bits, en q0 en q1 hebben er 3.</p>
      ${code('assign p0 = x[0] + x[1];\nassign p1 = x[2] + x[3];\nassign p2 = x[4] + x[5];\nassign p3 = x[6] + x[7];\nassign q0 = p0 + p1;\nassign q1 = p2 + p3;\nassign count = q0 + q1;')}
      ${telfiguur()}
      <p>In beide circuits staan zeven echte optellers. De eerste ronde van de lus telt enkel x[0] bij nul, en dat kost niets. Toch is de boom sneller. Duurt een optelling 1 ns, dan is de lus na 7 ns klaar, en de boom na 3 ns. Wie hardware schrijft, denkt dus aan het circuit dat eruit komt.</p>
      <h2>Veel gelijke onderdelen</h2>
      <p>Wil je buiten een always-blok veel gelijke onderdelen plaatsen, dan gebruik je <code>generate</code>. Dit circuit test of twee vectoren van 8 bits gelijk zijn. Een XNOR is een omgekeerde XOR, en geeft 1 als zijn twee ingangen gelijk zijn.</p>
      ${code('module eq8(\n  input  logic [7:0] a, b,\n  output logic eq\n);\n  logic [7:0] same;\n\n  generate\n    genvar i;\n    for (i = 0; i < 8; i = i + 1)\n      xnor g(same[i], a[i], b[i]);\n  endgenerate\n\n  assign eq = &same;     // alle acht 1?\nendmodule')}
      <p>De variabele i (een <code>genvar</code>) bestaat enkel bij het maken van het circuit. Je krijgt acht XNOR-poorten die tegelijk werken, en de reduction <code>&amp;</code> voegt hun uitkomsten samen.</p>
      <p>In plaats van een poort kan je in zo’n lus ook een eigen module plaatsen. Met de mux van daarnet kies je zo tussen twee getallen van 8 bits. Elke mux kiest één bit, en ze krijgen allemaal dezelfde sel.</p>
      ${code('generate\n  genvar i;\n  for (i = 0; i < 8; i = i + 1)\n    mux m(a[i], b[i], sel, y[i]);\nendgenerate')}
      <p>Een optelling, een keuze en een vergelijking kan je nu allemaal beschrijven. Wat nog ontbreekt, is een circuit dat iets onthoudt.</p>`);
    kern(root, ['In <code>always_comb</code> ken je toe met <code>=</code>.', 'Elke uitgang krijgt in <b>elk</b> geval een waarde. Een <code>default</code> helpt daarbij.', 'Een lus wordt uitgerold tot aparte hardware per ronde.']);
  },
});
