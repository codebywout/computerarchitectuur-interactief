/* Module 4 · sequential logic */
/* Raster met aanklikbare 0/1-waarden per cyclus */
function bitraster(root, namen, stand, vers) {
  const el = add(root, `<div class="schuif" style="margin-bottom:12px"><table class="regs" style="width:auto"><tr><th scope="col">Cyclus</th>${stand[namen[0]].map((_, i) => `<th scope="col" style="text-align:center">${i + 1}</th>`).join('')}</tr>${namen.map(n => `<tr><th scope="row">${n}</th>${stand[n].map((_, i) => `<td><button type="button" style="width:40px;padding:0" data-n="${n}" data-i="${i}" aria-label="${n} in cyclus ${i + 1}"></button></td>`).join('')}</tr>`).join('')}</table></div>`);
  const uit = add(root, '<div></div>'), t = () => { el.querySelectorAll('button').forEach(b => { const v = stand[b.dataset.n][b.dataset.i]; b.textContent = v; b.className = v ? 'gekozen' : ''; }); vers(uit); };
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { stand[b.dataset.n][b.dataset.i] ^= 1; t(); } }); t();
}

deel(4, 'flipflop', 'De klok en de flip-flop', {
  lead: 'Een <b>sequential</b> circuit heeft geheugen. Een klok bepaalt <b>wanneer</b> dat geheugen verandert.',
  bron: 'Slides 4 · les 4.1 en 4.2 · boek §A.7–A.8',
  bouw(root) {
    tekst(root, `<p>Met combinational logic kan je optellen, maar niets onthouden. Een processor moet net wel onthouden wat er in zijn registers en geheugen staat. Stel je een circuit voor met één ingang, dat 1 moet geven zodra die ingang <b>ooit</b> 1 geweest is. Bij dezelfde ingang 0 is het juiste antwoord nu eens 0 en dan weer 1. De uitgang hangt af van het verleden, en dus heeft het circuit een <b>toestand</b> (state). Dat heet <b>sequential logic</b>.</p>
      <p>Zulke circuits worden snel ingewikkeld. Daarom leggen we een beperking op: de toestand mag enkel op vaste momenten veranderen, op de tik van een metronoom. Die metronoom is de <b>clock</b>, een draad die in een vast ritme wisselt tussen 0 en 1. De tik is de overgang van 0 naar 1, de <b>rising edge</b> of stijgende flank. Een circuit dat zo werkt heet <b>synchronous</b> en <b>edge-triggered</b>.</p>
      <p>Daarvoor is maar één nieuw onderdeel nodig, de <b>D flip-flop</b>. Hij bewaart één bit, met een ingang d, een uitgang q en de klok. Op q staat altijd de bewaarde bit. Op elke stijgende flank kijkt hij naar d en bewaart hij wat daar op dat moment staat. Alles wat d tussen twee flanken doet, telt niet.</p>`);
    const D = [0, 0, 0, 1, 1, 1, 0, 0, 1, 0, 0, 0, 1, 1, 1], q = [null, ...[0, 1, 2, 3, 4].map(t => D[3 * t + 1])];
    add(root, `<section class="vak">${golf([{ naam: 'clk', klok: true }, { naam: 'd', bit: D, per: 1 / 3 }, { naam: 'q', bit: q, na: true, cls: 'uit' }], { n: 5, B: 90, aria: 'q volgt d enkel op de stijgende flank' })}<p>Zo’n tekening van signalen in de tijd heet een <b>golfvorm</b> (waveform). De stippellijnen zijn de stijgende flanken. De korte puls op d in cyclus 3 valt niet op een flank, dus q ziet hem nooit.</p></section>`);
    tekst(root, `<p>Voor de eerste flank weten we niet wat q is. Voorspel nu zelf een paar flanken.</p>`);
    const d = demo(root, 'Voorspel q', '<p>Klik op de waarden van d en kijk wat q na elke flank wordt.</p>');
    const W = { d: [1, 0, 1, 1, 0, 0, 1] };
    bitraster(d, ['d'], W, uit => { uit.innerHTML = golf([{ naam: 'clk', klok: true }, { naam: 'd', bit: W.d }, { naam: 'q', bit: [null, ...W.d], na: true, cls: 'uit' }], { n: 7 }); });
    tekst(root, `<p>Interessanter wordt het als de uitgang van de flip-flop terugloopt naar zijn eigen ingang. Zet een NOT-poort tussen q en d, en begin met q = 0. Wat doet q? Denk eerst zelf na en loop dan de flanken af.</p>`);
    const n = demo(root, 'Een flip-flop met een NOT terug naar zichzelf'), balk = add(n, '<div></div>'), v = add(n, '<div></div>');
    const vol = [0, 1, 0, 1, 0, 1, 0];
    const stop = speler(balk, vol.length, i => { const q2 = vol.map((x, k) => k <= i ? x : null); v.innerHTML = `${golf([{ naam: 'clk', klok: true }, { naam: 'd', bit: q2.map(x => x === null ? null : 1 - x), na: true }, { naam: 'q', bit: q2, na: true, cls: 'uit' }], { n: 6, aria: 'q wisselt bij elke stijgende flank' })}<p>${i ? `Flank ${i}: de flip-flop neemt d = ${vol[i]} over. Meteen daarna maakt de NOT van d een ${1 - vol[i]}, maar dat telt pas op de volgende flank.` : 'Voor de eerste flank is q = 0, dus d = 1.'}</p>`; });
    tekst(root, `<p>q wisselt op elke flank en is zelf een klok geworden, half zo snel als de echte. Belangrijker is de vorm van dit circuit: een stuk geheugen, met combinational logic die uit de huidige toestand de <b>volgende</b> toestand berekent. Dat is al bijna een computer. Maak van de ene flip-flop alle registers en het hele geheugen, en van de NOT het circuit dat één instructie ophaalt en uitvoert. Dan wordt er bij elke tik één instructie uitgevoerd.</p>
      ${keten([['register'], ['combinational logic'], ['register']])}
      <p>Daaruit volgt ook hoe snel de klok mag tikken. Na een flank komen er nieuwe waarden uit de flip-flops, en die lopen door de poorten. Ze moeten aangekomen en <b>stabiel</b> zijn voor de volgende flank. De klokcyclus moet dus minstens zo lang zijn als het traagste pad door de logica. Mocht een poort oneindig snel zijn, dan konden we oneindig snelle computers bouwen.</p>
      <p>Omdat enkel de flank telt, kan een circuit hetzelfde register in één cyclus lezen én schrijven. De hele cyclus lang staat de oude waarde klaar om mee te rekenen, en de nieuwe komt er pas op het einde in. Zet je n flip-flops met dezelfde klok naast elkaar, dan heb je een <b>register</b> van n bits. Hoe zo’n flip-flop zelf uit poorten bestaat, zie je hierna.</p>`);
    check(root, 'De langste weg door de logica duurt 2 ns. Wat is de hoogste klokfrequentie, als je andere vertragingen verwaarloost?', [['2 GHz', 'Dan duurt een cyclus 0,5 ns.'], ['500 MHz', ''], ['5 GHz', 'Dan duurt een cyclus 0,2 ns.']], 1, 'De cyclus duurt minstens 2 ns, en 1 / 2 ns = 0,5 GHz.');
    return stop;
  },
});

deel(4, 'latches', 'Van poorten naar een flip-flop', {
  lead: 'Ook geheugen kan je met poorten bouwen, door een uitgang <b>terug te koppelen</b> naar een ingang.',
  bron: 'Slides 4 · les 4.1 · boek §A.8',
  bouw(root) {
    tekst(root, `<p>De flip-flop is het enige nieuwe onderdeel dat we nodig hebben, maar hij valt niet uit de lucht. Begin met twee NOT-poorten die elkaars ingang zijn. Staat op de eerste draad 0, dan staat op de tweede 1, en die 1 houdt de eerste op 0. Omgekeerd kan ook. Er zijn twee toestanden die zichzelf in stand houden, en dat is één bit geheugen. Alleen kunnen we de bit nog niet veranderen.</p>
      <p>Vervang de NOT-poorten daarom door NOR-poorten, zodat elke poort een extra ingang krijgt. Zijn die twee ingangen 0, dan gedragen de NOR-poorten zich als NOT en blijft de bit bewaard. Maak je <b>S</b> (set) even 1, dan wordt Q 1. Maak je <b>R</b> (reset) even 1, dan wordt Q 0. Dit heet de <b>S-R latch</b>.</p>`);
    const d = demo(root, 'Zet, reset en onthoud', '<p>Zet S op 1 en daarna terug op 0. Doe dan hetzelfde met R.</p>'); let Q = 0, Qn = 1;
    schakeling(d, { R: 0, S: 0 }, 420, 210, s => {
      for (let i = 0; i < 4; i++) { Q = POORT.NOR(s.R, Qn); Qn = POORT.NOR(s.S, Q); }
      return `${draad('M64 41H170', s.R)}${draad('M64 169H170', s.S)}${draad('M222 50H300M262 50V88L140 122V151H170', Q)}${draad('M222 160H300M242 160V122L140 88V59H170', Qn)}<circle class="knoopje" cx="262" cy="50" r="4"/><circle class="knoopje" cx="242" cy="160" r="4"/>${poort('NOR', 170, 50, Q)}${poort('NOR', 170, 160, Qn)}${ingang('R', 50, 41, s.R)}${ingang('S', 50, 169, s.S)}${uitgang(314, 50, Q, 'Q')}${uitgang(314, 160, Qn, 'Q′')}`;
    }, s => `<p style="margin-top:8px;min-height:3.4em">${s.R && s.S ? 'S en R zijn allebei 1. Nu zijn beide uitgangen 0, terwijl Q′ het omgekeerde van Q hoort te zijn.' : s.S ? 'Set: Q wordt 1.' : s.R ? 'Reset: Q wordt 0.' : `Onthouden: Q blijft ${Q}.`}</p>`);
    tekst(root, `<p>Het probleem zit in het geval dat S en R allebei 1 zijn. Laat je ze daarna precies tegelijk los, dan ligt niet vast in welke toestand het circuit valt. Het kan heen en weer blijven springen (oscilleren) of even tussen 0 en 1 blijven hangen, wat <b>metastable</b> heet. In de figuur hierboven kan je dat niet proberen, omdat je daar maar één ingang tegelijk verandert.</p>
      <p>De oplossing is één data-ingang <b>D</b> in plaats van S en R. D = 1 betekent set en D = 0 betekent reset, zodat ze nooit samen 1 kunnen zijn. Een tweede ingang <b>C</b> gaat met AND-poorten voor S en R en bepaalt of de latch luistert. Dit is de <b>D latch</b>. Is C = 1, dan is de latch doorzichtig (<b>transparent</b>) en volgt Q gewoon D. Is C = 0, dan is hij dicht (<b>opaque</b>) en houdt hij de laatste waarde.</p>`);
    const l = demo(root, 'De D latch', '<p>Verander D terwijl C 1 is, en daarna terwijl C 0 is.</p>'); let lq = 0;
    schakeling(l, { D: 1, C: 0 }, 380, 150, s => { if (s.C) lq = s.D; return `${draad('M64 45H160', s.D)}${draad('M64 120H200V90', s.C)}${doos(160, 25, 90, 65, 'D latch')}${draad('M250 45H300', lq)}${ingang('D', 50, 45, s.D)}${ingang('C', 50, 120, s.C)}${uitgang(314, 45, lq, 'Q')}`; }, s => `<p style="margin-top:8px">${s.C ? 'De latch is transparent: Q volgt D.' : `De latch is opaque: Q blijft ${lq}, wat D ook doet.`}</p>`);
    tekst(root, `<p>Dit is bruikbaar geheugen, maar nog niet wat we willen. Zolang C = 1 loopt elke verandering van D meteen door, terwijl de toestand maar op één moment per cyclus mag veranderen. Zet daarom twee D latches na elkaar, die de klok omgekeerd krijgen. Zo staat er altijd precies één open en één dicht. De eerste heet de <b>master</b>, de tweede de <b>slave</b>.</p>`);
    const f = demo(root, 'Twee latches maken een flip-flop', '<p>Zet clk op 1, verander D, en zet clk dan terug op 0. Kijk wanneer Q verandert.</p>'); let m = 0, fq = 0;
    schakeling(f, { D: 1, clk: 0 }, 460, 190, s => {
      if (s.clk) m = s.D; else fq = m;
      return `${draad('M64 45H130', s.D)}${draad('M64 150H170V90', s.clk)}${draad('M170 150H236', s.clk)}${poort('NOT', 236, 150, 1 - s.clk)}${draad('M288 150H320V90', 1 - s.clk)}<circle class="knoopje" cx="170" cy="150" r="4"/>${doos(130, 25, 80, 65, 'latch 1')}${draad('M210 45H280', m)}${doos(280, 25, 80, 65, 'latch 2')}${draad('M360 45H392', fq)}<text class="as" x="245" y="32">${m}</text><text class="as" x="170" y="12">${s.clk ? 'open' : 'dicht'}</text><text class="as" x="320" y="12">${s.clk ? 'dicht' : 'open'}</text>${ingang('D', 50, 45, s.D)}${ingang('clk', 50, 150, s.clk)}${uitgang(406, 45, fq, 'Q')}`;
    });
    tekst(root, `<p>Is de klok 1, dan volgt latch 1 de ingang D, maar latch 2 is dicht en Q verandert niet. Valt de klok naar 0, dan sluit latch 1 en gaat latch 2 open. Q krijgt dus de waarde die D had op het moment dat de klok viel, en er is nooit een open weg van D tot aan Q. Dat is precies edge-triggered gedrag.</p>
      <p>Deze flip-flop, ook die in de figuur van de slides en het boek, reageert op de <b>dalende</b> flank. Wil je de stijgende, zet dan een NOT-poort op de klok. Welke van de twee je kiest, maakt weinig uit. Vanaf nu mogen we ook de poorten binnenin vergeten: we gebruiken de flip-flop als één onderdeel. In de volgende paragraaf zetten we er enkele naast elkaar.</p>`);
    check(root, 'Wat is het verschil tussen een D latch en een D flip-flop?', [['Een latch bewaart geen waarde', 'Een latch bewaart wel een waarde, zodra C 0 is.'], ['Een latch laat D door zolang C 1 is, een flip-flop kijkt enkel op de flank', ''], ['Een flip-flop heeft geen klok nodig', '']], 1, 'Daarom bouwen we synchronous circuits met flip-flops.');
  },
});

deel(4, 'registers', 'Registers en tellers', {
  lead: 'Elk synchronous circuit heeft dezelfde vorm: een <b>register</b> plus logica die de <b>volgende toestand</b> berekent.',
  bron: 'Slides 4 · les 4.1 en 4.2 · boek §A.8',
  bouw(root) {
    tekst(root, `<p>In SystemVerilog is er geen apart type voor een flip-flop. Ook hij is een <code>logic</code>, en de manier waarop je hem verandert, maakt er geheugen van:</p>
      ${code('module d_ff(input logic clk, d, output logic q);\n  always_ff @(posedge clk)\n    q <= d;\nendmodule')}
      <p>De regel <code>always_ff @(posedge clk)</code> betekent: doe dit op elke stijgende flank. Elk signaal dat je in zo’n blok toekent, wordt een flip-flop of register. De toevoeging <code>ff</code> zegt dat je dat ook bedoelt, zodat de tool je waarschuwt als er iets anders uitkomt.</p>
      <p>Let op het pijltje <code>&lt;=</code>. Dat is hier niet ‘kleiner dan of gelijk aan’ maar een <b>non-blocking assignment</b>. Op de flank worden eerst alle rechterkanten berekend met de <b>oude</b> waarden, en pas daarna veranderen alle linkerkanten tegelijk. Echte flip-flops doen precies dat. De gewone <code>=</code> is een <b>blocking assignment</b>. Die wordt meteen uitgevoerd, zoals in C, en de volgende regel ziet al de nieuwe waarde. Kies hieronder en vergelijk. Voor de eerste flank is q = 1 en r = 0.</p>`);
    const s = demo(root, 'Twee flip-flops die wisselen, of toch niet'), kk = add(s, '<div style="margin-bottom:12px"></div>'), v = add(s, '<div></div>');
    keuze(kk, 'Toekenning', [['n', '<='], ['b', '=']], 'n', k => {
      const q = [1], r = [0]; for (let t = 0; t < 5; t++) { if (k === 'n') { q.push(r[t]); r.push(q[t]); } else { q.push(r[t]); r.push(r[t]); } }
      v.innerHTML = `${code(`always_ff @(posedge clk) begin\n  q ${k === 'n' ? '<=' : '='} r;\n  r ${k === 'n' ? '<=' : '='} q;\nend`)}${golf([{ naam: 'clk', klok: true }, { naam: 'q', bit: q, na: true, cls: 'uit' }, { naam: 'r', bit: r, na: true, cls: 'uit' }], { n: 5, aria: 'q en r over vijf flanken' })}<p>${k === 'n' ? 'Beide regels lezen de oude waarden. q en r wisselen op elke flank.' : 'Eerst krijgt q de waarde van r, namelijk 0. Daarna krijgt r de nieuwe q, dus ook 0. Na de eerste flank blijft alles 0.'}</p>`;
    });
    tekst(root, `<p>Gebruik daarom in <code>always_ff</code> altijd <code>&lt;=</code>, en in <code>always_comb</code> altijd <code>=</code>. Met <code>&lt;=</code> kan je in één blok een hele rij registers laten doorschuiven: <code>{q2, q1, q0} &lt;= {q1, q0, s};</code> is een <b>shift register</b>.</p>
      <p>Vaak moet een register zijn waarde een aantal cycli houden, en moet het in een bekende toestand beginnen. Daarvoor geef je het een <b>enable</b> en een <b>reset</b>:</p>
      ${code('always_ff @(posedge clk)\n  if      (rst) q <= 0;   // reset heeft voorrang\n  else if (en)  q <= d;   // laad een nieuwe waarde\n  // anders: q blijft gelijk')}
      <p>Dit is geen nieuw onderdeel. Het is een gewone flip-flop met twee muxen ervoor, die kiezen tussen 0, d en de oude q. Deze reset is <b>synchronous</b>. Ook hij werkt pas op de flank.</p>`);
    const d = demo(root, 'Speel met rst, en en d', '<p>Voorspel q en controleer in de golfvorm.</p>'), S = { rst: [1, 0, 0, 0, 0, 1, 0], en: [0, 1, 0, 1, 0, 1, 1], d: [1, 1, 0, 0, 1, 1, 1] };
    bitraster(d, ['rst', 'en', 'd'], S, uit => { const q = [null]; S.d.forEach((x, t) => q.push(S.rst[t] ? 0 : S.en[t] ? x : q[t])); uit.innerHTML = golf([{ naam: 'clk', klok: true }, { naam: 'rst', bit: S.rst }, { naam: 'en', bit: S.en }, { naam: 'd', bit: S.d }, { naam: 'q', bit: q, na: true, cls: 'uit' }], { n: 7 }); });
    tekst(root, `<p>Bereken je de nieuwe waarde uit de huidige, dan krijg je bijvoorbeeld een teller. Deze telt van 0 tot 15 en begint dan weer bij 0, omdat de vijfde bit nergens bewaard wordt:</p>
      ${code("module counter(input logic clk, rst, output logic [3:0] count);\n  always_ff @(posedge clk)\n    if (rst) count <= 0;\n    else     count <= count + 1;\nendmodule")}
      <p>Met twee registers maak je de rij van Fibonacci, waarin elk getal de som is van de twee vorige. Op elke flank schuiven beide tegelijk op, en ook hier werkt dat alleen door <code>&lt;=</code>:</p>
      ${code("always_ff @(posedge clk)\n  if (rst) begin current <= 0; next <= 1; end\n  else {current, next} <= {next, current + next};")}`);
    const f = [['X', 'X']]; let a = 0, b = 1; for (let i = 0; i < 7; i++) { f.push([a, b]); [a, b] = [b, a + b]; }
    add(root, `<section class="vak">${golf([{ naam: 'clk', klok: true }, { naam: 'rst', bit: [1, 0, 0, 0, 0, 0, 0] }, { naam: 'current', bus: f.map(x => `${x[0]}`), na: true, cls: 'uit' }, { naam: 'next', bus: f.map(x => `${x[1]}`), na: true, cls: 'uit' }], { n: 7, aria: 'current en next over 7 cycli' })}<p>Zolang rst 1 is, begint de rij telkens opnieuw. Daarna verschijnt op current bij elke flank het volgende getal. De twee enen na elkaar staan samen in één vakje.</p></section>`);
    quiz(root, 'Even controleren', [
      { v: 'a = 1 en b = 2. Wat staat er na één flank van a <= b; b <= a + b; ?', juist: 1, uitleg: 'Beide rechterkanten gebruiken de oude waarden: a wordt 2 en b wordt 1 + 2.', opties: [['a = 2 en b = 4', 'Dan zou b de nieuwe a gebruiken.'], ['a = 2 en b = 3'], ['a = 2 en b = 2']] },
      { v: 'Hoeveel flip-flops heeft een teller nodig om tot 1000 te tellen?', juist: 2, uitleg: '2⁹ = 512 is te weinig, 2¹⁰ = 1024 volstaat.', opties: [['4'], ['9'], ['10']] },
    ]);
  },
});

deel(4, 'testbench', 'Een circuit testen met een testbench', {
  lead: 'Voor je een chip maakt, laat je hem <b>simuleren</b> en kijk je of de signalen doen wat je verwacht.',
  bron: 'Slides 4 · les 4.2',
  bouw(root) {
    tekst(root, `<p>Een beschrijving in SystemVerilog doet uit zichzelf niets. Iemand moet signalen op de ingangen zetten en de uitgangen nakijken. Het stuk software dat dat doet, heet een <b>testbench</b>. Je kan het in SystemVerilog schrijven, maar in de oefeningen gebeurt het in Python, met het raamwerk cocotb. Je krijgt de testbenches en hoeft er zelf geen te schrijven. Je moet ze wel kunnen lezen. Neem deze kleine module, een AND uit een NAND en een NOT:</p>
      ${code('module myand(input logic x, y, output logic out);\n  logic w;\n  nand n1(w, x, y);\n  not  n2(out, w);\nendmodule')}
      <p>Een testbench in die stijl probeert alle vier de ingangen. <code>dut</code> staat voor <b>design under test</b>, het circuit dat je test. Na het zetten van de ingangen wacht ze met <code>await</code> één tijdseenheid, en dan controleert ze de uitgang met <code>assert</code>:</p>
      ${code('@cocotb.test()\nasync def drive_myand(dut):\n    for x, y in [(0, 0), (1, 0), (0, 1), (1, 1)]:\n        dut.x.value = x\n        dut.y.value = y\n        await Timer(1, "ns")\n        assert dut.out.value == (x & y)')}
      <p>De simulatie bewaart ook het verloop van alle signalen, ook dat van de interne draad w. Die grafiek heet een <b>waveform</b>, en daarin zoek je de fout als een test mislukt:</p>`);
    add(root, `<section class="vak">${golf([{ naam: 'x', bit: [0, 1, 0, 1] }, { naam: 'y', bit: [0, 0, 1, 1] }, { naam: 'w', bit: [1, 1, 1, 0] }, { naam: 'out', bit: [0, 0, 0, 1], cls: 'uit' }], { n: 4, aria: 'Waveform van myand voor de vier ingangen' })}</section>`);
    tekst(root, `<p>Een typische fout die je zo vindt, is een vergeten beginwaarde. Laat je in de population count de regel <code>count = 4'b0;</code> weg, dan telt de lus op bij iets wat nooit een waarde kreeg. In de waveform staat <code>count</code> dan op <b>X</b> en de test mislukt. Bij een X of Z stel je jezelf dus de vraag: welk signaal ben ik vergeten te verbinden of een beginwaarde te geven?</p>
      <p>Bij een circuit met geheugen kijk je in de waveform naar de stijgende flanken. Deze teller telt hoeveel flanken lang de ingang <code>din</code> op 1 stond:</p>
      ${code("module ones_counter(\n  input  logic clk, rst,\n  input  logic din,           // een nieuwe bit per cyclus\n  output logic [7:0] count);\n\n  always_ff @(posedge clk)\n    if (rst) count <= '0;\n    else     count <= count + din;\nendmodule")}`);
    const d = demo(root, 'Controleer de waveform zelf', '<p>Klik op de bits van rst en din en ga na of count op elke flank doet wat de code zegt.</p>'), S = { rst: [1, 0, 0, 0, 0, 0, 0], din: [0, 1, 0, 1, 1, 0, 1] };
    bitraster(d, ['rst', 'din'], S, uit => { const q = ['X']; S.din.forEach((x, t) => q.push(S.rst[t] ? 0 : q[t] === 'X' ? 'X' : +q[t] + x)); uit.innerHTML = golf([{ naam: 'clk', klok: true }, { naam: 'rst', bit: S.rst }, { naam: 'din', bit: S.din }, { naam: 'count', bus: q.map(String), na: true, cls: 'uit' }], { n: 7, aria: 'count telt de enen op din' }); });
    tekst(root, `<p>Haal je de reset in cyclus 1 weg, dan blijft <code>count</code> X. Onbekend plus iets is nog altijd onbekend. Daarom begint elke test van een sequential circuit met een reset. Nu je een circuit kan beschrijven en testen, kan je iets groters bouwen.</p>`);
    check(root, 'In de waveform staat een uitgang de hele tijd op X. Wat is de meest waarschijnlijke oorzaak?', [['De klok tikt te traag', ''], ['Een signaal kreeg nooit een beginwaarde', ''], ['Het circuit is te groot', '']], 1, 'X betekent dat de simulator de waarde niet kan weten.');
  },
});

deel(4, 'vermenigvuldiger', 'Vermenigvuldigen in hardware', {
  lead: 'Een vermenigvuldiger combineert alles: registers, een adder en een stuk dat de stappen <b>stuurt</b>.',
  bron: 'Slides 4 · les 4.2 · boek §3.3',
  bouw(root) {
    tekst(root, `<p>Vermenigvuldigen kan je niet goed in één keer doen, dus doet de hardware het over meerdere cycli, zoals jij op papier. Binair is dat zelfs eenvoudiger: voor elke bit van de tweede factor schrijf je de eerste factor op, één plaats verder naar links, of je schrijft niets. Is de bit 1, dan tel je op, is hij 0, dan niet.</p>
      <p>De hardware gebruikt drie registers. De <b>multiplicand</b> bevat de eerste factor en schuift elke ronde naar links. De <b>multiplier</b> bevat de tweede factor en schuift elke ronde naar rechts, zodat de volgende bit altijd helemaal rechts staat. In <b>product</b>, dat op 0 begint, komen de tussenresultaten samen. Volg 6 × 5 met factoren van 4 bits:</p>`);
    const A = 6, B = 5, n = 4, st = []; let c = A, m = B, p = 0;
    const rij = nu => tabel(['Register', 'Bits', 'Waarde'], [['Multiplicand', `<code>${tweeB4(c, 8)}</code>`, c], ['Multiplier', `<code>${tweeB4(m, 4)}</code>`, m], ['Product', `<code>${tweeB4(p, 8)}</code>`, p]], { rij: i => nu.includes(i) ? 'hier' : '' });
    st.push([`Laad de factoren ${A} en ${B}. Het product is 0.`, rij([0, 1, 2])]);
    for (let r = 1; r <= n; r++) { const b = m & 1; if (b) p += c; st.push([`Ronde ${r}. De rechtse bit van de multiplier is ${b}. ${b ? `Tel de multiplicand op bij het product: ${p - c} + ${c} = ${p}.` : 'Tel niets op.'}`, rij(b ? [2] : [1])]); c <<= 1; m >>= 1; st.push([`Ronde ${r}. Schuif de multiplicand naar links en de multiplier naar rechts.${r === n ? ` Dat was de laatste ronde: ${A} × ${B} = ${p}.` : ''}`, rij([0, 1])]); }
    const el = demo(root, `${A} × ${B} met 4 bits`), balk = add(el, '<div></div>'), v = add(el, '<div class="toestand" style="margin-top:12px"><div class="bericht" aria-live="polite"></div><div data-m></div></div>');
    const stop = speler(balk, st.length, i => { $('.bericht', v).innerHTML = `<div>${st[i][0]}</div>`; $('[data-m]', v).innerHTML = st[i][1]; });
    tekst(root, `<p>De registers en de adder samen heten het <b>datapath</b>. Daarnaast is er een stuk <b>control</b>. Dat kijkt naar de rechtse bit van de multiplier (het signaal <code>test</code>). Met de signalen <code>write</code>, <code>shiftleft</code> en <code>shiftright</code> zegt het wat de registers op de volgende flank doen. Dezelfde opdeling zie je terug in de processor van module 5.</p>
      <p>Dit is de lastigste huiswerkopgave van het hoofdstuk: de figuur uit het boek uitschrijven in SystemVerilog, met factoren van 32 bits. Een product heeft dan tot 64 bits nodig, en daarom zijn ook de registers voor multiplicand en product 64 bits breed. Je merkt daarbij dat een figuur details verzwijgt. Ze zegt bijvoorbeeld niet hoe de factoren binnenkomen, en hoe de gebruiker weet dat het product klaar is. Daarvoor spreekt de opgave een <b>load/valid-protocol</b> af:</p>
      ${code('module basic_multiplication(\n  input  logic clk, load,\n  input  logic [31:0] a, b,\n  output logic [63:0] y,\n  output logic valid\n);')}
      <p>De gebruiker zet de factoren op <code>a</code> en <code>b</code> en maakt <code>load</code> minstens één cyclus 1. Zolang load 1 is, worden de registers opnieuw klaargezet. Zodra load weer 0 is, begint de berekening, die veel cycli duurt. Is het product klaar, dan maakt de hardware <code>valid</code> 1 en staat het resultaat op <code>y</code>. De gebruiker hoeft zo niet te weten hoe lang het duurt. Voor zulke grotere ontwerpen helpen nog enkele regels van SystemVerilog.</p>`);
    check(root, 'Waarom schuift de multiplier naar rechts?', [['Om het getal te halveren', 'Dat is het gevolg, niet de reden.'], ['Zo staat de volgende bit telkens helemaal rechts', ''], ['Om overflow te vermijden', '']], 1, 'Control hoeft dan altijd maar één en dezelfde bit te bekijken.');
    return stop;
  },
});
const tweeB4 = (v, n) => v.toString(2).padStart(n, '0').slice(-n);
