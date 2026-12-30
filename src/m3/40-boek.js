/* Module 3 · aanvullingen uit het boek */
deel(3, 'sort', 'Een volledig voorbeeld: sorteren', {
  lead: 'Een functie met twee lussen die ook nog een andere functie oproept, is te groot om in één keer te vertalen. Met een vaste volgorde blijft het overzichtelijk.',
  bron: 'Aanvulling uit het boek §2.13',
  nietles: 'Dit onderdeel staat enkel in het boek.',
  bouw(root) {
    const SWAP = 'swap:\n  slli t0, a1, 2     # k * 4\n  add  t0, a0, t0    # adres van v[k]\n  lw   t1, 0(t0)     # v[k]\n  lw   t2, 4(t0)     # v[k + 1]\n  sw   t2, 0(t0)\n  sw   t1, 4(t0)\n  ret';
    const LUS = '  li   s2, 0         # i = 0\nfor1:\n  bge  s2, s1, klaar # i >= n: klaar\n  addi s3, s2, -1    # j = i - 1\nfor2:\n  bltz s3, op1       # j < 0: stop\n  slli t0, s3, 2\n  add  t0, s0, t0    # adres van v[j]\n  lw   t1, 0(t0)\n  lw   t2, 4(t0)\n  bge  t2, t1, op1   # al juist: stop\n  mv   a0, s0\n  mv   a1, s3\n  call swap          # swap(v, j)\n  addi s3, s3, -1    # j = j - 1\n  j    for2\nop1:\n  addi s2, s2, 1     # i = i + 1\n  j    for1\nklaar:';
    const VOOR = 'sort:\n  addi sp, sp, -48   # 5 registers\n  sd   ra, 40(sp)\n  sd   s0, 32(sp)\n  sd   s1, 24(sp)\n  sd   s2, 16(sp)\n  sd   s3, 8(sp)\n  mv   s0, a0        # v\n  mv   s1, a1        # n';
    const NA = '  ld   s3, 8(sp)\n  ld   s2, 16(sp)\n  ld   s1, 24(sp)\n  ld   s0, 32(sp)\n  ld   ra, 40(sp)\n  addi sp, sp, 48\n  ret';
    const ALLES = `.data\nv: .word 8, 3, 5, 2\n.text\nmain:\n  la   a0, v\n  li   a1, 4\n  call sort\n  j    einde\n${SWAP}\n${VOOR}\n${LUS}\n${NA}\neinde:`;
    tekst(root, `<p>Het boek raadt drie stappen aan. Verdeel eerst de registers over de variabelen, vertaal dan de body, en bewaar als laatste de registers die dat nodig hebben. We doen het voor een functie die een array van ints sorteert.</p>
      <h2>Eerst swap</h2>
      ${naast('void swap(int v[], long k) {\n    int temp = v[k];\n    v[k] = v[k + 1];\n    v[k + 1] = temp;\n}', SWAP)}
      <p><code>swap</code> verwisselt twee buren. Ze roept zelf niets op, dus t-registers volstaan. Er hoeft niets bewaard te worden, en ze heeft geen stack frame nodig.</p>
      <h2>Dan sort</h2>
      ${code('void sort(int v[], long n) {\n    long i;\n    long j;\n    for (i = 0; i < n; i++)\n        for (j = i - 1;\n             j >= 0 && v[j] > v[j + 1];\n             j--)\n            swap(v, j);\n}')}
      <p>De buitenste lus neemt telkens één element erbij. De binnenste schuift dat element naar links, zolang zijn linkerbuur groter is.</p>
      <p><b>Registers verdelen.</b> De variabelen v, n, i en j zijn na de oproep van swap nog nodig, en swap mag alle t- en a-registers overschrijven. Ze komen dus in <code>s0</code> tot <code>s3</code>.</p>
      <p><b>De body vertalen.</b> In de voorwaarde van de binnenste lus staat <code>&amp;&amp;</code>. Dat worden twee branches na elkaar. De eerste is <code>bltz</code>, die springt als een getal kleiner is dan 0. Is j negatief, dan wordt <code>v[j]</code> dus nooit gelezen. Dat is precies de betekenis van <code>&amp;&amp;</code> in C.</p>
      ${code(LUS)}
      <p><b>Registers bewaren.</b> Pas nu weet je welke registers je gebruikt. Vooraan bewaar je <code>ra</code> en de vier s-registers, en achteraan zet je ze terug. Vijf registers van 8 bytes zijn 40 bytes, en dat wordt afgerond 48.</p>
      ${naast(VOOR, NA, 'Voor de body', 'Na de body')}
      <p>We sorteren 8, 3, 5 en 2. De tabel toont de array net voor elke oproep van swap. Op het einde staat er 2, 3, 5, 8.</p>
      ${rondes(ALLES, 'swap', ['s2', 's3'], { eerste: 'Swap', kop: ['i', 'j'], mem: [0, 1, 2, 3].map(i => [`v[${i}]`, 'v', 4 * i, 4]) })}
      <h2>Wat maakt sorteren snel?</h2>
      <p>Omdat swap zo kort is, kan een compiler haar code rechtstreeks in sort zetten. Deze <b>inlining</b> spaart hier vier instructies per oproep. Doe je dat met grote functies op veel plaatsen, dan wordt het programma langer, en kan het daardoor zelfs trager worden.</p>
      <p>Het boek vergelijkt ook een sorteerprogramma met en zonder optimalisatie, voor 100 000 getallen. De versie zonder optimalisatie heeft de laagste CPI. De versie met <code style="white-space:nowrap">-O1</code> voert de minste instructies uit. Toch is <code style="white-space:nowrap">-O3</code> het snelst. Enkel de uitvoeringstijd is dus een betrouwbare maat, zoals je in module 1 zag.</p>
      <p>De grootste winst komt van het algoritme. Dat van hierboven heet Bubble Sort. Met Quicksort, een beter algoritme, is zelfs trage Java-code nog 50 keer zo snel als Bubble Sort in volledig geoptimaliseerd C. Waarom Java soms trager is, lees je hierna.</p>`);
    kern(root, ['Werk in drie stappen: registers verdelen, de body vertalen, registers bewaren.', 'Wat een oproep moet overleven, komt in een s-register. Voor de rest volstaan t-registers.', '<code>&amp;&amp;</code> wordt twee branches: is het eerste deel onwaar, dan wordt het tweede niet getest.', 'Een beter algoritme levert meer op dan een betere compiler.']);
  },
});

deel(3, 'java', 'Java, JIT en lazy linking', {
  lead: 'Hetzelfde Java-programma loopt op een laptop en op een telefoon, zonder dat je het opnieuw compileert. Dat kan omdat een deel van de vertaling pas op het toestel zelf gebeurt.',
  bron: 'Aanvulling uit het boek §2.12',
  nietles: 'Dit onderdeel komt uit het boek. De les vermeldt enkel JIT kort (02 Les 4, 52:31–53:01).',
  bouw(root) {
    tekst(root, `<p>In C is alles vertaald voor het programma start. Java doet een deel van het werk pas <b>tijdens</b> de uitvoering.</p>
      <h2>Bytecode</h2>
      <p>De Java-compiler maakt geen machine code voor een echte processor. Hij maakt <b>bytecode</b>, instructies voor een bedachte computer. Een programma, de <b>Java Virtual Machine</b> (JVM), voert die uit.</p>
      ${keten([['compiler', '', 'prog'], ['bytecode', '.class'], ['Java Virtual Machine', '', 'prog']])}
      <p>De JVM is een <b>interpreter</b>. Hij leest een instructie, doet wat er staat, en gaat naar de volgende. Op elk toestel met een JVM werkt dus dezelfde bytecode. De prijs is snelheid, want een geïnterpreteerd programma is ongeveer 10 keer zo traag als hetzelfde programma in C.</p>
      <h2>Vertalen tijdens de uitvoering</h2>
      <p>Daarom bevat de JVM meestal ook een <b>Just In Time compiler</b> (JIT). Die houdt bij welke methodes je vaak gebruikt, en vertaalt net die naar echte machine code. De eerste keren loopt zo’n methode dus traag, en daarna snel. Het vertalen kost zelf ook tijd. Bij een programma dat maar even loopt, win je er weinig mee.</p>
      <h2>Linken bij de eerste oproep</h2>
      <p>Ook linken kan je uitstellen. Bij dynamic linking kan een library honderden functies bevatten waarvan je er maar enkele gebruikt. Met <b>lazy procedure linkage</b> wordt een functie pas gekoppeld als je ze voor het eerst oproept.</p>
      <p>Dat werkt met een tabel van adressen. Het programma springt altijd naar het adres dat in de tabel staat.</p>
      ${tabel(['Oproep', 'De tabel wijst naar', 'Gevolg'], [['de eerste', 'de dynamic linker', 'die zoekt de functie, zet haar adres in de tabel en springt ernaartoe'], ['elke volgende', 'de functie zelf', 'het programma is er met één extra sprong']])}
      <p>Wat je nooit oproept, wordt zo nooit gekoppeld.</p>
      <p>Hoe een programma ook tot stand komt, op het einde staan er instructies in het geheugen. In de volgende modules zie je hoe de hardware ze uitvoert.</p>`);
    kern(root, ['<b>Bytecode</b> werkt op elk toestel met een JVM, maar interpreteren is traag.', 'Een <b>JIT compiler</b> vertaalt veelgebruikte methodes tijdens de uitvoering naar machine code.', '<b>Lazy procedure linkage</b> koppelt een functie pas bij haar eerste oproep.']);
  },
});
