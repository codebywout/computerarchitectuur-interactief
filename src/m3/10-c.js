/* Module 3 · de essentie van C */
deel(3, 'toolchain', 'De toolchain', {
  lead: 'Tussen je broncode en een lopend programma zitten <b>vier programma’s</b>.',
  bron: 'Slides 3 · boek §2.12',
  bouw(root) {
    tekst(root, `<p>In module 2 schreef je zelf RISC-V. Meestal doe je dat niet: je schrijft C, Python of Java en laat de vertaling aan andere programma’s over. Toch moet het geheugen van de machine uiteindelijk gevuld zijn met machine code en met data in bits, want iets anders kan de processor niet uitvoeren. De programma’s die je broncode tot daar brengen, heten samen de <b>toolchain</b>. Voor C zijn het er vier, die elkaars uitvoer als invoer nemen:</p>
      ${keten([['file.c', 'broncode'], ['compiler', '', 'prog'], ['file.s', 'assembly'], ['assembler', '', 'prog'], ['file.o', 'object module'], ['linker', '', 'prog'], ['file', 'executable'], ['loader', '', 'prog'], ['geheugen', 'lopend programma']])}
      <p>De <b>compiler</b> vertaalt C naar assembly zoals je die zelf al schreef. De <b>assembler</b> zet die assembly om in machine code en bewaart het resultaat in een <b>object module</b>. Een groot programma bestaat uit veel bronbestanden, die elk zo’n module opleveren. De <b>linker</b> voegt al die modules, samen met de bibliotheken die je gebruikt (zoals <code>lib.a</code>), samen tot één <b>executable</b>. De <b>loader</b> ten slotte zet die executable in het geheugen en start haar.</p>
      <p>Vier stappen lijken omslachtig, maar elke stap heeft één taak en een vaste vorm voor wat erin en eruit gaat. Daardoor kan een andere programmeertaal dezelfde assembler en linker gebruiken. En wie één bestand van de honderd aanpast, hoeft enkel dat ene opnieuw te compileren en te assembleren, en daarna alles opnieuw te linken. Dat heet <b>separate compilation</b>.</p>
      <p>Deze module volgt die weg. Ze begint bij het vertrekpunt, de taal C, omdat je niet kan begrijpen wat een compiler maakt zonder te weten wat er in het geheugen moet komen. Daarna volgt elk van de vier programma’s, en tot slot bekijk je een kleine toolchain die je volledig kan lezen.</p>`);
    check(root, 'Je past één van de drie .c-bestanden van een programma aan. Wat moet opnieuw gebeuren?', [['Alles', 'De andere object modules zijn nog geldig.'], ['Dat bestand compileren en assembleren, en alles opnieuw linken', ''], ['Enkel linken', 'De object module van het aangepaste bestand is verouderd.']], 1);
  },
});

deel(3, 'types', 'Types in C', {
  lead: 'Een <b>type</b> zegt twee dingen: hoeveel bytes een waarde neemt, en hoe je die bytes leest.',
  bron: 'Slides 3 · les 3.1',
  bouw(root) {
    tekst(root, `<p>Neem een regel als <code>v = fact(100)</code>, waarbij <code>fact(n)</code> het product 1 · 2 · … · n berekent. In Python werkt die gewoon, want een variabele mag daar om het even welke waarde bevatten, hoe groot ook. In C past het resultaat niet. De variabele <code>v</code> is als <code>int</code> gedeclareerd, heeft 4 bytes, en de rest van het getal gaat verloren (<b>overflow</b>).</p>
      ${naast('int v = 12;\nv = fact(100);   // past niet in 4 bytes', 'v = 12\nv = fact(100)    # past altijd\nv = [2, 3, 5]    # ander type mag', 'C', 'Python')}
      <p>Voor de rest lijken de twee talen goed op elkaar. Een programma bestaat uit functies, toekenningen, if en while. Het verschil zit in de data. Python en Java verbergen hoe een waarde in het geheugen staat, en als programmeur hoef je dat ook niet te weten. In C kan je het wel weten. Elke variabele heeft een vast type, en dus kan je voor elke waarde zeggen hoeveel bytes ze neemt en welke bits erin staan. Daardoor kan C bijna regel per regel naar RISC-V vertaald worden. We gebruiken er maar een klein deel van. De hogere constructies van andere talen kan je daarmee zelf opbouwen.</p>
      <p>De schrijfwijze van C verschilt wat van Python. Het type staat voor de naam, elke opdracht eindigt op <code>;</code> en een blok staat tussen accolades. Na <code>//</code> volgt commentaar. <code>for (int i = 0; i < n; i++)</code> is een lus waarin i van 0 tot n − 1 loopt. <code>void</code> voor een functie betekent dat ze niets teruggeeft.</p>
      <p>De eenvoudige types van C zijn deze:</p>
      ${tabel(['Type', 'Bytes (RV64)', 'Betekenis'], [['<code>char</code>', 1, 'teken of klein geheel getal'], ['<code>short</code>', 2, 'geheel getal'], ['<code>int</code>', 4, 'geheel getal'], ['<code>long</code>', '8 (4 op RV32)', 'geheel getal'], ['<code>float</code>', 4, 'floating point'], ['<code>double</code>', 8, 'floating point']])}
      <p>De gehele types zijn standaard <b>signed</b> (two’s complement, zie <a href="#m2-bits">module 2</a>) en bestaan ook als <code>unsigned</code>: evenveel bytes, maar anders gelezen. De taal zelf legt de groottes niet vast. De tabel geldt voor RV64, en op een andere machine kan <code>long</code> dus 4 bytes zijn. Met <code>sizeof(t)</code> vraag je de grootte op. Moet de grootte overal dezelfde zijn, gebruik dan <code>int8_t</code>, <code>uint16_t</code>, <code>int32_t</code> en verwante types uit <code>&lt;stdint.h&gt;</code>, waarbij het getal het aantal bits is.</p>
      <p>Dat een type ook zegt hoe je de bits leest, zie je in het programma hieronder. Het begint bij de functie <code>main</code>. <code>printf</code> toont tekst op het scherm, en vervangt elke <code>%u</code>, <code>%d</code> of <code>%lu</code> door een getal. De regels met <code>#include</code> halen zulke functies en types binnen.</p>
      ${code('#include <stdio.h>\n#include <stdint.h>\n\nint main() {\n  printf("%lu %lu %lu %lu\\n", sizeof(char), sizeof(short),\n                              sizeof(int),  sizeof(long));  // 1 2 4 8\n  uint8_t u = 200;    // bits 1100 1000\n  int8_t  s = u;      // dezelfde 8 bits\n  printf("%u %d\\n", u, s);                                   // 200 -56\n}')}
      <p>De byte <code>1100 1000</code> is 200 als je haar unsigned leest en 200 − 256 = −56 als je haar signed leest.</p>
      <p>Met zulke waarden reken je met operatoren die je grotendeels kent: <code>+ - * / %</code> om te rekenen, <code>== != &lt; &lt;= &gt; &gt;=</code> om te vergelijken en <code>&amp;&amp; || !</code> voor waar en onwaar. Daarnaast zijn er operatoren die op de afzonderlijke bits werken, precies zoals de RISC-V-instructies: <code>&amp; | ^ ~</code> en de shifts <code>&lt;&lt; &gt;&gt;</code>. Drie vormen kom je vaak tegen. <code>x &amp; (1 &lt;&lt; i)</code> test bit i, want het resultaat is enkel verschillend van 0 als die bit 1 is. <code>x | (1 &lt;&lt; i)</code> zet bit i op 1. En <code>~x</code> draait alle bits om. Met deze types als bouwstenen kan je ook grotere dingen maken.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Wat is 6 & 3, en wat is 6 && 3?', juist: 0, uitleg: '110 & 011 = 010 = 2. Bij && tellen beide getallen als waar, dus het resultaat is 1.', opties: [['2 en 1'], ['1 en 2'], ['2 en 2']] },
      { v: 'x = 5 (0101). Wat is x | (1 << 1)?', juist: 1, uitleg: '1 << 1 = 0010, en 0101 | 0010 = 0111.', opties: [['5'], ['7'], ['6']] },
    ]);
  },
});

deel(3, 'structs', 'Arrays, strings en structs', {
  lead: 'Samengestelde data is niets meer dan een <b>afspraak</b> over welke bytes na elkaar staan.',
  bron: 'Slides 3 · les 3.1',
  bouw(root) {
    tekst(root, `<p>Met de eenvoudige types kan je grotere dingen bouwen. Het eenvoudigste is de <b>array</b>, een vast aantal waarden van hetzelfde type, direct na elkaar. <code>int a[4] = {10, 20, 30, 40};</code> reserveert 4 · 4 = 16 bytes:</p>
      ${strook([['10', 4, '', 'a[0]'], ['20', 4, '', 'a[1]'], ['30', 4, '', 'a[2]'], ['40', 4, '', 'a[3]']], { U: 22 })}
      <p>De naam <code>a</code> staat voor het adres van het eerste element, en element <code>a[i]</code> staat op dat adres plus i keer de grootte van een element. Bij een array met twee dimensies komen de rijen gewoon na elkaar, zodat <code>int m[2][2]</code> in het geheugen precies op <code>int b[4]</code> lijkt. Ook een <b>string</b> is niet meer dan een array van <code>char</code>, met achteraan een byte met waarde 0 (<code>'\\0'</code>) die het einde aanduidt. <code>char s[] = "Hi";</code> neemt daardoor 3 bytes in, niet 2.</p>
      <p>Wil je waarden van verschillende types samenhouden, dan gebruik je een <b>struct</b>. Je kent het idee als een object zonder methoden, of als een record. Elk veld heeft een naam, en de compiler zet <code>p.x</code> om in een vaste offset vanaf het begin van de struct.</p>
      ${code('struct Item {\n    char id;\n    int  x;\n    int  y;\n};')}
      <p>Je zou 1 + 4 + 4 = 9 bytes verwachten, maar <code>sizeof(struct Item)</code> is 12:</p>
      ${strook([['id', 1], ['padding', 3, 'leeg'], ['x', 4], ['y', 4]], { U: 34 })}
      <p>De oorzaak is <b>alignment</b>: een waarde van n bytes begint bij voorkeur op een adres dat een veelvoud is van n, omdat de hardware haar dan in één keer kan lezen. Na <code>id</code> laat de compiler daarom 3 bytes ongebruikt, de <b>padding</b>. Ook achteraan kan padding komen, zodat in een array van structs het volgende element weer goed begint. De compiler mag de velden niet zelf herschikken, maar jij wel, en dat kan plaats schelen. De precieze regels hoef je niet van buiten te kennen. Je moet padding vooral herkennen wanneer je in het geheugen kijkt.</p>`);
    const d = demo(root, 'De volgorde van de velden', '<p>Dezelfde drie velden, twee keer char en één keer int. Kies een volgorde.</p>'), k = add(d, '<div style="margin-bottom:12px"></div>'), u = add(d, '<div></div>');
    const G = { c: ['char', 1], i: ['int', 4] };
    keuze(k, 'Volgorde', [['cic', 'char, int, char'], ['cci', 'char, char, int'], ['icc', 'int, char, char']], 'cic', v => {
      let o = 0; const s = []; [...v].forEach(t => { const [n, g] = G[t], p = (g - o % g) % g; if (p) s.push(['', p, 'leeg']); s.push([n, g]); o += p + g; }); const e = (4 - o % 4) % 4; if (e) s.push(['', e, 'leeg']); o += e;
      u.innerHTML = `${strook(s, { U: 38 })}<p><b>sizeof = ${o} bytes</b>, waarvan ${o - 6} bytes padding.</p>`;
    });
    check(root, 'struct { char a; long b; } op RV64. Hoe groot is de struct?', [['9 bytes', 'Je vergat de alignment van b.'], ['12 bytes', 'Een long begint op een veelvoud van 8.'], ['16 bytes', '']], 2, '1 byte voor a, 7 bytes padding en 8 bytes voor b.');
  },
});

deel(3, 'pointers', 'Pointers', {
  lead: 'Een <b>pointer</b> is een variabele die het adres van een andere waarde bevat.',
  bron: 'Slides 3 · les 3.1 · boek §2.14',
  bouw(root) {
    tekst(root, `<p>Bij arrays en structs zag je dat de compiler met adressen rekent. In C mag je dat ook zelf.</p>
      ${code('int v = 42;\nint *p = &v;    // p bevat het adres van v\n*p = 7;         // v is nu 7')}
      <p><code>&amp;v</code> geeft het adres van <code>v</code>. <code>*p</code> volgt de pointer: het is de waarde die op dat adres staat (<b>dereferencing</b>). <code>*p</code> mag ook links van een toekenning staan, en dan schrijf je door de pointer heen. Een pointer is wel meer dan een getal, want zijn type zegt wat er op het adres staat, dus hoeveel bytes je moet lezen en hoe. <code>int *p</code> en <code>int* p</code> betekenen overigens hetzelfde. Zelf is een pointer op RV64 altijd 8 bytes groot, waar hij ook naar wijst.</p>
      <p>Met een pointer kan een functie een variabele van haar oproeper veranderen, iets wat in Python of Java niet kan met een gewoon getal:</p>
      ${code('void verhoog(int *p) {\n    *p = *p + 1;\n}\n\nint main() {\n    int x = 5;\n    verhoog(&x);     // x is nu 6\n}')}
      <p>Zo kan een functie ook meer dan één resultaat teruggeven, bijvoorbeeld een uitkomst en een foutcode. De waarde 0 (ook <code>NULL</code>) betekent dat de pointer nergens naar wijst. Wijst <code>p</code> naar een struct, dan is <code>p-&gt;f</code> een korte vorm van <code>(*p).f</code>.</p>
      <p>Je kan ook met pointers rekenen. Tel je 1 op, dan schuift de pointer niet één byte op maar <b>één element</b>:</p>
      <p class="formule">p + i is het adres p + i · sizeof(element)</p>`);
    const el = demo(root, 'Volg de pointers'), balk = add(el, '<div></div>'), v = add(el, '<div class="toestand" style="margin-top:12px"><div data-c></div><div data-m></div><div class="bericht" aria-live="polite"></div></div>');
    const st = [[0, [10, 20, 30, 40], -1, -1, 'De array a staat op adres 0x1000. Elk element is 4 bytes groot.'], [1, [10, 20, 30, 40], 0, -1, 'p krijgt het adres van a[0]: 0x1000.'], [2, [10, 20, 30, 40], 0, 2, 'p + 2 schuift 2 elementen op, dus 2 · 4 = 8 bytes. q is 0x1008.'], [3, [10, 20, 33, 40], 0, 2, '*q = 33 schrijft naar het adres in q. Daardoor verandert a[2].'], [4, [10, 20, 33, 40], 0, 2, 'q − p telt het aantal elementen ertussen: 2. Het is dus niet 8.']];
    const stop = speler(balk, st.length, i => {
      const [r, a, p, q, t] = st[i]; $('[data-c]', v).innerHTML = code('int a[4] = {10, 20, 30, 40};\nint *p = &a[0];\nint *q = p + 2;\n*q = 33;\nlong d = q - p;', { merk: [r] });
      $('[data-m]', v).innerHTML = strook(a.map((x, k) => [`${x}`, 4, k === q && i >= 3 ? 'groen' : '', [k === p ? '↑ p' : '', k === q ? '↑ q' : ''].join('') || `a[${k}]`]), { U: 24, adres: b => `0x${(0x1000 + b).toString(16)}` }); $('.bericht', v).innerHTML = `<div>${t}</div>`;
    });
    tekst(root, `<p>Daarmee liggen arrays en pointers heel dicht bij elkaar. Gebruik je de naam van een array in een uitdrukking, dan wordt hij een pointer naar het eerste element (hij <b>decays</b>), en <code>a[i]</code> betekent per definitie <code>*(a + i)</code>. Daarom doen deze twee functies hetzelfde en worden ze naar gelijkaardige code vertaald:</p>
      ${naast('int sum(int *a, int n) {\n  int s = 0;\n  for (int i = 0; i < n; i++)\n    s = s + a[i];\n  return s;\n}', 'int sum(int *a, int n) {\n  int s = 0;\n  for (int *p = a; p < a + n; p++)\n    s = s + *p;\n  return s;\n}', 'Met index', 'Met pointer')}
      <p>Geef je een array aan een functie, dan krijgt die dus enkel het adres en geen kopie. Ook de lengte reist niet mee: tijdens het uitvoeren weet C niet hoe lang een array is. Je geeft de lengte apart door, zoals <code>n</code> hierboven, of je duidt het einde aan zoals bij een string.</p>
      <p>Ten slotte kan je met een <b>cast</b> het type van een pointer veranderen. Het adres blijft gelijk, maar de bytes worden anders gelezen:</p>
      ${code('int v = 0x01020304;\nuint8_t *b = (uint8_t *) &v;   // b[0] is 0x04')}
      <p>Hier lees je de 4 bytes van een <code>int</code> één voor één, en je ziet ze in little-endian volgorde: 04, 03, 02, 01. Zo kan je ook een pointer in een geheel getal omzetten en terug, waarvoor <code>uintptr_t</code> groot genoeg is. Een cast kost geen enkele instructie, maar de compiler controleert ook niets. Lees je verkeerd, dan is het gedrag niet gedefinieerd en krijg je geen foutmelding. Het is een krachtig middel en een klassieke bron van bugs. Tot nu toe wees een pointer naar iets dat al bestond, maar je kan ook zelf geheugen aanvragen.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'long *p bevat 0x2000. Wat is p + 3 op RV64?', juist: 2, uitleg: '3 · 8 = 24 = 0x18.', opties: [['0x2003', 'Je telt elementen, geen bytes.'], ['0x200C', 'Een long is 8 bytes op RV64.'], ['0x2018']] },
      { v: 'Wat is a[2] nog?', juist: 0, uitleg: 'Zo is indexeren gedefinieerd.', opties: [['*(a + 2)'], ['*a + 2', 'Dat is a[0] + 2.'], ['&a + 2']] },
    ]);
    return stop;
  },
});

deel(3, 'malloc', 'malloc en linked lists', {
  lead: 'Weet je pas tijdens het uitvoeren hoeveel geheugen je nodig hebt? Dan vraag je het met <b>malloc</b>.',
  bron: 'Slides 3 · les 3.1',
  bouw(root) {
    tekst(root, `<p>Voor globale en lokale variabelen weet de compiler vooraf hoe groot ze zijn en hoe lang ze bestaan. Voor een lijst die groeit zolang de gebruiker gegevens invoert, kan dat niet. Daarvoor vraag je tijdens het uitvoeren geheugen met <code>malloc(n)</code>. Die functie zoekt een vrij blok van n bytes en geeft het adres terug, of 0 als er geen plaats meer is. Het is wat Java onder de motorkap doet bij <code>new</code>, met één groot verschil. C heeft geen garbage collector, dus je geeft het blok zelf terug met <code>free(p)</code>. Zo maak je bijvoorbeeld met <code>malloc(n * sizeof(int))</code> een array waarvan je de lengte vooraf niet kende.</p>
      <p>Samen met structs en pointers bouw je hiermee gegevensstructuren van om het even welke grootte. Het klassieke voorbeeld is de <b>linked list</b>, waarin elk element een waarde bevat en een pointer naar het volgende. De laatste pointer is 0.</p>
      ${code('struct ListNode {\n    unsigned int value;\n    struct ListNode *next;\n};')}
      <p>Door alignment begint de pointer van 8 bytes pas op offset 8, zodat een element 16 bytes groot is:</p>
      ${strook([['value', 4], ['', 4, 'leeg'], ['next', 8, 'groen']], { U: 30 })}
      <p>Vooraan een element toevoegen is dan: een blok vragen, beide velden invullen en het adres van het nieuwe blok teruggeven.</p>
      ${code('struct ListNode *prepend(struct ListNode *list, unsigned int v) {\n    struct ListNode *n = malloc(sizeof(struct ListNode));\n    n->value = v;\n    n->next  = list;\n    return n;\n}')}
      <p>In assembly is <code>malloc</code> een gewone functieoproep. Je mag hieronder gerust vooruitlopen op de afspraken rond functies, die verderop komen. Let nu vooral op wat er op de <b>heap</b> verschijnt, het deel van het geheugen waaruit malloc zijn blokken haalt.</p>`);
    const stop = programma(root, 'prepend in assembly', { bron: '.text\nmain:\n  li   a0, 0          # lege lijst\n  li   a1, 10\n  call prepend\n  li   a1, 20\n  call prepend\n  j    einde\nprepend:\n  addi sp, sp, -32\n  sd   ra, 24(sp)\n  sd   a0, 16(sp)     # bewaar list\n  sd   a1, 8(sp)      # bewaar v\n  li   a0, 16         # sizeof\n  call malloc\n  ld   t0, 16(sp)\n  ld   t1, 8(sp)\n  sw   t1, 0(a0)      # n->value = v\n  sd   t0, 8(a0)      # n->next = list\n  ld   ra, 24(sp)\n  addi sp, sp, 32\n  ret\neinde:', regs: ['ra', 'sp', 'a0', 'a1', 't0', 't1'], mem: [{ naam: 'Heap', adres: Riscv.HEAP, n: 4, maat: 8, namen: ['value', 'next', 'value', 'next'] }] }, 'We voegen 10 toe en daarna 20. De lijst is dan 20 → 10.');
    tekst(root, `<p>Het volledige voorbeeld uit de les voegt 10, 20 en 30 toe, telt ze op en ruimt de lijst op. Om de som te maken volg je de pointers tot je 0 tegenkomt. Bij het opruimen moet je <code>next</code> bewaren vóór je het element vrijgeeft, want na <code>free</code> mag je er niet meer in lezen.</p>
      ${code('unsigned int sum(struct ListNode *list) {\n    unsigned int s = 0;\n    for (struct ListNode *p = list; p != 0; p = p->next)\n        s += p->value;\n    return s;\n}\n\nvoid free_list(struct ListNode *list) {\n    while (list != 0) {\n        struct ListNode *next = list->next;\n        free(list);\n        list = next;\n    }\n}')}
      <p>Zo’n lijst schrijf je één keer en gebruik je in veel programma’s. Daarom staat ze in een apart bestand. Elk <code>.c</code>-bestand is een <b>compilation unit</b> die de compiler afzonderlijk verwerkt, zonder de andere te zien. Wil <code>main.c</code> een functie uit <code>list.c</code> gebruiken, dan moet de compiler toch haar naam en types kennen. C maakt daarvoor onderscheid tussen twee begrippen. Een <b>definition</b> maakt de functie of variabele echt en mag maar één keer voorkomen. Een <b>declaration</b> kondigt enkel aan dat ze bestaat, zoals <code>int f(int);</code> (een <b>function prototype</b>) of <code>extern int g;</code>. De gedeelde declarations zet je in een <b>header file</b>, die de <b>preprocessor</b> bij <code>#include</code> letterlijk in je bestand kopieert. Met <code>&lt;stdio.h&gt;</code> verwijs je naar een header van een bibliotheek, met <code>"list.h"</code> naar een van jezelf.</p>
      ${naast('/* list.h: de declarations */\nstruct ListNode {\n    unsigned int value;\n    struct ListNode *next;\n};\nstruct ListNode *prepend(\n    struct ListNode *list, unsigned int v);\nunsigned int sum(struct ListNode *list);\nvoid free_list(struct ListNode *list);', '/* main.c: gebruikt de lijst */\n#include <stdio.h>\n#include "list.h"\n\nint main() {\n    unsigned int a[3] = {10, 20, 30};\n    struct ListNode *list = 0;\n    for (int i = 0; i < 3; i++)\n        list = prepend(list, a[i]);\n    printf("sum = %u\\n", sum(list)); // sum = 60\n    free_list(list);\n    return 0;\n}', 'list.h', 'main.c')}
      <p>De definitions van de drie functies staan in <code>list.c</code>, dat zelf ook <code>list.h</code> insluit. In de oefeningen (<code>02-basic-c-programming</code> en <code>03-compilation-and-dynamic-data</code>) schrijf je zulke C zelf, en daarna zo’n linked list in assembly. Nu je weet wat er in het geheugen moet staan, kan de vertaling beginnen.</p>`);
    check(root, 'Wat gebeurt er als main.c list.h vergeet, maar wel sum(list) oproept?', [['De linker kent sum niet', 'De linker vindt sum wel in list.o.'], ['De compiler kent de naam en het type van sum niet', ''], ['Niets', '']], 1, 'De declaration ontbreekt, dus de compiler kan de oproep niet controleren.');
    return stop;
  },
});
