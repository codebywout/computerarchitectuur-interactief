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
      <p>Neem <code>la t0, y</code>, waarbij y op offset 4 in <code>.data</code> staat. De assembler maakt er een <code>lui</code> en een <code>addi</code> van, allebei met een lege immediate. Hij schrijft er ook twee relocation entries bij, een voor elke instructie.</p>
      <p>De data begint op 0x20000, dus y komt op 0x20004. De laatste drie hexadecimale cijfers zijn de laagste 12 bits, en die zijn hier 0x004. Wat ervoor staat, 0x20, is voor <code>lui</code>.</p>
      ${tabel(['Instructie', 'Voor', 'Na'], [['<code>lui t0, 0x20</code>', '<code>0x000002b7</code>', '<code>0x000202b7</code>'], ['<code>addi t0, t0, 4</code>', '<code>0x00028293</code>', '<code>0x00428293</code>']], { cls: 'waarheid smal' })}
      <p>Bij het uitvoeren zet <code>lui</code> 0x20000 in t0, en telt <code>addi</code> er 4 bij op. Begint het laagste stuk met een 1, dan telt de linker 1 bij het bovenste op. Dat is dezelfde correctie als bij <a href="#m2-sprongen">grote constanten</a> in module 2, want <code>addi</code> leest zijn immediate als signed.</p>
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

/* Boom van vakken. K: { naam: [x, y, tekst, breedte, kleur, bijschrift rechts] }, takken: [[ouder, kind]] */
const boom = (b, h, aria, K, takken, extra = '') => tekening(b, h, aria, takken.map(([p, q]) => `<path d="M${K[p][0]} ${K[p][1] + 14}L${K[q][0]} ${K[q][1] - 14}"/>`).join('')
  + Object.values(K).map(([x, y, t, w = 34, k = '', o = '']) => doos(x - w / 2, y - 14, w, 28, t, k, '', 'c') + (o ? label(x + w / 2 + 8, y, o, 'links as') : '')).join('') + extra);

deel(3, 'didactisch', 'Binnenin een compiler: de lexer', {
  lead: 'Voor een compiler is je programma eerst gewoon een lange reeks tekens. Hier zie je in welke stappen hij daar assembly van maakt, en hoe hij in de eerste stap de woorden herkent.',
  bron: 'Opname 03 Les 3, 0:09–6:29, 34:45–39:26, 46:40–48:05 en 1:08:13–1:15:56 · slides 3, p. 51, 53 en 57',
  bouw(root) {
    tekst(root, `<p>Tot nu toe vertaalden we voorbeelden met de hand. Bij het vak hoort een volledige toolchain in Python, in de map <code>04-toolchain</code>. Ze is klein genoeg om te lezen, met ongeveer 1600 lijnen voor de compiler, 900 voor de assembler en 250 voor de linker. Ze maakt code voor RV32, dus een int en een pointer zijn hier allebei 4 bytes groot.</p>
      <p>We volgen één programma door die compiler, van de tekst tot de assembly.</p>
      ${code('int main() {\n    return 3 * (4 + 5);  // 27\n}')}
      <p>Jij ziet meteen een functie met een berekening erin. De compiler krijgt een string, zoals een string in Python. Hij ziet dus enkel tekens na elkaar, een i, een n, een t, een spatie, een m enzovoort. Nergens staat dat <code>main</code> een naam is, of dat 4 en 5 samen horen.</p>
      <h2>Drie fasen</h2>
      <p>Een compiler pakt dat aan zoals jij een zin in een vreemde taal vertaalt. Eerst herken je de woorden. Dan zoek je hoe ze samenhangen, bijvoorbeeld wat het onderwerp is. Pas daarna schrijf je de vertaling op. Bij een compiler heten die drie fasen zo.</p>
      ${tabel(['Fase', 'Krijgt', 'Maakt', 'Vergelijk met'], [['<b>Lexer</b>', 'tekst', 'een lijst van tokens', 'woorden herkennen'], ['<b>Parser</b>', 'de tokens', 'een boom', 'de zin ontleden'], ['<b>Code generator</b>', 'de boom', 'assembly', 'de vertaling schrijven']])}
      <p>Elke fase werkt verder met wat de vorige maakte. De lexer en de parser vind je in bijna elke compiler terug. In dit deel bekijken we de lexer.</p>
      <h2>Van tekst naar tokens</h2>
      <p>De <b>lexer</b> knipt de tekst in <b>tokens</b>. Een token is het kleinste stuk van een programma dat iets betekent, zoals een woord, een getal of een haakje. Bij elk token noteert hij twee dingen, de tekst zelf en de <b>soort</b>.</p>
      ${tabel(['Soort', 'Wat is het?', 'In ons programma'], [['keyword', 'een woord met een vaste betekenis in C', '<code>int</code> <code>return</code>'], ['identifier', 'een naam die de programmeur koos', '<code>main</code>'], ['getal', 'een of meer cijfers', '<code>3</code> <code>4</code> <code>5</code>'], ['symbool', 'een teken zoals een haakje of een plus', '<code>(</code> <code>)</code> <code>{</code> <code>}</code> <code>*</code> <code>+</code> <code>;</code>']])}
      <p>De soort is handig voor de volgende fase. Die wil vaak enkel weten of er een getal staat, en niet welk getal.</p>
      <p>De lexer begint vooraan en herhaalt telkens dezelfde stap. Hij kijkt welk stuk er nu staat, knipt het af en gaat verder met de rest. Is het een token, dan zet hij het achteraan in een lijst. Spaties, nieuwe regels en commentaar gooit hij weg, want die zijn enkel nuttig voor wie de code leest. Zo beginnen de eerste stappen.</p>
      ${tabel(['Stap', 'Vooraan staat', 'Wat is het?', 'De lijst wordt'], [[1, '<code>int</code>', 'keyword', '<code>int</code>'], [2, 'een spatie', 'niets nuttigs', '<code>int</code>'], [3, '<code>main</code>', 'identifier', '<code>int</code> <code>main</code>'], [4, '<code>(</code>', 'symbool', '<code>int</code> <code>main</code> <code>(</code>'], [5, '<code>)</code>', 'symbool', '<code>int</code> <code>main</code> <code>(</code> <code>)</code>']])}
      <p>Op het einde staan er vijftien tokens in de lijst. De spaties en het commentaar <code>// 27</code> zijn weg.</p>
      <p class="formule">${'int main ( ) { return 3 * ( 4 + 5 ) ; }'.split(' ').map(t => `<code>${t}</code>`).join(' &nbsp; ')}</p>
      <p>Achteraan zet de lexer nog één speciaal token, <b>EOF</b> (end of file). Daaraan ziet de parser dat het programma gedaan is.</p>
      <h2>Hoe herkent hij een token?</h2>
      <p>Voor elke soort heeft de lexer een patroon dat zegt hoe zo’n token eruitziet. Zo’n patroon heet een <b>regular expression</b>. Dit zijn er drie, geschreven zoals in Python.</p>
      ${tabel(['Patroon', 'Betekenis', 'Past op'], [['<code>\\d+</code>', 'een cijfer (<code>\\d</code>), een of meer keer (<code>+</code>)', '<code>3</code> en <code>345</code>'], ['<code>\\bint\\b</code>', 'de letters int, met aan beide kanten een woordgrens (<code>\\b</code>)', '<code>int</code>, maar niet in <code>sprint</code>'], ['<code>[A-Za-z_]<wbr>[A-Za-z0-9_]*</code>', 'een letter of _, en dan nul of meer letters, cijfers of _', '<code>main</code> en <code>f1</code>']])}
      <p>Zonder woordgrens zou de lexer in de naam <code>sprint</code> het keyword int vinden. Het derde patroon past ook op <code>int</code> zelf. Daarom probeert hij eerst de keywords, en pas daarna de namen.</p>
      <h2>Wat de lexer niet weet</h2>
      <p>De lexer kijkt telkens naar één stukje, en niet naar het geheel. Schrijf je <code>return ) 3 + ;</code>, dan maakt hij daar zonder klagen vijf tokens van. Elk stukje apart is in orde, enkel de volgorde slaat nergens op. Hij stopt pas met een fout bij een teken dat in geen enkel patroon past, zoals <code>@</code>.</p>
      <p>We hebben nu losse woorden. Of ze samen een geldig programma vormen, en wat bij wat hoort, zoekt de parser uit.</p>`);
    kern(root, ['Een compiler werkt in drie fasen: de <b>lexer</b> maakt tokens, de <b>parser</b> een boom, de <b>code generator</b> assembly.', 'Een <b>token</b> is het kleinste stuk met een betekenis. Het heeft een soort (keyword, identifier, getal of symbool) en een tekst.', 'De lexer herkent tokens met <b>regular expressions</b>, en gooit spaties en commentaar weg.', 'Hij kijkt niet of de tokens in een zinvolle volgorde staan.']);
  },
});

deel(3, 'parser', 'De parser en de syntax tree', {
  lead: 'De lexer geeft een platte lijst van tokens, en daarin zie je niet dat in <code>3 * (4 + 5)</code> de som eerst komt. De parser zoekt uit wat bij wat hoort, en legt dat vast in een boom.',
  bron: 'Opname 03 Les 3, 36:29–38:36, 39:26–49:16 en 1:15:56–1:26:36 · slides 3, p. 53–57',
  bouw(root) {
    tekst(root, `<p>Het is het makkelijkst om te beginnen bij het resultaat. Daarna kijken we hoe de parser het maakt.</p>
      <h2>Een programma als boom</h2>
      <p>Links zie je de boom van <code>3 * (4 + 5)</code>. Rechts staat dezelfde berekening zonder haakjes. Elk vak heet een <b>knoop</b>. In een knoop met een bewerking hangen links en rechts de twee waarden waarmee je rekent.</p>
      ${boom(430, 190, 'Links de boom van 3 * (4 + 5): bovenaan *, met links 3 en rechts +, en onder + de getallen 4 en 5. Rechts de boom van 3 * 4 + 5: bovenaan +, met links * en rechts 5, en onder * de getallen 3 en 4.', {
        a: [90, 58, '*', 34, 'blauw', '= 27'], b: [45, 113, '3'], c: [135, 113, '+', 34, 'blauw', '= 9'], d: [95, 168, '4'], e: [175, 168, '5'],
        f: [330, 58, '+', 34, 'blauw', '= 17'], g: [285, 113, '*', 34, 'blauw', '= 12'], h: [375, 113, '5'], i: [245, 168, '3'], j: [325, 168, '4'],
      }, [['a', 'b'], ['a', 'c'], ['c', 'd'], ['c', 'e'], ['f', 'g'], ['f', 'h'], ['g', 'i'], ['g', 'j']], label(105, 16, '3 * (4 + 5)', 'c') + label(320, 16, '3 * 4 + 5', 'c'))}
      <p>Je leest zo’n boom van onder naar boven. Links kan je <code>*</code> pas uitrekenen als je zijn rechterkant kent, en dat is een som. Dus komt 4 + 5 = 9 eerst, en dan 3 · 9 = 27. Rechts hangt het product onderaan, en krijg je 12 + 5 = 17.</p>
      <p>In de linkse boom staan geen haakjes meer. Ze zijn ook niet meer nodig, want de vorm van de boom zegt al wat eerst komt. Omdat zulke details weggelaten zijn, heet hij een <b>abstract syntax tree</b>, kortweg <b>AST</b>. De syntax is de manier waarop je een programma opschrijft.</p>
      <p>Niet enkel een berekening, maar een volledig programma is een boom. Dit is de AST van ons voorbeeld.</p>
      ${boom(430, 318, 'Van boven naar onder: Program, FuncDef main, ReturnStmt, dan * met links 3 en rechts +, en onder + de getallen 4 en 5.', {
        p: [120, 18, 'Program', 110, '', 'het volledige programma'], f: [120, 73, 'FuncDef', 110, '', 'functie main, geeft een int terug'], r: [120, 128, 'ReturnStmt', 110, '', 'de enige opdracht in de body'],
        a: [120, 183, '*', 34, 'blauw', 'de waarde die main teruggeeft'], b: [75, 238, '3'], c: [165, 238, '+', 34, 'blauw'], d: [125, 293, '4'], e: [205, 293, '5'],
      }, [['p', 'f'], ['f', 'r'], ['r', 'a'], ['a', 'b'], ['a', 'c'], ['c', 'd'], ['c', 'e']])}
      <p>Had het programma een tweede functie, dan hing er onder <code>Program</code> nog een tak. Een functie met drie opdrachten in haar body heeft er drie knopen onder.</p>
      <h2>De regels van de taal</h2>
      <p>Om zo’n boom te maken, moet de parser weten hoe een geldig programma eruitziet. Dat staat in de <b>grammar</b>, een lijst regels. Elke regel zegt uit welke stukken één onderdeel van de taal bestaat. Een globale variabele heeft bijvoorbeeld deze regel.</p>
      ${code('global ::= type IDENT [ "[" NUMBER "]" ] ";"')}
      <p>Lees <code>::=</code> als ‘bestaat uit’. Een globale variabele bestaat dus uit een type, een naam, eventueel een getal tussen vierkante haakjes, en een puntkomma. Zowel <code>int v;</code> als <code>int a[10];</code> past daarop. Deze schrijfwijze heet <b>BNF</b> (Backus-Naur Form), en ze heeft maar enkele tekens.</p>
      ${tabel(['Je ziet', 'Dat betekent'], [['<code>type</code>, in kleine letters', 'een onderdeel met een eigen regel'], ['<code>IDENT</code>, <code>NUMBER</code>', 'een token van die soort: een naam of een getal'], ['<code>";"</code>, tussen aanhalingstekens', 'precies dat token'], ['<code>[ … ]</code>', 'nul of één keer'], ['<code>{ … }</code>', 'nul of meer keer'], ['<code>A | B</code>', 'A of B']])}
      <p>Voor berekeningen volstaan drie regels. In de echte grammar staat er meer, bijvoorbeeld voor <code>&lt;</code>, voor <code>%</code> en voor een oproep.</p>
      ${code('add     ::= mul { ("+" | "-") mul }\nmul     ::= primary { ("*" | "/") primary }\nprimary ::= NUMBER | IDENT | "(" add ")"')}
      ${tabel(['Regel', 'In woorden'], [['<code>add</code>', 'een som: een of meer producten, met een plus of een min ertussen'], ['<code>mul</code>', 'een product: een of meer kleine stukken, met <code>*</code> of <code>/</code> ertussen'], ['<code>primary</code>', 'een klein stuk: een getal, een naam, of een volledige som tussen haakjes']])}
      <p>Neem <code>1 + 2 * 3</code>. Volgens <code>add</code> is dat een som van twee producten, namelijk <code>1</code> en <code>2 * 3</code>. Zo weet de parser dat het product samen hoort, en dus eerst komt. Die voorrang zit dus in de regels zelf. Wil je in een product toch een som zetten, dan kan dat enkel via <code>primary</code>, en daar horen haakjes bij.</p>
      <h2>Van regels naar functies</h2>
      <p>De parser van de cursus is rechtstreeks uit die regels opgebouwd, en bij bijna elke regel hoort één functie. Vermeldt een regel een ander onderdeel, dan roept de functie de functie van dat onderdeel op. Dat heet <b>recursive descent</b>. Dit is een vereenvoudigde versie van de drie functies. <code>kijk()</code> geeft het volgende token maar laat het staan, en <code>neem()</code> haalt het uit de lijst.</p>
      ${code("def parse_add():\n    e = parse_mul()\n    while kijk() in ('+', '-'):\n        op = neem()\n        e = (op, e, parse_mul())\n    return e\n\ndef parse_mul():\n    e = parse_primary()\n    while kijk() in ('*', '/'):\n        op = neem()\n        e = (op, e, parse_primary())\n    return e\n\ndef parse_primary():\n    t = neem()\n    if t == '(':\n        e = parse_add()\n        verwacht(')')\n        return e\n    return t")}
      <p>Leg <code>parse_add</code> naast de regel <code>add</code>, en je ziet dezelfde bouw. Eerst komt er een <code>mul</code>. De accolades, ‘nul of meer keer’, zijn een while-lus geworden. Een knoop is hier een tuple met de bewerking, de linkerkant en de rechterkant. <code>parse_mul</code> werkt net zo, maar een niveau lager. De functie <code>verwacht</code> neemt een token en geeft een fout als het een ander is.</p>
      <p>De lus zorgt ook dat <code>8 - 3 - 2</code> van links naar rechts gaat. Eerst is <code>e</code> gewoon 8. In de eerste ronde wordt <code>e</code> de knoop <code>8 - 3</code>. In de tweede ronde komt die knoop links te staan, en wordt <code>e</code> gelijk aan <code>(8 - 3) - 2</code>. Dat is 3, zoals het hoort. Met <code>8 - (3 - 2)</code> zou je 7 krijgen.</p>
      <h2>Stap voor stap</h2>
      <p>We parsen nu <code>3 * (4 + 5)</code>. De eerste oproep is <code>parse_add</code>, die meteen <code>parse_mul</code> oproept. Rechts staan de tokens die na elke stap nog overblijven.</p>
      ${tabel(['', 'Wat gebeurt er?', 'Nog over'], [
        [1, '<code>parse_primary</code>', 'neemt <code>3</code> en geeft het terug', '* ( 4 + 5 )'],
        [2, '<code>parse_mul</code>', 'ziet <code>*</code>, neemt het, en heeft nog een rechterkant nodig', '( 4 + 5 )'],
        [3, '<code>parse_primary</code>', 'neemt <code>(</code> en roept opnieuw <code>parse_add</code> op', '4 + 5 )'],
        [4, 'de tweede <code>parse_add</code>', 'krijgt via <code>parse_mul</code> de <code>4</code>', '+ 5 )'],
        [5, 'de tweede <code>parse_add</code>', 'ziet <code>+</code> en neemt het', '5 )'],
        [6, 'de tweede <code>parse_add</code>', 'krijgt <code>5</code>, maakt de knoop <b>4 + 5</b> en is klaar', ')'],
        [7, '<code>parse_primary</code> uit stap 3', 'neemt <code>)</code> en geeft de knoop door', 'niets'],
        [8, '<code>parse_mul</code> uit stap 2', 'maakt de knoop <b>3 * (4 + 5)</b>', 'niets'],
      ].map(r => [r[0], `${r[1][0].toUpperCase()}${r[1].slice(1)} ${r[2]}.`, r[3] === 'niets' ? r[3] : `<code style="white-space:nowrap">${r[3]}</code>`]))}
      <p>In stap 3 is <code>parse_add</code> opnieuw begonnen, terwijl de eerste oproep nog bezig was. Hier zijn dezelfde stappen met alle oproepen erbij. Wat verder inspringt, is opgeroepen door de functie erboven.</p>
      ${code("parse_add\n  parse_mul\n    parse_primary       neemt 3\n    neemt *\n    parse_primary       neemt (\n      parse_add\n        parse_mul\n          parse_primary neemt 4\n        neemt +\n        parse_mul\n          parse_primary neemt 5\n        maakt 4 + 5\n      neemt )\n    maakt 3 * (4 + 5)")}
      <p>Een functie wacht tot alles wat onder haar inspringt, klaar is. De buitenste <code>parse_mul</code> heeft haar <code>*</code> dus al vroeg genomen, maar maakt haar knoop pas helemaal op het einde. Dat is gewone recursie, zoals bij de faculteit. Zo kunnen haakjes ook binnen andere haakjes staan. Het resultaat is <code>('*', '3', ('+', '4', '5'))</code>, en dat is precies de linkse boom van daarnet.</p>
      <h2>Kiezen met het volgende token</h2>
      <p>Soms laat de grammar meerdere dingen toe. Dan beslist de parser door naar het volgende token te kijken. Een programma begint bijvoorbeeld altijd met een type en een naam, zoals <code>int main</code>. Of dat een functie of een variabele wordt, weet hij pas daarna.</p>
      ${tabel(['Na <code>int x</code> komt', 'Dan is het'], [['<code>;</code>', 'een gewone globale variabele'], ['<code>[</code>', 'een globale array'], ['<code>(</code>', 'een functie. Na de parameters volgt een <code>;</code> bij een prototype, en een <code>{</code> bij een definition']])}
      <p>Past het volgende token nergens bij, dan klopt het programma niet met de grammar. De parser stopt dan met een <b>syntaxfout</b>. Niet elke fout valt hier al op, want elke fase ziet andere dingen.</p>
      ${tabel(['Fout', 'Wie merkt het?', 'Waarom?'], [['<code>return 3 @ 4;</code>', 'de lexer', '<code>@</code> is geen token'], ['<code>return 3 * (4 + 5;</code>', 'de parser', 'hij verwacht <code>)</code> en vindt <code>;</code>'], ['<code>return x;</code> zonder variabele x', 'de code generator', 'de vorm klopt, maar x bestaat niet']])}
      <h2>Een klein stuk C</h2>
      <p>De grammar van de cursus beschrijft maar een deel van C. Dat houdt de compiler leesbaar, maar je moet er wel rekening mee houden.</p>
      ${tabel(['Onderdeel', 'Wat kan er?'], [['Types', '<code>int</code>, <code>char</code> en pointers, geen structs'], ['Arrays', 'enkel globaal, zonder beginwaarden'], ['Lokale variabelen', 'bovenaan de functie, zonder beginwaarde'], ['Vergelijken', 'enkel <code>&lt;</code>, dus geen <code>==</code> of <code>&gt;</code>'], ['Logisch', 'geen <code>&amp;&amp;</code> of <code>||</code>'], ['Verhogen', '<code>i = i + 1</code>, geen <code>i++</code>'], ['<code>if</code>, <code>while</code> en <code>for</code>', 'altijd met accolades']])}
      <p>De tekst is nu een boom. In de derde fase wordt die boom assembly.</p>`);
    kern(root, ['De <b>parser</b> gaat na of de tokens een geldig programma vormen, en maakt er een boom van, de <b>AST</b>.', 'In de AST zijn haakjes overbodig: wat onderaan hangt, komt eerst.', 'Een <b>grammar</b> beschrijft welke programma’s geldig zijn, en legt ook de voorrang vast.', '<b>Recursive descent</b>: ongeveer één functie per regel van de grammar, en die functies roepen elkaar op.', 'De parser kiest met het <b>volgende token</b>. Past dat nergens, dan is er een syntaxfout.']);
  },
});

deel(3, 'codegen', 'De code generator', {
  lead: 'Een lange berekening kan honderd tussenresultaten hebben, terwijl er maar 32 registers zijn. De compiler van de cursus lost dat op met een vaste werkwijze die genoeg heeft aan twee registers.',
  bron: 'Opname 03 Les 3, 6:29–12:20, 49:47–56:52 en 1:28:53–1:39:27 · slides 3, p. 53 en 58–59',
  bouw(root) {
    tekst(root, `<p>De <b>code generator</b> krijgt de boom van de parser. Hij loopt langs alle knopen en schrijft voor elke knoop enkele instructies. We beginnen met de berekening <code>3 * (4 + 5)</code>, want daar zit het moeilijkste stuk.</p>
      <h2>Eén afspraak voor elke knoop</h2>
      <p>De generator houdt zich aan één afspraak. Na de code van een knoop staat de waarde van die knoop in <code>t0</code>. Voor een getal is dat eenvoudig. Bij de knoop 3 schrijft hij <code>li t0, 3</code>.</p>
      <p>Bij een bewerking zijn er twee kanten, en die komen allebei in <code>t0</code> terecht. De rechterkant zou de linkerkant dus overschrijven. Daarom gaat de linkerkant intussen op de stack. Dat geeft altijd dezelfde vijf stappen.</p>
      <ol><li>Bereken de linkerkant in <code>t0</code>.</li><li>Zet <code>t0</code> op de stack (push).</li><li>Bereken de rechterkant in <code>t0</code>.</li><li>Haal de linkerkant van de stack, in <code>t1</code> (pop).</li><li>Combineer <code>t1</code> en <code>t0</code>, en zet het resultaat in <code>t0</code>.</li></ol>
      <p>Waarom niet meteen in <code>t1</code> bewaren? Omdat de rechterkant zelf weer een bewerking kan zijn, en die gebruikt <code>t1</code> ook. Op de stack is er altijd plaats voor nog een waarde.</p>
      <p>In Python is dat een korte recursieve functie. Een knoop is weer een getal, of een tuple met een bewerking en twee kanten. Met <code>schrijf</code> komt er een regel assembly bij. Push en pop zijn elk twee instructies, maar staan hier als één regel.</p>
      ${code("def gen(e):\n    if is_getal(e):\n        schrijf('li t0, ' + e)\n        return\n    op, links, rechts = e\n    gen(links)\n    schrijf('push t0')\n    gen(rechts)\n    schrijf('pop t1')\n    schrijf(op + ' t0, t1, t0')")}
      <p>Onze boom heeft vijf knopen, dus <code>gen</code> wordt vijf keer opgeroepen. Wat verder inspringt, hoort bij een knoop die lager in de boom hangt.</p>
      ${code('gen(*)\n    gen(3)       li t0, 3\n    push t0\n    gen(+)\n        gen(4)   li t0, 4\n        push t0\n        gen(5)   li t0, 5\n        pop t1\n        add      t0 = 4 + 5\n    pop t1\n    mul          t0 = 3 * 9')}
      <p>Schrijf je elke push en pop voluit, dan krijg je deze assembly.</p>
      ${code('  li   t0, 3         # links van *\n  addi sp, sp, -4\n  sw   t0, 0(sp)     # push 3\n  li   t0, 4         # links van +\n  addi sp, sp, -4\n  sw   t0, 0(sp)     # push 4\n  li   t0, 5         # rechts van +\n  lw   t1, 0(sp)     # pop 4\n  addi sp, sp, 4\n  add  t0, t1, t0    # 4 + 5\n  lw   t1, 0(sp)     # pop 3\n  addi sp, sp, 4\n  mul  t0, t1, t0    # 3 * 9')}
      <p>In de tabel zie je wat er na elk stuk in de registers en op de stack staat. Bij de derde rij wachten er twee waarden, 3 voor het product en 4 voor de som.</p>
      ${tabel(['Na', '<code>t1</code>', '<code>t0</code>', 'Stack'], [['push 3', '', 3, '3'], ['push 4', '', 4, '3, 4'], ['<code>li t0, 5</code>', '', 5, '3, 4'], ['pop 4', 4, 5, '3'], ['<code>add</code>', 4, 9, '3'], ['pop 3', 3, 9, 'leeg'], ['<code>mul</code>', 3, 27, 'leeg']])}
      <h2>Namen</h2>
      <p>In de meeste berekeningen staan ook variabelen. De generator moet dan weten waar elke variabele zit. Daarom houdt hij een lijst bij van alle namen die op dat moment gelden, met hun type en hun plaats. Dat is zijn <b>symbol table</b>, zoals de assembler er een heeft voor labels.</p>
      <p>Een parameter of lokale variabele staat in het stack frame, op een vaste afstand van de frame pointer <code>s0</code>. Bovenaan het frame staan <code>ra</code> en de oude frame pointer, elk 4 bytes op RV32. De eerste variabele staat er vlak onder, op <code>-12(s0)</code>. De knoop <code>n</code> wordt dan één load, en daarna geldt de afspraak weer.</p>
      ${tabel(['Knoop', 'Code'], [['getal 3', '<code>li t0, 3</code>'], ['parameter n', '<code>lw t0, -12(s0)</code>'], ['globale variabele g', '<code>la t0, g</code><br><code>lw t0, 0(t0)</code>'], ['bewerking', 'de vijf stappen']])}
      <p>Bij een toekenning zoals <code>i = 5</code> is er links geen waarde nodig, maar een adres. De generator berekent dus eerst 5, dan het adres van i, en schrijft de waarde met <code>sw</code> naar dat adres.</p>
      <p>Neem <code>i = i + 1</code>, met i als eerste lokale variabele en met waarde 5. De naam i staat er twee keer, en krijgt twee keer andere code. Push en pop staan weer als één regel.</p>
      ${code('lw   t0, -12(s0)     # waarde van i\npush t0\nli   t0, 1\npop  t1\nadd  t0, t1, t0      # i + 1\n\npush t0              # bewaar 6\naddi t0, s0, -12     # adres van i\npop  t1\nsw   t1, 0(t0)       # i wordt 6\nmv   t0, t1')}
      <p>De eerste vijf regels zijn een gewone bewerking, en daarna staat er 6 in t0. Ook het adres moet in t0 komen, dus wacht de 6 intussen op de stack. Na de pop staat ze in t1, en schrijft <code>sw</code> ze op de plaats van i. Rechts gebruikt de generator dus <code>lw</code> en krijgt hij de inhoud, links gebruikt hij <code>addi</code> en krijgt hij enkel het adres.</p>
      <p>De laatste regel hoort bij de afspraak. In C is een toekenning zelf ook een uitdrukking, met de nieuwe waarde als resultaat. Die moet op het einde dus in t0 staan.</p>
      <p>Met zijn lijst controleert hij meteen of alles klopt. Staat een naam er niet in, dan meldt hij een fout. Hij kijkt ook of een functie het juiste aantal argumenten krijgt, en of er links van een <code>=</code> een lvalue staat. Bij <code>p + 1</code> met een <code>int *</code> weet hij door het type dat hij 1 eerst met 4 moet vermenigvuldigen.</p>
      <h2>Opdrachten</h2>
      <p>Een body is een reeks opdrachten. De generator overloopt ze een voor een en plakt de code achter elkaar. Bij <code>return</code> berekent hij eerst de uitdrukking. Dan kopieert hij <code>t0</code> naar <code>a0</code>, waar de caller het resultaat verwacht, en schrijft hij de epilogue.</p>
      <p>Voor <code>if</code> en <code>while</code> gebruikt hij vaste sjablonen met labels en sprongen, zoals je die al kent. Elk label krijgt een eigen nummer, bijvoorbeeld <code>else_0</code>, zodat twee if’s elkaar niet storen.</p>
      <h2>Een volledige functie</h2>
      <p>Rond de body komen nog de prologue en de epilogue. Daarvoor moet hij eerst weten hoe groot het frame is. Op RV32 zijn <code>ra</code> en de oude <code>fp</code> samen 8 bytes. Daar komen de parameters, de lokale variabelen en eventuele padding bij, en het geheel rondt hij af naar een veelvoud van 16. In dit voorbeeld is dat 8 + 4 = 12, dus 16 bytes.</p>
      ${naast('int square(int n) {\n    return n * n;\n}', '.global square\nsquare:\n  addi sp, sp, -16   # prologue\n  sw   ra, 12(sp)\n  sw   s0, 8(sp)\n  addi s0, sp, 16\n  sw   a0, -12(s0)   # bewaar n\n\n  lw   t0, -12(s0)   # links: n\n  addi sp, sp, -4    # push\n  sw   t0, 0(sp)\n  lw   t0, -12(s0)   # rechts: n\n  lw   t1, 0(sp)     # pop\n  addi sp, sp, 4\n  mul  t0, t1, t0\n  mv   a0, t0        # return\n\n  lw   ra, 12(sp)    # epilogue\n  lw   s0, 8(sp)\n  addi sp, sp, 16\n  ret')}
      <p>In het midden herken je de vijf stappen, met n aan beide kanten. In de echte uitvoer van de compiler volgt er nog een tweede epilogue, die 0 teruggeeft. Hij zet die achter elke functie, voor het geval je een <code>return</code> vergeten bent. In square wordt dat stuk nooit uitgevoerd, en zulke code heet <b>dode code</b>.</p>
      <p>Zeventien instructies voor één vermenigvuldiging is veel. De compiler vertaalt elke knoop apart, zonder naar de rest te kijken. Net daardoor is hij kort en begrijpelijk.</p>
      <h2>Het volledige bestand</h2>
      <p>Rond de functies schrijft hij nog enkele directives. In <code>.data</code> krijgt elke globale variabele een label met genoeg nullen. In <code>.text</code> komt er een <code>.extern</code> voor elk prototype zonder functie, en een <code>.global</code> voor elke functie die er wel staat.</p>
      <p>Daarmee is de compiler klaar. Nu volgen we een klein programma tot het echt draait.</p>`);
    kern(root, ['De <b>code generator</b> loopt door de boom en schrijft voor elke knoop enkele instructies.', 'Na elke knoop staat de waarde in <code>t0</code>. De linkerkant wacht intussen op de stack, zodat twee registers altijd volstaan.', 'De <b>symbol table</b> zegt van elke naam het type en de plaats. Zo controleert de generator ook de types.', 'De code is juist, maar niet zuinig.']);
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
      <p>In <code>text</code> staan drie instructies als hexadecimale bytes, in little-endian volgorde. De eerste is <code>ef 00 00 00</code>, of het word ${j(0)}. Dat is een <code>jal ra</code> met een lege immediate. Onder <code>relocations</code> lees je dat main nog ontbreekt.</p>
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
    tekst(root, `<p>Ook de ideeën erachter zijn dezelfde, zoals secties, symbol tables, relocations en calling conventions. Enkel de namen en de omvang verschillen.</p>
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
