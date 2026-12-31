/* Module 4 · aanvullingen uit de gids over SystemVerilog */
/* Wat enkel in de gids staat, krijgt deze zin */
const GIDS = t => `<p class="zacht">${t} enkel in de gids, niet in de slides. Je hebt ze vooral nodig om andere code te lezen.</p>`;
/* Gebogen pijl: beginpunt, een of twee stuurpunten, eindpunt */
const boog = (...p) => { const [x, y] = p.at(-1), [a, b] = p.at(-2), l = Math.hypot(x - a, y - b), u = (x - a) / l, v = (y - b) / l, f = n => n.toFixed(1);
  return `<path d="M${p[0].join(' ')}${p.length > 3 ? 'C' : 'Q'}${[...p.slice(1, -1), [f(x - 7 * u), f(y - 7 * v)]].map(q => q.join(' ')).join(' ')}"/><path class="punt" d="M${x} ${y}L${f(x - 9 * u - 5 * v)} ${f(y - 9 * v + 5 * u)}L${f(x - 9 * u + 5 * v)} ${f(y - 9 * v - 5 * u)}Z"/>`; };
const toestand = (x, y, n, u = '') => `<circle class="blauw" cx="${x}" cy="${y}" r="30"/>${label(x, y - (u === '' ? 0 : 9), n, 'vet')}${u === '' ? '' : label(x, y + 10, u, 'c')}`;
const lus = (x, y, t) => boog([x - 13, y - 27], [x - 30, y - 70], [x + 30, y - 70], [x + 13, y - 28]) + label(x, y - 70, t, 'c');
const moorefiguur = () => tekening(430, 184, 'Drie toestanden. Van S1 met een 1 naar S2, van S2 met een 1 naar S3, waar de machine blijft zolang in 1 is. Met een 0 gaat elke toestand terug naar S1.', lus(60, 84, '0') + lus(370, 84, '1') + pijl([[91, 84], [184, 84]]) + label(137, 72, '1', 'c') + pijl([[246, 84], [339, 84]]) + label(292, 72, '1', 'c')
  + boog([198, 109], [140, 138], [83, 105]) + label(140, 134, '0', 'c') + boog([354, 110], [215, 210], [66, 115]) + label(212, 174, '0', 'c') + toestand(60, 84, 'S1', 0) + toestand(215, 84, 'S2', 1) + toestand(370, 84, 'S3', 0));
const mealyfiguur = () => tekening(330, 150, 'Twee toestanden. Enkel de overgang van S1 naar S2 geeft een 1 op de uitgang.', lus(60, 84, '0 / 0') + lus(270, 84, '1 / 0') + pijl([[91, 84], [239, 84]]) + label(165, 72, '1 / 1', 'c vet') + boog([252, 109], [165, 150], [78, 109]) + label(165, 143, '0 / 0', 'c') + toestand(60, 84, 'S1') + toestand(270, 84, 'S2'));
const drieluik = () => tekening(430, 112, 'De next-state logic berekent uit de ingangen en de huidige toestand de volgende. Het state register bewaart die. De output logic maakt er de uitgangen van.', pijl([[4, 38], [33, 38]]) + label(4, 24, 'in', 'links as') + doos(34, 10, 116, 56, 'next-state logic') + pijl([[151, 38], [179, 38]]) + doos(180, 10, 90, 56, 'state', 'blauw', 'register') + pijl([[271, 38], [305, 38]]) + doos(306, 10, 88, 56, 'output logic') + pijl([[395, 38], [426, 38]]) + label(426, 24, 'uit', 'rechts as') + pijl([[288, 38], [288, 90], [92, 90], [92, 67]]) + label(190, 103, 'huidige toestand', 'as'));

deel(4, 'svcombi', 'Valkuilen in combinational code', {
  lead: 'Code in SystemVerilog kan er juist uitzien en toch een ander circuit opleveren dan je bedoelde. Enkele fouten komen telkens terug, en die leer je hier herkennen.',
  bron: 'Opname 04 Les 2, 31:02–32:14 en 35:35–37:20 · slides 4, p. 45–47 · gids over SystemVerilog, hoofdstuk 3 en 4',
  bouw(root) {
    const a = 6, b = 1;
    tekst(root, `<p>De meeste fouten komen uit drie hoeken: de verkeerde operator, een verkeerde breedte, of een geval dat je vergat.</p>
      <h2>Bit per bit, of waar en onwaar</h2>
      <p><code>&amp;</code> en <code>&amp;&amp;</code> lijken op elkaar. De eerste is <b>bitwise</b>. Ze werkt bit per bit en geeft een vector. De tweede is <b>logical</b>. Die ziet een hele vector als waar als hij niet 0 is, en geeft één bit. Neem a = ${bin(a, 4)} en b = ${bin(b, 4)}.</p>
      ${tabel(['Code', 'Soort', 'Resultaat'], [['<code>a &amp; b</code>', 'bitwise', bin(a & b, 4)], ['<code>a &amp;&amp; b</code>', 'logical', +!!(a && b)], ['<code>~a</code>', 'bitwise', bin(~a & 15, 4)], ['<code>!a</code>', 'logical', +!a]])}
      <p>Er is geen enkele plaats waar a en b allebei een 1 hebben, dus de eerste geeft enkel nullen. Toch zijn ze allebei verschillend van 0, en is de tweede waar. Op signalen van 1 bit geven <code>&amp;</code> en <code>&amp;&amp;</code> altijd hetzelfde. De gids raadt aan om de logical operatoren enkel met signalen van 1 bit te gebruiken.</p>
      <h2>Breder maken</h2>
      <p>Ken je een signaal van 16 bits toe aan een van 32, dan komen er links nullen bij. Een <code>logic</code> is immers unsigned. Bedoel je een negatief getal in two’s complement, dan klopt het resultaat niet meer. Zo heeft −2 in 16 bits de bits fffe. Met nullen ervoor staat er 0000fffe, en dat is ${duizend(`${0xfffe}`)}. Je moet de tekenbit dus zelf herhalen, zestien keer. Hieronder is <code>a[15]</code> de tekenbit, <code>{16{a[15]}}</code> herhaalt hem, en de buitenste accolades plakken a erachter.</p>
      ${code("assign y = {{16{a[15]}}, a};")}
      <p>Bij naar rechts schuiven geldt hetzelfde. <code>&gt;&gt;</code> vult links aan met nullen. <code>&gt;&gt;&gt;</code> herhaalt de tekenbit, maar enkel als je het signaal als <code>signed</code> aangeeft, bijvoorbeeld met <code>logic signed [15:0] a</code>.</p>
      <h2>Een vergeten geval</h2>
      <p>Een <code>if</code> met een <code>else</code> wordt een mux. Maar wat wordt een <code>if</code> zonder <code>else</code>?</p>
      ${naast('always_comb\n  if (add) z = x + y;', 'always_comb begin\n  z = x - y;\n  if (add) z = x + y;\nend', 'Fout', 'Juist')}
      <p>In de foute versie staat niet wat z is als add 0 is. Het circuit moet dan de vorige waarde van z onthouden, en zo krijg je ongewild een latch. In de juiste krijgt z eerst een standaardwaarde. Omdat <code>=</code> regel per regel werkt, kan de <code>if</code> die daarna nog vervangen. Begin elk <code>always_comb</code>-blok met zulke standaardwaarden, en je vergeet nooit een geval.</p>
      <p>Bij een reeks <code>else if</code> wint de eerste voorwaarde die waar is. Dat worden muxen na elkaar, zoals bij de <a href="#m4-registers">flip-flop met enable en reset</a>, en dus een lang pad.</p>
      ${extra(`<p>Weet je dat er altijd precies één geval past, schrijf dan <code>unique case</code>. De tool mag dan één grote mux maken, en de simulator waarschuwt als het toch niet klopt. De gids raadt ook <code>casez</code> af, en gebruikt <code>case (x) inside</code> voor hetzelfde.</p>`, 'uit de gids over SystemVerilog')}
      <h2>Eén module voor elke breedte</h2>
      ${extra(`<p>Soms wil je dezelfde module met 8 en met 32 bits. Geef ze dan een <b>parameter</b>, een getal dat je pas kiest als je de module plaatst.</p>
      ${code('module adder #(parameter N = 32) (\n  input  logic [N-1:0] a, b,\n  output logic [N-1:0] y\n);\n  assign y = a + b;\nendmodule')}
      ${code('adder          a32(p, q, r); // 32\nadder #(.N(8)) a8(s, t, u);  // 8')}
      <p>Een <code>localparam</code> is een constante binnen de module, die je van buitenaf niet kan veranderen.</p>`, 'uit de gids over SystemVerilog')}`);
    kern(root, ['<code>&amp;</code> werkt bit per bit, <code>&amp;&amp;</code> geeft waar of onwaar.', 'Ken je een smal signaal toe aan een breder, dan komen er links nullen bij. Sign extension schrijf je zelf.', 'Begin <code>always_comb</code> met standaardwaarden, dan krijg je geen ongewilde latch.']);
  },
});

deel(4, 'svseq', 'Toestand en logica uit elkaar houden', {
  lead: 'Een teller past in twee regels, maar bij een groter circuit met geheugen raak je snel het overzicht kwijt. Een vaste indeling van je code voorkomt dat.',
  bron: 'Aanvulling uit de gids over SystemVerilog, hoofdstuk 5',
  nietles: 'Dit onderdeel staat enkel in de gids over SystemVerilog.',
  bouw(root) {
    const st = [['10', '–', 13], ['01', 0], ['01', 1], ['00', '–'], ['01', 0]]; let v = 0;
    const r = st.map(([c, s, d]) => { v = c === '10' ? d : c === '01' ? s << 3 | v >> 1 : v; return [c, s, bin(v, 4), v & 1]; });
    tekst(root, `<p>Je splitst het circuit in drie stukken. Het <b>state register</b> onthoudt de toestand. De <b>next-state logic</b> berekent de volgende toestand uit de huidige en de ingangen. De <b>output logic</b> maakt de uitgangen. Enkel het state register heeft een klok.</p>
      ${drieluik()}
      <p>Neem een shift register van 4 bits dat drie dingen kan. De ingang <code>ctrl</code> kiest: 00 is niets doen, 01 is naar rechts schuiven, en 10 is een nieuw getal d inladen. Bij het schuiven komt <code>s_in</code> links binnen, en valt de rechtse bit eraf.</p>
      ${code("module shift_reg(\n  input  logic clk, rst, s_in,\n  input  logic [1:0] ctrl,\n  input  logic [3:0] d,\n  output logic [3:0] q,\n  output logic s_out\n);\n  logic [3:0] state, next;\n\n  // state register\n  always_ff @(posedge clk)\n    if (rst) state <= 0;\n    else     state <= next;\n\n  // next-state logic\n  always_comb\n    case (ctrl)\n      2'b01:   next = {s_in, state[3:1]};\n      2'b10:   next = d;\n      default: next = state;\n    endcase\n\n  // output logic\n  assign q = state;\n  assign s_out = state[0];\nendmodule")}
      <p>Het blok <code>always_ff</code> is altijd hetzelfde en neemt <code>next</code> over. Al het denkwerk zit in het <code>always_comb</code>-blok. Bij het schuiven neemt <code>state[3:1]</code> de drie linkse bits, en komt <code>s_in</code> ervoor. Daardoor staat elke bit een plaats meer naar rechts. We laden 1101, schuiven twee keer, doen niets, en schuiven nog eens. De kolommen q en s_out tonen de waarde net na de flank.</p>
      ${tabel(['Flank', 'ctrl', 's_in', 'q', 's_out'], r.map((x, i) => [i + 1, ...x]), { cls: 'waarheid' })}
      <p>Zo haal je uit een getal van 4 bits de bits een voor een naar buiten, op één draad.</p>
      <h2>Twee blokken, één klok</h2>
      <p>Schrijf je in verschillende blokken, dan is <code>&lt;=</code> nog belangrijker.</p>
      ${naast('always_ff @(posedge clk)\n  a = b;\nalways_ff @(posedge clk)\n  b = a;', 'always_ff @(posedge clk)\n  a <= b;\nalways_ff @(posedge clk)\n  b <= a;', 'Fout', 'Juist')}
      <p>De twee blokken reageren op dezelfde flank. In de foute versie ligt niet vast welk blok eerst loopt, en het resultaat hangt daarvan af. Dat heet een <b>race condition</b>. In de juiste lezen ze allebei eerst de oude waarde, en wisselen a en b altijd. Geef een signaal ook nooit in twee blokken een waarde.</p>
      <h2>Een reset die niet wacht</h2>
      <p>Onze reset werkt pas op de volgende flank. De gids gebruikt meestal een <b>asynchronous reset</b>, die meteen werkt. Daarvoor zet je <code>rst</code> mee in de lijst van signalen waarop het blok reageert.</p>
      ${code('always_ff @(posedge clk, posedge rst)\n  if (rst) q <= 0;\n  else     q <= d;')}
      <p>Volgens de gids zie je die vooral in chips die voor één doel gemaakt worden (ASIC). De synchronous reset zie je vooral op chips die je kan herprogrammeren (FPGA). Wil je ooit echt een latch, dan bestaat daarvoor <code>always_latch</code>. De tool weet dan dat het geen vergissing is.</p>
      ${GIDS('De asynchronous reset en <code>always_latch</code> staan')}`);
    kern(root, ['Splits een circuit in <b>state register</b>, <b>next-state logic</b> en <b>output logic</b>.', 'Met <code>=</code> in twee <code>always_ff</code>-blokken krijg je een race condition.', 'Een synchronous reset wacht op de flank, een asynchronous reset niet.']);
  },
});

deel(4, 'fsm', 'Finite state machines', {
  lead: 'Een liftdeur is open, dicht of aan het bewegen, en van die situatie hangt af wat er daarna kan gebeuren. Veel circuits werken zo, en je ontwerpt ze allemaal op dezelfde manier.',
  bron: 'Aanvulling uit de gids over SystemVerilog, hoofdstuk 6',
  nietles: 'Dit onderdeel staat enkel in de gids over SystemVerilog.',
  bouw(root) {
    const w = [0, 1, 1, 1, 0, 1], mo = [1], me = [1], u = [];
    w.forEach((v, t) => { mo.push(v ? mo[t] === 1 ? 2 : 3 : 1); u.push(+(v && me[t] === 1)); me.push(v ? 2 : 1); u.push(+(v && me[t + 1] === 1)); });
    tekst(root, `<p>Je somt de situaties op en geeft ze elk een nummer. Zo’n circuit heet een <b>finite state machine</b>, of FSM. Het zit altijd in één van een vast aantal toestanden. De ingangen bepalen naar welke het op de volgende flank gaat.</p>
      <p>We nemen een klein voorbeeld. Iemand drukt op een knop, en de ingang <code>in</code> blijft 1 zolang de knop ingedrukt is. Het circuit moet elke druk maar één keer tellen. Het moet dus één cyclus 1 geven als <code>in</code> van 0 naar 1 gaat. Er zijn drie toestanden:</p>
      <ul><li>S1: <code>in</code> was 0.</li><li>S2: <code>in</code> is net 1 geworden. Enkel hier is de uitgang 1.</li><li>S3: <code>in</code> is al langer 1.</li></ul>
      <p>Je tekent dat als een <b>state diagram</b>. Elke cirkel is een toestand, met de uitgang eronder. Bij elke pijl staat de waarde van <code>in</code> waarvoor je hem volgt.</p>
      ${moorefiguur()}
      <p>Begin in S1. Wordt <code>in</code> 1, dan ga je naar S2 en geeft het circuit een 1. Blijft de knop ingedrukt, dan ga je naar S3 en blijf je daar. Bij het loslaten keer je terug naar S1.</p>
      <h2>In SystemVerilog</h2>
      <p>De code volgt hetzelfde patroon als het shift register. Met <code>typedef enum</code> maak je een nieuw type, hier <code>state_t</code>. Een signaal van dat type heeft 2 bits, en zijn waarden heten S1, S2 en S3. De tool geeft ze de nummers 0, 1 en 2, zodat jij die niet moet onthouden.</p>
      ${code("module druk(\n  input  logic clk, rst, in,\n  output logic out\n);\n  typedef enum logic [1:0]\n    {S1, S2, S3} state_t;\n  state_t state, next;\n\n  always_ff @(posedge clk)\n    if (rst) state <= S1;\n    else     state <= next;\n\n  always_comb begin\n    next = S1;            // standaard\n    case (state)\n      S1:      if (in) next = S2;\n      S2:      if (in) next = S3;\n      S3:      if (in) next = S3;\n      default: next = S1;\n    endcase\n  end\n\n  assign out = (state == S2);\nendmodule")}
      <p>Leg de code naast de tekening. Elke pijl met een 1 is een regel in de <code>case</code>. De pijlen met een 0 gaan allemaal naar S1, en dat is de standaardwaarde. Met 2 bits bestaat er nog een vierde code, die we niet gebruiken. De <code>default</code> stuurt de machine ook daar terug naar S1.</p>
      <h2>Moore en Mealy</h2>
      <p>In dit circuit hangt de uitgang enkel af van de toestand. Dat heet een <b>Moore</b>-machine. Bij een <b>Mealy</b>-machine hangt de uitgang ook af van de ingang. Dan staat hij niet in de cirkel maar bij de pijl, als ‘ingang / uitgang’. Er volstaan nu twee toestanden: <code>in</code> was 0 (S1) of <code>in</code> was 1 (S2).</p>
      ${mealyfiguur()}
      <p>Hieronder krijgen ze allebei dezelfde <code>in</code>.</p>
      ${golf([{ naam: 'clk', klok: true }, { naam: 'in', bit: w }, { naam: 'toestand', bus: mo.map(x => `S${x}`), na: true }, { naam: 'Moore', bit: mo.map(x => +(x === 2)), na: true, cls: 'uit' }, { naam: 'Mealy', bit: u, per: .5, cls: 'uit' }], { n: 6, B: 55, aria: 'De Mealy-uitgang wordt vroeger 1 dan de Moore-uitgang' })}
      <p>In cyclus 1 wordt <code>in</code> 1, halfweg tussen flank 1 en 2. De Mealy-uitgang volgt meteen, en valt weer op flank 2. De Moore-uitgang wacht op die flank, en blijft dan precies één cyclus 1. Mealy is dus sneller en heeft vaak minder toestanden. Moore is makkelijker te volgen en wordt vaker gebruikt.</p>
      <p>Een FSM dient vaak als control. De vermenigvuldiger bijvoorbeeld moet weten of hij aan het optellen of aan het schuiven is.</p>
      ${GIDS('FSM’s als apart onderwerp en <code>enum</code> staan')}`);
    kern(root, ['Een <b>FSM</b> zit altijd in één van een vast aantal toestanden.', 'Bij <b>Moore</b> hangt de uitgang enkel af van de toestand, bij <b>Mealy</b> ook van de ingang.', 'Je tekent eerst het state diagram. Elke pijl wordt een regel in de next-state logic.']);
  },
});

deel(4, 'svgeheugen', 'Geheugen beschrijven', {
  lead: 'Een processor heeft 32 registers en een geheugen met heel veel plaatsen. In SystemVerilog beschrijf je die niet een voor een, maar allemaal samen in één regel.',
  bron: 'Aanvulling uit de gids over SystemVerilog, hoofdstuk 7',
  nietles: 'Dit onderdeel komt uit de gids over SystemVerilog. De register file zelf kwam wel in de les.',
  bouw(root) {
    const w = [0, 1, 1, 0, 1], r = w.map(a => a ? '20' : '10');
    tekst(root, `<p>Je gebruikt daarvoor een array van vectoren, die op een lijst in Python lijkt.</p>
      ${code('logic [31:0] mem [0:127];')}
      <p>Links van de naam staat de breedte van één plaats, 32 bits. Rechts staan de nummers, en dus zijn er 128 plaatsen. Met <code>mem[addr]</code> kies je er één. Het adres <code>addr</code> mag een signaal zijn. De tool maakt er dan een decoder van om te schrijven, en een grote mux om te lezen. Voor 128 plaatsen zijn er 7 adresbits nodig, want 2⁷ = 128. SystemVerilog rekent dat voor je uit met <code>$clog2(128)</code>.</p>
      <h2>Wanneer verschijnt de waarde?</h2>
      <p>Schrijven gebeurt altijd op de flank, en enkel als <code>we</code> (write enable) 1 is. De waarde die je schrijft, heet <code>wd</code> (write data). Wat je leest, komt op <code>rd</code> (read data). Voor dat lezen zijn er twee mogelijkheden.</p>
      ${naast('always_ff @(posedge clk)\n  if (we) mem[addr] <= wd;\n\nassign rd = mem[addr];', 'always_ff @(posedge clk)\nbegin\n  if (we) mem[addr] <= wd;\n  rd <= mem[addr];\nend', 'Lezen zonder klok', 'Lezen op de flank')}
      <p>Stel dat 10 op adres 0 staat en 20 op adres 1. We lezen enkel, en veranderen het adres.</p>
      ${golf([{ naam: 'clk', klok: true }, { naam: 'addr', bus: w.map(String) }, { naam: 'zonder', bus: r, cls: 'uit' }, { naam: 'op flank', bus: ['X', ...r], na: true, cls: 'uit' }], { n: 5, B: 66, aria: 'Zonder klok volgt de waarde meteen op het adres, anders pas na de flank' })}
      <p>Zonder klok staat de waarde er zodra het adres verandert. Op de flank komt ze pas later. In cyclus 1 verandert het adres in 1, en pas na flank 2 verschijnt 20.</p>
      <p>De registers van een processor lees je zonder klok, want je hebt hun waarde nodig in dezelfde cyclus. Zo’n groep registers heet een <b>register file</b>. Grote geheugens op een chip (<b>RAM</b>) werken op de flank. Ze nemen veel minder plaats in dan flip-flops. Om er een te krijgen, volg je precies de code met lezen op de flank, in een aparte module.</p>
      <h2>Register x0</h2>
      <p>In RISC-V geeft x0 altijd 0. Dat los je op bij het lezen. Is het registernummer 0, dan geef je 0 in plaats van de inhoud. In de code is <code>rf</code> de array met de 32 registers. <code>ra1</code> (read address) is het nummer van het register dat je leest, en <code>rd1</code> de waarde die eruit komt.</p>
      ${code("assign rd1 =\n  (ra1 != 5'b0) ? rf[ra1] : 32'b0;")}
      <p>In een simulatie wil je een geheugen vooraf vullen, bijvoorbeeld met machine code. Deze regel leest hexadecimale getallen uit een bestand. <code>initial</code> betekent dat dat één keer gebeurt, bij het begin van de simulatie.</p>
      ${code('initial $readmemh("mem.txt", mem);')}
      ${GIDS('Lezen op de flank, <code>$clog2</code> en <code>$readmemh</code> staan')}`);
    kern(root, ['Een geheugen is een array van vectoren. Schrijven gebeurt op de flank.', 'Een <b>register file</b> lees je zonder klok, een <b>RAM</b> op de flank.', 'Met n adresbits bereik je 2ⁿ plaatsen.']);
  },
});
