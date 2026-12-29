/* Module 2 · keuzes, lussen, functies en tekst */

/* Stroomschema van if-then-else: welke weg wordt genomen? */
const stroomIf = weg => {
  const p = (k, d) => `<path class="pijl ${weg === k || k === 'b' ? 'aan' : ''}" d="${d}"/>`, v = (k, x, y, w, t, o) => `<g class="${weg === k || k === 'b' ? 'aan' : ''}"><rect x="${x}" y="${y}" width="${w}" height="46" rx="5"/><text x="${x + w / 2}" y="${y + 16}">${t}</text><text class="as" x="${x + w / 2}" y="${y + 34}">${o}</text></g>`;
  return `<svg class="beeld stroom" style="max-width:460px" viewBox="0 0 440 262" role="img" aria-label="Stroomschema van if-then-else, de weg ${weg === 't' ? 'then' : 'else'} licht op">${p('b', 'M220 4V20')}${p('t', 'M130 56H95V100')}${p('e', 'M310 56H345V100')}${p('t', 'M95 150V212H130')}${p('e', 'M345 150V212H310')}<g class="aan"><path class="ruit" d="M220 20L310 56L220 92L130 56Z"/><text x="220" y="56">i == j ?</text></g><text class="as" x="110" y="44">ja</text><text class="as" x="330" y="44">nee</text>${v('t', 20, 102, 150, 'f = g + h', 'daarna: j einde')}${v('e', 270, 102, 150, 'f = g − h', 'label anders')}${v('b', 132, 190, 176, 'verder', 'label einde')}</svg>`;
};

deel(2, 'branches', 'Keuzes maken', {
  lead: 'Een rekenmachine doet altijd hetzelfde. Een computer kan <b>kiezen</b>. Dat verschil zit in één soort instructie.',
  bron: 'Les 2 · slides 2 · boek §2.7',
  bouw(root) {
    const stop = [];
    tekst(root, `<p>De processor voert instructies uit in de volgorde waarin ze staan. Een instructie is 4 bytes groot, dus na elke instructie wordt de PC 4 groter. Een <b>branch</b> kan daarvan afwijken: ze zet een ander adres in de PC. Zo sla je een stuk code over, of ga je terug.</p>
      <h2>Springen als iets waar is</h2>
      ${code('beq a0, a1, klaar    # als a0 == a1, ga naar het label klaar')}
      <p>Er zijn twee mogelijkheden. Klopt de voorwaarde, dan gaat het programma verder bij het label. Klopt ze niet, dan volgt gewoon de volgende instructie. Dit heet een <b>conditional branch</b>.</p>
      ${tabel(['Instructie', 'Springt als', 'Afkorting van'], [['<code>beq a, b, L</code>', 'a = b', 'branch if equal'], ['<code>bne a, b, L</code>', 'a ≠ b', 'branch if not equal'], ['<code>blt a, b, L</code>', 'a &lt; b', 'branch if less than'], ['<code>bge a, b, L</code>', 'a ≥ b', 'branch if greater or equal'], ['<code>bltu</code>, <code>bgeu</code>', 'a &lt; b, a ≥ b', 'hetzelfde, maar <b>unsigned</b>']])}
      <p>Twee beperkingen om te onthouden:</p>
      <ul><li>Een branch vergelijkt <b>twee registers</b>, nooit een register met een getal. Wil je met 10 vergelijken, zet 10 dan eerst in een register. Met 0 vergelijken kan wel meteen, dankzij <code>zero</code>.</li>
      <li>“Groter dan” bestaat niet. Voor a &gt; b schrijf je <code>blt b, a, L</code>.</li></ul>
      <h2>Altijd springen</h2>
      <p><code>j L</code> springt zonder voorwaarde naar L. Dat is een <b>unconditional branch</b>.</p>
      <h2>Van if-then-else naar assembly</h2>
      <p>Assembly heeft geen accolades. Je hebt enkel sprongen. De truc is om de voorwaarde <b>om te keren</b>: spring weg als ze <b>niet</b> klopt.</p>
      ${naast('if (i == j)\n    f = g + h;\nelse\n    f = g - h;', '  bne a3, a4, anders   # i != j?\n  add a0, a1, a2       # f = g + h\n  j   einde\nanders:\n  sub a0, a1, a2       # f = g - h\neinde:')}`);
    const d = demo(root, 'Welke weg wordt genomen?', '<p>i is 5. Kies j.</p>');
    wissel(d, 'j', [['5', 'j = 5'], ['8', 'j = 8']], '5', (u, j) => { const t = j === '5'; u.innerHTML = `<div class="naast"><div>${stroomIf(t ? 't' : 'e')}</div><div>${code('  bne a3, a4, anders\n  add a0, a1, a2\n  j   einde\nanders:\n  sub a0, a1, a2\neinde:', { merk: t ? [0, 1, 2, 5] : [0, 3, 4, 5] })}<p>${t ? 'i en j zijn gelijk, dus <code>bne</code> springt niet. De <code>add</code> wordt uitgevoerd. Daarna springt <code>j einde</code> over het else-deel.' : 'i en j verschillen, dus <code>bne</code> springt naar <code>anders</code>. Het then-deel wordt overgeslagen.'}</p></div></div>`; });
    tekst(root, `${kader('Vergeet de sprong over het else-deel niet', '<p>Zonder <code>j einde</code> loopt de processor na het then-deel gewoon door in het else-deel. Een label houdt niets tegen: het is enkel een naam.</p>', 'let')}`);
    uitgewerkt(root, 'De grootste van twee', 'a0 en a1 bevatten signed getallen. Zet het grootste in a0.', ['In Python: <code>if a0 &lt; a1: a0 = a1</code>. Er is geen else.', 'Keer de voorwaarde om: spring weg als a0 ≥ a1.', code('  bge a0, a1, einde\n  mv  a0, a1\neinde:'), 'Test met a0 = 3 en a1 = 9: 3 ≥ 9 is niet waar, dus mv wordt uitgevoerd en a0 wordt 9.']);
    tekst(root, `<h2>Signed of unsigned vergelijken</h2>
      <p>Optellen is voor signed en unsigned hetzelfde. <b>Vergelijken niet.</b> Neem een register met alleen enen. Signed is dat −1, dus kleiner dan 1. Unsigned is dat het grootste getal dat er bestaat. Daarom zijn er twee versies.</p>
      <h2>Twee grenzen met één branch</h2>
      <p>Voor je a[i] leest, wil je zeker zijn dat 0 ≤ i &lt; n. Dat lijken twee tests. Met een unsigned vergelijking volstaat er één:</p>
      ${code('bgeu a0, a1, fout    # springt als i >= n, en ook als i < 0')}
      <p>Is i negatief, dan is de hoogste bit 1. Unsigned gelezen is dat een enorm getal, dus zeker groter dan n.</p>
      <h2>Vergelijken zonder springen</h2>
      <p>Soms wil je het antwoord zelf bewaren. <code>slt rd, rs1, rs2</code> (set less than) zet 1 in rd als rs1 &lt; rs2, en anders 0. <code>slti</code> vergelijkt met een immediate. <code>sltu</code> en <code>sltiu</code> doen het unsigned.</p>
      <h2>Veel keuzes: switch</h2>
      <p>Een keuze uit veel gevallen kan je vertalen als een rij van if-tests. Zijn het er veel, dan is een <b>branch address table</b> sneller. Dat is een array met voor elk geval het adres van zijn code. Je laadt het juiste adres in een register en springt ernaartoe met <code>jr t0</code>. Zo is één sprong genoeg, hoeveel gevallen er ook zijn.</p>
      ${kader('Basic block', '<p>Een rij instructies zonder branch, behalve eventueel de laatste, en zonder label, behalve eventueel bij de eerste. Begin je aan een basic block, dan voer je hem dus helemaal uit. Een compiler verdeelt een programma eerst in zulke blokken.</p>')}`);
    quiz(root, 'Even controleren', [
      { v: 't0 = −1 en t1 = 1. Springt bltu t0, t1, L?', juist: 1, uitleg: 'Unsigned is −1 het grootste getal dat er is, dus niet kleiner dan 1.', opties: [['Ja', 'Dat geldt voor blt.'], ['Nee']] },
      { v: 'Je wil code uitvoeren enkel als a0 > 0. Welke branch springt over die code?', juist: 1, uitleg: 'Het omgekeerde van a0 > 0 is a0 ≤ 0, dus 0 ≥ a0.', opties: [['blt zero, a0, einde', 'Die springt net als a0 > 0.'], ['bge zero, a0, einde'], ['beq a0, zero, einde', 'Dan voer je de code ook uit voor negatieve getallen.']] },
      { v: 'i = −1 en n = 10. Springt bgeu i, n, fout?', juist: 0, uitleg: '−1 is unsigned een reusachtig getal, dus groter dan 10.', opties: [['Ja'], ['Nee']] },
      { v: 'Hoeveel basic blocks heeft de vertaling van if-then-else hierboven, zonder wat na einde komt?', juist: 1, uitleg: 'De bne alleen, dan add en j, en dan sub.', opties: [['1'], ['3'], ['5', 'Een blok kan meer dan één instructie hebben.']] },
    ]);
    kern(root, ['Een <b>branch</b> verandert de PC. Een conditional branch doet dat enkel als de voorwaarde klopt.', 'Een branch vergelijkt altijd <b>twee registers</b>.', 'Bij if: <b>keer de voorwaarde om</b> en spring over de code. Bij else: spring na het then-deel over het else-deel.', '<code>blt</code> en <code>bge</code> zijn signed, <code>bltu</code> en <code>bgeu</code> unsigned.']);
    return stop;
  },
});

deel(2, 'lussen', 'Lussen', {
  lead: 'Er bestaat geen <code>while</code> in assembly. Toch kan je alles herhalen. Je springt gewoon <b>terug</b>.',
  bron: 'Les 2 · slides 2 · boek §2.7',
  bouw(root) {
    const stop = [];
    tekst(root, `<h2>Een while uit elkaar halen</h2>
      <p>Wat doet een while precies? Ze test een voorwaarde. Klopt die, dan doet ze het werk en test ze opnieuw. Klopt ze niet, dan stopt ze. Schrijf dat uit met sprongen:</p>
      ${naast('while (i < n) {\n    i = i + 1;\n}', 'lus:\n  bge  t0, a1, klaar   # niet i < n?\n  addi t0, t0, 1       # het werk\n  j    lus             # test opnieuw\nklaar:')}
      <p>Je herkent de regel van bij de if: de voorwaarde staat omgekeerd. Nieuw is enkel de sprong <b>terug</b> naar het begin. Een <code>for</code> is een while met een beginwaarde ervoor en een verhoging op het einde.</p>
      <h2>Voorbeeld: tel de positieve getallen op</h2>
      ${code('som = 0\nfor i in range(n):\n    if a[i] > 0:\n        som = som + a[i]', { titel: 'Python' })}
      <p>Hier zit een if in een lus. Kies eerst de registers: a0 = begin van de array, a1 = n, t0 = i, t1 = som en t2 = hulpregister.</p>`);
    stop.push(programma(root, 'Voer de lus uit', { bron: '.data\narr: .word 5, -3, 8, -1\n.text\nmain:\n  la   a0, arr\n  li   a1, 4            # n\n  li   t0, 0            # i\n  li   t1, 0            # som\nlus:\n  bge  t0, a1, einde    # i >= n?\n  slli t2, t0, 2\n  add  t2, a0, t2\n  lw   t2, 0(t2)        # a[i]\n  blez t2, verder       # niet positief\n  add  t1, t1, t2\nverder:\n  addi t0, t0, 1\n  j    lus\neinde:\n  mv   a0, t1', regs: ['a0', 'a1', 't0', 't1', 't2'], mem: [{ naam: 'arr', adres: 'arr', n: 4 }] }, 'Let op wat er gebeurt bij −3: de <code>add</code> wordt overgeslagen, maar i gaat wel omhoog.'));
    tekst(root, `<h2>Zonder index: een pointer die opschuift</h2>
      <p>Bij elke ronde bereken je hierboven opnieuw i · 4 + begin. Dat kan korter. Houd in een register het <b>adres</b> van het huidige element bij. Zo’n adres in een register heet een <b>pointer</b>. Tel er elke ronde 4 bij op. Stoppen doe je als de pointer net voorbij de array staat.</p>`);
    stop.push(programma(root, 'Verdubbel elk element', { bron: '.data\narr: .word 1, 2, 3\n.text\nmain:\n  la   t0, arr          # pointer naar a[0]\n  addi t1, t0, 12       # net voorbij het einde\nlus:\n  beq  t0, t1, klaar\n  lw   t2, 0(t0)\n  slli t2, t2, 1\n  sw   t2, 0(t0)\n  addi t0, t0, 4        # volgende element\n  j    lus\nklaar:', regs: ['t0', 't1', 't2'], mem: [{ naam: 'arr', adres: 'arr', n: 3 }] }, 'Er is geen teller i. De pointer in t0 doet dat werk.'));
    tekst(root, `${tabel(['', 'Met index i', 'Met pointer'], [['Adres berekenen', 'elke ronde <code>slli</code> en <code>add</code>', 'niet nodig'], ['Naar het volgende element', '<code>addi i, i, 1</code>', '<code>addi p, p, 4</code>'], ['Stoppen als', 'i = n', 'p = begin + n · 4']])}
      <p>Beide zijn juist. Meng ze niet: een index gaat met 1 omhoog, een pointer met de grootte van een element.</p>`);
    uitgewerkt(root, 'Zoek het eerste verschil', 'Vertaal: <code>while (a[i] == k) i = i + 1;</code>. Het beginadres staat in a0, k in a1 en i in t0.', ['Voor de test heb je a[i] nodig. Bereken dus eerst het adres en laad het element. Dat hoort <b>binnen</b> de lus, want i verandert.', 'Test omgekeerd: spring weg als a[i] ≠ k.', code('lus:\n  slli t1, t0, 2\n  add  t1, a0, t1\n  lw   t1, 0(t1)        # a[i]\n  bne  t1, a1, klaar\n  addi t0, t0, 1\n  j    lus\nklaar:'), 'Na afloop bevat t0 de index van het eerste element dat verschilt van k.']);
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
    tekst(root, `<p>Schrijf niet meteen assembly. Los het probleem eerst op in een taal die je kent, en vertaal dan regel per regel. We doen het met de opgave uit de les, maar iets korter:</p>
      ${kader('Opgave', '<p>Bereken de eerste 6 Fibonacci-getallen en zet ze als words in een array. Zet het adres van die array in a0. Elk Fibonacci-getal is de som van de twee vorige: 1, 1, 2, 3, 5, 8.</p>')}
      <h2>Stap 1: schrijf het in eenvoudig Python</h2>
      <p>In Python zou je dit kunnen schrijven:</p>
      ${code('result[i] = result[i-1] + result[i-2]')}
      <p>Eén regel, maar in assembly zijn dat twee loads, een optelling, een store en drie adresberekeningen. Schrijf daarom een versie met zo eenvoudig mogelijke toekenningen. Houd de twee laatste getallen bij in gewone variabelen:</p>
      ${code('f0 = 1\nf1 = 1\nresult[0] = f0\nresult[1] = f1\ncount = 2\nwhile count < 6:\n    next = f0 + f1\n    result[count] = next\n    f0 = f1\n    f1 = next\n    count = count + 1', { titel: 'Python' })}
      <h2>Stap 2: geef elke variabele een register</h2>
      ${tabel(['Variabele', 'result (adres)', 'f0', 'f1', 'count', 'de grens 6', 'next', 'hulp'], [['<b>Register</b>', 'a0', 't0', 't1', 't2', 't3', 't4', 't5']])}
      <p>De grens 6 krijgt ook een register, want een branch vergelijkt geen constanten.</p>
      <h2>Stap 3: reserveer geheugen</h2>
      <p>6 words van 4 bytes zijn 24 bytes: <code>result: .zero 24</code>. Zet het adres in a0 met <code>la</code>. Vergeet je dat, dan leest de test van een ongeldig adres.</p>
      <h2>Stap 4: vertaal regel per regel</h2>
      ${tabel(['Python', 'Assembly', 'Waarom?'], [
        ['<code>f0 = 1</code>', '<code>li t0, 1</code>', 'een constante in een register'],
        ['<code>result[1] = f1</code>', '<code>sw t1, 4(a0)</code>', 'vaste index, dus vaste offset 1 · 4'],
        ['<code>while count &lt; 6</code>', '<code>bge t2, t3, klaar</code>', 'omgekeerde voorwaarde'],
        ['<code>next = f0 + f1</code>', '<code>add t4, t0, t1</code>', 'één bewerking, één instructie'],
        ['<code>result[count] = next</code>', '<code>slli</code>, <code>add</code>, <code>sw</code>', 'de index staat in een register'],
        ['<code>f0 = f1</code>', '<code>mv t0, t1</code>', 'kopiëren'],
        ['einde van de while', '<code>j lus</code>', 'terug naar de test']])}`);
    const stop = programma(root, 'Het volledige programma', { bron: '.data\nresult: .zero 24\n.text\nmain:\n  la   a0, result\n  li   t0, 1           # f0\n  li   t1, 1           # f1\n  sw   t0, 0(a0)\n  sw   t1, 4(a0)\n  li   t2, 2           # count\n  li   t3, 6           # grens\nlus:\n  bge  t2, t3, klaar\n  add  t4, t0, t1      # next\n  slli t5, t2, 2       # count * 4\n  add  t5, a0, t5      # adres\n  sw   t4, 0(t5)\n  mv   t0, t1\n  mv   t1, t4\n  addi t2, t2, 1\n  j    lus\nklaar:', regs: ['a0', 't0', 't1', 't2', 't3', 't4', 't5'], mem: [{ naam: 'result', adres: 'result', n: 6 }] });
    tekst(root, `<h2>Stap 5: test, en zoek fouten</h2>
      <p>Werkt het niet, voer het programma dan stap voor stap uit in de debugger en kijk na elke instructie naar de registers. Zoek de <b>eerste</b> stap waar iets anders gebeurt dan je verwacht.</p>
      ${tabel(['Wat zie je?', 'Vaak de oorzaak'], [['een fout over een ongeldig adres', 'het adres staat niet in het register, of je gebruikte een inhoud als adres'], ['de array blijft 0', 'je vergat de store'], ['getallen staan door elkaar of half overschreven', 'je telde 1 op in plaats van 4, of je vergat <code>slli</code>'], ['het programma stopt niet', 'de teller verandert niet, of het label staat te hoog'], ['het laatste element ontbreekt', 'de voorwaarde is één te streng']])}
      <p>Je kan je eigen code uitproberen in de <a href="#sim-riscv">RISC-V-simulator</a>.</p>
      <p>Komt dit altijd goed, ook met heel veel variabelen? Ja. Module 3 toont een vaste methode om elk C-programma te vertalen. Dat is wat een compiler doet.</p>`);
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
    tekst(root, `<h2>Zes stappen</h2>
      <p>Het boek vergelijkt een functie met een spion. Hij krijgt een opdracht mee, vertrekt, verzamelt wat hij nodig heeft, doet zijn werk, wist zijn sporen en keert terug. Een functieoproep verloopt net zo:</p>
      <ol><li>De oproeper (<b>caller</b>) zet de argumenten klaar in <code>a0</code> tot <code>a7</code>.</li><li>De caller springt naar de functie.</li><li>De functie (<b>callee</b>) maakt plaats voor wat ze nodig heeft.</li><li>Ze doet haar werk.</li><li>Ze zet het resultaat in <code>a0</code>.</li><li>Ze springt terug naar de caller.</li></ol>
      <h2>Springen en onthouden</h2>
      <p>Een gewone sprong volstaat niet voor stap 2, want de functie moet kunnen terugkeren. Daarom onthoudt RISC-V bij de sprong waar je vandaan komt:</p>
      ${tabel(['Instructie', 'Wat doet ze?', 'Gebruik'], [['<code>jal rd, L</code> (jump <b>and link</b>)', 'zet PC + 4 in rd, en springt naar L', '<code>jal ra, f</code> roept f op'], ['<code>jalr rd, offset(rs1)</code> (jump and link <b>register</b>)', 'zet PC + 4 in rd, en springt naar het adres rs1 + offset', '<code>jalr zero, 0(ra)</code> keert terug']])}
      <p>PC + 4 is het adres van de instructie <b>na</b> de sprong. Dat is het <b>return address</b>. Heb je het niet nodig, neem dan <code>zero</code> als rd. Zo is <code>j L</code> eigenlijk <code>jal zero, L</code>. En <code>ret</code> is de korte vorm van <code>jalr zero, 0(ra)</code>.</p>`);
    stop.push(programma(root, 'Twee keer dezelfde functie', { bron: 'main:\n  li   a0, 5\n  jal  ra, dubbel     # dubbel(5)\n  jal  ra, dubbel     # nog eens\n  j    einde\ndubbel:\n  add  a0, a0, a0\n  ret                 # naar het adres in ra\neinde:', regs: ['ra', 'a0'] }, 'Volg <code>ra</code>. Bij de tweede oproep staat er een ander adres in, dus de functie keert naar een andere plaats terug.'));
    tekst(root, `<h2>Wie ruimt op?</h2>
      <p>Er zijn maar 32 registers, en iedereen gebruikt dezelfde. Wat als de functie een register overschrijft waarin jij nog iets had staan? Daarover is een afspraak gemaakt:</p>
      ${tabel(['Registers', 'Na een oproep', 'Dus'], [['<code>t0</code>–<code>t6</code>, <code>a0</code>–<code>a7</code>, <code>ra</code>', 'mogen veranderd zijn', 'heb je ze nog nodig, dan bewaar je ze zelf vóór de oproep'], ['<code>s0</code>–<code>s11</code>, <code>sp</code>', 'zijn <b>ongewijzigd</b>', 'een functie die ze gebruikt, zet de oude waarde terug voor ze terugkeert']])}
      <p>In deze eerste oefeningen gebruik je best enkel t- en a-registers. Dan hoef je niets te bewaren.</p>
      <h2>Waar bewaar je een register? Op de stack</h2>
      <p>Denk aan een stapel borden. Je legt een bord bovenop, en neemt later het bovenste bord eerst weg. De <b>stack</b> is zo’n stapel in het geheugen. <code>sp</code> (stack pointer) wijst naar de top. Er is één eigenaardigheid: de stack groeit naar <b>lagere</b> adressen.</p>
      <ul><li><b>Push</b>: maak sp kleiner, en bewaar daar een waarde.</li><li><b>Pop</b>: laad de waarde terug, en maak sp weer groter.</li></ul>
      <p>Deze functie berekent (g + h) − (i + j) en gebruikt daarvoor s1. Ze moet de oude s1 dus bewaren:</p>`);
    stop.push(programma(root, 'Een register bewaren op de stack', { bron: 'main:\n  li   s1, 99         # belangrijk voor de caller\n  li   a0, 8\n  li   a1, 7\n  li   a2, 4\n  li   a3, 1\n  jal  ra, f\n  j    einde\nf:\n  addi sp, sp, -16    # maak plaats\n  sd   s1, 0(sp)      # bewaar de oude s1\n  add  s1, a0, a1     # g + h\n  add  t0, a2, a3     # i + j\n  sub  a0, s1, t0     # resultaat\n  ld   s1, 0(sp)      # zet s1 terug\n  addi sp, sp, 16     # geef de plaats vrij\n  ret\neinde:', regs: ['ra', 'sp', 's1', 'a0', 't0'], mem: [{ naam: 'Stack', adres: T - 16, n: 2, maat: 8, stapel: true, omlaag: true }] }, 'Kijk op het einde naar <code>s1</code>: de caller vindt zijn 99 terug.'));
    tekst(root, `<p>Je hebt maar 8 bytes nodig, maar er worden er 16 gereserveerd. RISC-V-software houdt sp altijd op een veelvoud van 16.</p>
      <h2>Een functie die een functie oproept</h2>
      <p>Roept f zelf g op met <code>jal ra, g</code>, dan wordt ra overschreven. Daarna weet f niet meer waar ze naartoe terug moet. Een functie die zelf functies oproept, bewaart <code>ra</code> dus eerst op de stack. Een functie die er geen oproept, heet een <b>leaf procedure</b>. Die hoeft dat niet.</p>
      <p>Dat is ook de reden waarom <b>recursie</b> werkt: elke oproep heeft zijn eigen stuk stack, met een eigen argument en een eigen return address. Dat stuk heet een <b>stack frame</b>.</p>
      <h2>Wat staat waar in het geheugen?</h2>
      ${tabel(['Van hoog naar laag adres', 'Inhoud'], [['<b>Stack</b>', 'bewaarde registers en lokale variabelen; groeit naar beneden'], ['vrije ruimte', ''], ['<b>Heap</b> (dynamic data)', 'data die je tijdens de uitvoering aanvraagt, zoals met <code>malloc</code> in C; groeit naar boven'], ['<b>Static data</b>', 'constanten en variabelen die altijd blijven bestaan'], ['<b>Text</b>', 'de instructies van het programma']])}
      <p>Stack en heap groeien naar elkaar toe. Zo delen ze de vrije ruimte, wie er ook het meest nodig heeft.</p>
      <p>Module 3 werkt dit verder uit: <a href="#m3-calling">Calling conventions</a>, en <a href="#m3-frames">Stack frames</a> met recursie en de frame pointer.</p>`);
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
  lead: 'Alles is een getal. Hoe komt er dan <b>“Hoi!”</b> op je scherm?',
  bron: 'Les 2 · slides 2 · boek §2.9',
  bouw(root) {
    const stop = [];
    tekst(root, `<p>Daar zijn twee dingen voor nodig: een afspraak over welk getal welk teken is, en een manier om die getallen naar het scherm te sturen.</p>
      <h2>Tekens zijn getallen</h2>
      <p>De <b>ASCII</b>-tabel geeft 128 tekens een nummer. Dat past in 7 bits, dus zeker in een byte. De nummers 0 tot 31 zijn onzichtbare tekens, zoals een nieuwe regel (10) en een tab (9). De rest zie je hier. Neem het eerste cijfer uit de rij en het tweede uit de kolom: <b>A</b> is 0x41.</p>
      ${tabel(['', ...Array.from({ length: 16 }, (_, i) => i.toString(16).toUpperCase())], [2, 3, 4, 5, 6, 7].map(r => [`<b>${r}</b>`, ...Array.from({ length: 16 }, (_, k) => { const c = r * 16 + k; return c === 127 ? '' : c === 32 ? '<span class="zacht">␣</span>' : veiligTekst(String.fromCharCode(c)); })]), { cls: 'regs ascii' })}
      <p>Je hoeft de tabel niet te kennen. Onthoud wel hoe ze is opgebouwd:</p>
      <ul><li>Letters staan in alfabetische volgorde. 'A' is 65, dus 'C' is 67. Woorden sorteren is dus getallen vergelijken.</li>
      <li>Een kleine letter is precies <b>32 meer</b> dan de hoofdletter: 'a' is 97. In bits verschilt enkel bit 5: ${`<code>${perVier(tweeB(65, 8))}</code>`} en ${`<code>${perVier(tweeB(97, 8))}</code>`}.</li>
      <li>Het teken '7' is 55, niet 7. Trek 48 af om van een cijferteken naar zijn waarde te gaan.</li></ul>
      <p>ASCII is gemaakt voor Engels: er is geen é en geen emoji. <b>Unicode</b> geeft meer dan 100 000 tekens uit alle talen een nummer. De codering <b>UTF-8</b> gebruikt 1 tot 4 bytes per teken. De eerste 128 zijn dezelfde als in ASCII, dus ASCII-tekst is ook geldige UTF-8. Java gebruikt standaard 16 bits per teken. Zulke tekens laad je met <code>lhu</code>.</p>
      <h2>Van teken naar tekst</h2>
      <p>Een <b>string</b> is een array van tekens. Maar hoe lang is hij? Een lezer moet weten waar hij stopt. Er zijn drie oplossingen:</p>
      <ol><li>Zet de lengte vooraan. Zo doet Java het.</li><li>Houd de lengte bij in een aparte variabele.</li><li>Zet op het einde een speciaal teken. Zo doet <b>C</b> het, met de byte 0: het <b>NULL-teken</b>.</li></ol>
      ${strook([["'H'", 2, '', '0x48'], ["'o'", 2, '', '0x6F'], ["'i'", 2, '', '0x69'], ['0', 2, 'leeg', 'einde']], { U: 34, adres: a => `+${a / 2}`, aria: 'De string Hoi met een nulbyte op het einde' })}
      <p>“Hoi” neemt in C dus 4 bytes in. De lengte opvragen gaat in Java meteen. In C moet je alle tekens tellen tot je 0 vindt.</p>
      ${kader('Verwar het teken 0 niet met het getal 0', "<p>Het teken '0' is de byte 48. Het NULL-teken is de byte 0.</p>", 'let')}
      <h2>Een string overlopen</h2>
      <p>Dit programma maakt hoofdletters. Loop over de bytes tot je 0 vindt. Ligt het teken tussen 'a' en 'z', trek er dan 32 van af. Een teken is 1 byte, dus de pointer gaat met <b>1</b> omhoog.</p>`);
    stop.push(programma(root, 'Maak hoofdletters', { max: 80, bron: ".data\ntekst: .string \"Hoi!\"\n.text\nmain:\n  la   a0, tekst\n  li   t1, 97          # 'a'\n  li   t2, 122         # 'z'\nlus:\n  lbu  t0, 0(a0)\n  beqz t0, klaar       # NULL-teken\n  blt  t0, t1, verder  # voor 'a'\n  bgt  t0, t2, verder  # na 'z'\n  addi t0, t0, -32\n  sb   t0, 0(a0)\nverder:\n  addi a0, a0, 1\n  j    lus\nklaar:", regs: ['a0', 't0', 't1', 't2'], mem: [{ naam: 'tekst', adres: 'tekst', n: 5, maat: 1, tekst: true }] }));
    tekst(root, `<h2>Hulp vragen met ecall</h2>
      <p>De instructies die je kent, veranderen enkel registers en geheugen. Een scherm of toetsenbord aansturen is ingewikkeld en verschilt per toestel. Dat is het werk van het <b>besturingssysteem</b>. Jouw programma vraagt het om hulp met de instructie <code>ecall</code>. Zo’n vraag heet een <b>system call</b>.</p>
      <p>Hoe weet het besturingssysteem wat je wil? Je zet het klaar in afgesproken registers. Op Linux:</p>
      <ul><li><code>a7</code>: het nummer van de dienst;</li><li><code>a0</code> tot <code>a5</code>: de argumenten;</li><li>het antwoord komt terug in <code>a0</code>.</li></ul>
      ${tabel(['System call', 'a7', 'a0', 'a1', 'a2', 'Antwoord'], [['<b>read</b>', 63, 'file descriptor', 'adres van een buffer', 'maximum aantal bytes', 'aantal gelezen bytes'], ['<b>write</b>', 64, 'file descriptor', 'adres van de data', 'aantal bytes', 'aantal geschreven bytes'], ['<b>exit</b>', 93, 'status', '', '', 'keert niet terug']])}
      <p>Een <b>file descriptor</b> is een nummer voor een stroom van invoer of uitvoer: 0 is standaardinvoer (toetsenbord), 1 standaarduitvoer (scherm) en 2 de foutuitvoer.</p>
      <p>write wil een aantal bytes. Van een C-string ken je dat niet, dus tellen we eerst:</p>`);
    stop.push(programma(root, 'Tel de tekens en toon de tekst', { uit: true, bron: '.data\ntekst: .string "Hoi!"\n.text\nmain:\n  la   a1, tekst\n  li   a2, 0            # lengte\nlus:\n  add  t0, a1, a2\n  lbu  t0, 0(t0)\n  beqz t0, toon         # 0 = einde\n  addi a2, a2, 1\n  j    lus\ntoon:\n  li   a0, 1            # standaarduitvoer\n  li   a7, 64           # write\n  ecall\n  li   a0, 0\n  li   a7, 93           # exit\n  ecall', regs: ['a0', 'a1', 'a2', 'a7', 't0'], mem: [{ naam: 'tekst', adres: 'tekst', n: 5, maat: 1, tekst: true }] }));
    tekst(root, `<h2>Een getal tonen is niet hetzelfde als het sturen</h2>
      <p>Stuur je de byte 7 naar het scherm, dan zie je geen 7. Je moet eerst elk cijfer omzetten naar zijn teken. Waarom bewaart een computer getallen dan niet gewoon als tekst?</p>`);
    uitgewerkt(root, 'Een miljard als getal of als tekst', 'Hoeveel bytes neemt 1 000 000 000 in als word, en hoeveel als ASCII-cijfers?', ['Als word: 4 bytes, want 1 000 000 000 is kleiner dan 2³¹.', 'Als tekst: 10 cijfers van elk 1 byte, dus 10 bytes.', 'Dat is 10 / 4 = <b>2,5 keer</b> meer plaats. Bovendien is rekenen met cijfertekens veel omslachtiger.']);
    quiz(root, 'Even controleren', [
      { v: 'Hoeveel bytes neemt de C-string "RISC-V" in?', juist: 1, uitleg: '6 tekens en de byte 0 op het einde.', opties: [['6', 'Je vergat het NULL-teken.'], ['7'], ['24', 'Een teken is 1 byte, geen word.']] },
      { v: "t0 bevat het teken '9'. Hoe krijg je het getal 9?", juist: 1, uitleg: "'0' is 48 en '9' is 57.", opties: [['Het is al 9'], ['addi t0, t0, -48'], ['addi t0, t0, -32', 'Dat maakt een hoofdletter van een kleine letter.']] },
      { v: 'Wat gebeurt er als het NULL-teken ontbreekt?', juist: 2, uitleg: 'Niets anders duidt het einde aan. De lus leest verder tot ze toevallig een 0 vindt, of een ongeldig adres.', opties: [['De lus stopt na het laatste teken'], ['De assembler geeft altijd een fout'], ['De lus leest door in de data erachter']] },
    ]);
    kern(root, ['<b>ASCII</b>: één byte per teken. \'A\' = 65, \'a\' = 97, \'0\' = 48. Klein min groot is 32.', '<b>UTF-8</b> gebruikt 1 tot 4 bytes per teken en bevat ASCII.', 'Een <b>C-string</b> eindigt met de byte 0.', '<code>ecall</code> vraagt het besturingssysteem om hulp: nummer in <b>a7</b>, argumenten in a0–a5, antwoord in a0.']);
    return stop;
  },
});
