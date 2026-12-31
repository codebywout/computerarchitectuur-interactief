/* Module 2 · keuzes, lussen, functies en tekst */
const stroomIf = () => {
  const v = (x, y, w, t, o) => `<g><rect x="${x}" y="${y}" width="${w}" height="46" rx="5"/><text x="${x + w / 2}" y="${y + 16}">${t}</text><text class="as" x="${x + w / 2}" y="${y + 34}">${o}</text></g>`;
  return `<svg class="beeld stroom" style="max-width:400px" viewBox="0 0 440 240" role="img" aria-label="Stroomschema van if-then-else">${['M220 4V20', 'M130 56H95V100', 'M310 56H345V100', 'M95 150V212H130', 'M345 150V212H310'].map(d => `<path class="pijl" d="${d}"/>`).join('')}<g><path class="ruit" d="M220 20L310 56L220 92L130 56Z"/><text x="220" y="56">i == j ?</text></g><text class="as" x="110" y="44">ja</text><text class="as" x="330" y="44">nee</text>${v(20, 102, 150, 'f = g + h', 'daarna: j einde')}${v(270, 102, 150, 'f = g − h', 'label anders')}${v(132, 190, 176, 'verder', 'label einde')}</svg>`;
};

deel(2, 'branches', 'Keuzes maken', {
  lead: 'Tot nu toe voerde een programma al zijn instructies een voor een uit. Wil je iets enkel in bepaalde gevallen doen, zoals met <code>if</code> in Python, dan moet het programma instructies kunnen overslaan.',
  bron: 'Opnames 02 Les 2, 44:37–48:09 en 1:17:00–1:19:32, en 02 Les 3, 41:16–43:20 · slides 2, p. 16, 29–30 en 41 · boek §2.7 en §2.20',
  bouw(root) {
    tekst(root, `<p>De processor voert altijd de instructie uit waarvan het adres in de program counter staat. Elke instructie is 4 bytes groot, dus na een gewone instructie gaat de PC 4 vooruit. Zo loopt een programma van boven naar beneden.</p>
      <p>Om daarvan af te wijken, moet er een ander adres in de PC komen. Dat doet een <b>branch</b>. De eenvoudigste springt als twee registers gelijk zijn.</p>
      ${code('beq a0, a1, klaar    # als a0 == a1, ga naar klaar')}
      <p><code>klaar</code> is een label. In <code>.data</code> gaf een label een naam aan een plaats met data, hier aan een instructie. Je schrijft het ervoor, met een dubbele punt. De assembler zoekt zelf uit waar het ligt.</p>
      <p>Zijn a0 en a1 gelijk, dan komt het adres van <code>klaar</code> in de PC. Zijn ze verschillend, dan gaat de PC gewoon 4 vooruit. Omdat de sprong van een voorwaarde afhangt, heet dit een <b>conditional branch</b>.</p>
      <p>Neem dit stukje programma. Links staat het adres van elke instructie, telkens 4 verder dan het vorige. Het label <code>klaar</code> krijgt geen eigen adres, want het is enkel een naam voor 0x1000c.</p>
      ${tabel(['Adres', 'Instructie'], [['0x10000', '<code>beq a0, a1, klaar</code>'], ['0x10004', '<code>addi a2, a2, 1</code>'], ['0x10008', '<code>addi a2, a2, 1</code>'], ['', '<code>klaar:</code>'], ['0x1000c', '<code>addi a2, a2, 10</code>']])}
      <p>Stel dat a0 en a1 allebei 4 zijn, en dat a2 op 0 begint. De voorwaarde klopt, dus de branch zet 0x1000c in de PC. De twee instructies ertussen worden nooit uitgevoerd, en a2 eindigt op 10. In de tabel is de PC het adres van de instructie die op dat moment wordt uitgevoerd.</p>
      ${tabel(['PC', 'Instructie', 'Wat gebeurt er?'], [['0x10000', '<code>beq a0, a1, klaar</code>', '4 = 4, dus <b>spring</b> naar 0x1000c'], ['0x1000c', '<code>addi a2, a2, 10</code>', 'a2 wordt 10']])}
      <p>Is a1 gelijk aan 5, dan klopt de voorwaarde niet. De PC gaat telkens 4 vooruit, alle instructies worden uitgevoerd en a2 eindigt op 12.</p>
      ${tabel(['PC', 'Instructie', 'Wat gebeurt er?'], [['0x10000', '<code>beq a0, a1, klaar</code>', '4 ≠ 5, dus <b>ga verder</b>'], ['0x10004', '<code>addi a2, a2, 1</code>', 'a2 wordt 1'], ['0x10008', '<code>addi a2, a2, 1</code>', 'a2 wordt 2'], ['0x1000c', '<code>addi a2, a2, 10</code>', 'a2 wordt 12']])}
      <h2>De zes voorwaarden</h2>
      ${tabel(['Instructie', 'Springt als', 'Afkorting van'], [['<code>beq a, b, L</code>', 'a = b', 'branch if equal'], ['<code>bne a, b, L</code>', 'a ≠ b', 'branch if not equal'], ['<code>blt a, b, L</code>', 'a &lt; b', 'branch if less than'], ['<code>bge a, b, L</code>', 'a ≥ b', 'branch if greater or equal'], ['<code>bltu a, b, L</code>', 'a &lt; b, unsigned', 'branch if less than, unsigned'], ['<code>bgeu a, b, L</code>', 'a ≥ b, unsigned', 'branch if greater or equal, unsigned']])}
      <p>‘Groter dan’ ontbreekt, omdat a &gt; b hetzelfde is als b &lt; a. Je wisselt gewoon de registers om.</p>
      <p>Een branch vergelijkt altijd <b>twee registers</b>, nooit een register met een constante. Wil je met 10 vergelijken, dan zet je die eerst in een register met <code>li t0, 10</code>. Voor 0 hoeft dat niet, want daar is <code>zero</code> voor.</p>
      <h2>Een if schrijven</h2>
      <p>Assembly kent geen ingesprongen blokken zoals Python. Alle instructies staan onder elkaar, en je kan enkel stukken overslaan. Stel dat het grootste van a0 en a1 in a0 moet komen.</p>
      ${naast('if a0 < a1:\n    a0 = a1', '  bge a0, a1, einde\n  mv  a0, a1\neinde:', 'Python')}
      <p>In Python staat er ‘kleiner dan’, in assembly ‘groter of gelijk’. In Python zegt de voorwaarde namelijk wanneer je de code uitvoert, bij een branch wanneer je ze <b>overslaat</b>. Je keert de voorwaarde dus om. Met a0 = 3 en a1 = 9 is 3 ≥ 9 niet waar, dus <code>mv</code> wordt uitgevoerd en a0 wordt 9. Met a0 = 9 en a1 = 3 springt de branch, en a0 blijft 9.</p>
      <h2>Met een else erbij</h2>
      <p>Bij een else zijn er twee stukken code, en telkens moet je er één overslaan. Zet f, g en h in a0, a1 en a2, en i en j in a3 en a4.</p>
      ${naast('if i == j:\n    f = g + h\nelse:\n    f = g - h', '  bne a3, a4, anders   # i != j?\n  add a0, a1, a2       # f = g + h\n  j   einde\nanders:\n  sub a0, a1, a2       # f = g - h\neinde:', 'Python')}
      <p>De <code>bne</code> slaat het eerste stuk over als i en j verschillen. Na het eerste stuk moet je nog voorbij het tweede, en dat doet <code>j einde</code> (jump). Die springt altijd, en heet daarom een <b>unconditional branch</b>. Vergeet je ze, dan loopt de processor gewoon door in het else-deel. Een label houdt hem niet tegen, want het is enkel een naam.</p>
      ${stroomIf()}
      <p>Met g = 7, h = 3 en i = j = 5 neemt de processor de linkse weg en wordt f gelijk aan 10.</p>
      ${tabel(['Instructie', 'Wat gebeurt er?'], [['<code>bne a3, a4, anders</code>', '5 = 5, dus ga verder'], ['<code>add a0, a1, a2</code>', 'f wordt 7 + 3 = 10'], ['<code>j einde</code>', 'spring over het else-deel']])}
      <p>Met i = 5 en j = 6 neemt hij de rechtse weg en wordt f gelijk aan 4.</p>
      ${tabel(['Instructie', 'Wat gebeurt er?'], [['<code>bne a3, a4, anders</code>', '5 ≠ 6, dus spring naar <code>anders</code>'], ['<code>sub a0, a1, a2</code>', 'f wordt 7 − 3 = 4']])}
      <h2>Signed of unsigned vergelijken</h2>
      <p>Voor optellen is er maar één <code>add</code>, omdat de bits van de som dezelfde zijn voor signed en unsigned. Bij vergelijken hangt het antwoord wel af van hoe je de bits leest. Stel dat a0 vol enen staat en a1 gelijk is aan 1. Signed is a0 dan −1, dus kleiner dan a1, en <code>blt a0, a1, L</code> springt. Unsigned is a0 het grootste getal dat er bestaat, en <code>bltu a0, a1, L</code> springt niet.</p>
      ${extra(`<p>Van dat verschil kan je gebruikmaken. Voor je a[i] leest in een array van n elementen, wil je weten of 0 ≤ i &lt; n. Dat zijn twee tests, maar met i in a0 en n in a1 volstaat er één.</p>
      ${code('bgeu a0, a1, fout    # springt als i >= n, en ook als i < 0')}
      <p>Een negatieve i heeft een 1 als hoogste bit. Unsigned gelezen is dat een enorm getal, zeker groter dan n.</p>`)}
      <h2>Het antwoord bewaren</h2>
      <p>Soms wil je het antwoord van een vergelijking niet gebruiken om te springen, maar om mee te rekenen. <code>slt rd, rs1, rs2</code> (set less than) zet 1 in rd als rs1 &lt; rs2, en anders 0. Zo tel je zonder sprong hoe vaak iets voorkomt.</p>
      ${code('slt t0, a0, a1    # t0 = 1 als a0 < a1, anders 0\nadd t1, t1, t0    # tel het erbij')}
      <p>Met <code>slti</code> vergelijk je met een constante, zoals in <code>slti t0, a0, 10</code>. <code>sltu</code> en <code>sltiu</code> doen hetzelfde, maar dan unsigned.</p>
      ${extra(`<h2>Veel gevallen, en basic blocks</h2>
      <p>Moet je kiezen uit honderd gevallen, dan doe je met een rij if-tests soms honderd vergelijkingen. Sneller is een <b>branch address table</b>, een array met voor elk geval het adres van zijn code. Je laadt het juiste adres in een register en springt ernaartoe met <code>jr t0</code> (jump register).</p>
      <p>Een compiler verdeelt een programma in <b>basic blocks</b>. Dat zijn rijen instructies die altijd in hun geheel worden uitgevoerd. Er mag dus enkel op het einde een branch staan, en enkel aan het begin een label. De if-else hierboven heeft er drie: de <code>bne</code>, dan <code>add</code> met <code>j</code>, en ten slotte <code>sub</code>. Je herkent ze in het schema als de ruit en de twee vakken eronder.</p>`)}
      <p>Tot nu sprongen we altijd vooruit. Spring je terug, dan voer je dezelfde code nog eens uit.</p>`);
    kern(root, ['Een <b>branch</b> zet een ander adres in de PC, een conditional branch enkel als de voorwaarde klopt.', 'Een branch vergelijkt altijd twee registers.', 'Bij een if <b>keer je de voorwaarde om</b> en spring je over de code. Bij een else spring je na het eerste deel over het tweede.', '<code>blt</code>, <code>bge</code> en <code>slt</code> zijn signed, <code>bltu</code>, <code>bgeu</code> en <code>sltu</code> unsigned.', `Een <b>basic block</b> wordt altijd in zijn geheel uitgevoerd. ${NIET}`]);
  },
});

deel(2, 'lussen', 'Lussen', {
  lead: 'Assembly heeft geen <code>while</code> en geen <code>for</code>. Toch kan je code herhalen, door aan het einde terug te springen naar het begin.',
  bron: 'Opname 02 Les 2, 48:09–58:14 · slides 2, p. 30–31 · boek §2.7',
  bouw(root) {
    const T = '  li   t0, 0           # i = 0\n  li   t1, 5           # de grens\nlus:\n  bge  t0, t1, klaar   # stop als i >= 5\n  addi t0, t0, 1       # het werk\n  j    lus             # terug naar de test\nklaar:';
    const S = '.data\narr: .word 5, -3, 8, -1\n.text\nmain:\n  la   a0, arr          # begin van de array\n  li   a1, 4            # n\n  li   t0, 0            # i = 0\n  li   t1, 0            # som = 0\nlus:\n  bge  t0, a1, einde    # stop als i >= n\n  slli t2, t0, 2\n  add  t2, a0, t2       # adres van a[i]\n  lw   t2, 0(t2)        # a[i]\n  bge  zero, t2, verder # sla over als a[i] <= 0\n  add  t1, t1, t2       # som = som + a[i]\nverder:\n  addi t0, t0, 1        # i = i + 1\n  j    lus\neinde:';
    const D = '.data\narr: .word 1, 2, 3\n.text\nmain:\n  la   t0, arr          # p = adres van a[0]\n  addi t1, t0, 12       # net voorbij het einde\nlus:\n  beq  t0, t1, klaar\n  lw   t2, 0(t0)\n  add  t2, t2, t2       # verdubbel\n  sw   t2, 0(t0)\n  addi t0, t0, 4        # volgende element\n  j    lus\nklaar:';
    tekst(root, `<p>Een while-lus test een voorwaarde, doet het werk als die klopt en test daarna opnieuw. Schrijf je dat uit met sprongen, dan heb je een test die wegspringt, het werk en een sprong terug.</p>
      ${naast('i = 0\nwhile i < 5:\n    i = i + 1', T, 'Python')}
      <p>De voorwaarde staat omgekeerd, net als bij een if, want je springt weg als i <b>niet</b> kleiner is dan 5. De test gebeurt zes keer, want de laatste keer beëindigt ze de lus. Als i al bij de eerste test te groot is, wordt het werk nooit uitgevoerd. Een for-lus schrijf je op dezelfde manier.</p>
      <p>Let op waar je het label zet. Staat <code>lus:</code> één regel te hoog, vóór <code>li t0, 0</code>, dan wordt i elke ronde weer 0 en stopt de lus nooit.</p>
      <h2>Over een array lopen</h2>
      <p>Nu combineren we alles wat je al kent. We tellen de positieve getallen van een array op, en de andere slaan we over. Eerst in Python.</p>
      ${code('som = 0\ni = 0\nwhile i < n:\n    if a[i] > 0:\n        som = som + a[i]\n    i = i + 1', { titel: 'Python' })}
      <p>Er zit een if in de lus, dus je hebt twee branches nodig. De ene beëindigt de lus, de andere slaat één optelling over. Het adres van a[i] bereken je in de lus zelf, want i verandert elke ronde.</p>
      ${code(S)}
      <p>De tweede branch lees je als ‘spring als 0 ≥ a[i]’. Daarvoor bestaat ook een kortere vorm, <code>blez t2, verder</code> (branch if less than or equal to zero). De tabel toont de registers telkens als de test bij <code>lus</code> begint.</p>
      ${rondes(S, 'lus', ['t0', 't1'], { kop: ['i (t0)', 'som (t1)'] })}
      <p>Bij −3 en −1 blijft de som gelijk, maar i gaat wel omhoog. Het label <code>verder</code> moet dus vóór de <code>addi</code> staan. Stond het erna, dan zou de lus bij het eerste negatieve getal blijven hangen.</p>
      <h2>Met een pointer</h2>
      <p>Deze lus berekent elke ronde opnieuw begin + i · 4. Je kan ook meteen het <b>adres</b> van het huidige element bijhouden en er telkens 4 bij optellen. Een variabele die een adres bevat, heet een <b>pointer</b>. Dit programma verdubbelt elk element van een array van drie words.</p>
      ${code(D)}
      ${rondes(D, 'lus', ['t0'], { kop: ['p (t0)'], mem: [['a[0]', 'arr', 0, 4], ['a[1]', 'arr', 4, 4], ['a[2]', 'arr', 8, 4]] })}
      <p>Elke ronde schuift de pointer één element op. Boven de vakjes staat hoeveel bytes je voorbij het begin bent.</p>
      ${tekening(420, 98, 'De pointer p staat eerst bij a[0], dan bij a[1], dan bij a[2], en stopt net voorbij het einde', [1, 2, 3].map((v, i) => doos(16 + i * 100, 18, 100, 34, `a[${i}]`, 'blauw', '', 'c')).join('') + ['+0', '+4', '+8', '+12'].map((t, i) => label(16 + i * 100, 8, t, 'c as')).join('') + ['begin', 'na ronde 1', 'na ronde 2', 'klaar'].map((t, i) => pijl([[16 + i * 100 + (i ? 0 : 2), 78], [16 + i * 100 + (i ? 0 : 2), 54]], i === 3 ? 'r' : 'b') + label(16 + i * 100, 90, t, i ? 'as' : 'as links')).join(''))}
      <p>Drie words zijn 12 bytes, dus de lus stopt als de pointer 12 bytes verder staat, net voorbij het laatste element. Een compiler kiest vaak deze manier, omdat <code>slli</code> en <code>add</code> elke ronde wegvallen.</p>
      <p>Haal de twee manieren niet door elkaar. Een index gaat telkens 1 omhoog, een pointer telkens de <b>grootte van een element</b>.</p>`);
    kern(root, ['Een lus is een test die wegspringt, het werk en een sprong terug naar de test.', 'De test in assembly is het omgekeerde van de voorwaarde in de while.', 'Loop over een array met een <b>index</b> (telkens + 1) of met een <b>pointer</b> (telkens + de grootte van een element).']);
  },
});

deel(2, 'programmeren', 'Van idee naar programma', {
  lead: 'Je kent nu genoeg instructies voor een volledig programma, maar een opgave meteen in assembly uitschrijven is moeilijk. Met een tussenstap gaat het veel vlotter.',
  bron: 'Opnames 02 Les 1, 24:39–37:33 en 02 Les 3, 2:15–9:33 en 43:20–1:12:09 · slides 2, p. 15 en 47',
  bouw(root) {
    const F = '.data\nresult: .zero 24\n.text\nmain:\n  la   a0, result\n  li   t0, 1           # f0 = 1\n  li   t1, 1           # f1 = 1\n  sw   t0, 0(a0)       # result[0] = f0\n  sw   t1, 4(a0)       # result[1] = f1\n  li   t2, 2           # count = 2\n  li   t3, 6           # de grens\nlus:\n  bge  t2, t3, klaar\n  add  t4, t0, t1      # next = f0 + f1\n  slli t5, t2, 2\n  add  t5, a0, t5      # adres van result[count]\n  sw   t4, 0(t5)       # result[count] = next\n  mv   t0, t1          # f0 = f1\n  mv   t1, t4          # f1 = next\n  addi t2, t2, 1       # count = count + 1\n  j    lus\nklaar:';
    tekst(root, `<p>Begin niet meteen met assembly. Los het probleem eerst op in een taal die je kent, en vertaal het daarna regel per regel. We doen dat met de oefening uit de les, met 6 getallen in plaats van 10.</p>
      ${kader('Opgave', '<p>Bereken de eerste 6 Fibonacci-getallen, bewaar ze als words in een array en zet het adres van die array in a0. Elk Fibonacci-getal is de som van de twee vorige, dus 1, 1, 2, 3, 5, 8.</p>')}
      <h2>Stap 1: schrijf het in Python</h2>
      <p>Je zou <code>result[i] = result[i-1] + result[i-2]</code> kunnen schrijven. In assembly vraagt die ene regel drie adresberekeningen, twee loads en een store. Handiger is een versie die de twee laatste getallen in gewone variabelen bijhoudt.</p>
      ${code('f0 = 1\nf1 = 1\nresult[0] = f0\nresult[1] = f1\ncount = 2\nwhile count < 6:\n    next = f0 + f1\n    result[count] = next\n    f0 = f1\n    f1 = next\n    count = count + 1', { titel: 'Python' })}
      <h2>Stap 2: kies registers en geheugen</h2>
      <p>Geef elke variabele een register. Ook de grens 6 krijgt er een, omdat een branch niet met een constante kan vergelijken.</p>
      ${tabel(null, [['<code>a0</code>', 'adres van result', '<code>t3</code>', 'de grens 6'], ['<code>t0</code>', 'f0', '<code>t4</code>', 'next'], ['<code>t1</code>', 'f1', '<code>t5</code>', 'hulpregister voor adressen'], ['<code>t2</code>', 'count', '', '']])}
      <p>De array krijgt een plaats in het geheugen. Zes words van 4 bytes zijn 24 bytes, dus schrijf je <code>result: .zero 24</code>. Vergeet daarna de <code>la</code> niet, anders wijst a0 nergens naar.</p>
      <h2>Stap 3: vertaal regel per regel</h2>
      ${code(F)}
      <p>Elke regel Python vind je terug in het commentaar. <code>result[1]</code> heeft een vaste index, dus daar volstaat de offset 4. Bij <code>result[count]</code> staat de index in een register, en dan moet je het adres berekenen. De volgorde van de twee <code>mv</code>’s telt ook. Zou je f1 eerst aanpassen, dan was zijn oude waarde weg voor f0 ze kon overnemen.</p>
      ${rondes(F, 'lus', ['t2', 't0', 't1'], { kop: ['count', 'f0', 'f1'], mem: [2, 3, 4, 5].map(i => [`result[${i}]`, 'result', 4 * i, 4]) })}
      <h2>Stap 4: test met de debugger</h2>
      <p>Werkt het niet, voer het programma dan stap voor stap uit in de ontwikkelomgeving van het vak. Je zet een <b>breakpoint</b>, een regel waar de uitvoering pauzeert. Daar bekijk je de registers. In het <b>watch</b>-venster volg je een uitdrukking zoals <code>$t0</code> (de inhoud van t0) of <code>&amp;result</code> (het adres van het label). In de debugconsole toont <code>memory read</code>, of kortweg <code>x</code>, het geheugen vanaf een adres. Zoek de <b>eerste</b> stap waar iets anders gebeurt dan je verwacht.</p>
      ${tabel(['Wat zie je?', 'Vaak de oorzaak'], [['‘accessed invalid memory’', 'je vergat <code>la</code>, of gebruikte een inhoud als adres'], ['de array blijft 0', 'je vergat de store'], ['getallen overschrijven elkaar half', 'je telde 1 op bij een adres in plaats van 4'], ['het programma stopt niet', 'de teller verandert niet, of het label staat te hoog'], ['het laatste element ontbreekt', 'de voorwaarde is één te streng']])}
      <p>Je kan ook oefenen in de <a href="#sim-riscv">RISC-V-simulator</a> op deze site. Van buiten leren hoeft niet, want volgens de les krijg je op het examen een overzicht van de instructies.</p>
      <h2>De regels met een punt</h2>
      <p>Regels zoals <code>.data</code> en <code>.zero</code> zijn geen instructies, en de processor krijgt ze nooit te zien. Het zijn <b>directives</b>, opdrachten voor de assembler. In de oefeningen kom je deze tegen.</p>
      ${tabel(['Directive', 'Betekenis'], [['<code>.text</code>', 'wat volgt, zijn instructies'], ['<code>.data</code>', 'wat volgt, is data'], ['<code>.word 1, 2</code>', 'zet words klaar; <code>.half</code> en <code>.byte</code> doen hetzelfde voor halfwords en bytes'], ['<code>.zero 24</code>', 'reserveer 24 bytes met waarde 0'], ['<code>.string "Hoi"</code>', 'zet tekst klaar, met een byte 0 erachter'], ['<code>.align 3</code>', `begin het volgende op een veelvoud van 2${hoog(3)} = 8 bytes`], ['<code>.equ MAX, 10</code>', 'geef de constante 10 de naam MAX'], ['<code>.global naam</code>', 'maak een label zichtbaar voor andere bestanden']])}
      <p>Groeit je programma, dan heb je dezelfde code soms op meerdere plaatsen nodig. Je wil ze dan niet telkens opnieuw schrijven.</p>`);
    kern(root, ['Schrijf eerst een versie in Python met heel eenvoudige toekenningen.', 'Leg vast welke variabele in welk register zit, en reserveer geheugen voor de arrays.', 'Vertaal regel per regel, en zoek bij een fout de eerste stap die afwijkt.', '<b>Directives</b> beginnen met een punt en zijn bedoeld voor de assembler.']);
  },
});

deel(2, 'functies', 'Functies oproepen', {
  lead: 'Een functie kan je vanop verschillende plaatsen in je programma oproepen. Als ze klaar is, moet ze telkens terug naar de juiste plaats, en dus moet die plaats ergens bewaard worden.',
  bron: 'Opname 02 Les 2, 46:03 en 51:47–55:45 · slides 2, p. 14 en 29 · boek §2.8',
  bouw(root) {
    const T = Riscv.STAPEL;
    const F = 'f:\n  addi sp, sp, -16    # maak plaats op de stack\n  sd   s1, 0(sp)      # bewaar de oude s1\n  add  s1, a0, a1     # g + h\n  add  t0, a2, a3     # i + j\n  sub  a0, s1, t0     # het resultaat\n  ld   s1, 0(sp)      # zet de oude s1 terug\n  addi sp, sp, 16     # geef de plaats vrij\n  ret';
    tekst(root, `<p>Heb je op verschillende plaatsen hetzelfde nodig, dan schrijf je het één keer als <b>functie</b> en spring je ernaartoe. Wie oproept, heet de <b>caller</b>, de functie zelf is de <b>callee</b>. Het boek vergelijkt haar met een spion. Ze krijgt een opdracht, doet haar werk, wist haar sporen en keert terug.</p>
      <h2>Springen en terugkeren</h2>
      <p>Een functie oproepen is ernaartoe springen. Met <code>j</code> lukt dat, maar dan weet de functie niet waar ze vandaan komt. Ze weet dus ook niet waar ze naartoe terug moet. Daarom geeft de caller een adres mee, namelijk dat van de instructie vlak <b>na</b> de oproep. Dat heet het <b>return address</b>.</p>
      <p>De instructie <code>jal</code> (jump and link) doet die twee dingen samen. Ze bewaart het return address in een register en springt dan naar het label.</p>
      ${code('jal ra, dubbel    # ra = PC + 4, spring')}
      <p>Een instructie is 4 bytes groot, dus het return address is PC + 4. Het hoort in het register <code>ra</code>, dat er zijn naam aan dankt.</p>
      <p>Is de functie klaar, dan springt ze naar het adres dat in <code>ra</code> staat. Met <code>jal</code> kan dat niet, want die springt altijd naar een vast label. Daarvoor is er <code>jalr</code> (jump and link register), die naar een adres in een register springt.</p>
      ${code('jalr zero, 0(ra)  # spring naar adres in ra')}
      <p>De 0 is een offset, net als bij een load. Ook <code>jalr</code> bewaart een return address, en wel in het eerste register. Bij het terugkeren heb je dat niet nodig. Je kiest dus <code>zero</code>, want wat je daarin schrijft, verdwijnt.</p>
      <h2>Een voorbeeld</h2>
      <p>De functie <code>dubbel</code> verdubbelt een getal. Ze krijgt haar argument in <code>a0</code> en zet daar ook het resultaat in. Het programma roept haar twee keer op, dus 5 wordt eerst 10 en dan 20. Vooraan staat het adres van elke instructie.</p>
      ${sprongkaart([['0x10000', 'li a0, 5'], ['0x10004', 'jal ra, dubbel'], ['0x10008', 'jal ra, dubbel'], ['0x1000c', 'j einde'], ['', 'dubbel:'], ['0x10010', 'add a0, a0, a0'], ['0x10014', 'jalr zero, 0(ra)'], ['', 'einde:']], [{ van: 1, naar: 5, uit: 84, t: '1', k: 'b', b: -6, l: -26 }, { van: 6, naar: 2, uit: 58, t: '2', k: 'g', a: -5, b: -5 }, { van: 2, naar: 5, uit: 32, t: '3', k: 'b', a: 6, b: 5 }, { van: 6, naar: 3, uit: 108, t: '4', k: 'g', a: 6 }], 'Pijl 1: de eerste jal springt naar dubbel. Pijl 2: jalr keert terug naar 0x10008. Pijl 3: de tweede jal springt naar dubbel. Pijl 4: jalr keert terug naar 0x1000c.', { b: 390 })}
      <p>Volg de pijlen in de volgorde van de nummers. Blauw is een oproep, groen is terugkeren.</p>
      <p>De eerste oproep staat op 0x10004. Ze zet 0x10008 in <code>ra</code> en springt naar <code>dubbel</code>. Daar wordt a0 gelijk aan 10, en <code>jalr</code> springt naar 0x10008. Op dat adres staat de tweede oproep. Die zet 0x1000c in <code>ra</code> en springt opnieuw naar <code>dubbel</code>. Nu wordt a0 gelijk aan 20, en <code>jalr</code> springt naar 0x1000c.</p>
      ${tabel(['Oproep', '<code>ra</code> wordt', '<code>a0</code> wordt', '<code>jalr</code> springt naar'], [['eerste', '<b>0x10008</b>', '10', '<b>0x10008</b>'], ['tweede', '<b>0x1000c</b>', '20', '<b>0x1000c</b>']])}
      <p>De code van <code>dubbel</code> is beide keren dezelfde. Toch keert ze naar twee verschillende plaatsen terug, omdat er telkens een ander adres in <code>ra</code> staat.</p>
      <h2>Korter schrijven</h2>
      <p>Terugkeren doe je zo vaak dat er een korte vorm voor bestaat, <code>ret</code>. De assembler maakt daar <code>jalr zero, 0(ra)</code> van. Ook <code>j</code>, die je al kende, is zo’n korte vorm. <code>j einde</code> wordt <code>jal zero, einde</code>, een sprong die geen return address bewaart.</p>
      <p>In de les staat het return address in <code>t1</code> in plaats van in <code>ra</code>. Dat mag, zolang de caller en de functie hetzelfde register gebruiken. Bij <code>jal t1, double</code> hoort dus <code>jalr zero, 0(t1)</code>. Met <code>ret</code> zou het dan mislopen, want die kijkt altijd in <code>ra</code>.</p>
      <h2>Wie bewaart welke registers?</h2>
      <p>Alle functies delen dezelfde 32 registers. Een functie kan dus iets overschrijven wat de caller nog nodig heeft. Daarom geldt er een afspraak.</p>
      ${tabel(['Registers', 'Na een oproep', 'Gevolg'], [['<code>t0</code>–<code>t6</code>, <code>a0</code>–<code>a7</code>, <code>ra</code>', 'kunnen veranderd zijn', 'heb je ze nog nodig, bewaar ze dan zelf vóór de oproep'], ['<code>s0</code>–<code>s11</code>, <code>sp</code>', 'zijn ongewijzigd', 'een functie die ze gebruikt, zet de oude waarde terug']])}
      <p>Die waarden bewaar je op de <b>stack</b>, een stuk geheugen dat werkt als een stapel borden. Wat je er het laatst op legt, neem je er het eerst weer af. De <b>stack pointer</b> <code>sp</code> bevat het adres van de top, en de stack groeit naar <b>lagere</b> adressen. Om iets op de stack te leggen (<b>push</b>) verlaag je sp en doe je een store. Om het eraf te halen (<b>pop</b>) doe je een load en verhoog je sp weer.</p>
      <p>Deze functie berekent (g + h) − (i + j), met de argumenten in a0 tot a3. Ze gebruikt s1 voor een tussenresultaat en moet de oude waarde dus bewaren.</p>
      ${code(F)}
      <p>De caller roept ze op met 8, 7, 4 en 1, en heeft zelf 99 in s1 staan. Zo verandert de stack.</p>
      ${tekening(420, 168, 'Voor de oproep wijst sp naar 0x80000. Tijdens de functie wijst sp naar 0x7fff0, waar de oude s1 staat. Na de oproep wijst sp weer naar 0x80000.',
        ['vóór', 'tijdens', 'na'].map((t, i) => { const x = 40 + i * 134, y = i === 1 ? 142 : 74; return label(x + 46, 10, t, 'vet') + doos(x, 24, 92, 50, 'van de caller', 'blauw', '', 'as') + doos(x, 74, 92, 34, '', i === 1 ? '' : 'leeg') + doos(x, 108, 92, 34, i ? '99' : '', i === 1 ? 'groen' : 'leeg', '', 'c') + pijl([[x - 14, y], [x, y]], 'r') + label(x - 18, y, 'sp', 'c rechts r'); }).join('') + label(220, 158, 'de oude s1 staat onderaan', 'as g'))}
      <p>Na de oproep staat de 99 er nog, want de plaats vrijgeven wist niets. Een volgende functie mag ze gewoon overschrijven. In de tabel hieronder is ‘stack’ de waarde op adres 0x7fff0, waar sp tijdens de functie naar wijst.</p>
      ${verloop(`main:\n  jal  ra, f\n  j    einde\n${F}\neinde:`, ['sp', 's1', 't0', 'a0'], { start: { a0: 8, a1: 7, a2: 4, a3: 1, s1: 99 }, mem: [['stack', T - 16, 0, 8]] })}
      <p>Na afloop zijn s1 en sp weer wat ze waren, en in a0 staat 10. Er waren maar 8 bytes nodig, maar sp hoort altijd op een veelvoud van 16 te staan. Met een t-register in plaats van s1 was de stack hier trouwens niet nodig geweest.</p>
      <h2>Functies die functies oproepen</h2>
      <p>Roept een functie zelf een andere op, dan overschrijft die tweede <code>jal</code> het adres in <code>ra</code>. Zo’n functie bewaart daarom eerst haar eigen <code>ra</code> op de stack. Een <b>leaf procedure</b>, een functie die zelf geen andere oproept, hoeft dat niet. Zo werkt ook recursie, want elke oproep heeft een eigen stuk stack, een <b>stack frame</b>, met een eigen return address.</p>
      <p>De stack deelt het geheugen met de rest van het programma. Bij RISC-V ligt alles gewoonlijk in deze volgorde.</p>
      ${tabel(['Van hoog naar laag adres', 'Inhoud'], [['<b>Stack</b>', 'bewaarde registers en lokale variabelen, groeit naar beneden'], ['<b>Heap</b>', 'data die je tijdens de uitvoering aanvraagt, groeit naar boven'], ['<b>Static data</b>', 'variabelen die altijd blijven bestaan, zoals wat in <code>.data</code> staat'], ['<b>Text</b>', 'de instructies']])}
      <p>Tussen stack en heap ligt vrije ruimte, waar ze allebei in kunnen groeien. In module 3 komen functies uitgebreid terug, bij <a href="#m3-calling">calling conventions</a> en <a href="#m3-frames">stack frames</a>.</p>
      <p>Alles wat je tot nu deed, bleef binnen de processor en het geheugen. Op het scherm verscheen er nog niets.</p>`);
    kern(root, ['<code>jal ra, f</code> springt naar f en zet het <b>return address</b> (PC + 4) in ra. <code>ret</code> keert terug.', 'Argumenten zitten in a0 tot a7, het resultaat in a0.', 'Een functie mag t- en a-registers overschrijven, maar geeft <b>s-registers</b> en sp ongewijzigd terug.', 'Bewaren doe je op de <b>stack</b>, die naar lagere adressen groeit.', 'Een functie die zelf functies oproept, bewaart eerst ra.']);
  },
});

deel(2, 'io', 'Tekst en system calls', {
  lead: 'In het geheugen staan enkel getallen, en een programma kan ook niet zelf iets op het scherm zetten. Toch kan het ‘Hoi!’ afdrukken.',
  bron: 'Opname 02 Les 2, 58:14–1:17:00 · slides 2, p. 33–40 · boek §2.9',
  bouw(root) {
    const H = ".data\ntekst: .string \"Hoi!\"\n.text\nmain:\n  la   a0, tekst\n  li   t1, 97          # 'a'\n  li   t2, 122         # 'z'\nlus:\n  lbu  t0, 0(a0)       # het volgende teken\n  beqz t0, klaar       # 0: einde van de string\n  blt  t0, t1, verder  # voor 'a'\n  blt  t2, t0, verder  # na 'z'\n  addi t0, t0, -32\n  sb   t0, 0(a0)\nverder:\n  addi a0, a0, 1\n  j    lus\nklaar:";
    tekst(root, `<p>Daar heb je twee dingen voor nodig: een afspraak over welk getal welk teken voorstelt, en een manier om die getallen naar het scherm te sturen.</p>
      <h2>Tekens zijn getallen</h2>
      <p>De bekendste afspraak is <b>ASCII</b>. Die geeft 128 tekens een nummer van 7 bits, zodat elk teken in één byte past. In de tabel is de rij het eerste hexadecimale cijfer en de kolom het tweede. De A staat in rij 4, kolom 1, en is dus 0x41 of 65. De nummers onder 0x20 zijn onzichtbare tekens, zoals een nieuwe regel (10).</p>
      ${tabel(['', ...Array.from({ length: 16 }, (_, i) => i.toString(16).toUpperCase())], [2, 3, 4, 5, 6, 7].map(r => [`<b>${r}</b>`, ...Array.from({ length: 16 }, (_, k) => { const c = r * 16 + k; return c === 127 ? '' : c === 32 ? '<span class="zacht">␣</span>' : veiligTekst(String.fromCharCode(c)); })]), { cls: 'regs ascii' })}
      <p>Je hoeft de tabel niet te kennen, wel haar opbouw. De letters staan op volgorde, dus woorden sorteren wordt getallen vergelijken. Een kleine letter is precies 32 meer dan de hoofdletter, want 'A' is 65 en 'a' is 97. Ook cijfers zijn tekens. Het teken '7' heeft nummer 55, dus trek je er 48 van af om het getal 7 te krijgen.</p>
      <p>ASCII is gemaakt voor het Engels en kent geen é of emoji. <b>Unicode</b> geeft meer dan 100 000 tekens uit alle talen een nummer. De codering <b>UTF-8</b> bewaart zo’n nummer in 1 tot 4 bytes. De eerste 128 tekens zijn dezelfde als in ASCII, dus elke ASCII-tekst is ook geldige UTF-8. Java gebruikt standaard 16 bits per teken, en die laad je met <code>lhu</code>.</p>
      <h2>Van teken naar tekst</h2>
      <p>Een tekst, of <b>string</b>, is een array van tekens. Wie hem leest, moet weten waar hij stopt. Je kan de lengte erbij bewaren, zoals Java doet. De taal C zet achteraan een byte met waarde 0, het <b>NULL-teken</b>, en die afspraak volgen wij ook.</p>
      ${strook([["'H'", 2, '', '0x48'], ["'o'", 2, '', '0x6F'], ["'i'", 2, '', '0x69'], ["'!'", 2, '', '0x21'], ['0', 2, 'leeg', 'einde']], { U: 34, adres: a => `+${a / 2}`, aria: 'De string Hoi! met een nulbyte op het einde' })}
      <p>‘Hoi!’ heeft dus 5 bytes nodig, die je klaarzet met <code>.string "Hoi!"</code>. Verwar het NULL-teken niet met het cijfer '0', want dat is de byte 48. Ontbreekt het, dan leest een lus gewoon door in wat er toevallig achter staat.</p>
      <p>Als voorbeeld maken we van een string hoofdletters. De pointer loopt over de tekens tot hij 0 vindt. Ligt een teken tussen 'a' en 'z', dan gaat er 32 af. Omdat een teken 1 byte is, gaat de pointer telkens maar 1 omhoog. <code>beqz t0, klaar</code> is de korte vorm van <code>beq t0, zero, klaar</code>.</p>
      ${code(H)}
      ${tabel(['Teken', 'Nummer', 'Tussen 97 en 122?', 'Wordt'], [...'Hoi!'].map(c => { const n = c.charCodeAt(0), k = n >= 97 && n <= 122; return [`'${c}'`, n, k ? 'ja' : 'nee', k ? `${n - 32}, of '${String.fromCharCode(n - 32)}'` : 'blijft']; }))}
      <h2>Het besturingssysteem om hulp vragen</h2>
      <p>In het geheugen staat nu ‘HOI!’, maar op het scherm nog niet. Een scherm of toetsenbord aansturen is ingewikkeld en verschilt per toestel. Dat is het werk van het besturingssysteem. Je programma vraagt het om hulp met de instructie <code>ecall</code>, en zo’n vraag heet een <b>system call</b>.</p>
      <p>Wat je precies vraagt, zet je vooraf in registers. Op Linux komt het nummer van de dienst in <code>a7</code> en komen de argumenten in <code>a0</code> tot <code>a5</code>. Het antwoord krijg je in <code>a0</code>. In de oefeningen gebruik je er drie.</p>
      ${tabel(['System call', 'a7', 'a0', 'a1', 'a2', 'Antwoord'], [['<b>read</b>', 63, 'file descriptor', 'adres om te vullen', 'maximum aantal bytes', 'aantal gelezen bytes'], ['<b>write</b>', 64, 'file descriptor', 'adres van de data', 'aantal bytes', 'aantal geschreven bytes'], ['<b>exit</b>', 93, 'status', '', '', 'stopt het programma']])}
      <p>Een <b>file descriptor</b> is een nummer voor een stroom van invoer of uitvoer. Nummer 0 is de invoer, meestal het toetsenbord, 1 de uitvoer, meestal het scherm, en 2 de foutmeldingen. ‘Hoi!’ tonen en stoppen gaat dan zo.</p>
      ${code('.data\ntekst: .string "Hoi!"\n.text\nmain:\n  li   a7, 64           # write\n  li   a0, 1            # naar het scherm\n  la   a1, tekst        # vanaf dit adres\n  li   a2, 4            # 4 bytes\n  ecall\n  li   a7, 93           # exit\n  li   a0, 0            # 0: alles in orde\n  ecall')}
      <p>De system call write kijkt niet naar het NULL-teken, dus je geeft zelf het aantal bytes mee. Ken je de lengte niet, dan tel je de tekens eerst in een lus zoals hierboven.</p>
      <p>Met getallen moet je nog een stap meer zetten. Stuur je de byte 7 naar het scherm, dan verschijnt er geen 7, want 7 is niet het nummer van dat teken. Je zet dus eerst elk cijfer om. Waarom bewaart men getallen dan niet meteen als tekst? Omdat 1 000 000 000 als word 4 bytes inneemt en als tekst 10, en omdat rekenen met cijfertekens veel omslachtiger is.</p>
      <p>Daarmee heb je de basisinstructies gezien. Vermenigvuldigen en kommagetallen ontbreken nog, en dat is bewust zo gekozen.</p>`);
    kern(root, ['<b>ASCII</b> gebruikt één byte per teken: \'A\' = 65, \'a\' = 97, \'0\' = 48.', '<b>UTF-8</b> gebruikt 1 tot 4 bytes per teken en bevat ASCII.', 'Een string eindigt hier, zoals in C, met de byte 0.', '<code>ecall</code> vraagt hulp aan het besturingssysteem: nummer in a7, argumenten vanaf a0, antwoord in a0.']);
  },
});
