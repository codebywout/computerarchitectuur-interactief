/* Module 3 · de essentie van C */
deel(3, 'toolchain', 'De toolchain', {
  lead: 'Tussen je broncode en een lopend programma zitten <b>vier programma’s</b>.',
  bron: 'Slides 3 · boek §2.12',
  bouw(root) {
    tekst(root, `<p>Je schrijft C. De processor begrijpt enkel machine code. De <b>toolchain</b> overbrugt dat verschil in stappen:</p>
      ${keten([['file.c', 'broncode'], ['compiler', '', 'prog'], ['file.s', 'assembly'], ['assembler', '', 'prog'], ['file.o', 'object module'], ['linker', '', 'prog'], ['program', 'executable'], ['loader', '', 'prog'], ['geheugen', 'lopend programma']])}
      ${tabel(['Programma', 'Wat het doet'], [['<b>Compiler</b>', 'vertaalt C naar assembly'], ['<b>Assembler</b>', 'zet assembly om in machine code, per bestand'], ['<b>Linker</b>', 'voegt alle object modules en bibliotheken samen tot één executable'], ['<b>Loader</b>', 'zet de executable in het geheugen en start hem']])}
      <p><b>Waarom in stappen?</b> Elke stap heeft één duidelijke taak. Je kan dezelfde assembler gebruiken voor verschillende programmeertalen. En wijzig je één C-bestand van honderd, dan hoef je enkel dat ene opnieuw te compileren en daarna te linken. Dat heet <b>separate compilation</b>.</p>
      <h2>Waarom C?</h2>
      <p>Python en Java verbergen hoe waarden in het geheugen staan. In C kan je dat precies weten: hoeveel bytes een waarde neemt, op welk adres ze staat en in welke volgorde. Daardoor kan je C bijna regel per regel naar RISC-V vertalen.</p>`);
    check(root, 'Je past één van de drie .c-bestanden van een programma aan. Wat moet opnieuw gebeuren?', [['Alles', 'De andere object modules zijn nog geldig.'], ['Dat bestand compileren en assembleren, en alles opnieuw linken', ''], ['Enkel linken', 'De object module van het aangepaste bestand is verouderd.']], 1);
  },
});

deel(3, 'types', 'Types in C', {
  lead: 'Een <b>type</b> zegt twee dingen: hoeveel bytes een waarde neemt, en hoe je die bytes leest.',
  bron: 'Slides 3',
  bouw(root) {
    tekst(root, `<h2>Verschil met Python</h2>
      <p>De opbouw van een C-programma lijkt op Python: functies, toekenningen, if, while. Bij data is er een groot verschil. In Python kan een variabele elke waarde bevatten, hoe groot ook. In C heeft elke variabele een vast type.</p>
      ${naast('int v = 12;\nv = fact(100);\n// overflow: v heeft maar 4 bytes', 'v = 12\nv = fact(100)   # past altijd\nv = [2, 3, 5]   # ander type mag', 'C', 'Python')}
      ${tabel(['Type', 'Bytes (RV64)', 'Betekenis'], [['<code>char</code>', 1, 'teken of klein geheel getal'], ['<code>short</code>', 2, 'geheel getal'], ['<code>int</code>', 4, 'geheel getal'], ['<code>long</code>', '8 (4 op RV32)', 'geheel getal'], ['<code>float</code>', 4, 'floating point'], ['<code>double</code>', 8, 'floating point'], ['pointer', '8 (4 op RV32)', 'adres']])}
      <p>Elk geheel type bestaat ook als <code>unsigned</code>: evenveel bytes, maar anders gelezen. De taal C legt de groottes niet vast. <code>sizeof(int)</code> geeft de grootte op jouw machine. Wil je zekerheid, gebruik dan <code>int8_t</code>, <code>uint32_t</code> en dergelijke uit <code>&lt;stdint.h&gt;</code>. Het getal is het aantal bits.</p>
      <h2>Zelfde bits, andere waarde</h2>
      ${code('uint8_t u = 200;    // bits 1100 1000\nint8_t  s = u;      // dezelfde 8 bits\nprintf("%u %d\\n", u, s);   // 200 -56')}
      <h2>Operatoren</h2>
      ${tabel(['Soort', 'Operatoren'], [['Rekenen', '<code>+ - * / %</code>'], ['Vergelijken', '<code>== != &lt; &lt;= &gt; &gt;=</code>'], ['Logisch (waar of onwaar)', '<code>&amp;&amp; || !</code>'], ['Bit per bit', '<code>&amp; | ^ ~</code>'], ['Schuiven', '<code>&lt;&lt; &gt;&gt;</code>']])}
      <p>De operatoren voor bits doen hetzelfde als de RISC-V-instructies. Drie veelgebruikte vormen:</p>
      <ul><li><code>x &amp; (1 &lt;&lt; i)</code> test bit i: het resultaat is niet 0 als die bit 1 is.</li><li><code>x | (1 &lt;&lt; i)</code> zet bit i op 1.</li><li><code>~x</code> draait alle bits om.</li></ul>`);
    quiz(root, 'Even controleren', [
      { v: 'Wat is 6 & 3, en wat is 6 && 3?', juist: 0, uitleg: '110 & 011 = 010 = 2. Bij && zijn beide getallen waar, dus het resultaat is 1.', opties: [['2 en 1'], ['1 en 2'], ['2 en 2']] },
      { v: 'x = 5 (0101). Wat is x | (1 << 1)?', juist: 1, uitleg: '1 << 1 = 0010, en 0101 | 0010 = 0111.', opties: [['5'], ['7'], ['6']] },
    ]);
  },
});

deel(3, 'structs', 'Arrays, strings en structs', {
  lead: 'Samengestelde data is niets meer dan een <b>afspraak</b> over welke bytes na elkaar staan.',
  bron: 'Slides 3',
  bouw(root) {
    tekst(root, `<h2>Array</h2>
      <p><code>int a[4] = {10, 20, 30, 40};</code> reserveert 4 · 4 = 16 bytes. De naam <code>a</code> staat voor het adres van het eerste element.</p>
      ${strook([['10', 4, '', 'a[0]'], ['20', 4, '', 'a[1]'], ['30', 4, '', 'a[2]'], ['40', 4, '', 'a[3]']], { U: 22 })}
      <h2>String</h2>
      <p><code>char s[] = "Hi";</code> neemt 3 bytes in: twee tekens en de afsluitende byte <code>'\\0'</code>.</p>
      <h2>Struct</h2>
      <p>Een <b>struct</b> groepeert velden met een naam, ook van verschillende types. De compiler zet <code>p.x</code> om in een vaste offset vanaf het begin van de struct.</p>
      ${code('struct Item {\n    char id;\n    int  x;\n    int  y;\n};')}
      ${strook([['id', 1], ['padding', 3, 'leeg'], ['x', 4], ['y', 4]], { U: 34 })}
      ${kader('Alignment en padding', '<p>Een waarde van n bytes begint op een adres dat een veelvoud is van n. Zo kan de hardware ze in één keer lezen. Dat heet <b>alignment</b>. De compiler laat daarom soms bytes ongebruikt: <b>padding</b>. Ook achteraan kan er padding komen, zodat het volgende element van een array weer goed begint.</p>')}
      <p>Deze struct is dus 12 bytes groot, niet 1 + 4 + 4 = 9.</p>`);
    const d = demo(root, 'De volgorde van de velden telt', '<p>Dezelfde drie velden: twee keer char en één keer int. Enkel de volgorde verschilt.</p>'), k = add(d, '<div style="margin-bottom:12px"></div>'), u = add(d, '<div></div>');
    const G = { c: ['char', 1], i: ['int', 4] };
    keuze(k, 'Volgorde', [['cic', 'char, int, char'], ['cci', 'char, char, int'], ['icc', 'int, char, char']], 'cic', v => {
      let o = 0; const s = []; [...v].forEach(t => { const [n, g] = G[t], p = (g - o % g) % g; if (p) s.push(['', p, 'leeg']); s.push([n, g]); o += p + g; }); const e = (4 - o % 4) % 4; if (e) s.push(['', e, 'leeg']); o += e;
      u.innerHTML = `${strook(s, { U: 38 })}<p><b>sizeof = ${o} bytes</b>, waarvan ${o - 6} bytes padding.</p>`;
    });
    check(root, 'struct { char a; long b; } op RV64. Hoe groot is de struct?', [['9 bytes', 'Je vergat de alignment van b.'], ['12 bytes', 'Een long begint op een veelvoud van 8.'], ['16 bytes', '']], 2, '1 byte voor a, 7 bytes padding en 8 bytes voor b.');
  },
});

deel(3, 'pointers', 'Pointers', {
  lead: 'Een <b>pointer</b> is een variabele die een adres bevat.',
  bron: 'Slides 3 · boek §2.14',
  bouw(root) {
    tekst(root, `<h2>Adres nemen en volgen</h2>
      ${code('int v = 42;\nint *p = &v;    // p bevat het adres van v\n*p = 7;         // v is nu 7')}
      <ul><li><code>&amp;v</code> geeft het adres van v.</li><li><code>*p</code> volgt de pointer: het is de waarde op dat adres. Dat heet <b>dereferencing</b>.</li></ul>
      <p>Met een pointer kan een functie een variabele van haar oproeper wijzigen. De waarde 0 (ook <code>NULL</code>) wijst naar niets. Wijst p naar een struct, dan is <code>p-&gt;f</code> een korte vorm van <code>(*p).f</code>.</p>
      <p>Elke pointer is op RV64 even groot: 8 bytes. Het type zegt enkel wat er op het adres staat.</p>
      <h2>Rekenen met pointers</h2>
      <p>Tel je 1 op bij een pointer, dan schuift hij <b>één element</b> op, niet één byte.</p>
      <p class="formule">p + i is het adres p + i · sizeof(element)</p>`);
    const el = demo(root, 'Volg de pointers'), balk = add(el, '<div></div>'), v = add(el, '<div class="toestand" style="margin-top:12px"><div data-c></div><div data-m></div><div class="bericht" aria-live="polite"></div></div>');
    const st = [[0, [10, 20, 30, 40], -1, -1, 'De array a staat op adres 0x1000. Elk element is 4 bytes groot.'], [1, [10, 20, 30, 40], 0, -1, 'p krijgt het adres van a[0]: 0x1000.'], [2, [10, 20, 30, 40], 0, 2, 'p + 2 schuift 2 elementen op, dus 2 · 4 = 8 bytes. q is 0x1008.'], [3, [10, 20, 33, 40], 0, 2, '*q = 33 schrijft naar het adres in q. Daardoor verandert a[2].'], [4, [10, 20, 33, 40], 0, 2, 'q − p telt het aantal elementen ertussen: 2. Het is dus niet 8.']];
    const stop = speler(balk, st.length, i => {
      const [r, a, p, q, t] = st[i]; $('[data-c]', v).innerHTML = code('int a[4] = {10, 20, 30, 40};\nint *p = &a[0];\nint *q = p + 2;\n*q = 33;\nlong d = q - p;', { merk: [r] });
      $('[data-m]', v).innerHTML = strook(a.map((x, k) => [`${x}`, 4, k === q && i >= 3 ? 'groen' : '', [k === p ? '↑ p' : '', k === q ? '↑ q' : ''].join('') || `a[${k}]`]), { U: 24, adres: b => `0x${(0x1000 + b).toString(16)}` }); $('.bericht', v).innerHTML = `<div>${t}</div>`;
    });
    tekst(root, `<h2>Arrays en pointers</h2>
      <p>Gebruik je de naam van een array in een uitdrukking, dan wordt hij een pointer naar het eerste element. En <code>a[i]</code> is per definitie hetzelfde als <code>*(a + i)</code>. Daarom doen deze twee functies hetzelfde:</p>
      ${naast('int sum(int *a, int n) {\n  int s = 0;\n  for (int i = 0; i < n; i++)\n    s = s + a[i];\n  return s;\n}', 'int sum(int *a, int n) {\n  int s = 0;\n  for (int *p = a; p < a + n; p++)\n    s = s + *p;\n  return s;\n}', 'Met index', 'Met pointer')}
      <p>Geef je een array mee aan een functie, dan krijgt die enkel het adres, geen kopie. C weet tijdens het uitvoeren niet hoe lang een array is. Geef de lengte dus apart mee.</p>
      <h2>Pointer cast</h2>
      ${code('int v = 0x01020304;\nuint8_t *b = (uint8_t *) &v;   // b[0] is 0x04')}
      <p>Een <b>cast</b> verandert het type van een pointer, niet het adres. Hier lezen we dezelfde 4 bytes nu één voor één. Je ziet dan de little-endian volgorde. Een cast kost geen instructies, maar de compiler controleert ook niets.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'long *p bevat 0x2000. Wat is p + 3 op RV64?', juist: 2, uitleg: '3 · 8 = 24 = 0x18.', opties: [['0x2003', 'Je telt elementen, geen bytes.'], ['0x200C', 'Een long is 8 bytes op RV64.'], ['0x2018']] },
      { v: 'Wat is a[2] nog?', juist: 0, uitleg: 'Zo is indexeren gedefinieerd.', opties: [['*(a + 2)'], ['*a + 2', 'Dat is a[0] + 2.'], ['&a + 2']] },
    ]);
    return stop;
  },
});

deel(3, 'malloc', 'malloc en linked lists', {
  lead: 'Weet je pas tijdens het uitvoeren hoeveel geheugen je nodig hebt? Dan vraag je het met <b>malloc</b>.',
  bron: 'Slides 3',
  bouw(root) {
    tekst(root, `<ul><li><code>malloc(n)</code> zoekt een vrij blok van n bytes en geeft het adres terug, of 0 als er geen plaats is.</li><li><code>free(p)</code> geeft het blok terug. C doet dat nooit vanzelf: er is geen garbage collector.</li></ul>
      <h2>Een linked list</h2>
      <p>Elk element bevat een waarde en een pointer naar het volgende element:</p>
      ${code('struct ListNode {\n    unsigned int value;\n    struct ListNode *next;\n};')}
      ${strook([['value', 4], ['', 4, 'leeg'], ['next', 8, 'groen']], { U: 30 })}
      <p>De pointer is 8 bytes groot en begint dus op offset 8. Vooraan een element toevoegen:</p>
      ${code('struct ListNode *prepend(struct ListNode *list, unsigned int v) {\n    struct ListNode *n = malloc(sizeof(struct ListNode));\n    n->value = v;\n    n->next  = list;\n    return n;\n}')}`);
    const stop = programma(root, 'prepend in assembly', { bron: '.text\nmain:\n  li   a0, 0          # lege lijst\n  li   a1, 10\n  call prepend\n  li   a1, 20\n  call prepend\n  j    einde\nprepend:\n  addi sp, sp, -32\n  sd   ra, 24(sp)\n  sd   a0, 16(sp)     # bewaar list\n  sd   a1, 8(sp)      # bewaar v\n  li   a0, 16         # sizeof\n  call malloc\n  ld   t0, 16(sp)\n  ld   t1, 8(sp)\n  sw   t1, 0(a0)      # n->value = v\n  sd   t0, 8(a0)      # n->next = list\n  ld   ra, 24(sp)\n  addi sp, sp, 32\n  ret\neinde:', regs: ['ra', 'sp', 'a0', 'a1', 't0', 't1'], mem: [{ naam: 'Heap', adres: Riscv.HEAP, n: 4, maat: 8, namen: ['value', 'next', 'value', 'next'] }] }, 'We voegen 10 toe, en daarna 20. De lijst is dan 20 → 10. Merk op dat <code>prepend</code> haar argumenten bewaart, want <code>malloc</code> mag de a- en t-registers overschrijven.');
    tekst(root, `<h2>De lijst doorlopen en opruimen</h2>
      ${code('for (struct ListNode *p = list; p != 0; p = p->next)\n    s += p->value;')}
      <p>Bij het opruimen moet je <code>next</code> eerst bewaren. Na <code>free(list)</code> mag je <code>list</code> niet meer gebruiken.</p>
      ${code('while (list != 0) {\n    struct ListNode *next = list->next;\n    free(list);\n    list = next;\n}')}
      <h2>Meerdere bestanden</h2>
      <p>Elk .c-bestand is een <b>compilation unit</b>: de compiler verwerkt het apart.</p>
      <ul><li>Een <b>definition</b> maakt een functie of variabele. Er is er precies één.</li><li>Een <b>declaration</b> kondigt enkel de naam en het type aan, bijvoorbeeld <code>int f(int);</code> of <code>extern int g;</code>.</li></ul>
      <p>Gedeelde declarations zet je in een <b>header file</b> (.h). <code>#include "list.h"</code> kopieert die tekst letterlijk in je bestand.</p>`);
    check(root, 'Wat gebeurt er als main.c list.h vergeet, maar wel sum(list) oproept?', [['De linker kent sum niet', 'De linker vindt sum wel in list.o.'], ['De compiler kent de naam en het type van sum niet', ''], ['Niets', '']], 1, 'De declaration ontbreekt, dus de compiler kan de oproep niet controleren.');
    return stop;
  },
});
