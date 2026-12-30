/* Module 2 · keuzes, lussen, functies en tekst */

/* Stroomschema van if-then-else. weg = 't' of 'e' zodra de keuze gevallen is, klaar = de twee wegen zijn weer samen */
const stroomIf = (weg, klaar) => {
  const aan = k => k === 'b' || k === weg && weg || k === 'k' && klaar ? 'aan' : '', p = (k, d) => `<path class="pijl ${aan(k)}" d="${d}"/>`, v = (k, x, y, w, t, o) => `<g class="${aan(k)}"><rect x="${x}" y="${y}" width="${w}" height="46" rx="5"/><text x="${x + w / 2}" y="${y + 16}">${t}</text><text class="as" x="${x + w / 2}" y="${y + 34}">${o}</text></g>`, na = k => klaar && weg === k ? k : 'n';
  return `<svg class="beeld stroom" style="max-width:400px" viewBox="0 0 440 240" role="img" aria-label="Stroomschema van if-then-else${weg ? `, de weg ${weg === 't' ? 'then' : 'else'} licht op` : ''}">${p('b', 'M220 4V20')}${p('t', 'M130 56H95V100')}${p('e', 'M310 56H345V100')}${p(na('t'), 'M95 150V212H130')}${p(na('e'), 'M345 150V212H310')}<g class="aan"><path class="ruit" d="M220 20L310 56L220 92L130 56Z"/><text x="220" y="56">i == j ?</text></g><text class="as" x="110" y="44">ja</text><text class="as" x="330" y="44">nee</text>${v('t', 20, 102, 150, 'f = g + h', 'daarna: j einde')}${v('e', 270, 102, 150, 'f = g − h', 'label anders')}${v('k', 132, 190, 176, 'verder', 'label einde')}</svg>`;
};

/* Schuiven voor de beginwaarden van registers. velden: [[register, label, min, max, begin]]. Roept toon(v) op bij elke wijziging. */
function beginwaarden(root, velden, toon) {
  const v = Object.fromEntries(velden.map(f => [f[0], f[4]])), nr = document.querySelectorAll('[data-begin]').length;
  const el = add(root, `<div class="regelaars ruim" data-begin>${velden.map(([r, l, a, b, w]) => `<label for="b${nr}-${r}">${l}</label><input id="b${nr}-${r}" data-r="${r}" type="range" min="${a}" max="${b}" value="${w}"><output>${Riscv.getal(w)}</output>`).join('')}</div>`);
  el.addEventListener('input', e => { v[e.target.dataset.r] = +e.target.value; e.target.nextElementSibling.textContent = Riscv.getal(e.target.value); toon(v); });
  return v;
}

/* Volg de PC door een kort programma. De student kiest de beginwaarden, en elke wijziging begint opnieuw.
   Links van de code staan alle mogelijke wegen, en de gevolgde weg licht op. o = { bron, velden, start, regs, figuur(rijen, klaar) } */
function volgPC(root, titel, intro, o) {
  const el = demo(root, titel, `<p>${intro}</p>`), H = 24, X = 32, stop = { nu: null };
  const p = Riscv.assembleer(o.bron, 64), tekstregels = o.bron.split('\n'), eind = Riscv.TEKST + 4 * p.instr.length;
  const rijVan = a => a === eind ? tekstregels.length - 1 : p.instr[(a - Riscv.TEKST) / 4].regel, adresVan = Object.fromEntries([...p.instr.map(i => [i.regel, i.adres]), [rijVan(eind), eind]]);
  const y = r => r * H + H / 2, weg = (a, b, recht) => recht ? `M${X} ${y(a)}V${y(b)}` : `M${X} ${y(a)}C${X - 36} ${y(a)} ${X - 36} ${y(b)} ${X - 6} ${y(b)}`, punt = b => `M${X - 11} ${y(b) - 4}L${X - 5} ${y(b)}L${X - 11} ${y(b) + 4}`;
  const lijn = (a, b, cls) => { const recht = b === a + 4, ra = rijVan(a), rb = rijVan(b); return `<path class="${cls}" d="${weg(ra, rb, recht)}${recht ? '' : punt(rb)}"/>`; };
  const mogelijk = p.instr.flatMap(i => [...(i.naam === 'jal' ? [] : [[i.adres, i.adres + 4]]), ...(i.doel ? [[i.adres, i.adres + i.imm]] : [])]);
  const spoor = pad => `<svg class="spoorlijn" width="${X + 8}" height="${H * tekstregels.length}" aria-hidden="true">${mogelijk.map(([a, b]) => lijn(a, b, '')).join('')}${pad.slice(1).map((b, i) => lijn(pad[i], b, 'aan')).join('')}${Object.entries(adresVan).map(([r, a]) => `<circle class="${pad.includes(a) ? 'aan' : ''}" cx="${X}" cy="${y(+r)}" r="4"/>`).join('')}</svg>`;
  const hex = a => Riscv.hex(a, 5);
  let st;
  const reken = v => {
    const m = Riscv.machine(p, { ...o.start, ...v }), regs = regNamen(o.regs), pad = [m.pc]; st = [];
    const beeld = (r, tekst) => st.push({ tekst, regel: r?.i.regel, pad: [...pad], regs: regTabel(m.x, regs, { nieuw: r?.rd || 0 }).replace('<tr', `<tr class="${r ? 'nieuw' : ''}"><th scope="row">PC</th><td>${hex(m.pc)}</td></tr><tr`) });
    beeld(null, `De PC is ${hex(m.pc)}. De instructie op dat adres is aan de beurt.`);
    while (!m.klaar) { const voor = [...m.x], pc = m.pc, r = m.stap(); pad.push(m.pc); beeld(r, `${Riscv.vertel(r, voor, m, 64)} ${m.pc === pc + 4 ? `De PC gaat 4 verder, naar ${hex(m.pc)}.` : `De PC wordt ${hex(m.pc)}.`}`); }
  };
  let balk, v;
  const toon = i => {
    const s = st[i], pc = s.pad.at(-1);
    $('[data-code]', v).innerHTML = `<pre class="code volgcode" tabindex="0">${spoor(s.pad)}${tekstregels.map((t, r) => `<span class="${r === s.regel ? 'nu' : ''}"><em>${r in adresVan ? hex(adresVan[r]) : ''}</em>${kleurCode(t)}${adresVan[r] === pc ? '<strong> ← PC</strong>' : ''}</span>`).join('')}</pre>`;
    $('.bericht', v).innerHTML = `<div>${s.tekst}</div>`;
    $('[data-regs]', v).innerHTML = s.regs;
    if (o.figuur) $('[data-figuur]', v).innerHTML = o.figuur(s.pad.map(rijVan), pc === eind);
  };
  const begin = w => { stop.nu?.(); reken(w); balk.innerHTML = ''; stop.nu = speler(balk, st.length, toon); };
  const w = beginwaarden(el, o.velden, begin);
  balk = add(el, '<div></div>');
  v = add(el, `<div class="draai volg"><div data-code></div><div class="toestand"><div class="bericht" aria-live="polite"></div><div data-regs></div></div>${o.figuur ? '<div data-figuur></div>' : ''}</div>`);
  begin(w);
  return () => stop.nu?.();
}

deel(2, 'branches', 'Keuzes maken', {
  lead: 'Een rekenmachine doet altijd hetzelfde, een computer kan <b>kiezen</b>. Hoe beslist de processor welke instructie hij uitvoert?',
  bron: 'Les 2 en 3 · slides 2 · boek §2.7',
  bouw(root) {
    const stop = [];
    tekst(root, `<p>Eigenlijk beslist hij dat niet zelf. Hij voert altijd de instructie uit waarvan het adres in de <b>program counter</b> (PC) staat. Elke instructie is 4 bytes groot. Na een gewone instructie zoals <code>add</code> gaat de PC dus 4 vooruit, en komt de volgende regel aan de beurt. Zo loopt een programma van boven naar beneden.</p>
      <p>Wil je daarvan afwijken, dan moet er een ander adres in de PC komen. Dat doet een <b>branch</b>. Daarmee kan je een stuk code overslaan, of teruggaan naar een vroeger stuk. De eenvoudigste springt als twee registers gelijk zijn.</p>
      ${code('beq a0, a1, klaar    # als a0 == a1, ga naar het label klaar')}
      <p>Is a0 gelijk aan a1, dan komt het adres van <code>klaar</code> in de PC. Zijn ze verschillend, dan gaat de PC gewoon 4 vooruit. Omdat de sprong van een voorwaarde afhangt, heet dit een <b>conditional branch</b>.</p>
      <p><code>klaar</code> is een <b>label</b>. Bij loads en stores gaf een label een plaats in de data een naam, hier geeft het een instructie een naam. Je schrijft het vóór die instructie, met een dubbele punt. De assembler rekent zelf uit hoe ver het ligt.</p>`);
    stop.push(volgPC(root, 'Volg de PC', 'Kies a0 en a1, en voorspel welke instructies overgeslagen worden.', { bron: '  beq  a0, a1, klaar\n  addi a2, a2, 1\n  addi a2, a2, 1\nklaar:\n  addi a2, a2, 10\neinde:', velden: [['a0', 'a0', 0, 9, 4], ['a1', 'a1', 0, 9, 4]], regs: ['a0', 'a1', 'a2'] }));
    tekst(root, `<h2>Welke vergelijkingen zijn er?</h2>
      <p>Gelijk zijn is maar één van de zes voorwaarden waarop je kan springen. De naam zegt telkens wat er getest wordt.</p>
      ${tabel(['Instructie', 'Springt als', 'Afkorting van'], [['<code>beq a, b, L</code>', 'a = b', 'branch if equal'], ['<code>bne a, b, L</code>', 'a ≠ b', 'branch if not equal'], ['<code>blt a, b, L</code>', 'a &lt; b', 'branch if less than'], ['<code>bge a, b, L</code>', 'a ≥ b', 'branch if greater or equal'], ['<code>bltu a, b, L</code>', 'a &lt; b', 'branch if less than, <b>unsigned</b>'], ['<code>bgeu a, b, L</code>', 'a ≥ b', 'branch if greater or equal, <b>unsigned</b>']])}
      <p>‘Groter dan’ ontbreekt, omdat je het niet nodig hebt: a &gt; b betekent hetzelfde als b &lt; a. Je wisselt dus de registers om en schrijft <code>blt b, a, L</code>.</p>
      <p>Een branch vergelijkt altijd <b>twee registers</b>, nooit een register met een getal. Wil je met 10 vergelijken, dan zet je die 10 eerst in een register, bijvoorbeeld met <code>li t0, 10</code>. Enkel voor 0 hoeft dat niet, want die staat altijd klaar in <code>zero</code>.</p>
      <p>Soms wil je altijd springen, zonder voorwaarde. Daarvoor dient de <b>unconditional branch</b> <code>j L</code> (jump). Die heb je meteen nodig voor een if met een else.</p>
      <h2>Hoe maak je een if-then-else?</h2>
      <p>Assembly kent geen blokken zoals in Python. Alle instructies staan onder elkaar, en je kan enkel stukken overslaan. Neem dit voorbeeld in C, een taal die je in module 3 leert. De voorwaarde staat daar tussen haakjes en elke opdracht eindigt op <code>;</code>. We zetten f, g en h in a0, a1 en a2, en i en j in a3 en a4.</p>
      ${naast('if (i == j)\n    f = g + h;\nelse\n    f = g - h;', '  bne a3, a4, anders   # i != j?\n  add a0, a1, a2       # f = g + h\n  j   einde\nanders:\n  sub a0, a1, a2       # f = g - h\neinde:')}
      <p>In C staat er ‘gelijk’, in assembly <code>bne</code>, dus ‘niet gelijk’. Dat is geen vergissing. Een branch zegt wanneer je code <b>overslaat</b>, en het then-deel sla je over als de voorwaarde <b>niet</b> klopt. Door de voorwaarde <b>om te keren</b> kan het then-deel gewoon onder de branch staan.</p>
      <p>Na het then-deel moet je nog voorbij het else-deel, en dat doet <code>j einde</code>. Zonder die sprong loopt de processor gewoon door in het else-deel. Een label houdt hem niet tegen, want het is enkel een naam voor een plaats.</p>`);
    stop.push(volgPC(root, 'Welke weg wordt genomen?', 'Hier is g = 7 en h = 3. Kies i en j, en voorspel wat er in a0 komt.', { bron: '  bne a3, a4, anders\n  add a0, a1, a2\n  j   einde\nanders:\n  sub a0, a1, a2\neinde:', velden: [['a3', 'i (a3)', 0, 9, 5], ['a4', 'j (a4)', 0, 9, 5]], start: { a1: 7, a2: 3 }, regs: ['a0', 'a1', 'a2', 'a3', 'a4'], figuur: (r, klaar) => stroomIf(r.length < 2 ? '' : r[1] === 1 ? 't' : 'e', klaar) }));
    tekst(root, `<p>Is er geen else, dan volstaat één branch die over de code springt. Stel dat a0 en a1 signed getallen bevatten en dat het grootste in a0 moet komen. In Python schrijf je <code>if a0 &lt; a1: a0 = a1</code>. Het omgekeerde van a0 &lt; a1 is a0 ≥ a1, dus daarmee spring je weg.</p>
      ${code('  bge a0, a1, einde\n  mv  a0, a1\neinde:')}
      <p>Met a0 = 3 en a1 = 9 is 3 ≥ 9 niet waar. De processor voert dus <code>mv</code> uit, en a0 wordt 9. Met a0 = 9 en a1 = 3 springt hij over <code>mv</code>, en a0 blijft 9.</p>
      <h2>Waarom telt signed of unsigned hier wel?</h2>
      <p>Voor optellen bestaat er maar één <code>add</code>, omdat de bits van de som voor signed en unsigned dezelfde zijn. Bij vergelijken hangt het <b>antwoord</b> wel af van hoe je de bits leest. Een register vol enen is signed −1, dus kleiner dan 1. Unsigned is het juist het grootste getal dat bestaat. De processor ziet aan de bits niet wat je bedoelt, en daarom zeg jij het met de instructie: <code>blt</code> en <code>bge</code> lezen signed, <code>bltu</code> en <code>bgeu</code> unsigned.</p>`);
    const d = demo(root, 'Dezelfde bits, twee antwoorden', '<p>Maak een van de twee getallen negatief en kijk wanneer de antwoorden verschillen.</p>');
    let uit; const vergelijk = v => {
      const U = x => BigInt.asUintN(64, BigInt(x)), rij = (naam, a, b, k) => [naam, `${Riscv.getal(a)}`, `${Riscv.getal(b)}`, a < b ? 'ja' : 'nee', `<code>${a < b ? `blt${k}` : `bge${k}`}</code>`];
      uit.innerHTML = tabel(['Lezing', 'a0', 'a1', 'a0 &lt; a1?', 'Deze springt'], [rij('Signed', BigInt(v.a0), BigInt(v.a1), ''), rij('Unsigned', U(v.a0), U(v.a1), 'u')], { cls: 'lezingen' });
    };
    const begin = beginwaarden(d, [['a0', 'a0', -10, 10, -1], ['a1', 'a1', -10, 10, 1]], v => vergelijk(v)); uit = add(d, '<div style="margin-top:12px"></div>'); vergelijk(begin);
    tekst(root, `<p>Met dat verschil kan je een index controleren. Voor je a[i] leest in een array van n elementen, wil je zeker zijn dat 0 ≤ i &lt; n. Dat lijken twee tests, maar met i in a0 en n in a1 volstaat er één.</p>
      ${code('bgeu a0, a1, fout    # springt als i >= n, en ook als i < 0')}
      <p>Is i te groot, dan springt de branch zoals je verwacht. Is i negatief, dan is de hoogste bit 1. Unsigned gelezen is dat een enorm getal, zeker groter dan n, en dus springt ze ook.</p>
      <h2>Kan je een antwoord ook bewaren?</h2>
      <p>Een branch gebruikt het antwoord van een vergelijking meteen om te springen. Soms wil je het bijhouden, bijvoorbeeld om er later mee te rekenen. Daarvoor is er <code>slt rd, rs1, rs2</code> (set less than). Die zet 1 in rd als rs1 &lt; rs2, en anders 0. De PC gaat daarna gewoon 4 vooruit.</p>
      ${code('slt t0, a0, a1    # t0 = 1 als a0 < a1, anders 0\nadd t1, t1, t0    # tel mee hoe vaak dat zo is')}
      <p>Met a0 = 3 en a1 = 9 wordt t0 dus 1, en gaat de teller in t1 omhoog, zonder één sprong. Anders dan bij een branch mag je hier ook met een getal vergelijken: <code>slti t0, a0, 10</code> gebruikt een immediate. <code>sltu</code> en <code>sltiu</code> doen hetzelfde, maar lezen unsigned.</p>
      <h2>En als er veel gevallen zijn?</h2>
      <p>Moet je kiezen uit veel gevallen, zoals bij een <code>switch</code> in C, dan kan je een rij if-tests schrijven. Voor het laatste van honderd gevallen doe je dan wel honderd tests. Sneller is een <b>branch address table</b>, een array met voor elk geval het adres van zijn code. Je laadt element k in een register en springt ernaartoe met <code>jr t0</code> (jump register). Die zet het adres uit t0 in de PC, zodat elk geval even snel gevonden is.</p>
      <p>Met al die sprongen wordt een programma een netwerk van stukken code. Een compiler verdeelt het daarom in <b>basic blocks</b>: rijen instructies die je altijd in hun geheel uitvoert. Dat kan enkel als er onderweg niemand weg of binnen kan. In een basic block staat dus geen branch, behalve eventueel op het einde. Er staat ook geen label in, behalve eventueel aan het begin.</p>
      <p>De if-then-else van daarnet heeft er zo drie. De <code>bne</code> is een blok op zichzelf, <code>add</code> en <code>j</code> vormen het tweede, en <code>sub</code> met zijn label het derde. Het zijn precies de ruit en de twee vakken erna in het stroomschema. Tot nu sprongen we altijd vooruit. Spring je terug, dan kan je een blok ook herhalen.</p>`);
    quiz(root, 'Even controleren', [
      { v: 't0 = −1 en t1 = 1. Springt bltu t0, t1, L?', juist: 1, uitleg: 'Unsigned is −1 het grootste getal dat er is, dus niet kleiner dan 1.', opties: [['Ja', 'Dat geldt voor blt.'], ['Nee']] },
      { v: 'Je wil code uitvoeren enkel als a0 > 0. Welke branch springt over die code?', juist: 1, uitleg: 'Het omgekeerde van a0 > 0 is a0 ≤ 0, dus 0 ≥ a0.', opties: [['blt zero, a0, einde', 'Die springt net als a0 > 0.'], ['bge zero, a0, einde'], ['beq a0, zero, einde', 'Dan voer je de code ook uit voor negatieve getallen.']] },
      { v: 'i = −1 en n = 10. Springt bgeu i, n, fout?', juist: 0, uitleg: '−1 is unsigned een reusachtig getal, dus groter dan 10.', opties: [['Ja'], ['Nee']] },
      { v: 'Hoeveel basic blocks heeft de code voor het grootste getal (bge en mv), zonder wat na einde komt?', juist: 1, uitleg: 'De bge sluit het eerste blok af. De mv is het tweede.', opties: [['1', 'Een branch mag enkel op het einde van een blok staan.'], ['2'], ['3', 'Een label op zich is geen instructie.']] },
    ]);
    kern(root, ['De processor voert uit wat op het adres in de <b>PC</b> staat. Een <b>branch</b> verandert de PC, een conditional branch enkel als de voorwaarde klopt.', 'Een branch vergelijkt altijd <b>twee registers</b>.', 'Bij if: <b>keer de voorwaarde om</b> en spring over de code. Bij else: spring na het then-deel over het else-deel.', '<code>blt</code>, <code>bge</code> en <code>slt</code> zijn signed, <code>bltu</code>, <code>bgeu</code> en <code>sltu</code> unsigned.', '<code>slt</code> bewaart het antwoord van een vergelijking als 1 of 0.', 'Een <b>basic block</b> voer je altijd in zijn geheel uit.']);
    return stop;
  },
});

deel(2, 'lussen', 'Lussen', {
  lead: 'Er bestaat geen <code>while</code> in assembly. Toch kan je alles herhalen. Je springt gewoon <b>terug</b>.',
  bron: 'Les 2 · slides 2 · boek §2.7',
  bouw(root) {
    const stop = [];
    tekst(root, `<p>Kijk wat een while eigenlijk doet. Ze test een voorwaarde, doet het werk als die klopt en test dan opnieuw. Schrijf je dat uit met sprongen, dan krijg je dit.</p>
      ${naast('while (i < n) {\n    i = i + 1;\n}', 'lus:\n  bge  t0, a1, klaar   # niet i < n?\n  addi t0, t0, 1       # het werk\n  j    lus             # test opnieuw\nklaar:')}
      <p>De voorwaarde staat weer omgekeerd, net als bij de if. Nieuw is enkel de sprong terug naar het begin. Een <code>for</code> werkt hetzelfde, met een beginwaarde ervoor en een verhoging op het einde. In de les zie je dat met een teller die tot 5 loopt.</p>
      <p>In het voorbeeld hieronder zit ook nog een if in de lus, want we tellen alle positieve getallen van een array op.</p>
      ${code('som = 0\nfor i in range(n):\n    if a[i] > 0:\n        som = som + a[i]', { titel: 'Python' })}
      <p>Kies eerst de registers. a0 is het begin van de array, a1 is n, t0 is i, t1 is de som en t2 een hulpregister. Nieuw is <code>blez t2, verder</code> (branch if less than or equal to zero): spring als t2 ≤ 0. Ook dat is een pseudo-instruction.</p>`);
    stop.push(programma(root, 'Voer de lus uit', { bron: '.data\narr: .word 5, -3, 8, -1\n.text\nmain:\n  la   a0, arr\n  li   a1, 4            # n\n  li   t0, 0            # i\n  li   t1, 0            # som\nlus:\n  bge  t0, a1, einde    # i >= n?\n  slli t2, t0, 2\n  add  t2, a0, t2\n  lw   t2, 0(t2)        # a[i]\n  blez t2, verder       # niet positief\n  add  t1, t1, t2\nverder:\n  addi t0, t0, 1\n  j    lus\neinde:\n  mv   a0, t1', regs: ['a0', 'a1', 't0', 't1', 't2'], mem: [{ naam: 'arr', adres: 'arr', n: 4 }] }, 'Let op wat er gebeurt bij −3. De <code>add</code> wordt overgeslagen, maar i gaat wel omhoog.'));
    tekst(root, `<p>In deze lus wordt elke ronde opnieuw begin + i · 4 berekend. Dat kan korter. Je kan in een register meteen het <b>adres</b> van het huidige element bijhouden, een <b>pointer</b>, en daar elke ronde 4 bij optellen. De lus stopt als de pointer net voorbij de array staat.</p>`);
    stop.push(programma(root, 'Verdubbel elk element', { bron: '.data\narr: .word 1, 2, 3\n.text\nmain:\n  la   t0, arr          # pointer naar a[0]\n  addi t1, t0, 12       # voorbij het einde\nlus:\n  beq  t0, t1, klaar\n  lw   t2, 0(t0)\n  slli t2, t2, 1\n  sw   t2, 0(t0)\n  addi t0, t0, 4        # volgende element\n  j    lus\nklaar:', regs: ['t0', 't1', 't2'], mem: [{ naam: 'arr', adres: 'arr', n: 3 }] }, 'Er is geen teller i. De pointer in t0 doet dat werk.'));
    tekst(root, `<p>Beide manieren zijn juist. Een compiler kiest vaak de tweede, omdat ze per ronde minder instructies kost.</p>
      ${tabel(['', 'Met index i', 'Met pointer'], [['Adres berekenen', 'elke ronde <code>slli</code> en <code>add</code>', 'niet nodig'], ['Naar het volgende element', '<code>addi i, i, 1</code>', '<code>addi p, p, 4</code>'], ['Stoppen als', 'i = n', 'p = begin + n · 4']])}
      <p>Haal de twee wel niet door elkaar. Een index gaat telkens 1 omhoog, een pointer telkens de grootte van een element.</p>`);
    tekst(root, `<p>Een lus over een array ziet er zo uit. Neem <code>while (a[i] == k) i = i + 1;</code>, met het beginadres in a0, k in a1 en i in t0. Voor de test heb je a[i] nodig, dus bereken je eerst het adres en laad je het element. Dat hoort <b>binnen</b> de lus, want i verandert. De test keer je om: je springt weg als a[i] ≠ k.</p>
      ${code('lus:\n  slli t1, t0, 2\n  add  t1, a0, t1\n  lw   t1, 0(t1)        # a[i]\n  bne  t1, a1, klaar\n  addi t0, t0, 1\n  j    lus\nklaar:')}
      <p>Na afloop bevat t0 de index van het eerste element dat verschilt van k.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Een array heeft 6 words en begint op adres p. Bij welk adres stopt de pointerlus?', juist: 1, uitleg: '6 · 4 = 24 bytes na het begin: net voorbij het laatste element.', opties: [['p + 6'], ['p + 24'], ['p + 20', 'Daar begint het laatste element. Dat moet nog verwerkt worden.']] },
      { v: 'Je zet het label lus per ongeluk vóór li t0, 0. Wat gebeurt er?', juist: 2, uitleg: 'Elke ronde wordt i weer 0. De lus stopt nooit.', opties: [['Niets, het resultaat is hetzelfde'], ['De lus loopt één keer minder'], ['De lus stopt niet meer']] },
      { v: 'n = 0. Hoeveel keer wordt het werk in de lus uitgevoerd?', juist: 0, uitleg: 'De test staat bovenaan: 0 ≥ 0 is waar, dus je springt meteen naar het einde.', opties: [['0 keer'], ['1 keer']] },
    ]);
    kern(root, ['Een lus is een <b>test</b> die wegspringt, het <b>werk</b>, en een <b>sprong terug</b> naar de test.', 'De voorwaarde om te stoppen is het omgekeerde van de voorwaarde in de while.', 'Loop met een <b>index</b> (telkens + 1) of met een <b>pointer</b> (telkens + grootte van een element).']);
    return stop;
  },
});

deel(2, 'programmeren', 'Van idee naar programma', {
  lead: 'Je krijgt een opgave en een leeg bestand. <b>Waar begin je?</b>',
  bron: 'Les 3',
  bouw(root) {
    tekst(root, `<p>Je kent nu rekenen, loads en stores, keuzes en lussen. Daarmee kan je echte programma’s schrijven, al blijft een leeg bestand lastig. Begin daarom niet meteen met assembly. Los het probleem eerst op in een taal die je kent, en vertaal daarna regel per regel. We doen dat met de oefening uit de les, maar met 6 getallen in plaats van 10.</p>
      ${kader('Opgave', '<p>Bereken de eerste 6 Fibonacci-getallen en zet ze als words in een array. Zet het adres van die array in a0. Elk Fibonacci-getal is de som van de twee vorige: 1, 1, 2, 3, 5, 8.</p>')}
      <p>In Python zou je <code>result[i] = result[i-1] + result[i-2]</code> kunnen schrijven. Dat is één regel, maar in assembly vraagt ze twee loads, een optelling, een store en drie adresberekeningen. Schrijf daarom eerst een versie met heel eenvoudige toekenningen. Daarin houd je de twee laatste getallen in gewone variabelen bij.</p>
      ${code('f0 = 1\nf1 = 1\nresult[0] = f0\nresult[1] = f1\ncount = 2\nwhile count < 6:\n    next = f0 + f1\n    result[count] = next\n    f0 = f1\n    f1 = next\n    count = count + 1', { titel: 'Python' })}
      <p>Geef nu elke variabele een register. Ook de grens 6 krijgt er een, omdat een branch niet met een constante kan vergelijken.</p>
      ${tabel(['Variabele', 'result (adres)', 'f0', 'f1', 'count', 'de grens 6', 'next', 'hulp'], [['<b>Register</b>', 'a0', 't0', 't1', 't2', 't3', 't4', 't5']])}
      <p>Daarna reserveer je geheugen. Zes words van 4 bytes zijn samen 24 bytes, dus je schrijft <code>result: .zero 24</code> (bij 10 getallen 40). Het adres zet je met <code>la</code> in a0, anders wijst a0 nergens naar. Nu kan je regel per regel vertalen.</p>
      ${tabel(['Python', 'Assembly', 'Waarom?'], [
              ['<code>f0 = 1</code>', '<code>li t0, 1</code>', 'een constante in een register'],
              ['<code>result[1] = f1</code>', '<code>sw t1, 4(a0)</code>', 'vaste index, dus vaste offset 1 · 4'],
              ['<code>while count &lt; 6</code>', '<code>bge t2, t3, klaar</code>', 'omgekeerde voorwaarde'],
              ['<code>next = f0 + f1</code>', '<code>add t4, t0, t1</code>', 'één bewerking, één instructie'],
              ['<code>result[count] = next</code>', '<code>slli</code>, <code>add</code>, <code>sw</code>', 'de index staat in een register'],
              ['<code>f0 = f1</code>', '<code>mv t0, t1</code>', 'kopiëren'],
              ['einde van de while', '<code>j lus</code>', 'terug naar de test']])}`);
    const stop = programma(root, 'Het volledige programma', { bron: '.data\nresult: .zero 24\n.text\nmain:\n  la   a0, result\n  li   t0, 1           # f0\n  li   t1, 1           # f1\n  sw   t0, 0(a0)\n  sw   t1, 4(a0)\n  li   t2, 2           # count\n  li   t3, 6           # grens\nlus:\n  bge  t2, t3, klaar\n  add  t4, t0, t1      # next\n  slli t5, t2, 2       # count * 4\n  add  t5, a0, t5      # adres\n  sw   t4, 0(t5)\n  mv   t0, t1\n  mv   t1, t4\n  addi t2, t2, 1\n  j    lus\nklaar:', regs: ['a0', 't0', 't1', 't2', 't3', 't4', 't5'], mem: [{ naam: 'result', adres: 'result', n: 6 }] });
    tekst(root, `<p>Werkt het programma niet, voer het dan stap voor stap uit in de debugger. In de ontwikkelomgeving van het vak zet je daarvoor een <b>breakpoint</b>, een regel waar de uitvoering pauzeert. Daar bekijk je de registers. In het <b>watch</b>-venster volg je een uitdrukking zoals <code>$t0</code> (het register t0) of <code>&amp;result</code> (het adres van <code>result</code>), en het geheugen kan je per rij van enkele words bekijken. Zoek telkens de <b>eerste</b> stap waar iets anders gebeurt dan je verwacht.</p>
      ${tabel(['Wat zie je?', 'Vaak de oorzaak'], [['een fout over een ongeldig adres', 'het adres staat niet in het register, of je gebruikte een inhoud als adres'], ['de array blijft 0', 'je vergat de store'], ['getallen staan door elkaar of half overschreven', 'je telde 1 op in plaats van 4, of je vergat <code>slli</code>'], ['het programma stopt niet', 'de teller verandert niet, of het label staat te hoog'], ['het laatste element ontbreekt', 'de voorwaarde is één te streng']])}
      <p>Uitproberen kan ook in de <a href="#sim-riscv">RISC-V-simulator</a> op deze site. Op het examen krijg je volgens de les een formularium met de RISC-V-instructies als je programma’s moet lezen of schrijven. Je hoeft ze dus niet van buiten te kennen.</p>
      <p>Lukt vertalen ook met veel variabelen en functies? Ja, in module 3 leer je daarvoor een vaste methode, die ook een compiler gebruikt. Eerst moet je wel weten hoe je een stuk code meer dan eens kan gebruiken.</p>`);
    check(root, 'Waarom mag je f0 = f1 en f1 = next niet omwisselen?', [['Dan krijgt f0 de nieuwe waarde in plaats van de vorige', ''], ['mv kan enkel in die volgorde', ''], ['Dan verandert het adres', '']], 0, 'Na f1 = next is de oude waarde van f1 weg. f0 zou dan ook next worden.');
    kern(root, ['Schrijf eerst een versie in Python met <b>heel eenvoudige toekenningen</b>.', 'Maak een lijst: welke variabele zit in welk <b>register</b>?', 'Vertaal daarna regel per regel.', 'Zoek bij een fout de eerste stap die afwijkt van wat je verwacht.']);
    return stop;
  },
});

deel(2, 'functies', 'Functies oproepen', {
  lead: 'Een functie wordt van op veel plaatsen opgeroepen. Hoe weet ze <b>waar ze naartoe terug moet</b>?',
  bron: 'Les 2 · boek §2.8',
  bouw(root) {
    const stop = [], T = Riscv.STAPEL;
    tekst(root, `<p>Heb je op verschillende plaatsen hetzelfde stuk code nodig, dan schrijf je het één keer als <b>functie</b> en spring je ernaartoe. Maar hoe weet die functie waar ze naartoe terug moet? Het boek vergelijkt een functie met een spion die een opdracht krijgt, zijn werk doet, zijn sporen wist en terugkeert.</p>
      <p>Een oproep verloopt in zes stappen. De oproeper (<b>caller</b>) zet de argumenten in <code>a0</code> tot <code>a7</code> en springt naar de functie. De functie, de <b>callee</b>, maakt eerst plaats voor wat ze nodig heeft en doet dan haar werk. Ten slotte zet ze het resultaat in <code>a0</code> en springt ze terug.</p>
      <p>Een gewone sprong is daarvoor niet genoeg, omdat je ook moet onthouden waar je vandaan kwam. Daar dienen twee instructies voor.</p>
      ${tabel(['Instructie', 'Wat doet ze?', 'Gebruik'], [['<code>jal rd, L</code> (jump <b>and link</b>)', 'zet PC + 4 in rd, en springt naar L', '<code>jal ra, f</code> roept f op'], ['<code>jalr rd, offset(rs1)</code> (jump and link <b>register</b>)', 'zet PC + 4 in rd, en springt naar het adres rs1 + offset', '<code>jalr zero, 0(ra)</code> keert terug']])}
      <p>PC + 4 is het adres van de instructie <b>na</b> de sprong, en dat heet het <b>return address</b>. Meestal komt het in <code>ra</code>, al mag elk register: in de les staat er ook <code>jal t1, double</code> met <code>jalr zero, 0(t1)</code>. Heb je het adres niet nodig, dan neem je <code>zero</code>. Zo is <code>j L</code> eigenlijk <code>jal zero, L</code>. Voor terugkeren bestaat de korte vorm <code>ret</code>.</p>`);
    stop.push(programma(root, 'Twee keer dezelfde functie', { bron: 'main:\n  li   a0, 5\n  jal  ra, dubbel     # dubbel(5)\n  jal  ra, dubbel     # nog eens\n  j    einde\ndubbel:\n  add  a0, a0, a0\n  ret                 # naar het adres in ra\neinde:', regs: ['ra', 'a0'] }, 'Volg <code>ra</code>. Bij de tweede oproep staat er een ander adres in, dus de functie keert naar een andere plaats terug.'));
    tekst(root, `<p>Alle functies delen dezelfde 32 registers. Een functie kan dus een register overschrijven waarin jij nog iets had staan. Daarom bestaat er een afspraak.</p>
      ${tabel(['Registers', 'Na een oproep', 'Dus'], [['<code>t0</code>–<code>t6</code>, <code>a0</code>–<code>a7</code>, <code>ra</code>', 'mogen veranderd zijn', 'heb je ze nog nodig, dan bewaar je ze zelf vóór de oproep'], ['<code>s0</code>–<code>s11</code>, <code>sp</code>', 'zijn <b>ongewijzigd</b>', 'een functie die ze gebruikt, zet de oude waarde terug voor ze terugkeert']])}
      <p>Wil een functie een s-register gebruiken, dan moet ze de oude waarde dus ergens bewaren. Dat gebeurt op de <b>stack</b>, een deel van het geheugen dat werkt als een stapel borden. Wat je er het laatst op legt, neem je er het eerst weer af. Het register <code>sp</code> (stack pointer) wijst naar de top, en de stack groeit naar <b>lagere</b> adressen. Iets op de stack leggen heet een <b>push</b>: je verlaagt sp en bewaart daar de waarde. Iets eraf nemen is een <b>pop</b>: je laadt de waarde en verhoogt sp weer. De functie hieronder berekent (g + h) − (i + j) en gebruikt daarbij s1.</p>`);
    stop.push(programma(root, 'Een register bewaren op de stack', { bron: 'main:\n  li   s1, 99         # van de caller\n  li   a0, 8\n  li   a1, 7\n  li   a2, 4\n  li   a3, 1\n  jal  ra, f\n  j    einde\nf:\n  addi sp, sp, -16    # maak plaats\n  sd   s1, 0(sp)      # bewaar de oude s1\n  add  s1, a0, a1     # g + h\n  add  t0, a2, a3     # i + j\n  sub  a0, s1, t0     # resultaat\n  ld   s1, 0(sp)      # zet s1 terug\n  addi sp, sp, 16     # geef de plaats vrij\n  ret\neinde:', regs: ['ra', 'sp', 's1', 'a0', 't0'], mem: [{ naam: 'Stack', adres: T - 16, n: 2, maat: 8, stapel: true, omlaag: true }] }, 'Kijk op het einde naar <code>s1</code>: de caller vindt zijn 99 terug.'));
    tekst(root, `<p>De functie had maar 8 bytes nodig, maar reserveerde er 16. RISC-V-software houdt sp namelijk altijd op een veelvoud van 16.</p>
      <p>Roept een functie zelf een andere op, dan is er nog een probleem. Die tweede <code>jal</code> overschrijft <code>ra</code>. Zo’n functie bewaart dus eerst haar eigen <code>ra</code> op de stack. Een <b>leaf procedure</b>, die zelf niemand oproept, hoeft dat niet. Op die manier werkt ook <b>recursie</b>, een functie die zichzelf oproept: elke oproep krijgt een eigen stuk stack, een <b>stack frame</b>, met zijn eigen argument en return address.</p>
      <p>De stack is niet het enige deel van het geheugen met een vaste rol.</p>
      ${tabel(['Van hoog naar laag adres', 'Inhoud'], [['<b>Stack</b>', 'bewaarde registers en lokale variabelen; groeit naar beneden'], ['vrije ruimte', ''], ['<b>Heap</b> (dynamic data)', 'data die je tijdens de uitvoering aanvraagt, zoals met de C-functie <code>malloc</code> (module 3); groeit naar boven'], ['<b>Static data</b>', 'constanten en variabelen die altijd blijven bestaan'], ['<b>Text</b>', 'de instructies van het programma']])}
      <p>Stack en heap groeien naar elkaar toe en delen zo de vrije ruimte ertussen. Module 3 werkt functies verder uit, bij <a href="#m3-calling">calling conventions</a> en <a href="#m3-frames">stack frames</a>.</p>
      <p>Alles wat je tot nu deed, bleef binnen de computer. Hoe krijgt een programma iets op het scherm?</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Wat staat er in ra na jal ra, f op adres 0x10020?', juist: 2, uitleg: 'Het adres van de volgende instructie: PC + 4.', opties: [['0x10020', 'Dan zou je eeuwig dezelfde sprong herhalen.'], ['Het adres van f', 'Dat komt in de PC.'], ['0x10024']] },
      { v: 'Waarom keert een functie terug met jalr en niet met jal?', juist: 0, uitleg: 'Het doel van jal ligt vast in de code. Een functie moet telkens naar een andere plaats terug.', opties: [['Het adres staat in een register en verschilt per oproep'], ['jalr is sneller'], ['jal kan niet achteruit springen', 'Dat kan wel.']] },
      { v: 'Je hebt een waarde in t3 en roept een functie op. Is t3 daarna nog dezelfde?', juist: 1, uitleg: 'Een functie mag t-registers vrij overschrijven.', opties: [['Ja, altijd'], ['Daar mag je niet op rekenen'], ['Nee, ze wordt 0']] },
    ]);
    kern(root, ['<code>jal ra, f</code> springt naar f en bewaart het <b>return address</b> (PC + 4) in ra. <code>ret</code> springt terug.', 'Argumenten zitten in <b>a0–a7</b>, het resultaat in <b>a0</b>.', 'Een functie mag t- en a-registers overschrijven. <b>s-registers</b> en sp geeft ze ongewijzigd terug.', 'Bewaren doe je op de <b>stack</b>, die naar lagere adressen groeit.', 'Een functie die zelf functies oproept, moet <b>ra</b> bewaren.']);
    return stop;
  },
});

deel(2, 'io', 'Tekst en system calls', {
  lead: 'Alles is een getal. Hoe komt er dan <b>‘Hoi!’</b> op je scherm?',
  bron: 'Les 2 · slides 2 · boek §2.9',
  bouw(root) {
    const stop = [];
    tekst(root, `<p>Om tekst te tonen heb je twee dingen nodig. Je moet afspreken welk getal welk teken is, en je moet die getallen naar het scherm kunnen sturen. De afspraak is meestal <b>ASCII</b>. Die geeft 128 tekens een nummer van 7 bits, zodat elk teken in een byte past. De nummers 0 tot 31 zijn onzichtbare tekens, zoals een nieuwe regel (10) en een tab (9). De andere staan hieronder. De rij geeft het eerste hexadecimale cijfer en de kolom het tweede, zodat <b>A</b> gelijk is aan 0x41.</p>
      ${tabel(['', ...Array.from({ length: 16 }, (_, i) => i.toString(16).toUpperCase())], [2, 3, 4, 5, 6, 7].map(r => [`<b>${r}</b>`, ...Array.from({ length: 16 }, (_, k) => { const c = r * 16 + k; return c === 127 ? '' : c === 32 ? '<span class="zacht">␣</span>' : veiligTekst(String.fromCharCode(c)); })]), { cls: 'regs ascii' })}
      <p>De tabel hoef je niet te kennen, wel hoe ze is opgebouwd. De letters staan in alfabetische volgorde, dus 'A' is 65 en 'C' is 67. Woorden sorteren komt zo neer op getallen vergelijken. Een kleine letter is precies <b>32 meer</b> dan de hoofdletter. Zo is 'a' 97, en in bits verschilt enkel bit 5 (<code>${perVier(tweeB(65, 8))}</code> en <code>${perVier(tweeB(97, 8))}</code>). Ook cijfers zijn tekens. Het teken '7' is 55 en niet 7, dus trek je er 48 af om aan de waarde te komen.</p>
      <p>ASCII is voor het Engels gemaakt en kent geen é of emoji. <b>Unicode</b> geeft meer dan 100 000 tekens uit alle talen een nummer, van U+0000 tot U+10FFFF. De codering <b>UTF-8</b> gebruikt daarvoor 1 tot 4 bytes per teken. De eerste 128 tekens zijn dezelfde bytes als in ASCII, dus ASCII-tekst is ook geldige UTF-8. Java gebruikt standaard 16 bits per teken, die je met <code>lhu</code> laadt.</p>
      <p>Een tekst is een rij tekens, een <b>string</b>, en in het geheugen dus een array. Wie hem leest, moet wel weten waar hij stopt. Je kan de lengte vooraan zetten, zoals Java doet, of ze apart bijhouden. <b>C</b> kiest een derde manier en zet op het einde de byte 0, het <b>NULL-teken</b>.</p>
      ${strook([["'H'", 2, '', '0x48'], ["'o'", 2, '', '0x6F'], ["'i'", 2, '', '0x69'], ['0', 2, 'leeg', 'einde']], { U: 34, adres: a => `+${a / 2}`, aria: 'De string Hoi met een nulbyte op het einde' })}
      <p>‘Hoi’ neemt in C dus 4 bytes in, en om de lengte te kennen tel je de tekens tot je 0 tegenkomt. Verwar het NULL-teken niet met het teken '0', dat de byte 48 is.</p>
      <p>Het programma hieronder maakt van een string hoofdletters. Het loopt over de bytes tot het 0 vindt. Ligt een teken tussen 'a' en 'z', dan trekt het er 32 van af. Omdat een teken 1 byte is, gaat de pointer telkens <b>1</b> omhoog. In <code>.data</code> zet <code>.string "Hoi!"</code> de tekens klaar, met achteraan de byte 0. Twee pseudo-instructions zijn nieuw. <code>beqz t0, klaar</code> springt als t0 gelijk is aan 0. <code>bgt t0, t2, verder</code> springt als t0 groter is dan t2.</p>`);
    stop.push(programma(root, 'Maak hoofdletters', { max: 80, bron: ".data\ntekst: .string \"Hoi!\"\n.text\nmain:\n  la   a0, tekst\n  li   t1, 97          # 'a'\n  li   t2, 122         # 'z'\nlus:\n  lbu  t0, 0(a0)\n  beqz t0, klaar       # NULL-teken\n  blt  t0, t1, verder  # voor 'a'\n  bgt  t0, t2, verder  # na 'z'\n  addi t0, t0, -32\n  sb   t0, 0(a0)\nverder:\n  addi a0, a0, 1\n  j    lus\nklaar:", regs: ['a0', 't0', 't1', 't2'], mem: [{ naam: 'tekst', adres: 'tekst', n: 5, maat: 1, tekst: true }] }));
    tekst(root, `<p>Nu staat de juiste tekst in het geheugen, maar nog niet op het scherm. De instructies die je kent, veranderen enkel registers en geheugen. Een scherm of toetsenbord aansturen is ingewikkeld en verschilt per toestel. Dat is het werk van het <b>besturingssysteem</b>.</p>
      <p>Je programma vraagt het om hulp met de instructie <code>ecall</code>, en zo’n vraag heet een <b>system call</b>. Wat je wil, zet je vooraf in afgesproken registers. Op Linux komt het nummer van de dienst in <code>a7</code> en de argumenten in <code>a0</code> tot <code>a5</code>. Daarna staat het antwoord in <code>a0</code>. In de oefeningen gebruik je er drie.</p>
      ${tabel(['System call', 'a7', 'a0', 'a1', 'a2', 'Antwoord'], [['<b>read</b>', 63, 'file descriptor', 'adres van een buffer', 'maximum aantal bytes', 'aantal gelezen bytes'], ['<b>write</b>', 64, 'file descriptor', 'adres van de data', 'aantal bytes', 'aantal geschreven bytes'], ['<b>exit</b>', 93, 'status', '', '', 'keert niet terug']])}
      <p>Een <b>file descriptor</b> is een nummer voor een stroom van invoer of uitvoer. 0 is de standaardinvoer (het toetsenbord), 1 de standaarduitvoer (het scherm) en 2 de foutuitvoer. De system call write wil weten hoeveel bytes hij moet schrijven. Bij een C-string weet je dat niet vooraf, dus tellen we eerst.</p>`);
    stop.push(programma(root, 'Tel de tekens en toon de tekst', { uit: true, bron: '.data\ntekst: .string "Hoi!"\n.text\nmain:\n  la   a1, tekst\n  li   a2, 0            # lengte\nlus:\n  add  t0, a1, a2\n  lbu  t0, 0(t0)\n  beqz t0, toon         # 0 = einde\n  addi a2, a2, 1\n  j    lus\ntoon:\n  li   a0, 1            # standaarduitvoer\n  li   a7, 64           # write\n  ecall\n  li   a0, 0\n  li   a7, 93           # exit\n  ecall', regs: ['a0', 'a1', 'a2', 'a7', 't0'], mem: [{ naam: 'tekst', adres: 'tekst', n: 5, maat: 1, tekst: true }] }));
    tekst(root, `<p>Let nog op het verschil met getallen. Stuur je de byte 7 naar het scherm, dan verschijnt er geen 7. Je moet eerst elk cijfer omzetten naar zijn teken. Waarom bewaart een computer getallen dan niet meteen als tekst? Dat zou veel plaats kosten en het rekenen omslachtig maken.</p>
      `);
    tekst(root, `<p>Getallen als tekst bewaren kost ook plaats. Als word neemt 1 000 000 000 maar 4 bytes in, want het is kleiner dan 2³¹. Als ASCII-tekst zijn het 10 cijfers van elk 1 byte, dus <b>2,5 keer</b> meer. Bovendien is rekenen met cijfertekens veel omslachtiger.</p>
      <p>Daarmee heb je de basisinstructies gezien. Niet elke processor heeft er evenveel.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Hoeveel bytes neemt de C-string "RISC-V" in?', juist: 1, uitleg: '6 tekens en de byte 0 op het einde.', opties: [['6', 'Je vergat het NULL-teken.'], ['7'], ['24', 'Een teken is 1 byte, geen word.']] },
      { v: "t0 bevat het teken '9'. Hoe krijg je het getal 9?", juist: 1, uitleg: "'0' is 48 en '9' is 57.", opties: [['Het is al 9'], ['addi t0, t0, -48'], ['addi t0, t0, -32', 'Dat maakt een hoofdletter van een kleine letter.']] },
      { v: 'Wat gebeurt er als het NULL-teken ontbreekt?', juist: 2, uitleg: 'Niets anders duidt het einde aan. De lus leest verder tot ze toevallig een 0 vindt, of een ongeldig adres.', opties: [['De lus stopt na het laatste teken'], ['De assembler geeft altijd een fout'], ['De lus leest door in de data erachter']] },
    ]);
    kern(root, ['<b>ASCII</b>: één byte per teken. \'A\' = 65, \'a\' = 97, \'0\' = 48. Klein min groot is 32.', '<b>UTF-8</b> gebruikt 1 tot 4 bytes per teken en bevat ASCII.', 'Een <b>C-string</b> eindigt met de byte 0.', '<code>ecall</code> vraagt het besturingssysteem om hulp: nummer in <b>a7</b>, argumenten in a0–a5, antwoord in a0.']);
    return stop;
  },
});
