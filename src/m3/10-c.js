/* Module 3 · de toolchain en de essentie van C */
deel(3, 'toolchain', 'De toolchain', {
  lead: 'De processor begrijpt de tekst niet die je als programmeur schrijft. Voor je programma kan starten, wordt die tekst daarom in enkele stappen omgezet in instructies in het geheugen.',
  bron: 'Opname 03 Les 1, 3:16–10:14 · slides 3, p. 3–4 · boek §2.12',
  bouw(root) {
    tekst(root, `<p>In module 2 schreef je zelf RISC-V. Dat gaat traag, en een kleine fout geeft al vreemde problemen. Meestal schrijf je daarom in een taal zoals Python, Java of C. Die tekst heet <b>broncode</b> (source code), en de processor kan er niets mee.</p>
      <p>Hij voert enkel machine code uit, en die moet als bits in het geheugen staan, samen met de data. De programma’s die je broncode tot daar brengen, heten samen de <b>toolchain</b>. Voor C zijn het er vier, en elk werkt verder met wat het vorige maakte. Hieronder bestaat het programma uit twee bestanden, <code>main.c</code> en <code>list.c</code>, en gebruikt het ook code uit een bibliotheek, <code>lib.a</code>.</p>
      ${toolchainfiguur()}
      ${tabel(['Programma', 'Krijgt', 'Maakt'], [['<b>Compiler</b>', 'C (<code>file.c</code>)', 'assembly (<code>file.s</code>)'], ['<b>Assembler</b>', 'die assembly', 'een <b>object module</b> (<code>file.o</code>): de machine code van dat ene bestand'], ['<b>Linker</b>', 'alle object modules en bibliotheken (<code>lib.a</code>)', 'een <b>executable</b>: één volledig programma'], ['<b>Loader</b>', 'de executable', 'een programma in het geheugen, klaar om te starten']])}
      <p>Een <b>bibliotheek</b> (library) is code die iemand anders al geschreven en vertaald heeft, bijvoorbeeld om tekst op het scherm te zetten.</p>
      <h2>Waarom niet in één keer?</h2>
      <p>Stappen maken het werk eenvoudiger. Een if vertalen naar assembly is makkelijker dan meteen naar bits. Er is ook een belangrijkere reden. Je schrijft bijna nooit een volledig programma. In een team werken anderen aan de rest, en zelfs een programma dat enkel ‘Hello’ toont, gebruikt een functie uit een bibliotheek.</p>
      <p>Elk bestand moet je dus apart kunnen vertalen, ook als de andere stukken nog ontbreken. Dat heet <b>separate compilation</b>. Stel dat een programma uit honderd bestanden bestaat en dat je er één aanpast. Dan gaat enkel dat ene opnieuw door de compiler en de assembler. Daarna past de linker de honderd object modules weer in elkaar.</p>
      <p>Omdat elke stap een vaste in- en uitvoer heeft, kan je ze ook los van elkaar vervangen. Een compiler voor een andere taal kan bijvoorbeeld dezelfde assembler en linker gebruiken.</p>
      <p>We volgen de weg in dezelfde volgorde, en beginnen dus bij de broncode. Daarvoor gebruiken we C, een taal die je misschien nog niet kent.</p>`);
    kern(root, ['De <b>toolchain</b> brengt broncode tot in het geheugen: compiler, assembler, linker en loader.', 'De compiler maakt assembly, de assembler een <b>object module</b>, de linker een <b>executable</b>. De loader start die.', '<b>Separate compilation</b>: elk bestand wordt apart vertaald, en de linker voegt alles samen.']);
  },
});

deel(3, 'c', 'C naast Python', {
  lead: 'In dit hoofdstuk gebruiken we C, ook al ken je al Python. C toont namelijk hoe je gegevens in het geheugen staan, en dat heb je nodig om te begrijpen hoe een programma vertaald wordt.',
  bron: 'Opname 03 Les 1, 10:14–20:48 · slides 3, p. 6–9',
  bouw(root) {
    tekst(root, `<p>Denk aan een dictionary in Python. Welke bytes stellen die voor, en op welk adres staan ze? Waarschijnlijk heb je geen idee, en om te programmeren hoeft dat ook niet. Python en Java verbergen zulke details. Wie een programma naar machine code wil vertalen, moet ze wel kennen.</p>
      <p>In C kan je van elke variabele zeggen hoe groot ze is en waar ze staat. C staat van alle gestructureerde talen het dichtst bij de hardware, en is daardoor vrij rechtstreeks naar RISC-V te vertalen. We gebruiken er enkel een klein deel van. Lijsten en dictionaries kan je daar zelf mee bouwen, en dan worden ze vanzelf mee vertaald.</p>
      <h2>Dezelfde bouw</h2>
      <p>Zet je een programma in C en in Python naast elkaar, dan zie je vooral gelijkenissen. Deze functie zoekt het eerste Fibonacci-getal dat minstens n is.</p>
      ${naast('#include <stdio.h>\n\nint fib(int n) {\n    int f1 = 1;\n    int f2 = 1;\n    while (f2 < n) {\n        int temp = f2;\n        f2 = f2 + f1;\n        f1 = temp;\n    }\n    return f2;\n}\n\nint main() {\n    printf("%d\\n", fib(100));\n    return 0;\n}', 'def fib(n):\n    f1 = 1\n    f2 = 1\n    while f2 < n:\n        temp = f2\n        f2 = f2 + f1\n        f1 = temp\n    return f2\n\ndef main():\n    print(fib(100))\n\nmain()', 'C', 'Python')}
      <p>Allebei tonen ze 144. Een programma in C bestaat uit functies en globale variabelen, en begint altijd bij <code>main</code>. Functies kunnen elkaar en zichzelf oproepen, en if en while werken zoals je gewoon bent. Enkel de schrijfwijze verschilt.</p>
      ${tabel(['In C', 'Betekenis'], [['<code>int n</code>', 'het <b>type</b> staat voor de naam: n is een geheel getal'], ['<code>int fib(int n)</code>', 'fib krijgt een int en geeft een int terug'], ['<code>void f()</code>', 'f krijgt niets en geeft niets terug'], ['<code>x = 5;</code>', 'elke opdracht eindigt op een puntkomma'], ['<code>{ … }</code>', 'een blok; inspringen doe je enkel voor de lezer'], ['<code>// …</code> of <code>/* … */</code>', 'commentaar'], ['<code>for (i = 0; i &lt; n; i++)</code>', 'een lus: begin, voorwaarde en stap; <code>i++</code> is kort voor <code>i = i + 1</code>']])}
      <p><code>printf</code> zet tekst op het scherm. Op de plaats van <code>%d</code> komt een getal, en <code>\\n</code> begint een nieuwe regel. De regel met <code>#include</code> maakt die functie bekend. Hoe dat werkt, lees je bij <a href="#m3-modules">programma’s in meerdere bestanden</a>.</p>
      <h2>Andere data</h2>
      <p>Het echte verschil zit in de variabelen. Neem een functie <code>fact(n)</code> die 1 · 2 · … · n berekent.</p>
      ${naast('int v = 12;\nv = fact(100);   // overflow', 'v = 12\nv = fact(100)    # past altijd\nv = [2, 3, 5]    # mag ook', 'C', 'Python')}
      <p>Het product van 1 tot 100 telt 158 cijfers. Python maakt daar plaats voor, en zet er evengoed een lijst in. In C is <code>v</code> een <code>int</code> van 4 bytes. Net als in een register past het getal er niet in, en blijven enkel de laagste 32 bits over. Die zijn hier allemaal 0, dus v wordt 0.</p>
      <p>Elke variabele en elke parameter heeft in C dus een type, en dat ligt vast. Het zegt twee dingen: hoeveel bytes de waarde inneemt, en hoe je die bytes leest.</p>`);
    kern(root, ['C toont wat Python verbergt: hoe data als bytes in het geheugen staat.', 'De bouw van een programma is dezelfde: functies, if, while en oproepen, met <code>main</code> als begin.', 'Een <b>type</b> bepaalt de grootte in bytes en hoe je die bytes leest.']);
  },
});

deel(3, 'types', 'Types in C', {
  lead: 'Dezelfde byte kan 200 of −56 betekenen, afhankelijk van hoe je ze leest. In C leg je dat vast door elke variabele een type te geven.',
  bron: 'Opname 03 Les 1, 21:12–38:38 · slides 3, p. 10–12',
  bouw(root) {
    tekst(root, `<p>C heeft maar enkele eenvoudige types, de <b>primitive types</b>.</p>
      ${tabel(['Type', 'Bytes', 'Waarvoor'], [['<code>char</code>', 1, 'een teken of een klein geheel getal'], ['<code>short</code>', 2, 'een geheel getal'], ['<code>int</code>', 4, 'een geheel getal'], ['<code>long</code>', 8, 'een geheel getal'], ['<code>float</code>', 4, 'een floating-point getal'], ['<code>double</code>', 8, 'een floating-point getal']])}
      <p>Een <code>short</code>, <code>int</code> of <code>long</code> is signed, dus in two’s complement. Met <code>unsigned</code> ervoor neemt het type evenveel bytes in, maar worden ze als een positief getal gelezen.</p>
      <p>De groottes in de tabel gelden voor RV64. De taal zelf legt ze niet vast, en op RV32 is een <code>long</code> maar 4 bytes. Met <code>sizeof(int)</code> vraag je de grootte op. Moet ze overal gelijk zijn, dan gebruik je types zoals <code>int8_t</code>, <code>uint16_t</code> of <code>uint32_t</code>. Het getal in de naam is het aantal bits, en de u staat voor unsigned.</p>
      <h2>Dezelfde byte, twee getallen</h2>
      <p>Dit programma zet dezelfde acht bits in twee variabelen van een verschillend type.</p>
      ${code('uint8_t u = 200;         // bits 1100 1000\nint8_t  s = u;           // dezelfde bits\nprintf("%u %d\\n", u, s); // toont 200 -56')}
      <p>Bij <code>printf</code> toont <code>%u</code> een unsigned getal en <code>%d</code> een signed getal. Unsigned gelezen is 1100 1000 gelijk aan 128 + 64 + 8 = 200. Signed telt de hoogste bit negatief, en krijg je −128 + 64 + 8 = −56. In RISC-V maakte je die keuze in de instructie, met <code>lb</code> of <code>lbu</code>. In C maak je ze in het type, en de compiler kiest daarna de juiste load.</p>
      <h2>Variabelen in het geheugen</h2>
      <p>In de les worden enkele globale variabelen met een debugger bekeken. Met <code>&amp;c1</code> vraag je daar het adres van <code>c1</code> op.</p>
      ${code('char  c1 = -1;\nchar  c2 = 1;\nshort s1 = -1;\nshort s2 = 1;\nint   i1 = -1;\nint   i2 = 1;')}
      <p>De eerste staat op adres 0x12050. Dit zijn de bytes vanaf daar, met bovenaan de laatste twee cijfers van het adres.</p>
      ${strook([['ff', 1, '', 'c1'], ['01', 1, '', 'c2'], ['ff ff', 2, '', 's1'], ['01 00', 2, '', 's2'], ['00 00', 2, 'leeg', 'leeg'], ['ff ff ff ff', 4, '', 'i1'], ['01 00 00 00', 4, '', 'i2']], { U: 24, adres: a => (0x50 + a).toString(16), aria: 'Zes variabelen na elkaar, met twee ongebruikte bytes voor i1' })}
      <p>De compiler zet ze gewoon na elkaar. Elk type krijgt zijn aantal bytes, en die staan in little-endian volgorde. De 1 in <code>i2</code> is 01 00 00 00.</p>
      <p>Voor <code>i1</code> blijven er twee bytes ongebruikt. Op sommige processoren is een load namelijk sneller als het adres een veelvoud is van de grootte. Een <code>int</code> begint daarom bij voorkeur op een veelvoud van 4, een <code>long</code> op een veelvoud van 8. Dat heet <b>natural alignment</b>. Adres 0x12056 is geen veelvoud van 4, dus schuift de compiler op naar 0x12058. De ongebruikte bytes heten <b>padding</b>. De precieze regels hoef je niet te kennen, maar je moet padding wel herkennen als je in het geheugen kijkt.</p>
      <h2>Operatoren</h2>
      ${tabel(['Soort', 'Operatoren'], [['Rekenen', '<code>+ - * / %</code>'], ['Vergelijken', '<code>== != &lt; &lt;= &gt; &gt;=</code>'], ['Logisch', '<code>&amp;&amp;</code> (en), <code>||</code> (of), <code>!</code> (niet)'], ['Per bit', '<code>&amp;</code> (and), <code>|</code> (or), <code>^</code> (xor), <code>~</code> (not)'], ['Schuiven', '<code>&lt;&lt; &gt;&gt;</code>']])}
      <p>Waar is in C het getal 1 en onwaar het getal 0, dus <code>3 &gt; 4</code> is 0. Omgekeerd telt elk getal behalve 0 als waar. Let op het verschil tussen <code>&amp;&amp;</code> en <code>&amp;</code>. In <code>6 &amp;&amp; 3</code> zijn beide getallen waar, dus het antwoord is 1. In <code>6 &amp; 3</code> vergelijk je bit per bit, dus 110 en 011 geven 010, of 2.</p>
      <p>De operatoren per bit doen precies wat de RISC-V-instructies met dezelfde naam doen. Deze drie vormen kom je vaak tegen.</p>
      ${code('x & (1 << i)  // niet 0 als bit i 1 is\nx | (1 << i)  // zet bit i op 1\n~x            // keer alle bits om')}
      <p>Is x bijvoorbeeld 1, dan geeft <code>x | (1 &lt;&lt; 5)</code> de bits 00 0001 en 10 0000 samen. Dat is 10 0001, of 33.</p>
      <p>Met losse waarden kom je niet ver. Meestal horen er meerdere bij elkaar.</p>`);
    kern(root, ['Op RV64 is een char 1 byte, een short 2, een int 4 en een long 8. <code>sizeof</code> geeft de grootte.', '<code>unsigned</code> verandert de bytes niet, enkel hoe je ze leest.', '<b>Natural alignment</b>: een waarde van n bytes begint op een veelvoud van n. Ervoor kan <b>padding</b> staan.', '<code>&amp;&amp;</code> werkt op hele getallen als waar of onwaar, <code>&amp;</code> bit per bit.']);
  },
});

deel(3, 'structs', 'Arrays, strings en structs', {
  lead: 'Vaak horen meerdere waarden bij elkaar, zoals de letters van een naam of de gegevens van één persoon. Hier zie je hoe je ze in C samen bewaart, en hoe ze dan in het geheugen staan.',
  bron: 'Opname 03 Les 1, 38:38–55:01 · slides 3, p. 13–14',
  bouw(root) {
    tekst(root, `<p>C heeft drie manieren om grotere dingen te bouwen: arrays, structs en pointers. De eenvoudigste is de <b>array</b>, een vast aantal waarden van hetzelfde type. In het geheugen staan ze vlak na elkaar, net als in module 2.</p>
      ${code('int a[4] = {10, 20, 30, 40};')}
      ${strook([['10', 4, '', 'a[0]'], ['20', 4, '', 'a[1]'], ['30', 4, '', 'a[2]'], ['40', 4, '', 'a[3]']], { U: 24, aria: 'Array van vier ints, samen 16 bytes' })}
      <p>De naam <code>a</code> staat voor het adres van het eerste element. Element <code>a[i]</code> staat op dat adres plus i keer de grootte van een element.</p>
      <p>Een array kan ook meer dimensies hebben, zoals deze matrix.</p>
      ${code('int b[2][2] = {{1, 2}, {3, 4}};')}
      <p>C ziet dat als een array van twee rijen, en zet de rijen na elkaar. Dat heet <b>row-major order</b>. In het geheugen staan dus gewoon de ints 1, 2, 3 en 4. Je krijgt precies dezelfde 16 bytes met <code>int c[4] = {1, 2, 3, 4}</code>. Het lukt zelfs met <code>short d[8] = {1, 0, 2, 0, 3, 0, 4, 0}</code>, want de int 1 bestaat uit de bytes 01 00 00 00. Aan de bytes zie je dus niet wat ze voorstellen. Dat zegt enkel het type.</p>
      <h2>Strings</h2>
      <p>Een string is een array van <code>char</code>, met achteraan een extra byte 0. Die schrijf je als <code>'\\0'</code>, en ze duidt het einde aan. Een string van twee tekens neemt daardoor drie bytes in. De lengte hoef je niet zelf te tellen.</p>
      ${code('char s[] = "Hi";    // sizeof(s) is 3')}
      ${strook([["'H'", 1, '', 's[0]'], ["'i'", 1, '', 's[1]'], ['\\0', 1, 'groen', 's[2]']], { U: 60, aria: 'De tekens H en i, en dan een byte 0' })}
      <h2>Structs</h2>
      <p>Horen er waarden van <b>verschillende</b> types bij elkaar, dan gebruik je een <b>struct</b>. Vergelijk het met een object zonder methoden. Elk veld heeft een type en een naam.</p>
      ${code('struct Item {\n    char id;\n    int  x;\n    int  y;\n};\n\nstruct Item p;  // variabele van dit type\np.x = 5;        // zet het veld x op 5')}
      <p>De velden staan in het geheugen in de volgorde waarin je ze schrijft. De compiler kent dus de afstand van elk veld tot het begin, en maakt van <code>p.x</code> een vaste offset.</p>
      ${strook([['id', 1], ['padding', 3, 'leeg'], ['x', 4], ['y', 4]], { U: 31, aria: 'id op offset 0, drie bytes padding, x op offset 4 en y op offset 8' })}
      <p>Tussen <code>id</code> en <code>x</code> liggen drie ongebruikte bytes. Een <code>int</code> begint liefst op een veelvoud van 4, dus na <code>id</code> komen er 3 bytes padding. De struct telt daardoor 12 bytes en geen 9.</p>
      <h2>De volgorde telt</h2>
      <p>De compiler mag de velden niet van plaats wisselen, maar jij wel. Neem een char c, een int i en een long l. In die volgorde heb je 16 bytes nodig.</p>
      ${strook([['c', 1], ['padding', 3, 'leeg'], ['i', 4], ['l', 8]], { U: 23, aria: 'c, drie bytes padding, i en l: samen 16 bytes' })}
      <p>Zet je de long in het midden, dan moet hij op offset 8 beginnen. Er komen dan 7 bytes padding voor.</p>
      ${strook([['c', 1], ['padding', 7, 'leeg'], ['l', 8], ['i', 4], ['padding', 4, 'leeg']], { U: 16, aria: 'c, zeven bytes padding, l, i en vier bytes padding: samen 24 bytes' })}
      <p>Ook achteraan komt er padding, zodat de grootte een veelvoud is van het grootste veld. Zo begint in een array van zulke structs ook het volgende element goed. Dezelfde drie velden kosten nu 24 bytes.</p>
      <p>Grote structs wil je niet telkens kopiëren. Handiger is om te onthouden waar ze staan, en daarvoor dient het derde samengestelde type.</p>`);
    kern(root, ['Een <b>array</b> zet waarden van hetzelfde type vlak na elkaar. Een matrix staat rij per rij.', 'Een <b>string</b> is een array van char met een byte 0 op het einde.', 'Een <b>struct</b> bundelt velden van verschillende types. Elk veld heeft een vaste offset.', 'Door padding kan een struct groter zijn dan de som van zijn velden, en de volgorde speelt een rol.']);
  },
});

deel(3, 'pointers', 'Pointers', {
  lead: 'Geef je in C een getal mee aan een functie, dan krijgt ze enkel een kopie. Wil je dat ze jouw variabele zelf aanpast, dan moet je haar zeggen waar die in het geheugen staat.',
  bron: 'Opname 03 Les 1, 1:07:50–1:21:43 · slides 3, p. 15',
  bouw(root) {
    tekst(root, `<p>Stel dat <code>x</code> gelijk is aan 1 en dat je <code>g(x)</code> oproept. Dan krijgt g een kopie van dat getal. Wat ze er ook mee doet, na de oproep is <code>x</code> nog altijd 1. Om <code>x</code> zelf te veranderen, moet g weten <b>waar</b> hij staat.</p>
      <p>Daarvoor heeft C pointers. Een <b>pointer</b> is een variabele die een adres bevat. Voor elk type bestaat er een pointertype, met een sterretje erachter. Zo is <code>int *</code> een pointer naar een int, en <code>struct Item *</code> een pointer naar een Item. Het sterretje mag bij het type of bij de naam staan, dus <code>int* p</code> en <code>int *p</code> betekenen hetzelfde.</p>
      <h2>Het adres en de waarde</h2>
      ${code('int v = 42;\nint *p = &v;    // p is het adres van v\n*p = 7;         // v is nu 7')}
      <p>Twee tekens zijn nieuw. <code>&amp;v</code> geeft het adres van v. <code>*p</code> volgt de pointer en is de waarde op dat adres. Dat laatste heet <b>dereferencing</b>. Stel dat v op adres 1000 staat.</p>
      ${wijzer('1000', '7')}
      <p>De pointer p bevat dan 1000, en <code>*p</code> is een andere naam voor v. Je kan <code>*p</code> lezen, maar je mag het ook links van een <code>=</code> zetten. Daarom verandert <code>*p = 7</code> de variabele v.</p>
      <p>Let op de eerste regel met een ster. In <code>int *p = &amp;v</code> hoort de ster bij het type, en krijgt p zelf een waarde. In <code>*p = 7</code> schrijf je naar de plaats waar p naar wijst.</p>
      <p>Een pointer is meer dan een adres, want zijn type zegt wat er op dat adres staat. Bevat een <code>int *</code> het adres 1000, dan gaat het over de vier bytes van 1000 tot en met 1003. Bij een <code>char *</code> is dat enkel byte 1000. De pointer zelf is op RV64 altijd 8 bytes groot, want elk adres is 64 bits.</p>
      <h2>De variabele van een ander</h2>
      <p>Nu kan g haar werk doen. Je geeft haar niet de waarde van <code>x</code>, maar het adres.</p>
      ${code('void g(int *p) {\n    *p = 7;\n}\n\nint main() {\n    int x = 1;\n    g(&x);       // x is nu 7\n    return 0;\n}')}
      <p>Bij de oproep komt het adres van <code>x</code> in p. Binnen g is <code>*p</code> dus dezelfde plaats in het geheugen als <code>x</code> in main. In C gebruikt men dat vaak om meer dan één resultaat terug te geven, bijvoorbeeld een uitkomst en een foutcode.</p>
      <h2>Structs en de nullpointer</h2>
      <p>Wijst q naar een struct, dan is <code>(*q).x</code> het veld x van die struct. Omdat dat zo vaak voorkomt, bestaat er een kortere vorm, namelijk <code>q-&gt;x</code>.</p>
      ${code('struct Item item;\nstruct Item *q = &item;\nq->x = 5;   // of: item.x = 5')}
      <p>De waarde 0, ook geschreven als <code>NULL</code>, betekent dat een pointer nergens naar wijst. Op adres 0 staat nooit geldige data, dus zo’n pointer mag je niet volgen.</p>
      <p>Een adres is ook gewoon een getal. Kan je er dan ook mee rekenen?</p>`);
    kern(root, ['Een <b>pointer</b> bevat een adres. Zijn type zegt hoeveel bytes daar staan en hoe je ze leest.', '<code>&amp;v</code> is het adres van v, <code>*p</code> de waarde waar p naar wijst.', 'Geef je een functie het adres van een variabele, dan kan ze die veranderen.', '<code>q-&gt;x</code> is kort voor <code>(*q).x</code>. De pointer 0 of <code>NULL</code> wijst nergens naar.']);
  },
});

deel(3, 'pointerrekenen', 'Rekenen met pointers', {
  lead: 'Bevat een pointer p het adres 1000, dan is p + 1 soms 1004 en soms 1008. Dat lijkt vreemd, maar het maakt werken met arrays net eenvoudig.',
  bron: 'Opname 03 Les 1, 1:21:43–1:40:51 · slides 3, p. 16–18 · boek §2.14',
  bouw(root) {
    const O = [['c', '01', '1'], ['', '00 00 00', 'padding'], ['i', '02 00 00 00', '2'], ['l', '03 00 00 00<br>04 00 00 00', '0x400000003']];
    tekst(root, `<p>C telt bij pointers in <b>elementen</b>, niet in bytes. Tel je er 1 bij op, dan wijst het resultaat naar de volgende waarde van hetzelfde type. De stap hangt dus af van het type.</p>
      <p class="formule">p + i is het adres in p, plus i · grootte van het type</p>
      ${tabel(['Type van p', 'p', 'p + 1', 'p + 2'], [['<code>char *</code>', 1000, 1001, 1002], ['<code>int *</code>', 1000, 1004, 1008], ['<code>long *</code>', 1000, 1008, 1016]])}
      <p>Dat is net wat je nodig hebt om door een array te lopen. In dit voorbeeld wijst p naar het eerste element, en q twee elementen verder.</p>
      ${code('int a[4] = {10, 20, 30, 40};\nint *p = &a[0];\nint *q = p + 2;    // 8 bytes verder\n*q = 33;           // a[2] is nu 33')}
      ${strook([['10', 4, 'groen', 'p'], ['20', 4], ['33', 4, 'groen', 'q = p + 2'], ['40', 4]], { U: 24, aria: 'p wijst naar element 0, q naar element 2, waar nu 33 staat' })}
      <p>Trek je twee pointers in dezelfde array van elkaar af, dan krijg je ook het aantal elementen ertussen. Hier is <code>q - p</code> dus 2, en niet 8.</p>
      <h2>Arrays en pointers zijn bijna hetzelfde</h2>
      <p>Gebruik je de naam van een array in een berekening, dan maakt C er een pointer naar het eerste element van. In het Engels zegt men dat de array <b>decays</b>. Daardoor is <code>a + i</code> het adres van element i, en <code>a[i]</code> is per definitie <code>*(a + i)</code>. Een array kan je dus op twee manieren doorlopen.</p>
      ${naast('int sum(int *a, int n) {\n    int s = 0;\n    for (int i = 0; i < n; i++)\n        s = s + a[i];\n    return s;\n}', 'int sum(int *a, int n) {\n    int s = 0;\n    for (int *p = a; p < a + n; p++)\n        s = s + *p;\n    return s;\n}', 'Met een index', 'Met een pointer')}
      <p>In de tweede versie begint p bij het eerste element. Elke ronde schuift hij één element op, tot hij voorbij het laatste wijst.</p>
      <p>Je ziet ook dat <code>sum</code> een pointer krijgt en geen kopie van de array. Schrijf je de parameter als <code>int a[]</code>, dan betekent dat precies hetzelfde. De functie weet daardoor niet hoe lang de array is. Je geeft de lengte apart mee, zoals <code>n</code> hier, of je duidt het einde aan. Dat laatste doet C bij strings, met de byte 0.</p>
      ${extra(`<h2>Welke manier is sneller?</h2>
      <p>Het boek vergelijkt twee functies die een array van ints op 0 zetten. De array begint op het adres in a0, en a1 bevat het aantal elementen. We nemen aan dat er minstens één is.</p>
      ${naast('  li   t0, 0          # i = 0\nlus:\n  slli t1, t0, 2      # i * 4\n  add  t1, a0, t1     # adres van a[i]\n  sw   zero, 0(t1)\n  addi t0, t0, 1      # i = i + 1\n  blt  t0, a1, lus', '  mv   t0, a0         # p = a\n  slli t1, a1, 2\n  add  t1, a0, t1     # net na het einde\nlus:\n  sw   zero, 0(t0)\n  addi t0, t0, 4      # p = p + 1\n  bltu t0, t1, lus', 'Met een index', 'Met een pointer')}
      <p>Met een index bereken je in elke ronde opnieuw een adres, en dat kost vijf instructies per ronde. Met een pointer zijn het er drie, omdat die berekening voor de lus staat. Toch hoef je daarom geen pointers te gebruiken. Een goede compiler maakt van de eerste versie zelf de tweede. Kies dus de versie die het duidelijkst leest.</p>`)}
      <h2>Bytes anders bekijken</h2>
      <p>Met een <b>cast</b> geef je een waarde een ander type. Je schrijft het nieuwe type tussen haakjes ervoor. Bij een pointer blijft het adres gelijk, maar lees je de bytes op een andere manier.</p>
      ${code('int v = 0x01020304;\nuint8_t *b = (uint8_t *) &v;')}
      <p><code>&amp;v</code> is een pointer naar een int. Na de cast is het een pointer naar losse bytes, en die kan je als een array lezen.</p>
      ${strook([['04', 1, '', 'b[0]'], ['03', 1, '', 'b[1]'], ['02', 1, '', 'b[2]'], ['01', 1, '', 'b[3]']], { U: 60, aria: 'De bytes 04, 03, 02 en 01' })}
      <p>Zo zie je in C zelf dat RISC-V little-endian is. In Java kan je zo’n programma niet schrijven.</p>
      <p>In de les gaat het nog verder. Daar staan de ints 1, 2, 3 en 4 in een array <code>a</code>, en leest men die 16 bytes als een struct met een char c, een int i en een long l.</p>
      ${code('struct O { char c; int i; long l; };\nstruct O o = *(struct O *) &a;')}
      ${tabel(['Veld', 'Bytes', 'Waarde'], O.map(([v, b, w]) => [v ? `<code>${v}</code>` : '', `<code>${b}</code>`, w]))}
      <p>Een cast van een pointer kost geen enkele instructie, want er verandert niets in het geheugen. Je kan een pointer ook omzetten in een geheel getal en terug. Het type <code>uintptr_t</code> is daar altijd groot genoeg voor.</p>
      <p>De compiler controleert zo’n cast niet. Lees je een int als een long, dan neem je vier bytes mee die er toevallig achter staan. C noemt dat <b>undefined behavior</b>, en dan kan er om het even wat gebeuren. Casts zijn dus krachtig, maar ook een klassieke bron van bugs.</p>
      <p>Tot nu toe wees een pointer altijd naar een variabele die al bestond. Soms weet je vooraf niet hoeveel je er nodig hebt.</p>`);
    kern(root, ['<code>p + i</code> gaat i <b>elementen</b> verder, niet i bytes. <code>q - p</code> telt ook elementen.', 'De naam van een array wordt een pointer naar het eerste element, en <code>a[i]</code> is <code>*(a + i)</code>.', 'Een functie krijgt enkel het adres van een array. De lengte geef je apart mee.', 'Een <b>cast</b> van een pointer behoudt het adres, maar leest de bytes anders. Niemand controleert of dat zinvol is.']);
  },
});

deel(3, 'malloc', 'Geheugen aanvragen', {
  lead: 'Stel dat je programma vraagt hoeveel getallen er komen, en dat de gebruiker 100 intikt. Dat aantal kende je niet toen je het programma schreef, dus je kon er vooraf geen plaats voor voorzien.',
  bron: 'Opname 03 Les 1, 1:40:51–1:46:03 en 1:47:43–1:53:31 · slides 3, p. 19 en 21–22',
  bouw(root) {
    tekst(root, `<p>Bij een gewone variabele weet de compiler vooraf hoe groot ze is, en maakt hij er plaats voor. Hier ken je het aantal pas als het programma al loopt. Dan vraag je het geheugen zelf aan met <code>malloc</code> (memory allocation).</p>
      ${code('// plaats voor n ints\nint *a = malloc(n * sizeof(int));\n\na[0] = 5;    // gebruik het als een array\nfree(a);     // geef het terug')}
      <p>De functie <code>malloc(n)</code> zoekt n bytes die nog vrij zijn, en geeft het adres van de eerste terug. Is er geen plaats meer, dan krijg je 0. Bij 100 ints vraag je dus 400 bytes. Heb je het blok niet meer nodig, dan geef je het terug met <code>free</code>. Daarbij gebruik je het adres dat je van malloc kreeg.</p>
      <p>Bij <code>new</code> in Java gebeurt achter de schermen hetzelfde. Daar ruimt een garbage collector vanzelf op wat je niet meer gebruikt. C heeft er geen, dus dat doe je zelf.</p>
      <h2>Een linked list</h2>
      <p>Met structs, pointers en malloc kan je data van om het even welke grootte bouwen. Het bekendste voorbeeld is de <b>linked list</b>. Elk element bevat een waarde en een pointer naar het volgende.</p>
      ${code('struct ListNode {\n    unsigned int     value;\n    struct ListNode *next;\n};')}
      <p>De pointer is 8 bytes groot en begint dus op offset 8. Een element telt daardoor 16 bytes.</p>
      ${strook([['value', 4], ['padding', 4, 'leeg'], ['next', 8, 'groen']], { U: 24, aria: 'value op offset 0, vier bytes padding, next op offset 8' })}
      <p>In het laatste element is <code>next</code> gelijk aan 0. Een lijst met 30, 20 en 10 ziet er dan zo uit.</p>
      ${lijst([30, 20, 10])}
      <h2>Vooraan toevoegen</h2>
      <p>Een lijst wordt voorgesteld door een pointer naar haar eerste element. De functie <code>prepend</code> zet er een nieuw element voor.</p>
      ${code('struct ListNode *prepend(\n    struct ListNode *list,\n    unsigned int v)\n{\n    struct ListNode *n;\n    n = malloc(sizeof(struct ListNode));\n    n->value = v;\n    n->next  = list;\n    return n;\n}')}
      <p>Ze vraagt plaats voor één element, vult de waarde in en laat <code>next</code> naar de oude lijst wijzen. Het adres van het nieuwe element is het begin van de nieuwe lijst. Stel dat malloc de adressen 0x40000, 0x40010 en 0x40020 geeft. We beginnen met een lege lijst en voegen 10, 20 en 30 toe.</p>
      ${tabel(['Waarde', 'Op adres', '<code>next</code>', 'Lijst'], [[10, '0x40000', 0, '10'], [20, '0x40010', '0x40000', '20 → 10'], [30, '0x40020', '0x40010', '30 → 20 → 10']])}
      <h2>Doorlopen en opruimen</h2>
      <p>Om alles op te tellen, volg je de pointers tot je 0 tegenkomt. Met <code>s += x</code> tel je x bij s op.</p>
      ${code('unsigned int sum(struct ListNode *list) {\n    unsigned int s = 0;\n    struct ListNode *p = list;\n    while (p != 0) {\n        s += p->value;\n        p = p->next;\n    }\n    return s;\n}')}
      <p>De pointer p begint bij het eerste element, en <code>p = p-&gt;next</code> springt naar het volgende. Voor deze lijst wordt s achtereenvolgens 30, 50 en 60.</p>
      ${code('void free_list(struct ListNode *list) {\n    while (list != 0) {\n        struct ListNode *n = list->next;\n        free(list);\n        list = n;\n    }\n}')}
      <p>Bij het opruimen moet je <code>next</code> bewaren vóór de <code>free</code>. Daarna is het element niet meer van jou, en mag je er niets meer in lezen.</p>
      <p>Zo’n lijst is handig in veel programma’s. Je schrijft haar dus het best in een apart bestand.</p>`);
    kern(root, ['<code>malloc(n)</code> geeft het adres van n vrije bytes, of 0 als er geen plaats is. <code>free(p)</code> geeft ze terug.', 'C heeft geen garbage collector: je ruimt zelf op.', 'Een <b>linked list</b> is een rij structs, elk met een pointer naar de volgende. De laatste pointer is 0.']);
  },
});

deel(3, 'modules', 'Een programma in meerdere bestanden', {
  lead: 'Grote programma’s verdeel je over meerdere bestanden, maar de C-compiler bekijkt er telkens maar één. Gebruik je in <code>main.c</code> een functie uit <code>list.c</code>, dan moet je hem daarom eerst vertellen hoe die functie eruitziet.',
  bron: 'Opnames 03 Les 1, 1:46:03–1:50:01, en 03 Les 3, 1:27:11–1:28:15 · slides 3, p. 20–22',
  bouw(root) {
    tekst(root, `<p>Elk <code>.c</code>-bestand is een <b>compilation unit</b>. De compiler verwerkt het apart, zonder de andere te bekijken. Roep je een functie uit een ander bestand op, dan moet hij toch weten welke types ze verwacht en wat ze teruggeeft. C maakt daarom een onderscheid tussen twee dingen.</p>
      <p>Een <b>declaration</b> kondigt een naam en een type aan. Een <b>definition</b> maakt de functie of de variabele ook echt.</p>
      ${naast('int f(int);\nextern int g;', 'int f(int x) {\n    return x + 1;\n}\nint g = 5;', 'Declarations', 'Definitions')}
      <p>Bij een variabele zegt <code>extern</code> dat ze in een ander bestand gemaakt wordt. De declaration van een functie heet een <b>prototype</b>. Ze mag in elk bestand staan dat de functie gebruikt. De definition staat in precies één bestand.</p>
      <h2>Header files</h2>
      <p>Je wil een prototype niet in elk bestand opnieuw typen. Daarom zet je alle gedeelde declarations in een <b>header file</b>, met de extensie <code>.h</code>. Voor de lijst van daarnet is dat dit bestand.</p>
      ${code('struct ListNode {\n    unsigned int     value;\n    struct ListNode *next;\n};\n\nstruct ListNode *prepend(\n    struct ListNode *list,\n    unsigned int v);\nunsigned int sum(struct ListNode *list);\nvoid free_list(struct ListNode *list);', { titel: 'list.h' })}
      <p>Wie de lijst wil gebruiken, schrijft <code>#include "list.h"</code>. Voor het compileren vervangt een hulpprogramma, de <b>preprocessor</b>, die regel door de volledige tekst van het bestand. Tussen aanhalingstekens staat een header van jezelf. Tussen punthaken, zoals in <code>#include &lt;stdio.h&gt;</code>, staat er een van een bibliotheek. In <code>stdio.h</code> vind je bijvoorbeeld het prototype van <code>printf</code>.</p>
      ${code('#include <stdio.h>\n#include "list.h"\n\nint main() {\n    unsigned int a[3] = {10, 20, 30};\n    struct ListNode *list = 0;\n    for (int i = 0; i < 3; i++)\n        list = prepend(list, a[i]);\n    printf("sum = %u\\n", sum(list));\n    free_list(list);\n    return 0;\n}', { titel: 'main.c' })}
      <p>Dit programma bouwt de lijst 30 → 20 → 10 en toont <code>sum = 60</code>. De definitions van de drie functies staan in <code>list.c</code>. Dat bestand voegt <code>list.h</code> zelf ook in, zodat de compiler ziet of alles bij elkaar past.</p>
      ${tekening(420, 178, 'list.h wordt ingevoegd in main.c en in list.c. Elk van de twee wordt een object module, en de linker maakt er één programma van.',
        doos(145, 4, 130, 34, 'list.h', 'geel', '', 'c') + pijl([[180, 40], [100, 66]]) + pijl([[240, 40], [320, 66]]) + label(210, 56, '#include', 'c as')
        + [['main.c', 'main.o', 30], ['list.c', 'list.o', 260]].map(([a, b, x]) => doos(x, 68, 130, 34, a, 'blauw', '', 'c') + pijl([[x + 65, 104], [x + 65, 136]]) + doos(x, 138, 130, 34, b, 'groen', '', 'c')).join('') + label(210, 118, 'apart vertaald', 'as grijs') + pijl([[162, 155], [180, 155]]) + pijl([[258, 155], [240, 155]]) + label(210, 155, 'linker', 'as vet'))}
      <h2>Wie merkt welke fout?</h2>
      <p>Vergeet je <code>#include "list.h"</code>, dan kent de compiler <code>sum</code> niet, en meldt hij dat meteen. Staat het prototype er wel, maar is <code>sum</code> nergens gedefinieerd, dan kan hij dat niet weten. Misschien staat ze in een ander bestand. Pas de linker, die alle stukken samen ziet, merkt dat er iets ontbreekt.</p>
      <p>Je kent nu het deel van C dat we nodig hebben. Tijd om te zien wat de compiler ermee doet.</p>`);
    kern(root, ['Elk .c-bestand is een <b>compilation unit</b>, die de compiler apart verwerkt.', 'Een <b>declaration</b> kondigt een naam en een type aan. De <b>definition</b> maakt de functie of variabele, en komt één keer voor.', 'Een <b>header file</b> bevat gedeelde declarations. Bij <code>#include</code> kopieert de preprocessor de tekst in je bestand.']);
  },
});
