/* Module 4 · sequential logic */
deel(4, 'flipflop', 'De klok en de flip-flop', {
  lead: 'De circuits tot nu toe vergeten alles zodra hun ingangen veranderen. Een processor moet wel waarden kunnen onthouden, en daarvoor heb je een nieuw onderdeel nodig.',
  bron: 'Opnames 04 Les 1, 28:15–29:17 en 1:23:31–1:41:03, en 04 Les 2, 2:45–6:17 · slides 4, p. 29–33 · boek §A.7–A.8',
  bouw(root) {
    const D = [0, 0, 0, 1, 1, 1, 0, 0, 1, 0, 0, 0, 1, 1, 1], q = [null, ...[0, 1, 2, 3, 4].map(t => D[3 * t + 1])];
    tekst(root, `<p>Stel dat een alarm moet afgaan zodra een sensor één keer 1 gaf, en daarna moet blijven loeien. Staat de sensor nu op 0, dan is het juiste antwoord soms 0 en soms 1. Het hangt af van wat er vroeger gebeurd is. Een truth table volstaat dus niet meer.</p>
      <p>Wat het circuit onthoudt, heet zijn toestand of <b>state</b>. Een circuit met zo’n geheugen heet <b>sequential</b>. Ook een processor heeft een toestand, namelijk alles wat in zijn registers en in het geheugen staat.</p>
      <h2>Alles op dezelfde tik</h2>
      <p>Mag elk stukje geheugen veranderen wanneer het wil, dan wordt een circuit snel onbegrijpelijk. Daarom spreken we vaste momenten af. Een draad wisselt in een vast ritme tussen 0 en 1, zoals een metronoom. Dat is de <b>clock</b> of klok. Het moment waarop hij van 0 naar 1 springt, heet de stijgende flank of <b>rising edge</b>. De tijd tussen twee stijgende flanken is een <b>klokcyclus</b>.</p>
      <p>We spreken af dat de toestand enkel op een stijgende flank mag veranderen. Zo’n circuit heet <b>synchronous</b>, en omdat enkel de flank telt ook <b>edge-triggered</b>.</p>
      <h2>Een bit onthouden</h2>
      <p>Daarvoor hebben we één nieuw onderdeel nodig, de <b>D flip-flop</b>. Hij bewaart één bit. Op zijn uitgang q staat altijd de bewaarde bit. Bij elke stijgende flank neemt hij over wat er op dat moment op zijn ingang d staat. De rest van de tijd kijkt hij niet naar d.</p>
      <p>De figuur hieronder is een <b>waveform</b>. Ze toont de signalen in de tijd, van links naar rechts. Een hoge lijn is 1, een lage is 0. De stippellijnen zijn de stijgende flanken.</p>
      ${golf([{ naam: 'clk', klok: true }, { naam: 'd', bit: D, per: 1 / 3 }, { naam: 'q', bit: q, na: true, cls: 'uit' }], { n: 5, B: 66, aria: 'q neemt d enkel over op de stijgende flanken' })}
      <p>Op flank 1 is d gelijk aan 0, dus q wordt 0. Op flank 2 is d gelijk aan 1, en q wordt 1. In cyclus 3 gaat d nog even naar 1, maar op geen enkele flank. De flip-flop merkt daar niets van. Voor de eerste flank weten we niet wat er in staat, en daarom begint de lijn van q pas daar.</p>
      <h2>Terug naar zichzelf</h2>
      <p>Verbind nu q via een NOT-poort met d van dezelfde flip-flop. In de figuur herken je de flip-flop aan het driehoekje bij de klok.</p>
      ${wisselaar()}
      ${golf([{ naam: 'clk', klok: true }, { naam: 'd', bit: [1, 0, 1, 0, 1, 0], na: true }, { naam: 'q', bit: [0, 1, 0, 1, 0, 1], na: true, cls: 'uit' }], { n: 5, B: 66, aria: 'q wisselt bij elke stijgende flank' })}
      <p>Begin met q = 0. De NOT maakt van d dan een 1, en op flank 1 wordt q dus 1. Meteen daarna wordt d weer 0, maar dat telt pas op flank 2. Zo wisselt q bij elke flank één keer. Zonder klok zou dit circuit wild heen en weer springen.</p>
      <h2>Bijna een computer</h2>
      <p>Dit kleine circuit heeft de vorm van elk synchronous circuit. Er is een stuk geheugen met de toestand van nu. Combinational logic berekent daaruit de volgende toestand. Op de flank komt die in het geheugen.</p>
      ${kringfiguur('toestand', 'volgende toestand', 'Het register geeft de toestand van nu aan de combinational logic. Die berekent de volgende toestand, en die gaat op de flank terug naar het register.')}
      <p>Vervang de ene flip-flop door alle registers en het geheugen van een computer. Vervang de NOT door een schakeling die één instructie uitvoert. Dan voert het circuit bij elke tik een instructie uit. Dat bouwen we in module 5.</p>
      <h2>Hoe snel mag de klok tikken?</h2>
      <p>Na een flank veranderen de uitgangen van de flip-flops, en die waarden lopen door de poorten. Ze moeten aan de andere kant aangekomen zijn voor de volgende flank. Een klokcyclus duurt dus minstens zo lang als het traagste pad door de logica. Duurt dat 2 ns, dan passen er hoogstens 500 miljoen cycli in een seconde. Een nanoseconde (ns) is immers een miljardste van een seconde. De clock rate is dan 1 / 2 ns = 500 MHz.</p>
      <p>Tijdens die hele cyclus staat de oude waarde klaar om mee te rekenen. Pas op het einde komt de nieuwe erin. Je kan een register dus lezen en schrijven in dezelfde cyclus. Een <b>register</b> van n bits is trouwens niets anders dan n flip-flops met dezelfde klok.</p>`);
    kern(root, ['Een <b>sequential</b> circuit heeft een toestand (state).', 'Een <b>D flip-flop</b> neemt d over op de stijgende flank en houdt die waarde tot de volgende.', 'Elk synchronous circuit is geheugen plus combinational logic die de volgende toestand berekent.', 'De klokcyclus is minstens zo lang als het traagste pad.']);
  },
});

deel(4, 'latches', 'Een flip-flop uit poorten', {
  lead: 'Een poort heeft zelf geen geheugen. Toch kan je met enkele poorten een bit bewaren, als je ze in een kring met elkaar verbindt.',
  bron: 'Opname 04 Les 1, 1:41:03–2:04:36 · slides 4, p. 34–37 · boek §A.8',
  bouw(root) {
    /* D en klok in stukjes van een zesde cyclus; de klok is hoog in de tweede helft */
    const D = [0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1, 1, 1], hoog = i => i % 6 >= 3; let l = null, f = null;
    const L = D.map((d, i) => (hoog(i) && (l = d), l)), F = D.map((d, i) => (i % 6 === 3 && (f = d), f));
    tekst(root, `<p>Neem twee NOT-poorten en geef elk de uitgang van de andere als ingang. Staat op de eerste draad 0, dan staat op de tweede 1. Die 1 houdt de eerste op 0. Omgekeerd kan ook, en ook dat blijft zo. Er zijn dus twee toestanden die zichzelf in stand houden, en dat is één bit geheugen. Je kan die bit alleen nog niet veranderen.</p>
      <h2>Zetten en wissen</h2>
      <p>Vervang de NOT-poorten daarom door NOR-poorten. Die geven enkel 1 als beide ingangen 0 zijn, en hebben elk een ingang over. Zo krijg je de <b>S-R latch</b>. S staat voor set en R voor reset. De bewaarde bit heet Q, en Q′ is het omgekeerde. Hier is S net 1 gemaakt.</p>
      ${srfiguur(1, 0, 1)}
      <p>De onderste NOR krijgt een 1 van S, dus Q′ wordt 0. De bovenste krijgt nu twee nullen, en Q wordt 1. Laat S weer los. De onderste NOR krijgt dan nog altijd de 1 van Q, en er verandert niets. De bit is bewaard. Met R gebeurt hetzelfde, maar dan wordt Q 0.</p>
      ${tabel(['S', 'R', 'Wat gebeurt er?'], [[0, 0, 'Q blijft wat hij was'], [1, 0, 'Q wordt 1 (set)'], [0, 1, 'Q wordt 0 (reset)'], [1, 1, 'mag niet: Q en Q′ zijn allebei 0']])}
      <p>Het laatste geval is gevaarlijk. Laat je S en R op hetzelfde moment los, dan ligt niet vast welke kant het circuit kiest. Het kan heen en weer blijven springen, of even tussen 0 en 1 blijven hangen. Dat laatste heet <b>metastable</b> ${NIET}.</p>
      <h2>Eén ingang voor de waarde</h2>
      <p>De <b>D latch</b> lost dat op. In plaats van S en R krijgt hij de waarde D die je wil bewaren, en een tweede ingang C die zegt wanneer. Links van de S-R latch komen daarvoor twee AND-poorten en een NOT. De ene AND maakt S = D&nbsp;·&nbsp;C, de andere R = D′&nbsp;·&nbsp;C. Is C 1 en D ook, dan is S 1 en wordt de bit 1. Is C 1 en D 0, dan is R 1 en wordt de bit 0. Omdat D en D′ nooit allebei 1 zijn, kunnen S en R dat ook niet zijn.</p>
      ${dfiguur(1, 1)}
      <p>Is C gelijk aan 1, dan volgt Q gewoon D. De latch is dan doorzichtig, of <b>transparent</b>. Wordt C 0, dan zijn S en R allebei 0 en houdt Q zijn laatste waarde. De latch is dan dicht, of <b>opaque</b>.</p>
      <h2>Enkel op de flank</h2>
      <p>Verbind je C met de klok, dan heb je bijna een flip-flop. Er is één probleem. Zolang de klok 1 is, loopt elke verandering van D meteen door. Vergelijk hieronder de latch met een flip-flop die dezelfde D krijgt.</p>
      ${golf([{ naam: 'clk', klok: true }, { naam: 'D', bit: D, per: 1 / 6 }, { naam: 'latch', bit: L, per: 1 / 6, cls: 'uit' }, { naam: 'flipflop', bit: F, per: 1 / 6, cls: 'uit' }], { n: 4, B: 80, aria: 'De latch volgt D zolang de klok hoog is, de flip-flop verandert enkel op de flank' })}
      <p>In cyclus 1 wordt D pas 1 na de flank. De latch laat dat meteen door, de flip-flop wacht op flank 2. De korte puls in cyclus 3 glipt door de latch, maar niet door de flip-flop.</p>
      <p>De oplossing is twee D latches na elkaar. De tweede krijgt de klok omgekeerd. Zo staat er altijd één open en één dicht, en is er nooit een open weg van D naar Q.</p>
      ${paarfiguur()}
      <p>Is de klok 1, dan volgt latch 1 de ingang D. Latch 2 is dicht, dus Q verandert niet. Valt de klok naar 0, dan sluit latch 1 met de waarde die D net had, en laat latch 2 die door naar Q. Het boek noemt de eerste de master en de tweede de slave ${NIET}.</p>
      <p>Deze flip-flop reageert dus op de <b>dalende</b> flank. Met nog een NOT op de klok wordt dat de stijgende. Vanaf nu vergeten we ook deze laag, en is de flip-flop gewoon één onderdeel.</p>`);
    kern(root, ['Geheugen ontstaat door een uitgang terug te koppelen naar een ingang.', 'Een <b>latch</b> laat D door zolang de klok 1 is. Een <b>flip-flop</b> neemt D enkel over op de flank.', 'Twee D latches met een omgekeerde klok vormen een flip-flop.']);
  },
});

deel(4, 'registers', 'Registers in SystemVerilog', {
  lead: 'Een flip-flop verandert enkel op een klokflank, en dat moet je in SystemVerilog kunnen zeggen. Daarvoor bestaat een apart soort blok.',
  bron: 'Opnames 04 Les 1, 2:04:36–2:22:48 en 04 Les 2, 45:32–47:21 · slides 4, p. 38–39',
  bouw(root) {
    const n = [[1, 0]], b = [[1, 0]]; for (let i = 0; i < 3; i++) { const [q, r] = n[i], [s, t] = b[i]; n.push([r, q]); b.push([t, t]); }
    const S = { rst: [1, 0, 0, 0, 0, 1], en: [0, 1, 0, 1, 0, 1], d: [1, 1, 0, 0, 1, 1] }, q = [null]; S.d.forEach((d, i) => q.push(S.rst[i] ? 0 : S.en[i] ? d : q[i]));
    tekst(root, `<p>In een blok <code>always_ff</code> zeg je wanneer een signaal mag veranderen.</p>
      ${code('module d_ff(\n  input  logic clk, d,\n  output logic q\n);\n  always_ff @(posedge clk)\n    q <= d;\nendmodule')}
      <p><code>@(posedge clk)</code> betekent ‘op elke stijgende flank van clk’. Op dat moment krijgt q de waarde van d. De rest van de tijd staat er niets over q, dus blijft hij wat hij was. Zo maakt de tool er een flip-flop van. Elk signaal dat je in zo’n blok een waarde geeft, wordt een flip-flop of een register.</p>
      <h2>Alles tegelijk</h2>
      <p>Het pijltje <code>&lt;=</code> betekent hier niet ‘kleiner dan of gelijk aan’. Het is een toekenning, de <b>non-blocking assignment</b>. Eerst worden alle rechterkanten berekend met de waarden van voor de flank. Pas daarna veranderen alle linkerkanten, samen.</p>
      <p>De gewone <code>=</code> is de <b>blocking assignment</b>, en die werkt zoals in Python. De eerste regel wordt helemaal afgewerkt, en de tweede ziet al de nieuwe waarde. Twee flip-flops die hun inhoud wisselen, tonen het verschil.</p>
      ${naast('always_ff @(posedge clk)\nbegin\n  q <= r;\n  r <= q;\nend', 'always_ff @(posedge clk)\nbegin\n  q = r;\n  r = q;\nend', 'Juist: non-blocking', 'Fout: blocking')}
      ${tabel(['Na flank', 'q en r met &lt;=', 'q en r met ='], n.map((x, i) => [i || 'begin', x.join(' en '), b[i].join(' en ')]))}
      <p>In de juiste versie leest de tweede regel nog de oude q, en de twee waarden wisselen bij elke flank. Kijk nu naar de foute versie, met q gelijk aan 1 en r gelijk aan 0. De eerste regel maakt q meteen 0, en de tweede geeft r die nieuwe 0. De 1 is dan verloren, en alles blijft 0. Echte flip-flops nemen hun ingang allemaal op hetzelfde moment over, zoals in de juiste versie. Gebruik daarom in <code>always_ff</code> altijd <code>&lt;=</code>, en in <code>always_comb</code> altijd <code>=</code>.</p>
      <h2>Bewaren en herbeginnen</h2>
      <p>Een register moet zijn waarde vaak enkele cycli houden. Het heeft ook een bekende beginwaarde nodig, want bij het aanzetten is die onbekend. Daarvoor krijgt het twee extra ingangen. Met <b>enable</b> (<code>en</code>) zeg je dat het de nieuwe waarde mag overnemen, en met <b>reset</b> (<code>rst</code>) zet je het op 0.</p>
      ${code('always_ff @(posedge clk)\n  if      (rst) q <= 0;\n  else if (en)  q <= d;\n  // anders houdt q zijn waarde')}
      <p>Dat is geen nieuw soort geheugen. Het is een gewone flip-flop met twee muxen ervoor.</p>
      ${enfiguur()}
      <p>De linkse mux kiest tussen d en de oude q, die via de lange draad terugkomt. De rechtse vervangt dat door 0 als <code>rst</code> 1 is. Omdat die het dichtst bij de flip-flop staat, heeft reset voorrang op enable.</p>
      ${golf([{ naam: 'clk', klok: true }, { naam: 'rst', bit: S.rst }, { naam: 'en', bit: S.en }, { naam: 'd', bit: S.d }, { naam: 'q', bit: q, na: true, cls: 'uit' }], { n: 6, B: 55, aria: 'q volgens rst, en en d over zes cycli' })}
      <p>Op flank 1 zet de reset q op 0. Op flank 2 is <code>en</code> 1, en neemt q de 1 van d over. Op flank 3 is <code>en</code> 0, dus q blijft 1, hoewel d al 0 is. Op flank 4 is <code>en</code> weer 1, en wordt q ook 0. Op flank 6 zijn <code>en</code> en d allebei 1, maar de reset wint.</p>
      <p>Deze reset werkt enkel op een flank, net als de rest. Daarom heet hij een <b>synchronous reset</b>.</p>`);
    kern(root, ['<code>always_ff @(posedge clk)</code> beschrijft flip-flops.', 'Met <code>&lt;=</code> lezen alle regels de oude waarden, en verandert alles tegelijk.', 'In <code>always_ff</code> gebruik je <code>&lt;=</code>, in <code>always_comb</code> <code>=</code>.', '<b>Enable</b> zegt of een register iets nieuws overneemt, <b>reset</b> zet het op 0.']);
  },
});

deel(4, 'tellers', 'Tellen, schuiven en Fibonacci', {
  lead: 'Een register hoeft zijn nieuwe waarde niet van buiten te krijgen. Je kan ze ook berekenen uit wat er al in staat.',
  bron: 'Opnames 04 Les 1, 2:15:03–2:16:51 en 04 Les 2, 47:21–53:46 · slides 4, p. 40, 50 en 52',
  bouw(root) {
    const s = [1, 0, 1, 1], sch = [[0, 0, 0]]; s.forEach((x, i) => sch.push([sch[i][1], sch[i][2], x]));
    const F = [[0, 1]]; for (let i = 0; i < 6; i++) F.push([F[i][1], F[i][0] + F[i][1]]);
    tekst(root, `<p>Zo krijg je een circuit dat elke cyclus een stap verder gaat. Het eenvoudigste voorbeeld is een teller, of <b>counter</b>. Een register bewaart het getal, en een optelschakeling maakt er het volgende van.</p>
      ${tellerfiguur()}
      ${code('module counter(\n  input  logic clk, rst,\n  output logic [3:0] count\n);\n  always_ff @(posedge clk)\n    if (rst) count <= 0;\n    else     count <= count + 1;\nendmodule')}
      <p>In Python zou je <code>count = count + 1</code> in een lus zetten. Hier is er geen lus. De klok zorgt voor de herhaling, en elke flank is één stap. Het register heeft 4 bits en telt dus van 0 tot 15. Na 1111 komt 10000, maar de vijfde bit past er niet in. De teller begint dan weer bij 0.</p>
      <h2>Een rij bits doorschuiven</h2>
      <p>Bits komen soms een voor een binnen, op één draad s. Met drie flip-flops onthoud je de laatste drie. Bij elke flank schuift alles een plaats op. Dat heet een <b>shift register</b>.</p>
      ${code('always_ff @(posedge clk)\n  {q2, q1, q0} <= {q1, q0, s};')}
      <p>De accolades plakken ook links signalen aan elkaar. In één regel krijgt q2 dus de oude q1, q1 de oude q0, en q0 de nieuwe bit. Hieronder beginnen we met drie nullen, en komen ${s.slice(0, -1).join(', ')} en ${s.at(-1)} binnen.</p>
      ${tabel(['Flank', 's', 'q2', 'q1', 'q0'], sch.map((r, i) => [i || 'begin', i ? s[i - 1] : '', ...r]), { cls: 'waarheid' })}
      <h2>De rij van Fibonacci</h2>
      <p>In de rij van Fibonacci is elk getal de som van de twee vorige, dus 0, 1, 1, 2, 3, 5 enzovoort. Je moet er dus twee onthouden, het huidige (cur) en het volgende (nxt).</p>
      ${code("module fibonacci(\n  input  logic clk, rst,\n  output logic [7:0] fib\n);\n  logic [7:0] cur, nxt;\n\n  always_ff @(posedge clk)\n    if (rst) begin\n      cur <= 8'd0;\n      nxt <= 8'd1;\n    end else\n      {cur, nxt} <= {nxt, cur + nxt};\n\n  assign fib = cur;\nendmodule")}
      <p>Na de reset staan er 0 en 1. Op elke volgende flank krijgt cur de oude nxt, en nxt de som van de twee oude waarden.</p>
      ${tabel(['Flanken na de reset', 'cur', 'nxt', 'cur + nxt'], F.map(([a, b], i) => [i, a, b, a + b]), { cls: 'waarheid' })}
      <p>De laatste kolom van een rij is telkens de nxt van de rij eronder. In Python schrijf je hetzelfde als <code>cur, nxt = nxt, cur + nxt</code>. Ook daar wordt eerst alles rechts berekend.</p>`);
    kern(root, ['Bereken je de nieuwe waarde uit de oude, dan zet een circuit bij elke flank een stap.', 'Een teller van n bits telt tot 2ⁿ − 1 en begint dan weer bij 0.', 'Met <code>{…} &lt;= {…}</code> laat je meerdere registers samen veranderen.']);
  },
});

deel(4, 'testbench', 'Een circuit testen', {
  lead: 'Een fout in een chip kan je achteraf niet meer verbeteren. Daarom laat je een circuit eerst simuleren op een computer, voor het gemaakt wordt.',
  bron: 'Opname 04 Les 2, 9:35–15:24, 19:32–25:41 en 42:48–50:16 · slides 4, p. 43–44, 48–49 en 58 · tests van het huiswerk',
  bouw(root) {
    const rst = [1, 0, 0, 0, 0, 0], din = [0, 1, 0, 1, 1, 0], c = ['X']; din.forEach((x, i) => c.push(rst[i] ? 0 : c[i] + x));
    tekst(root, `<p>Een beschrijving doet uit zichzelf niets, dus iemand moet waarden op de ingangen zetten en de uitgangen nakijken. Dat doet een <b>testbench</b>, een gewoon programma. In deze cursus is het in Python geschreven, met de bibliotheek cocotb. Een testbench kan je ook in SystemVerilog zelf schrijven, maar dat doen we hier niet. Je krijgt de testbenches, maar je moet ze kunnen lezen.</p>
      <p>We testen een AND die uit een NAND en een NOT bestaat.</p>
      ${code('module myand(\n  input  logic x, y,\n  output logic out\n);\n  logic w;\n  nand n1(w, x, y);\n  not  n2(out, w);\nendmodule')}
      ${code('@cocotb.test()\nasync def test_myand(dut):\n  for x in (0, 1):\n    for y in (0, 1):\n      dut.x.value = x\n      dut.y.value = y\n      await Timer(1, "ns")\n      assert dut.out.value == (x & y)', { titel: 'De testbench in Python' })}
      <p>De eerste regel zegt dat deze functie een test is. Misschien ken je <code>async</code> en <code>await</code> uit Python nog niet. Een functie met <code>async</code> ervoor kan pauzeren, en dat doet ze bij elke <code>await</code>. In die pauze rekent de simulator verder aan het circuit. <code>dut</code> staat voor <b>design under test</b>, het circuit dat je test. De twee lussen proberen de vier combinaties. Telkens zet de test met <code>.value</code> een waarde op x en y. Met <code>await Timer(1, "ns")</code> laat ze de simulatie 1 ns verder lopen. Dan gaat <code>assert</code> na of de uitgang klopt. Zo niet, dan mislukt de test.</p>
      <h2>In de waveform kijken</h2>
      <p>Mislukt een test, dan wil je weten waarom. De simulator bewaart daarvoor het verloop van alle signalen, ook van de draad w binnenin. Hier staat het voor de vier combinaties.</p>
      ${golf([{ naam: 'x', bit: [0, 0, 1, 1] }, { naam: 'y', bit: [0, 1, 0, 1] }, { naam: 'w', bit: [1, 1, 1, 0] }, { naam: 'out', bit: [0, 0, 0, 1], cls: 'uit' }], { n: 4, B: 60, aria: 'Waveform van myand voor de vier combinaties', cls: 'geenflank' })}
      <p>Is <code>out</code> fout, dan kijk je eerst naar w. Klopt w, dan zit de fout in de NOT. Klopt w ook niet, dan zit ze vroeger. Zo loop je van de uitgang terug naar de oorzaak.</p>
      <p>Een fout die je vaak zal zien, is een signaal dat op X staat. Laat in de lus van de population count de regel <code>count = 4'b0;</code> weg. Dan telt ze op bij een getal dat nooit een waarde kreeg. Onbekend plus 1 is nog altijd onbekend. Zie je X of Z, zoek dan welk signaal je vergeten bent.</p>
      <h2>Een circuit met een klok</h2>
      <p>Deze module telt hoeveel enen er al op <code>din</code> binnenkwamen.</p>
      ${code("module ones_counter(\n  input  logic clk, rst, din,\n  output logic [7:0] count\n);\n  always_ff @(posedge clk)\n    if (rst) count <= '0;\n    else     count <= count + din;\nendmodule")}
      <p>De schrijfwijze <code>'0</code> betekent ‘overal nullen’, hoe breed count ook is. Kijk in de waveform telkens op een stippellijn wat rst en din zijn, en net erna wat count wordt.</p>
      ${golf([{ naam: 'clk', klok: true }, { naam: 'rst', bit: rst }, { naam: 'din', bit: din }, { naam: 'count', bus: c.map(String), na: true, cls: 'uit' }], { n: 6, B: 55, aria: 'count telt de flanken waarop din 1 is' })}
      <p>Voor flank 1 is count X. De reset maakt er 0 van. Op flank 2, 4 en 5 is din 1, en komt er telkens 1 bij. Zonder reset bleef count de hele tijd X. Daarom begint elke test van een sequential circuit met een reset.</p>
      <h2>De klok in de testbench</h2>
      <p>Bij een circuit met een klok moet de testbench ook die klok laten tikken. Zo ziet een test van <code>ones_counter</code> eruit. De tests van het huiswerk zijn op dezelfde manier opgebouwd.</p>
      ${code('@cocotb.test()\nasync def test_ones(dut):\n  Clock(dut.clk, 2).start()\n\n  await FallingEdge(dut.clk)\n  dut.rst.value = 1\n  await FallingEdge(dut.clk)\n  dut.rst.value = 0\n\n  total = 0\n  for bit in (1, 0, 1, 1):\n    dut.din.value = bit\n    await FallingEdge(dut.clk)\n    total += bit\n    assert dut.count.value == total')}
      <p><code>Clock(dut.clk, 2).start()</code> laat <code>clk</code> op de achtergrond wisselen, met een periode van 2 tijdstappen. <code>await FallingEdge(dut.clk)</code> wacht tot de klok van 1 naar 0 gaat, op de <b>dalende flank</b>. Het circuit zelf reageert op de stijgende flank. De test werkt dus telkens halverwege tussen twee stijgende flanken, wanneer er in de registers niets verandert.</p>
      <p>Volg één ronde van de lus. De test zet een bit op <code>din</code> en wacht op de volgende dalende flank. Onderweg komt er precies één stijgende flank voorbij, en daarop telt het circuit de bit mee. Daarna vergelijkt <code>assert</code> de uitgang met <code>total</code>, dat de test zelf bijhoudt. De reset gaat op dezelfde manier. <code>rst</code> blijft 1 tot er één stijgende flank voorbij is.</p>
      <p>In het huiswerk zie je ook <code>await ReadOnly()</code>. Dat wacht tot alle signalen op dat moment hun eindwaarde hebben, zodat de test geen tussenstand leest.</p>`);
    kern(root, ['Een <b>testbench</b> zet waarden op de ingangen en controleert de uitgangen.', 'In een <b>waveform</b> zoek je van de foute uitgang terug naar de oorzaak.', 'Begin de test van een sequential circuit altijd met een reset.', 'De testbench zet ingangen klaar op de dalende flank, zodat ze stilstaan als het circuit op de stijgende flank reageert.']);
  },
});

deel(4, 'vermenigvuldiger', 'Vermenigvuldigen in stappen', {
  lead: 'Optellen lukt in één klokcyclus, maar vermenigvuldigen is meer werk. Een eenvoudige schakeling spreidt dat werk over veel cycli, en volgt daarbij dezelfde methode als jij op papier.',
  bron: 'Opname 04 Les 2, 56:14–1:09:27 · slides 4, p. 53–56 · boek §3.3',
  bouw(root) {
    const A = 6, B = 5, R = [['begin', '', bin(A, 8), bin(B, 4), bin(0, 8)]]; let a = A, b = B, p = 0;
    for (let i = 1; i <= 4; i++) { const t = b & 1; if (t) p += a; a <<= 1; b >>= 1; R.push([i, t, bin(a, 8), bin(b, 4), bin(p, 8)]); }
    tekst(root, `<p>Neem 6 × 5, binair 110 × 101. Je overloopt de cijfers van het tweede getal, van rechts naar links. Bij een 1 schrijf je het eerste getal op, telkens een plaats verder naar links. Bij een 0 schrijf je nullen. Daarna tel je alles op.</p>
      ${code('      1 1 0      // 6\n    × 1 0 1      // 5\n    -------\n      1 1 0      // bit 0 is 1\n    0 0 0        // bit 1 is 0\n+ 1 1 0          // bit 2 is 1\n  ---------\n  1 1 1 1 0      // 30')}
      <p>Binair is dat makkelijker dan decimaal, want je vermenigvuldigt enkel met 0 of 1. Het eerste getal heet de <b>multiplicand</b>, het tweede de <b>multiplier</b>.</p>
      <h2>Drie registers en een opteller</h2>
      <p>De hardware doet dit bit per bit, en telt onderweg al op. Ze bewaart de multiplicand, de multiplier en het <b>product</b> tot nu toe. Dat begint op 0. Elke ronde bestaat uit drie stappen:</p>
      <ol><li>Is de rechtse bit van de multiplier 1, tel dan de multiplicand bij het product.</li><li>Schuif de multiplicand een plaats naar links.</li><li>Schuif de multiplier een plaats naar rechts.</li></ol>
      <p>Door stap 2 staat de multiplicand klaar voor de volgende kolom. Door stap 3 staat de volgende bit rechts, zodat je altijd dezelfde bit bekijkt. Hier is 6 × 5 met getallen van 4 bits. Elke rij toont de registers op het einde van de ronde.</p>
      ${tabel(['Ronde', 'Bit', 'Multiplicand', 'Multiplier', 'Product'], R.map(r => [r[0], r[1], ...r.slice(2).map(x => `<code>${x}</code>`)]), { cls: 'smal' })}
      <p>In ronde 1 is de bit 1, en komt er 6 bij het product. In ronde 2 is hij 0. In ronde 3 is hij weer 1. De multiplicand is dan al twee keer verschoven en is 24. Het product wordt 6&nbsp;+&nbsp;24&nbsp;=&nbsp;30. Na vier rondes zijn alle bits op.</p>
      <h2>Wie zegt wat er moet gebeuren?</h2>
      <p>De registers en de opteller doen het rekenwerk. Samen heten ze het <b>datapath</b>. Ze weten niet zelf wanneer ze moeten optellen of schuiven. Dat regelt een apart circuit, de <b>control</b>.</p>
      ${maalfiguur()}
      <p>Control leest de rechtse bit van de multiplier, het signaal <code>test</code>. Met <code>write</code> laat het de som in het product schrijven. Met <code>shiftleft</code> en <code>shiftright</code> laat het de twee andere registers schuiven. Dezelfde verdeling in datapath en control vind je terug in de processor van module 5.</p>
      <p>Control is zelf een klein sequential circuit. Het onthoudt aan welke van de drie stappen het bezig is, en gaat op elke flank naar de volgende. Na stap 3 begint het weer bij stap 1. <code>write</code> is enkel 1 in stap 1, en dan nog maar als <code>test</code> 1 is.</p>
      <p>Een product van twee getallen van 32 bits kan 64 bits lang zijn. Het register product heeft dus 64 bits. De multiplicand ook, want hij schuift 32 plaatsen op. Er zijn 32 rondes van drie stappen. Krijgt elke stap een eigen klokcyclus, dan duurt het bijna honderd cycli. Je kan ook tegelijk optellen en schuiven, en dan volstaat één cyclus per ronde.</p>
      <h2>Afspreken met de gebruiker</h2>
      <p>De figuur zegt niet hoe de getallen binnenkomen, en ook niet hoe een ander circuit weet dat het product klaar is. Zodra je het circuit in SystemVerilog schrijft, moet je dat wel vastleggen. In het huiswerk gelden deze ports.</p>
      ${code('module basic_multiplication(\n  input  logic clk, load,\n  input  logic [31:0] a, b,\n  output logic [63:0] y,\n  output logic valid\n);')}
      <p>De gebruiker zet de twee getallen op <code>a</code> en <code>b</code>, en maakt <code>load</code> minstens één cyclus 1. Zolang <code>load</code> 1 is, worden de registers klaargezet. Wordt <code>load</code> weer 0, dan begint het rekenen. Is het product klaar, dan wordt <code>valid</code> 1 en staat het resultaat op <code>y</code>. Zo hoeft de gebruiker niet te weten hoeveel cycli het duurt.</p>
      <p>Binnenin plaatst basic_multiplication enkel vijf kleinere modules, en verbindt ze met draden. Dat zijn de blokken uit de figuur.</p>
      ${tabel(['Module', 'Wat doet ze?'], [['multiplicand', 'bewaart a en schuift naar links'], ['multiplier', 'bewaart b, schuift naar rechts, en geeft test en valid'], ['product', 'bewaart de som als write 1 is'], ['adder', 'telt de multiplicand bij het product'], ['control', 'maakt write, shiftleft en shiftright']])}
      <p>De uitgang van product is meteen ook <code>y</code>.</p>`);
    kern(root, ['Vermenigvuldigen is schuiven en optellen, één bit van de multiplier per ronde.', 'Het <b>datapath</b> rekent, <b>control</b> zegt wat er wanneer gebeurt.', 'Met <b>load</b> start je de berekening, met <b>valid</b> meldt het circuit dat het klaar is.']);
  },
});
