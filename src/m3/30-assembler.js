/* Module 3 · assembler, linker, loader en echte toolchains */
deel(3, 'assembler', 'De assembler', {
  lead: 'De assembler zet de assembly van de compiler om in bits. Dat lijkt eenvoudig, maar een branch kan springen naar een label dat pas verderop in het bestand staat.',
  bron: 'Opname 03 Les 2, 1:24:44–1:31:57 · slides 3, p. 40–43 en 62 · boek §2.12',
  bouw(root) {
    const ex = Riscv.assembleer('f:\nli a0, 4\nli a1, 5\nadd a0, a0, a1\nret', 32).instr;
    const P = Riscv.assembleer('f:\nbeq a0, zero, end\naddi a0, a0, -1\nj f\nend:\nret', 32).instr.map(i => Riscv.hex(i.woord)), leeg = rd => Riscv.hex(Riscv.codeer({ naam: 'jal', rd, imm: 0 }));
    tekst(root, `<p>Voor een groot deel is dit werk dat je in <a href="#m2-machinecode">module 2</a> zelf deed. De <b>assembler</b> vervangt eerst elke pseudo-instruction door echte instructies. Daarna codeert hij elke instructie als een word, volgens haar formaat. Neem een functie die 4 + 5 teruggeeft.</p>
      ${code('f:\n  li  a0, 4\n  li  a1, 5\n  add a0, a0, a1\n  ret')}
      <p>De twee <code>li</code>’s en de <code>ret</code> bestaan niet echt. Dit komt er in het geheugen.</p>
      ${tabel(['Echte instructie', 'Word'], ['addi a0, zero, 4', 'addi a1, zero, 5', 'add a0, a0, a1', 'jalr zero, 0(ra)'].map((e, i) => [`<code>${e}</code>`, `<code>${Riscv.hex(ex[i].woord)}</code>`]))}
      <p>Data zet hij rechtstreeks om in bytes. Van <code>.word 42</code> maakt hij 2A 00 00 00, in little-endian volgorde. Moeilijk wordt het pas bij de namen.</p>
      <h2>Twee keer lezen</h2>
      <p>In deze functie springt de <code>beq</code> naar <code>end</code>. Als de assembler die regel leest, heeft hij het label nog niet gezien.</p>
      ${code('.global f\n.text\nf:\n  beq  a0, zero, end\n  addi a0, a0, -1\n  j    f\nend:\n  ret')}
      <p>Daarom leest hij het bestand twee keer. In de <b>eerste pass</b> codeert hij nog niets. Hij telt enkel hoeveel bytes elke regel inneemt. Zo kent hij de <b>offset</b> van elk label, de afstand tot het begin van de sectie. De drie instructies na f nemen samen 12 bytes in, dus <code>end</code> staat op offset 12. Dat noteert hij in de <b>symbol table</b>.</p>
      ${tabel(['Label', 'Sectie', 'Offset', 'Global?'], [['<code>f</code>', '<code>.text</code>', 0, 'ja'], ['<code>end</code>', '<code>.text</code>', 12, 'nee']])}
      <p>In de <b>tweede pass</b> codeert hij de instructies. De branch staat op offset 0 en <code>end</code> op offset 12, dus de immediate is 12 − 0 = 12. Waar de functie straks in het geheugen komt, maakt niet uit. De afstand tussen die twee blijft altijd dezelfde.</p>
      ${tabel(['Offset', 'Instructie', 'Word'], [['0', '<code>beq a0, zero, end</code>', `<code>${P[0]}</code>`], ['4', '<code>addi a0, a0, -1</code>', `<code>${P[1]}</code>`], ['8', '<code>j f</code>', `<code>${leeg(0)}</code>`], ['12', '<code>ret</code>', `<code>${P[3]}</code>`]])}
      <h2>Wat hij niet weet</h2>
      <p>Bij <code>j f</code> vulde de assembler nog geen afstand in. De sprong heeft dus voorlopig een immediate van 0. De assembler van de cursus laat zulke sprongen altijd aan de linker over, omdat f ook in een ander bestand kan staan. Zo’n sprong zie je hier.</p>
      ${code('.global f\n.extern g\n.text\nf:\n  beq  a0, zero, end\n  call g              # staat elders\nend:\n  ret')}
      <p>Waar g staat, kan de assembler onmogelijk weten. Hij schrijft de instructie met een lege plek, en maakt een notitie voor de linker. Zo’n notitie heet een <b>relocation entry</b>. Ze zegt op welke offset er iets ontbreekt, op welke manier het ingevuld moet worden en welk symbool erbij hoort.</p>
      ${tabel(['Offset', 'Type', 'Symbool'], [[4, '<code>R_RISCV_JAL</code>', '<code>g</code>']])}
      <p>Hetzelfde gebeurt bij <code>la a0, x</code>. De assembler weet waar x staat binnen zijn eigen <code>.data</code>, maar niet waar die sectie in het geheugen komt.</p>
      <h2>De object module</h2>
      <p>Alles samen vormt de <b>object module</b>.</p>
      ${extra(`<p>In een echt object file zitten volgens het boek zes delen.</p>
      ${tabel(['Deel', 'Inhoud'], [['Header', 'hoe groot de andere delen zijn en waar ze staan'], ['Text', 'de machine code'], ['Static data', 'de bytes van de globale variabelen'], ['Relocation information', 'de plaatsen die nog ingevuld moeten worden'], ['Symbol table', 'de labels die hier staan, en die nog ontbreken'], ['Debugging information', 'welke instructie bij welke regel broncode hoort']])}`, 'uit het boek; text, data, symbolen en relocations kwamen wel in de les')}
      <p>Uitvoeren kan je dit nog niet. Het is maar een stuk van een programma, en er zitten nog gaten in.</p>`);
    kern(root, ['De assembler vervangt pseudo-instructions en codeert elke instructie als bits.', '<b>Eerste pass</b>: de offset van elk label. <b>Tweede pass</b>: coderen.', 'Een branch binnen het bestand kan hij zelf invullen, want de afstand ligt vast.', 'Voor wat hij niet weet, maakt hij een <b>relocation entry</b>. De linker vult die plaats in.']);
  },
});

deel(3, 'linker', 'De linker', {
  lead: 'Na de assembler heb je voor elk bestand een object module, waarin nog adressen ontbreken. De volgende stap voegt die modules samen tot één programma en vult de adressen in.',
  bron: 'Opname 03 Les 2, 1:31:57–1:34:18 · slides 3, p. 45–46 en 64 · boek §2.12',
  bouw(root) {
    const M = Riscv.assembleer('main:\naddi sp, sp, -16\nsw ra, 12(sp)\ncall f\nlw ra, 12(sp)\naddi sp, sp, 16\nret\nf:\nli a0, 42\nret', 32), w = M.instr.map(i => Riscv.hex(i.woord)), open = Riscv.hex(Riscv.codeer({ naam: 'jal', rd: 1, imm: 0 }));
    tekst(root, `<p>De <b>linker</b> is de eerste die het hele programma ziet. Hij krijgt alle object modules, ook die uit bibliotheken. Een bibliotheek zoals <code>lib.a</code> is gewoon een verzameling object modules die iemand al eerder vertaald heeft.</p>
      <p>Neem twee modules. In <code>main.o</code> staat main, en die roept f op. In <code>f.o</code> staat f.</p>
      ${naast('main:\n  addi sp, sp, -16\n  sw   ra, 12(sp)\n  call f\n  lw   ra, 12(sp)\n  addi sp, sp, 16\n  ret', 'f:\n  li   a0, 42\n  ret', 'main.o', 'f.o')}
      <p>De linker werkt in drie stappen.</p>
      <h2>1. Alles een plaats geven</h2>
      <p>Bij de <b>layout</b> zet hij de <code>.text</code> van alle modules achter elkaar, en daarna ook hun <code>.data</code>. In de toolchain van de cursus begint de code op 0x10000 en de data op 0x20000. <code>main.o</code> telt zes instructies, of 24 bytes. In hexadecimaal is dat 0x18.</p>
      ${layoutfiguur()}
      <p>De code van f begint dus op 0x10018, vlak na die van main. In dit voorbeeld heeft geen van beide modules data, maar het principe is hetzelfde.</p>
      <h2>2. Alle symbolen opzoeken</h2>
      <p>Bij <b>symbol resolution</b> berekent hij het adres van elk global label. Dat is het begin van de module plus de offset uit de symbol table. Hier staat main op 0x10000 en f op 0x10018. Ontbreekt een symbool in alle modules, dan stopt de linker met een fout. Dat zie je bijvoorbeeld als je een functie wel aankondigt, maar nergens schrijft.</p>
      <h2>3. De gaten vullen</h2>
      <p>Ten slotte overloopt hij alle relocation entries. Dat heet <b>relocation</b>. In <code>main.o</code> is er één, op offset 8, voor f. Die sprong staat dus op 0x10008, en moet naar 0x10018.</p>
      <p class="formule">0x10018 − 0x10008 = 0x10 = ${M.instr[2].imm} bytes</p>
      <p>Dat getal komt in de immediate van de <code>jal</code>.</p>
      ${tabel(['', 'Instructie', 'Word'], [['Voor', '<code>jal ra, 0</code>', `<code>${open}</code>`], ['Na', `<code>jal ra, ${M.instr[2].imm}</code>`, `<code>${w[2]}</code>`]])}
      <p>Enkel de bits van de immediate zijn veranderd. De opcode en het register had de assembler al ingevuld.</p>
      <h2>Soorten gaten</h2>
      <p>Niet elk gat vul je op dezelfde manier. Een sprong heeft een afstand nodig, een <code>la</code> een volledig adres. Dat adres past niet in één instructie, en is dus gesplitst in 20 en 12 bits. Het type van de relocation zegt wat de linker moet doen.</p>
      ${tabel(['Type', 'Vult in', 'Bij'], [['<code>R_RISCV_JAL</code>', 'de afstand vanaf de sprong', '<code>jal</code>'], ['<code>R_RISCV_HI20</code>', 'de hoogste 20 bits van een adres', '<code>lui</code>'], ['<code>R_RISCV_LO12_I</code>', 'de laagste 12 bits, in I-type', '<code>addi</code>, <code>lw</code>'], ['<code>R_RISCV_LO12_S</code>', 'de laagste 12 bits, in S-type', '<code>sw</code>, <code>sb</code>']])}
      <p>Het resultaat is een <b>executable</b>. Dat bestand lijkt op een object module, maar er zitten geen gaten meer in. Het staat nu op de schijf, en iemand moet het nog starten.</p>`);
    kern(root, ['<b>Layout</b>: alle modules krijgen een vast beginadres.', '<b>Symbol resolution</b>: het adres van een symbool is het begin van zijn module plus zijn offset.', '<b>Relocation</b>: de linker vult elk gat in met een adres of een afstand.', 'Een symbool dat nergens gedefinieerd is, geeft een fout bij het linken, niet bij het compileren.']);
  },
});

deel(3, 'loader', 'De loader', {
  lead: 'Als je op een programma dubbelklikt, begint de processor er niet meteen aan. Eerst moeten er nog enkele dingen klaargezet worden.',
  bron: 'Opname 03 Les 2, 1:34:18–1:45:06 · slides 3, p. 48–49 · boek §2.12',
  bouw(root) {
    tekst(root, `<p>De executable staat op de schijf, en de processor kan enkel uitvoeren wat in het geheugen staat. De <b>loader</b> brengt het programma daarheen. Hij is meestal een deel van het besturingssysteem. Hoe hij precies werkt, leer je daarom in een ander vak. In grote lijnen doet hij zes dingen.</p>
      <ol><li>Hij leest in de header hoe groot de code en de data zijn.</li><li>Hij maakt geheugen vrij dat groot genoeg is.</li><li>Hij kopieert de code en de data daarheen.</li><li>Hij zet de argumenten van main op de stack.</li><li>Hij zet de registers klaar, met <code>sp</code> op de eerste vrije plaats van de stack.</li><li>Hij springt naar het <b>entry point</b>, het adres waar het programma begint.</li></ol>
      <p>Sommige programma’s draaien <b>bare metal</b>, dus zonder besturingssysteem. Dan moet iets anders dat werk doen.</p>
      <h2>De plaats in het geheugen</h2>
      <p>Een lopend programma heeft meer nodig dan code en globale variabelen. Er moet ook plaats zijn voor stack frames en voor wat je met malloc aanvraagt. Bovenaan staan weer de hoogste adressen.</p>
      ${stapel([['stack ↓', 'lokale variabelen'], ['vrij', '', 'leeg'], ['heap ↑', 'blokken van malloc', 'groen'], ['data', 'globale variabelen'], ['text', 'de instructies']], {}, 'Van hoog naar laag adres: stack, vrije ruimte, heap, data en text. De stack groeit naar beneden, de heap naar boven.')}
      <p>De stack groeit naar beneden en de <b>heap</b> naar boven. Ze delen de vrije ruimte ertussen, zodat je vooraf niet hoeft te kiezen welke van de twee het meest krijgt. Elke soort data heeft daarmee haar eigen plaats, en bestaat ook een verschillende tijd.</p>
      ${tabel(['Soort', 'Plaats', 'Bestaat'], [['Globale variabele', 'data', 'zolang het programma loopt'], ['Lokale variabele', 'stack', 'tot haar functie eindigt'], ['Blok van malloc', 'heap', 'tot je <code>free</code> oproept']])}
      <p>Een functie mag daarom nooit het adres van een lokale variabele teruggeven. Op dat moment is haar frame al opgeruimd, en de volgende oproep gebruikt dezelfde plaats voor iets anders.</p>
      <h2>De weg terug</h2>
      <p>In het geheugen staan nu enkel bytes. De namen van functies en variabelen zijn weg. Toont een debugger ze toch, dan haalt hij ze uit de debugging information die de compiler erbij schreef.</p>
      <p>Machine code terug naar assembly omzetten is niet moeilijk, en heet <b>disassembly</b>. Terug naar C is lastiger, maar je herkent er nu wel veel in.</p>
      ${tabel(['Je ziet', 'Waarschijnlijk is dat'], [['<code>addi sp, sp, -32</code>', 'het begin van een functie'], ['een store van <code>ra</code>', 'een functie die andere functies oproept'], ['een branch terug naar boven', 'een lus'], ['een vaste offset op <code>s0</code>', 'een lokale variabele'], ['<code>slli</code> met 2, dan <code>add</code>', 'een element van een array van ints']])}
      <p>Zo C-code reconstrueren heet <b>decompilatie</b>. Men gebruikt het bijvoorbeeld om na te gaan wat een onbekend programma doet.</p>
      <p>Je kent nu de hele weg van buitenaf. Nu maken we de compiler zelf open.</p>`);
    kern(root, ['De <b>loader</b> kopieert de executable naar het geheugen, zet de stack en de registers klaar en springt naar het entry point.', 'Van hoog naar laag: stack, vrije ruimte, heap, data, text.', 'Globale variabelen blijven bestaan, lokale tot de functie eindigt, blokken van malloc tot de <code>free</code>.']);
  },
});

deel(3, 'didactisch', 'Binnenin een compiler', {
  lead: 'Een compiler is zelf ook een programma: hij leest tekst en schrijft andere tekst. Hoe hij dat doet, bekijken we met de kleine compiler die bij de cursus hoort.',
  bron: 'Opname 03 Les 3, 0:09–6:29, 34:45–49:47 en 1:08:13–1:28:53 · slides 3, p. 51 en 53–57',
  bouw(root) {
    const K = { m: [150, 30, '*'], d: [70, 100, '3'], p: [230, 100, '+'], v: [170, 170, '4'], f: [290, 170, '5'] };
    const boom = `<svg class="beeld" style="max-width:360px" viewBox="0 0 360 200" role="img" aria-label="Boom met * bovenaan, links 3 en rechts + met 4 en 5">${[['m', 'd'], ['m', 'p'], ['p', 'v'], ['p', 'f']].map(([a, b]) => `<path d="M${K[a][0]} ${K[a][1]}L${K[b][0]} ${K[b][1]}" style="stroke:var(--veld-sterk);stroke-width:1.5"/>`).join('')}${Object.values(K).map(([x, y, t]) => `<circle cx="${x}" cy="${y}" r="20" style="fill:var(--vlak);stroke:var(--veld-sterk);stroke-width:1.5"/><text x="${x}" y="${y}">${t}</text>`).join('')}</svg>`;
    tekst(root, `<p>Tot nu toe vertaalden we voorbeelden met de hand. Bij het vak hoort een volledige toolchain in Python, in de map <code>04-toolchain</code>. Ze is klein genoeg om te lezen: ongeveer 1600 lijnen voor de compiler, 900 voor de assembler en 250 voor de linker. Ze maakt code voor RV32, dus een int en een pointer zijn hier allebei 4 bytes groot.</p>
      <p>De compiler krijgt een lange string binnen. Daar kan hij weinig mee, want de structuur van het programma zit verborgen tussen spaties en haakjes. Hij werkt daarom in drie fasen.</p>
      ${keten([['lexer', '', 'prog'], ['parser', '', 'prog'], ['code generator', '', 'prog']])}
      ${tabel(['Fase', 'Krijgt', 'Maakt'], [['<b>Lexer</b>', 'tekst', 'een lijst van tokens'], ['<b>Parser</b>', 'tokens', 'een boom, de AST'], ['<b>Code generator</b>', 'de boom', 'assembly']])}
      <p>We volgen één regel door de eerste twee fasen.</p>
      ${code('return 3 * (4 + 5);')}
      <h2>De lexer</h2>
      <p>De lexer knipt de tekst in <b>tokens</b>. Een token is een woord of teken met een soort erbij, zoals ‘een getal, namelijk 3’. Spaties, nieuwe regels en commentaar gooit hij weg. Van de regel blijven negen tokens over.</p>
      <p class="formule"><code>return</code> &nbsp; <code>3</code> &nbsp; <code>*</code> &nbsp; <code>(</code> &nbsp; <code>4</code> &nbsp; <code>+</code> &nbsp; <code>5</code> &nbsp; <code>)</code> &nbsp; <code>;</code></p>
      <p>Hij herkent ze met <b>regular expressions</b>, patronen die een stuk tekst beschrijven. Voor een getal is dat bijvoorbeeld ‘één of meer cijfers’. Bij een woord zoals <code>int</code> kijkt hij ook of het woord daar begint en eindigt. Anders zou hij in de naam <code>sprint</code> het type int vinden.</p>
      <h2>De grammar</h2>
      <p>Welke rijen tokens een geldig programma vormen, staat in een <b>grammar</b>. Die bestaat uit regels, en elke regel beschrijft één soort onderdeel. Dit zijn de regels voor rekenen, vereenvoudigd.</p>
      ${code('add ::= mul { ("+" | "-") mul }\nmul ::= prim { ("*" | "/" | "%") prim }\nprim ::= NUMBER | IDENT | "(" add ")"')}
      <p>Lees <code>::=</code> als ‘bestaat uit’ en <code>|</code> als ‘of’. Wat tussen accolades staat, mag nul of meer keer voorkomen. NUMBER is een getal en IDENT een naam. De eerste regel zegt dus dat een som bestaat uit één of meer producten met een plus of een min ertussen. Deze schrijfwijze heet <b>BNF</b>.</p>
      <p>In zo’n regel zit ook de voorrang. Een som is opgebouwd uit producten, dus in <code style="white-space:nowrap">1 + 2 * 3</code> hoort <code>2 * 3</code> samen. Enkel met haakjes kan je een som binnen een product zetten.</p>
      <h2>De parser</h2>
      <p>De parser gaat na of de tokens bij de grammar passen, en bouwt intussen een boom. Voor bijna elke regel heeft hij een eigen functie, zoals <code>parse_program</code> of <code>parse_type</code>. Verwijst een regel naar een andere, dan roept de ene functie de andere op. Dat heet <b>recursive descent</b>.</p>
      <p>Vaak zijn er meerdere mogelijkheden. Dan kijkt de parser naar het volgende token. Na een type en een naam volgt bijvoorbeeld een <code>(</code> bij een functie, een <code>[</code> bij een array en een <code>;</code> bij een gewone variabele. Past er niets, dan meldt hij een <b>syntaxfout</b>. Een vergeten haakje vindt dus de parser, niet de lexer.</p>
      <p>Het resultaat is een <b>abstract syntax tree</b>, kortweg <b>AST</b>. Voor onze uitdrukking ziet die er zo uit.</p>
      ${boom}
      <p>De haakjes zijn verdwenen. Je hebt ze niet meer nodig, want de vorm van de boom zegt al dat 4 + 5 eerst komt. Een volledig programma is één grote boom, met daarin de globale variabelen, de functies en hun opdrachten.</p>
      <h2>Een klein stuk C</h2>
      <p>De compiler van de cursus kent maar een deel van C. Dat houdt hem leesbaar, maar je moet er wel rekening mee houden.</p>
      ${tabel(['Onderdeel', 'Wat kan er?'], [['Types', '<code>int</code>, <code>char</code> en pointers, geen structs'], ['Arrays', 'enkel globaal, zonder beginwaarden'], ['Lokale variabelen', 'bovenaan de functie, zonder beginwaarde'], ['Vergelijken', 'enkel <code>&lt;</code>, dus geen <code>==</code> of <code>&gt;</code>'], ['Logisch', 'geen <code>&amp;&amp;</code> of <code>||</code>'], ['Verhogen', '<code>i = i + 1</code>, geen <code>i++</code>'], ['<code>if</code>, <code>while</code> en <code>for</code>', 'altijd met accolades']])}
      <p>De tekst is nu een boom. In de derde fase wordt die boom assembly.</p>`);
    kern(root, ['De <b>lexer</b> knipt tekst in <b>tokens</b>. De <b>parser</b> maakt er een boom van, de <b>AST</b>.', 'Een <b>grammar</b> beschrijft welke programma’s geldig zijn, en legt ook de voorrang vast.', '<b>Recursive descent</b>: een functie per regel van de grammar, en die functies roepen elkaar op.', 'In de AST zijn haakjes overbodig, want de vorm van de boom zegt wat eerst komt.']);
  },
});

deel(3, 'codegen', 'Code genereren', {
  lead: 'Een lange berekening kan honderd tussenresultaten hebben, terwijl er maar 32 registers zijn. De compiler van de cursus lost dat op met een vaste werkwijze die genoeg heeft aan twee registers.',
  bron: 'Opname 03 Les 3, 6:29–12:20, 49:47–56:52 en 1:28:53–1:39:27 · slides 3, p. 53 en 58–59',
  bouw(root) {
    const T = Riscv.STAPEL, E = 'main:\n  li   t0, 3         # links van *\n  addi sp, sp, -4\n  sw   t0, 0(sp)     # push 3\n  li   t0, 4         # links van +\n  addi sp, sp, -4\n  sw   t0, 0(sp)     # push 4\n  li   t0, 5         # rechts van +\n  lw   t1, 0(sp)     # pop 4\n  addi sp, sp, 4\n  add  t0, t1, t0    # 4 + 5\n  lw   t1, 0(sp)     # pop 3\n  addi sp, sp, 4\n  mul  t0, t1, t0    # 3 * 9\n  mv   a0, t0        # het resultaat';
    tekst(root, `<p>De <b>code generator</b> loopt door de boom en schrijft voor elke knoop enkele instructies. Voor uitdrukkingen gebruikt hij één afspraak: het resultaat van elke deeluitdrukking komt in <code>t0</code>. Bij een bewerking met een linker- en een rechterkant doet hij dan vijf stappen.</p>
      <ol><li>Bereken de linkerkant in <code>t0</code>.</li><li>Zet <code>t0</code> op de stack (push).</li><li>Bereken de rechterkant in <code>t0</code>.</li><li>Haal de linkerkant van de stack, in <code>t1</code> (pop).</li><li>Combineer <code>t1</code> en <code>t0</code>, en zet het resultaat in <code>t0</code>.</li></ol>
      <p>De rechterkant kan zelf weer een bewerking zijn. Dan worden daar dezelfde vijf stappen gebruikt. Hoe diep dat ook gaat, de tussenresultaten staan veilig op de stack. Voor <code>3 * (4 + 5)</code> krijg je dit.</p>
      ${code(E.replace('main:\n', ''))}
      <p>Bij de vermenigvuldiging is 3 de linkerkant, dus die gaat eerst op de stack. De rechterkant is een som, en daarvoor komt ook 4 op de stack. In de tabel zie je wat er na elk stuk in de registers en op de stack staat.</p>
      ${tabel(['Na', '<code>t1</code>', '<code>t0</code>', 'Stack'], [['push 3', '', 3, '3'], ['push 4', '', 4, '3, 4'], ['<code>li t0, 5</code>', '', 5, '3, 4'], ['pop 4', 4, 5, '3'], ['<code>add</code>', 4, 9, '3'], ['pop 3', 3, 9, 'leeg'], ['<code>mul</code>', 3, 27, 'leeg']])}
      <h2>Namen en types</h2>
      <p>De generator moet ook weten wat elke naam betekent. Daarom houdt hij een lijst bij van alle namen die op dat moment gelden, met hun type en hun plaats. Vindt hij een naam niet, dan meldt hij een fout.</p>
      <p>Met die lijst controleert hij meteen de types. Hij kijkt of een functie het juiste aantal argumenten krijgt, en of er links van een <code>=</code> een lvalue staat. Bij <code>p + 1</code> met een <code>int *</code> weet hij zo ook dat hij met 4 moet vermenigvuldigen.</p>
      <h2>Een volledige functie</h2>
      <p>Voor een functie berekent hij eerst de grootte van het frame. Op RV32 zijn <code>ra</code> en de oude <code>fp</code> samen 8 bytes. Daar komen de parameters, de lokale variabelen en eventuele padding bij, en het geheel rondt hij af naar een veelvoud van 16. Dan schrijft hij de prologue, de code van elke opdracht en de epilogue.</p>
      ${naast('int square(int n) {\n    return n * n;\n}', '.global square\nsquare:\n  addi sp, sp, -16   # prologue\n  sw   ra, 12(sp)\n  sw   s0, 8(sp)\n  addi s0, sp, 16\n  sw   a0, -12(s0)   # bewaar n\n\n  lw   t0, -12(s0)   # links: n\n  addi sp, sp, -4    # push\n  sw   t0, 0(sp)\n  lw   t0, -12(s0)   # rechts: n\n  lw   t1, 0(sp)     # pop\n  addi sp, sp, 4\n  mul  t0, t1, t0\n  mv   a0, t0        # return\n\n  lw   ra, 12(sp)    # epilogue\n  lw   s0, 8(sp)\n  addi sp, sp, 16\n  ret')}
      <p>In de echte uitvoer van de compiler volgt er nog een tweede epilogue, die 0 teruggeeft. Hij zet die achter elke functie, voor het geval je een <code>return</code> vergeten bent. In square wordt dat stuk nooit uitgevoerd, en zulke code heet <b>dode code</b>.</p>
      <p>Zeventien instructies voor één vermenigvuldiging is veel. De compiler vertaalt elke knoop apart, zonder naar de rest te kijken. Net daardoor is hij kort en begrijpelijk.</p>
      <h2>Het volledige bestand</h2>
      <p>Rond de functies schrijft hij nog enkele directives. In <code>.data</code> krijgt elke globale variabele een label met genoeg nullen. In <code>.text</code> komt er een <code>.extern</code> voor elk prototype zonder functie, en een <code>.global</code> voor elke functie die er wel staat.</p>
      <p>Daarmee is de compiler klaar. Nu volgen we een klein programma tot het echt draait.</p>`);
    kern(root, ['Elke deeluitdrukking zet haar resultaat in <code>t0</code>. De linkerkant wacht intussen op de stack.', 'Zo volstaan twee registers voor een uitdrukking van om het even welke diepte.', 'De generator kent van elke naam het type en de plaats, en controleert zo ook de types.', 'De code is juist, maar niet zuinig.']);
  },
});

deel(3, 'uitvoeren', 'Van main tot executable', {
  lead: 'De functie main eindigt met <code>ret</code>, en keert dus terug naar code die haar opgeroepen heeft. Om te zien welke code dat is, volgen we een klein programma van begin tot einde.',
  bron: 'Opname 03 Les 3, 6:29–34:08 en 1:40:29–1:47:21 · slides 3, p. 61–65',
  bouw(root) {
    const j = n => Riscv.hex(Riscv.codeer({ naam: 'jal', rd: 1, imm: n }));
    tekst(root, `<p>We nemen het kleinste programma dat iets teruggeeft, en sturen het door de hele toolchain van de cursus.</p>
      ${code('int main() {\n    return 42;\n}')}
      <p>De compiler maakt er veertien instructies van: vier voor de prologue, <code>li a0, 42</code>, vier voor de epilogue, en vijf voor de dode code erachter. Samen is dat 56 bytes.</p>
      <h2>De runtime library</h2>
      <p>De laatste instructie van main is <code>ret</code>. Die springt terug naar wie main opriep, maar dat heeft nog niemand gedaan. Een klein stuk assembly lost dat op, de <b>C runtime library</b>. Het bestand heet hier <code>toy-libc.s</code>, en dit is de kern ervan.</p>
      ${code('.text\n.global _start\n_start:\n    .extern main\n    call main\n    li   a7, 93     # system call exit\n    ecall           # stop, status in a0')}
      <p>Een programma begint dus niet bij main, maar bij <code>_start</code>. Dat roept main op en vraagt daarna aan het besturingssysteem om te stoppen. Het getal 42 staat dan nog in <code>a0</code>, en wordt zo de status van het programma. Het echte bestand geeft ook de argumenten door, en bevat de functies <code>read</code> en <code>write</code>. Die kan je niet in gewoon C schrijven, want C heeft geen <code>ecall</code>.</p>
      <h2>De object module als tekst</h2>
      <p>De assembler van de cursus schrijft een object module als <b>JSON</b>, een tekstformaat dat sterk op een dictionary in Python lijkt. Ze heeft vier velden. Voor de zeven regels hierboven is dit het resultaat.</p>
      ${code('{ "text": "ef0000009308d00573000000",\n  "data": "",\n  "symbols": {\n    "_start": {\n      "section": "text",\n      "offset": 0, "global": true } },\n  "relocations": [\n    { "section": "text", "offset": 0,\n      "type": "R_RISCV_JAL",\n      "symbol": "main" } ] }')}
      <p>In <code>text</code> staan drie instructies als hexadecimale bytes, in little-endian volgorde. De eerste is <code>ef 00 00 00</code>, of het word ${j(0)}. Dat is een <code>jal ra</code> met een lege immediate. Onder <code>relocations</code> staat waarom: main ontbreekt nog.</p>
      <p>Om zo’n word te maken, zoekt de assembler de instructie op in een dictionary. Daar staan het formaat, de opcode en de funct-velden. Dan schuift hij elk veld naar zijn plaats. Voor een R-type ziet dat er in Python zo uit.</p>
      ${code('def enc_r(f7, rs2, rs1, f3, rd, opc):\n    return ((f7  & 0x7f) << 25 |\n            (rs2 & 0x1f) << 20 |\n            (rs1 & 0x1f) << 15 |\n            (f3  & 0x7)  << 12 |\n            (rd  & 0x1f) << 7  |\n            (opc & 0x7f))')}
      <p>Elke <code>&amp;</code> houdt enkel de bits over die in het veld passen, elke <code>&lt;&lt;</code> zet ze op hun plaats, en elke <code>|</code> voegt ze samen. Dat is precies het schuiven en maskeren uit module 2.</p>
      <h2>De volgorde van de modules</h2>
      <p>De linker zet de twee modules achter elkaar vanaf 0x10000. Staat de library vooraan, dan neemt ze in dit voorbeeld 12 bytes in en begint main op 0x1000c. Staat main vooraan, dan komt <code>_start</code> pas na 56 bytes, op 0x10038.</p>
      ${volgordefiguur()}
      <p>In beide gevallen werkt het programma, want de linker vult telkens de juiste afstand in. De sprong gaat de ene keer vooruit en de andere keer terug. Een negatieve afstand staat gewoon in two’s complement in de instructie. Het word is <code>${j(12)}</code> in het eerste geval en <code>${j(-56)}</code> in het tweede.</p>
      <p>Een afstand is handiger dan een vast adres. Verschuif je het hele programma, dan blijven alle sprongen kloppen. Bij <code>ret</code> kan dat niet, want het return address is elke keer anders. Daarom springt <code>jalr</code> naar een adres in een register.</p>
      <h2>Uitvoeren</h2>
      ${code('asm = compile(src)\nobj = assemble(asm)\nlib = assemble(from_file("toy-libc.s"))\nexe = link([obj, lib])\nload_qemu(exe)')}
      <p>De laatste regel start de executable in <b>qemu</b>. Dat is een <b>emulator</b>, een programma dat een andere computer nabootst. Zo loopt RISC-V-code ook op je laptop. De status is 42, precies wat main teruggaf.</p>
      <p>Deze toolchain past in enkele duizenden lijnen Python. De toolchains die men in de praktijk gebruikt, zijn veel groter.</p>`);
    kern(root, ['Een programma begint bij <code>_start</code> in de <b>runtime library</b>. Die roept main op en stopt daarna met <code>ecall</code>.', 'De object module van de cursus is JSON met vier velden: <code>text</code>, <code>data</code>, <code>symbols</code> en <code>relocations</code>.', 'Een <code>jal</code> bevat een afstand. Die hangt af van de volgorde waarin de linker de modules plaatst.']);
  },
});

deel(3, 'echt', 'Echte toolchains', {
  lead: 'Voor <code>n * n</code> maakt onze compiler ruim vijftien instructies, en gcc maar twee. Toch werkt een echte toolchain volgens dezelfde stappen, en ze doet vooral meer moeite om goede code te maken.',
  bron: 'Opname 03 Les 3, 1:48:24–1:51:35 · slides 3, p. 68–70 · boek §2.12',
  bouw(root) {
    tekst(root, `<p>Ook de ideeën erachter zijn dezelfde: secties, symbol tables, relocations en calling conventions. Enkel de namen en de omvang verschillen.</p>
      ${tabel(['Stap', 'In de cursus', 'In de praktijk'], [['Compiler', '<code>compiler.py</code>', 'gcc, clang'], ['Assembler', '<code>assembler.py</code>', 'GNU as'], ['Linker', '<code>linker.py</code>', 'GNU ld, lld'], ['Loader', 'besturings\u00adsysteem', 'idem, met ld.so']])}
      <p>In plaats van JSON gebruiken ze op Linux het formaat <b>ELF</b> voor object modules en executables. ${NIET}</p>
      <p>Op twee punten gaan de echte toolchains veel verder.</p>
      <h2>Optimaliseren</h2>
      ${naast('int square(int n) {\n    return n * n;\n}', 'square:\n    mul  a0, a0, a0\n    ret', 'C', 'gcc -O2')}
      <p>Een echte compiler vertaalt de boom niet meteen naar assembly. Hij maakt eerst een <b>intermediate representation</b> (IR), een tussentaal die op assembly lijkt maar oneindig veel registers heeft. In die taal verbetert hij de code in veel kleine rondes, de <b>optimization passes</b>.</p>
      ${extra(`${tabel(['Pass', 'Wat doet hij?'], [['Constant folding', 'rekent <code>3 * 9</code> zelf uit en schrijft 27'], ['Dead-code elimination', 'schrapt code die niets bijdraagt'], ['Inlining', 'zet de code van een kleine functie op de plaats van de oproep'], ['Loop transformations', 'herschrijft lussen'], ['Instruction scheduling', 'zet instructies in een gunstigere volgorde']])}`, 'wel op de slides')}
      <p>Pas daarna verdeelt hij de echte registers. Dat heet <b>register allocation</b>. Zoveel mogelijk waarden blijven in een register. Zijn er te weinig, dan gaan er enkele naar het geheugen, en dat heet <b>spilling</b> ${NIET}. Onze compiler deed dat voor elk tussenresultaat.</p>
      <p>Met een optie van <code style="white-space:nowrap">-O0</code> tot <code style="white-space:nowrap">-O3</code> kies je hoeveel moeite de compiler doet. Meer optimalisatie geeft meestal snellere code, maar het compileren duurt langer en debuggen wordt lastiger.</p>
      <h2>Dynamisch linken</h2>
      <p>Onze linker kopieert de volledige library in de executable. Dat heet <b>static linking</b>. Bijna elk programma gebruikt de standaardbibliotheek van C, en die is volgens het boek ongeveer 1,5 MiB groot. Elk programma krijgt dan een eigen kopie.</p>
      <p>Daarom bestaat er ook <b>dynamic linking</b>. De library blijft dan een apart bestand, op Linux met de extensie <code>.so</code> en op Windows <code>.dll</code>. In de executable staat enkel welke symbolen er nodig zijn. Bij het starten zoekt de <b>dynamic loader</b> de libraries op en koppelt hij alles aan elkaar.</p>
      ${linkfiguur()}
      ${tabel(['', 'Static', 'Dynamic'], [['Executable', 'groter, maar volledig', 'kleiner, heeft de library nodig'], ['In het geheugen', 'een kopie per programma', 'programma’s delen één kopie'], ['Fout in de library', 'elk programma opnieuw linken', 'enkel de library vervangen']])}
      ${extra(`<p>Zo’n library komt niet altijd op hetzelfde adres terecht. Ze moet dus overal werken, en heet daarom <b>position-independent code</b>. Oproepen naar de library lopen via tabellen die bij het laden ingevuld worden, de PLT en de GOT.</p>`, 'wel op de slides')}
      <p>Daarmee is de weg van broncode tot lopend programma rond. Elke stap maakt het programma iets concreter, en heeft een vaste in- en uitvoer. Daardoor kan je elk van de stappen apart begrijpen en vervangen. Het boek voegt daar nog enkele onderwerpen aan toe.</p>`);
    kern(root, ['Een echte compiler werkt met een <b>intermediate representation</b> en verbetert die in <b>optimization passes</b>.', `<b>Register allocation</b> verdeelt de registers. Wat er niet in past, gaat naar het geheugen (<b>spilling</b>, ${NIET}).`, '<b>Static linking</b> kopieert de library in de executable. Bij <b>dynamic linking</b> wordt ze pas bij het starten gekoppeld, en delen programma’s één kopie.']);
  },
});
