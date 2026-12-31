/* Module 3 · compileren naar RISC-V */
deel(3, 'compiler', 'De compiler', {
  lead: 'De compiler zet een bestand in C om in assembly. Wat hij daarbij doet, zie je het best als je een klein programma naast het resultaat legt.',
  bron: 'Opname 03 Les 2, 4:23–8:30 en 1:21:56–1:23:19 · slides 3, p. 25–26 en 37 · boek §2.12',
  bouw(root) {
    tekst(root, `<p>Van de vier programma’s is de compiler veruit het ingewikkeldste. Toch is het resultaat eenvoudig te beschrijven. Hij krijgt één compilation unit, en die bestaat uit globale variabelen en functies. Dit is er een met drie variabelen en één functie.</p>
      ${naast('int  arr[5];\nint  i;\nchar c;\n\nint main() {\n    return 30;\n}', '.data\narr: .zero 20\ni:   .zero 4\nc:   .zero 1\n\n.text\nmain:\n    li  a0, 30\n    ret')}
      <p>Elke <b>globale variabele</b> wordt een label in de sectie <code>.data</code>, met net genoeg bytes voor haar type. De array telt vijf ints van 4 bytes, en krijgt dus 20 bytes. Zonder beginwaarde is een globale variabele in C altijd 0, en daar zorgt <code>.zero</code> voor.</p>
      <p>Elke <b>functie</b> wordt een label in de sectie <code>.text</code>, gevolgd door haar instructies. Het type van een variabele zie je nergens meer staan. Het zit verborgen in de instructies die de compiler kiest, bijvoorbeeld een load van één byte voor een char en <code>lw</code> voor een int.</p>
      <h2>Namen uit een ander bestand</h2>
      <p>Stel dat f en g in verschillende bestanden staan, en dat g de functie f oproept. De compiler ziet in g.c enkel het prototype van f.</p>
      ${naast('long f(long p) {\n    return 42;\n}', '.global f\n.text\nf:\n    li  a0, 42\n    ret', 'f.c', 'f.s')}
      ${naast('long f(long p);\n\nlong g(long x, long y) {\n    return f(x + y);\n}', '.extern f\n.global g\n.text\ng:\n    addi sp, sp, -16\n    sd   ra, 8(sp)\n    add  a0, a0, a1\n    call f\n    ld   ra, 8(sp)\n    addi sp, sp, 16\n    ret', 'g.c', 'g.s')}
      <p>Met <code>.global f</code> zegt het ene bestand dat anderen het label f mogen gebruiken. Met <code>.extern f</code> zegt het andere dat f elders staat. <code>call f</code> is een korte vorm van <code>jal ra, f</code>. Waar f precies ligt, weet de compiler niet, en dat laat hij aan de linker over.</p>
      <p>Toch staat er in g.s al een volledige oproep. De compiler zette het argument in <code>a0</code> en verwacht daar ook het resultaat. Hij bewaarde <code>ra</code>, maar nam aan dat f van <code>sp</code> afblijft. Hoe kan hij dat weten, als hij f niet ziet?</p>`);
    kern(root, ['Een globale variabele wordt een label in <code>.data</code>, een functie een label in <code>.text</code>.', '<code>.global</code> maakt een label zichtbaar voor andere bestanden. <code>.extern</code> zegt dat een label elders staat.', 'Types bestaan niet meer in assembly. Je herkent ze enkel nog aan de gekozen instructies.']);
  },
});

deel(3, 'calling', 'Calling conventions', {
  lead: 'Alle functies gebruiken dezelfde 32 registers, ook als ze apart vertaald zijn. Zonder afspraken zou de ene functie dus waarden overschrijven die de andere nog nodig heeft.',
  bron: 'Opname 03 Les 2, 8:30–27:06, 44:12–49:36 en 1:11:18–1:13:26 · slides 3, p. 27–28 en 30 · boek §2.8',
  bouw(root) {
    tekst(root, `<p>Daarom gelden er voor elke functie dezelfde afspraken, ook als ze door een andere compiler vertaald is. Dat zijn de <b>calling conventions</b>. In <a href="#m2-functies">module 2</a> zag je ze al kort. Nu bekijken we waarom ze zo zijn.</p>
      <h2>Argumenten en resultaat</h2>
      <p>De eerste acht argumenten staan in <code>a0</code> tot <code>a7</code>, het resultaat komt in <code>a0</code>, en het return address staat in <code>ra</code>. Een argument moet dan wel in een register passen. Van een array geeft de caller daarom enkel het adres mee. Ook van een grote struct gaat er een adres mee, dat van een kopie. Heeft een functie meer dan acht argumenten, dan komt de rest op de stack.</p>
      ${naast('long f(long x, long y) {\n    return x + y;\n}\n\nlong h() {\n    return f(3, 4);\n}', 'f:\n    add  a0, a0, a1\n    ret\nh:\n    addi sp, sp, -16\n    sd   ra, 8(sp)\n    li   a0, 3\n    li   a1, 4\n    call f\n    ld   ra, 8(sp)\n    addi sp, sp, 16\n    ret')}
      <p>Rond de oproep staan vier instructies die <code>ra</code> bewaren en terugzetten. Dat lijkt veel moeite. Wat gebeurt er als je ze weglaat?</p>
      <h2>Een functie die ra vergeet</h2>
      <p>In dit programma telt f 12 op bij haar argument. Ze laat de optelling over aan g, en bewaart <code>ra</code> niet.</p>
      ${sprongkaart([['', 'main:'], ['0x10000', 'li a0, 13'], ['0x10004', 'call f'], ['0x10008', 'j einde'], ['', 'f:'], ['0x1000c', 'li a1, 12'], ['0x10010', 'call g'], ['0x10014', 'ret'], ['', 'g:'], ['0x10018', 'add a0, a0, a1'], ['0x1001c', 'ret'], ['', 'einde:']], [{ van: 2, naar: 5, uit: 26, t: '1', k: 'b' }, { van: 6, naar: 9, uit: 60, t: '2', k: 'b' }, { van: 10, naar: 7, uit: 26, t: '3', k: 'g', b: 6 }, { van: 7, naar: 7, uit: 92, t: '4: blijft hangen', k: 'r', a: -7, b: -1 }], 'Main roept f op, f roept g op, g keert terug naar f, en de ret van f springt telkens naar zichzelf.', { b: 430, R: 225 })}
      <p>De eerste oproep (pijl 1), op 0x10004, zet 0x10008 in <code>ra</code>. Dat is het adres waar f straks naartoe terug moet. In f staat op 0x10010 een tweede oproep (pijl 2), en die zet 0x10014 in hetzelfde register. Het oude adres is nu weg.</p>
      <p>Voor g is er geen probleem. Ze berekent 25 en springt terug naar 0x10014 (pijl 3). Daar staat de <code>ret</code> van f zelf, en die springt naar het adres in <code>ra</code>. Dat is nog altijd 0x10014, dus springt ze naar zichzelf (pijl 4). Het programma raakt nooit meer uit die lus. Het rare is dat de argumenten en het resultaat wel kloppen.</p>
      <h2>Wie bewaart wat?</h2>
      <p>Hetzelfde kan met elk register gebeuren. Er zijn drie afspraken denkbaar. De caller is weer wie oproept, de callee de functie die opgeroepen wordt.</p>
      ${tabel(['Afspraak', 'Nadeel'], [['Een functie zet <b>alle</b> registers terug', 'de callee bewaart ook wat de caller niet meer nodig heeft'], ['Een functie mag <b>alles</b> overschrijven', 'de caller bewaart ook wat de callee niet gebruikt'], ['Een <b>mengvorm</b>: sommige wel, andere niet', 'je moet onthouden welke']])}
      <p>RISC-V kiest de mengvorm. Een <b>preserved</b> register heeft na een oproep nog dezelfde waarde. Wil de callee het gebruiken, dan bewaart zij het eerst, en daarom heet het ook <b>callee-saved</b>. Een <b>non-preserved</b> register mag de callee vrij overschrijven. Heeft de caller de waarde nog nodig, dan bewaart hij ze zelf. Zo’n register heet dus ook <b>caller-saved</b>.</p>
      ${tabel(['Registers', 'De naam komt van', 'Preserved?'], [['<code>ra</code>', 'return address', 'nee'], ['<code>sp</code>', 'stack pointer', '<b>ja</b>'], ['<code>t0</code>–<code>t6</code>', 'temporary', 'nee'], ['<code>a0</code>–<code>a7</code>', 'argument', 'nee'], ['<code>s0</code>–<code>s11</code>', 'saved', '<b>ja</b>'], ['<code>zero</code>, <code>gp</code>, <code>tp</code>', 'altijd 0, global pointer, thread pointer', 'niet van toepassing']])}
      <p>Met <code>gp</code> en <code>tp</code> doen we in dit vak niets. Met de andere kiest de compiler per waarde wat het goedkoopst is. Een tussenresultaat dat geen oproep moet overleven, komt in een t-register. Dat kost niets extra’s. Een waarde die na een oproep nog nodig is, komt in een s-register of op de stack.</p>
      <p>Dat verklaart ook een regel uit het eerste huiswerk, waar je geen s-registers mocht gebruiken. Het testprogramma roept jouw code op als een functie. Verander je een s-register zonder het terug te zetten, dan loopt daarna misschien het testprogramma vast.</p>
      <p>Bewaren gebeurt altijd op de stack. Elke functie heeft daar haar eigen plaats, en die bekijken we nu van dichtbij.</p>`);
    kern(root, ['Argumenten staan in a0 tot a7, het resultaat in a0, het return address in ra. Van een array gaat enkel het adres mee.', '<code>call</code> overschrijft ra. Een functie die zelf een andere oproept, bewaart ra dus eerst.', '<b>Callee-saved</b> (preserved): sp en s0 tot s11. De opgeroepen functie zet ze terug.', '<b>Caller-saved</b> (non-preserved): ra, de t- en de a-registers. De oproeper bewaart ze als hij ze nog nodig heeft.']);
  },
});

deel(3, 'frames', 'Stack frames', {
  lead: 'Als een functie zichzelf oproept, zijn er meerdere oproepen tegelijk bezig. Elke oproep heeft haar eigen lokale variabelen, en die mogen niet op dezelfde plaats staan.',
  bron: 'Opname 03 Les 2, 27:06–44:12 · slides 3, p. 29 · boek §2.8',
  bouw(root) {
    tekst(root, `<p>Een globale variabele heeft één vaste plaats in <code>.data</code>. Voor een lokale variabele kan dat niet, want elke oproep heeft haar eigen exemplaar. Daarom reserveert elke oproep bij het begin een blok op de stack, haar <b>stack frame</b> of <b>activation record</b>. Op het einde geeft ze het weer vrij.</p>
      <p>Een stack past daar goed bij. Roept f de functie g op, dan is g altijd klaar vóór f. Het frame dat er het laatst bij kwam, gaat er dus het eerst weer af.</p>
      <h2>Wat staat er in een frame?</h2>
      <p>We nemen een functie met één parameter en één lokale variabele.</p>
      ${code('long f(long p) {\n    long l = 12;\n    return l + p;\n}')}
      <p>De compiler geeft haar een frame van 32 bytes, met vier plaatsen van 8 bytes. Bovenaan staan de hoogste adressen.</p>
      ${stapel([['return address', '24(sp)'], ['oude fp', '16(sp)'], ['p', '−24(fp)', 'groen'], ['l', '−32(fp)', 'groen']], { 0: 'fp', 4: 'sp' }, 'Frame van f, van boven naar onder: return address, oude frame pointer, p en l. fp wijst naar de bovenkant, sp naar de onderkant.')}
      <p>De <b>stack pointer</b> <code>sp</code> wijst naar de onderkant van het frame. Veel compilers gebruiken daarnaast een <b>frame pointer</b> <code>fp</code>, die naar de bovenkant wijst. Dat is een andere naam voor register <code>s0</code>. Komt er tijdens de functie nog iets op de stack, dan verschuift <code>sp</code>, maar blijft <code>fp</code> staan. Zo houdt elke variabele een vaste afstand tot <code>fp</code>.</p>
      <h2>Prologue, body en epilogue</h2>
      <p>De code van een functie bestaat uit drie stukken. De <b>prologue</b> maakt het frame klaar, de <b>body</b> doet het werk, en de <b>epilogue</b> ruimt alles op. Hieronder staat er een lege regel tussen.</p>
      ${code('f:\n  addi sp, sp, -32    # maak het frame\n  sd   ra, 24(sp)     # bewaar ra\n  sd   s0, 16(sp)     # bewaar de oude fp\n  addi s0, sp, 32     # zet de nieuwe fp\n  sd   a0, -24(s0)    # bewaar p\n\n  li   a0, 12\n  sd   a0, -32(s0)    # l = 12\n  ld   a0, -32(s0)    # l\n  ld   a1, -24(s0)    # p\n  add  a0, a0, a1     # het resultaat\n\n  ld   ra, 24(sp)     # zet ra terug\n  ld   s0, 16(sp)     # zet fp terug\n  addi sp, sp, 32     # ruim het frame op\n  ret')}
      <p>De plaatsen zijn dezelfde als in de figuur. Ze staan enkel op twee manieren opgeschreven. In de prologue is de afstand geteld vanaf <code>sp</code>, onderaan. Zodra <code>s0</code> klaarstaat, telt men vanaf de bovenkant, dus met een minteken. <code>-24(s0)</code> is dezelfde plaats als <code>8(sp)</code>.</p>
      <p>Roep je f op met 5, dan komt 5 op de plaats van p en 12 op die van l. De body laadt ze allebei en zet 17 in <code>a0</code>. Daarna hebben <code>sp</code> en <code>s0</code> weer precies hun oude waarde. Dat moet ook, want ze zijn allebei preserved.</p>
      <p>Deze code is voorzichtig, niet zuinig. Ze bewaart <code>ra</code>, terwijl f niemand oproept. Ook p en l hadden in een register gekund. Het resultaat is hetzelfde met <code>addi a0, a0, 12</code> en <code>ret</code>. Het lange recept heeft wel een voordeel, want het werkt voor elke functie, met één of met honderd variabelen.</p>
      <p>De compiler rekent zelf uit hoe groot het frame wordt. Dat kan omdat hij de grootte van elk type kent. Het getal rondt hij af naar een veelvoud van 16.</p>
      <h2>Recursie</h2>
      <p>Nu zie je ook waarom een functie zichzelf kan oproepen. Neem de faculteit.</p>
      ${naast('long fact(long n) {\n    if (n == 0)\n        return 1;\n    return n * fact(n - 1);\n}', 'fact:\n  addi sp, sp, -16\n  sd   ra, 8(sp)\n  sd   a0, 0(sp)     # n\n  beqz a0, nul\n  addi a0, a0, -1\n  call fact\n  ld   t0, 0(sp)     # eigen n\n  mul  a0, t0, a0\n  j    klaar\nnul:\n  li   a0, 1\nklaar:\n  ld   ra, 8(sp)\n  addi sp, sp, 16\n  ret')}
      <p>Roep je <code>fact(2)</code> op, dan staan er op het diepste punt drie frames op de stack. Elk heeft een eigen n en een eigen return address.</p>
      ${stapel([['return address', 'fact(2)'], ['n = 2', '', 'groen'], ['return address', 'fact(1)'], ['n = 1', '', 'groen'], ['return address', 'fact(0)'], ['n = 0', '', 'groen']], { 6: 'sp' }, 'Drie frames onder elkaar, voor fact(2), fact(1) en fact(0), elk met een return address en een eigen n.')}
      <p>Vanaf daar gaat het terug naar boven. <code>fact(0)</code> geeft 1, <code>fact(1)</code> geeft 1 · 1 = 1 en <code>fact(2)</code> geeft 2 · 1 = 2. Elke oproep haalt na de <code>call</code> haar eigen n uit haar eigen frame.</p>
      <p>De tabel toont de hele weg. In de middelste kolom staat de n van elk frame dat op dat moment bestaat, met het nieuwste rechts.</p>
      ${tabel(['Moment', 'n in de frames', 'a0'], [['fact(2) begint', '2', 2], ['fact(1) begint', '2, 1', 1], ['fact(0) begint', '2, 1, 0', 0], ['fact(0) keert terug', '2, 1', 1], ['fact(1) keert terug', '2', 1], ['fact(2) keert terug', 'geen', 2]], { cls: 'waarheid smal' })}
      <p>Bij het begin van een functie is a0 het argument, en bij het terugkeren het resultaat. Er gaat telkens het laatste frame af, en in het frame van de caller staat zijn eigen n nog onveranderd. Zonder eigen frames was er maar één plaats voor n. Die zou na <code>fact(0)</code> op 0 staan, en dan was elk product 0.</p>
      <p>De enige grens is de grootte van de stack. Gaat de recursie te diep, dan is de ruimte op, en dat heet een <b>stack overflow</b>. Java meldt dat als een fout. Een programma in C crasht meestal gewoon.</p>
      <p>Je weet nu waar elke variabele staat. Dan kunnen we de body zelf vertalen.</p>`);
    kern(root, ['Elke oproep heeft een eigen <b>stack frame</b> met bewaarde registers, parameters en lokale variabelen.', '<code>sp</code> wijst naar de onderkant van het frame, de <b>frame pointer</b> (<code>s0</code>) naar de bovenkant.', 'De <b>prologue</b> maakt het frame, de <b>epilogue</b> zet alles terug en keert terug.', 'Te diepe recursie geeft een <b>stack overflow</b>.']);
  },
});

deel(3, 'expressies', 'Uitdrukkingen en toekenningen', {
  lead: 'In <code>g = g + 1</code> staat twee keer dezelfde naam. Rechts bedoel je de waarde van g, links de plaats waar het resultaat komt, en de compiler moet die twee dus anders vertalen.',
  bron: 'Opname 03 Les 2, 49:36–57:32, 1:11:18–1:13:26 en 1:17:26–1:21:56 · slides 3, p. 31–33 en 36',
  bouw(root) {
    tekst(root, `<p>Een uitdrukking (expression) is een stuk code met een waarde, zoals <code>g + 1</code>. De compiler berekent eerst de deeluitdrukkingen en combineert ze daarna. Van elke naam moet hij weten waar de waarde staat. Een parameter staat bij het begin in een register, en een globale variabele staat in het geheugen.</p>
      ${naast('long g = 42;\n\nlong f(long x) {\n    return (g + 1) * x;\n}', '.data\ng: .dword 42\n.text\nf:\n    la   a1, g\n    ld   a1, 0(a1)\n    addi a1, a1, 1\n    mul  a0, a1, a0\n    ret')}
      <p>De haakjes zeggen dat <code>g + 1</code> eerst komt. Daarvoor haalt de compiler het adres van g op met <code>la</code>, en dan de waarde met <code>ld</code>. Pas daarna vermenigvuldigt hij met x, dat al in <code>a0</code> staat. Voor <code>f(2)</code> krijg je zo 43 · 2 = 86.</p>
      <h2>Links en rechts van een =</h2>
      <p>Een toekenning (assignment) verandert een plaats in het geheugen. Rechts heb je een <b>waarde</b> nodig, links een <b>adres</b>.</p>
      ${naast('g = g + 1;', 'la   a0, g       # adres van g\nld   a1, 0(a0)   # rechts: de waarde\naddi a1, a1, 1\nsd   a1, 0(a0)   # links: schrijf')}
      <p>Is g eerst 42, dan laadt <code>ld</code> die 42 en schrijft <code>sd</code> 43 op dezelfde plaats. Een uitdrukking die links mag staan, heet een <b>lvalue</b>. Een uitdrukking die enkel een waarde heeft, is een <b>rvalue</b>.</p>
      ${tabel(['Uitdrukking', 'Lvalue?', 'Waarom?'], [['<code>x</code>', 'ja', 'een variabele heeft een plaats'], ['<code>a[i + 1]</code>', 'ja', 'een element van een array ook'], ['<code>p-&gt;next</code>', 'ja', 'net als een veld van een struct'], ['<code>*p</code>', 'ja', 'de plaats waar p naar wijst'], ['<code>3</code>', 'nee', 'een getal heeft geen adres'], ['<code>x + 1</code>', 'nee', 'dat is een tussenresultaat']])}
      <p>Staat een lvalue rechts, dan neemt de compiler vanzelf de waarde op die plaats. Schrijf je <code>x + 1 = 5</code>, dan weigert hij, want er is geen adres om naar te schrijven.</p>
      <h2>Arrays</h2>
      <p>Bij een array tel je bij het beginadres een offset op, zoals in module 2. Hier geeft f een globale array mee aan g.</p>
      ${naast('long arr[4];\n\nlong g(long p[]) {\n    return p[1] + p[3];\n}\n\nlong f() {\n    return g(arr);\n}', '.data\narr: .zero 32\n.text\ng:\n    ld   a1, 8(a0)    # p[1]\n    ld   a2, 24(a0)   # p[3]\n    add  a0, a1, a2\n    ret\nf:\n    addi sp, sp, -16\n    sd   ra, 8(sp)\n    la   a0, arr      # het adres\n    call g\n    ld   ra, 8(sp)\n    addi sp, sp, 16\n    ret')}
      <p>In <code>a0</code> komt enkel het beginadres. Een long is 8 bytes groot, dus <code>p[1]</code> staat op offset 8 en <code>p[3]</code> op offset 24. Ken je de index pas tijdens de uitvoering, dan berekent de compiler het adres eerst met <code>slli</code> en <code>add</code>.</p>
      <h2>Pointers en malloc</h2>
      <p>In machine code is een pointer gewoon een adres. <code>*p</code> wordt dus een load of een store. Deze functie vraagt plaats voor een int, zet er v in en geeft de pointer terug.</p>
      ${naast('int *make(int v) {\n    int *p = malloc(4);\n    *p = v;\n    return p;\n}', 'make:\n    addi sp, sp, -16\n    sd   ra, 8(sp)\n    sw   a0, 4(sp)    # bewaar v\n    li   a0, 4        # 4 bytes\n    call malloc       # a0 = p\n    lw   a1, 4(sp)    # v terug\n    sw   a1, 0(a0)    # *p = v\n    ld   ra, 8(sp)\n    addi sp, sp, 16\n    ret')}
      <p>Bij het begin staat v in <code>a0</code>. Daar moet straks het argument van <code>malloc</code> komen, dus gaat v eerst naar het frame. Na de oproep bevat <code>a0</code> het nieuwe adres. Dat is p, en tegelijk het resultaat van de functie. Daarom hoeft er voor <code>return p</code> niets meer te gebeuren.</p>
      <p>Al deze code loopt gewoon van boven naar onder. Wat nog ontbreekt, zijn keuzes en lussen.</p>`);
    kern(root, ['De compiler berekent een uitdrukking van binnen naar buiten.', 'Een <b>lvalue</b> heeft een adres en mag links van <code>=</code> staan. Een <b>rvalue</b> is enkel een waarde.', 'Rechts wordt een variabele een load, links een store.', 'Een array geef je mee als adres. Een pointer volgen is een load of een store.']);
  },
});

deel(3, 'controle', 'If en while', {
  lead: 'In module 2 zette je if en while zelf om in sprongen. Een compiler doet hetzelfde, maar met een vast recept dat voor elke voorwaarde en elk blok werkt.',
  bron: 'Opname 03 Les 2, 1:13:26–1:17:26 · slides 3, p. 34–35 · boek §2.7',
  bouw(root) {
    const W = 'f:\n  li   a4, 0         # sum = 0\n  li   a5, 0         # i = 0\n  j    l_cond\nl_loop:\n  add  a4, a4, a5    # sum = sum + i\n  addi a5, a5, 1     # i = i + 1\nl_cond:\n  blt  a5, a0, l_loop\n  mv   a0, a4';
    tekst(root, `<p>De compiler werkt met vaste sjablonen. In elk sjabloon staan enkele labels en sprongen, en daartussen komt de code van de voorwaarde en van de blokken. Omdat hij die apart vertaalt, maakt het niet uit hoe groot ze zijn. Dit zijn de twee sjablonen, met een pijl voor elke sprong. Staat er ‘ja’ bij, dan springt de code enkel als het antwoord ja is.</p>
      ${sjablonen()}
      <h2>If en else</h2>
      ${naast('int f(int p) {\n    int result;\n    if (p > 0) {\n        result = 123;\n    } else {\n        result = 345;\n    }\n    return result;\n}', 'f:\n    blez a0, l_else   # niet p > 0\n    li   t1, 123\n    j    l_end\nl_else:\n    li   t1, 345\nl_end:\n    mv   a0, t1\n    ret')}
      <p>De compiler test het <b>omgekeerde</b> van de voorwaarde. <code>blez</code> springt als a0 kleiner is dan of gelijk aan 0, dus als p &gt; 0 niet klopt. Dan gaat het naar het else-deel. Klopt de voorwaarde wel, dan loopt de code gewoon door, en slaat <code>j l_end</code> het else-deel over. Zonder die sprong zou f altijd 345 teruggeven.</p>
      <h2>While</h2>
      <p>Bij een while gaat er ook een sprong terug. Compilers zetten de test graag <b>onderaan</b>.</p>
      ${naast('long f(long p) {\n    long sum = 0;\n    long i = 0;\n    while (i < p) {\n        sum = sum + i;\n        i = i + 1;\n    }\n    return sum;\n}', W + '\n  ret')}
      <p>Staat de test bovenaan, dan kost elke ronde twee sprongen, een <code>j</code> terug en een branch die meestal niet springt. Met de test onderaan is dat er maar één. De eerste <code>j l_cond</code> zorgt dat er ook vóór de eerste ronde getest wordt, zodat de lus voor p = 0 geen enkele keer loopt. Voor p = 3 zien de tests er zo uit.</p>
      ${rondes(W, 'l_cond', ['a5', 'a4', 'a0'], { start: { a0: 3 }, kop: ['i (<code>a5</code>)', 'sum (<code>a4</code>)', 'p (<code>a0</code>)'] })}
      <p>Bij de vierde test is i gelijk aan p. De branch springt niet meer, en f geeft 0 + 1 + 2 = 3 terug.</p>
      <h2>For</h2>
      <p>Een for-lus heeft geen eigen sjabloon nodig. Ze is een while met een stuk vooraf en een stuk op het einde van elke ronde.</p>
      ${naast('for (i = 0; i < p; i++) {\n    sum = sum + i;\n}', 'i = 0;\nwhile (i < p) {\n    sum = sum + i;\n    i = i + 1;\n}', 'Met for', 'Met while')}
      <p>Daarmee heeft elk stuk van ons C een vertaling. Het resultaat is nog altijd tekst, en die moet nu bits worden.</p>`);
    kern(root, ['Bij een if springt de code naar het else-deel als de voorwaarde <b>niet</b> klopt.', 'Na het then-deel staat een sprong over het else-deel.', 'Een while met de test onderaan kost één sprong per ronde.', 'Een for is een while met een begin en een stap erbij.']);
  },
});
