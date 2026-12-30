/* Module 3 · herhaling */
deel(3, 'begrip', 'Begrip toetsen', {
  lead: 'Met deze vragen ga je na of je module 3 zonder hulp kan uitleggen. Beantwoord elke vraag eerst zelf, en klik ze pas daarna open.',
  bron: 'Herhaling van module 3',
  bouw(root) {
    vragen(root, 'De toolchain', [
      ['Welke vier programma’s brengen C-code tot in het geheugen, en wat maakt elk ervan?', '<p>De compiler maakt assembly. De assembler maakt een object module. De linker maakt een executable. De loader zet die in het geheugen en start ze.</p>'],
      ['Je past één van honderd bestanden aan. Wat moet er opnieuw gebeuren?', '<p>Enkel dat bestand gaat opnieuw door de compiler en de assembler. Daarna linkt de linker alle honderd object modules opnieuw.</p>'],
      ['Wie vervangt <code>li</code> door echte instructies?', '<p>De assembler, want <code>li</code> is een pseudo-instruction.</p>'],
      ['Wie bepaalt het definitieve adres van een globale variabele?', '<p>De linker. De assembler kent enkel de offset binnen zijn eigen module.</p>'],
      ['Je kondigt een functie aan met een prototype, maar schrijft ze nergens. Wie merkt dat?', '<p>De linker, want hij is de eerste die alle modules samen ziet. De compiler neemt aan dat de functie in een ander bestand staat.</p>'],
    ]);
    vragen(root, 'C', [
      ['Een <code>int8_t</code> bevat de bits 1111 1111. Welk getal is dat? En als <code>uint8_t</code>?', '<p>−1 en 255. De bits zijn dezelfde, enkel het type verschilt.</p>'],
      [`Hoeveel bytes telt deze struct op RV64? ${code('struct S { char a; long b; char c; };')}`, '<p>24. Na a komen 7 bytes padding, zodat b op offset 8 begint. Na c op offset 16 komen er weer 7, want de grootte is een veelvoud van 8. Zet je b vooraan, dan zijn het er 16.</p>'],
      ['p is een <code>int *</code> met waarde 0x2000. Wat is <code>p + 3</code>?', '<p>0x200c. Drie ints verder is 12 bytes verder.</p>'],
      ['Wat is het verschil tussen <code>int *p = &amp;v;</code> en <code>*p = 7;</code>?', '<p>De eerste regel maakt een pointer p, en zet er het adres van v in. De tweede schrijft 7 op de plaats waar p naar wijst, dus in v.</p>'],
      ['Waarom krijgt een functie die een array verwerkt, vaak ook de lengte mee?', '<p>Ze krijgt enkel het adres van het eerste element. Daaraan ziet ze niet waar de array stopt.</p>'],
      [`Wat is hier fout? ${code('free(p);\np = p->next;')}`, '<p>Na de <code>free</code> mag je niets meer uit het blok lezen. Bewaar <code>p-&gt;next</code> eerst in een andere variabele.</p>'],
    ]);
    vragen(root, 'Functies en de stack', [
      ['Welke registers moet een functie ongewijzigd teruggeven?', '<p><code>sp</code> en <code>s0</code> tot <code>s11</code>. Dat zijn de preserved of callee-saved registers.</p>'],
      ['Waarom moet een functie die een andere oproept, <code>ra</code> bewaren?', '<p><code>call</code> zet een nieuw return address in <code>ra</code>. Zonder kopie weet de functie niet meer waar ze zelf naartoe terug moet.</p>'],
      ['Een functie vergeet op het einde <code>addi sp, sp, 32</code>. Wat loopt er mis?', '<p>De caller zoekt zijn bewaarde registers vanaf <code>sp</code>, maar die wijst nu 32 bytes te laag. Hij laadt dus verkeerde waarden, ook voor <code>ra</code>.</p>'],
      ['Waarom mag een functie geen adres van een lokale variabele teruggeven?', '<p>Haar stack frame is dan al vrijgegeven. De volgende oproep overschrijft die plaats.</p>'],
      ['Waarom staan lokale variabelen niet in <code>.data</code>?', '<p>Elke oproep heeft haar eigen exemplaar nodig. Bij recursie lopen er meerdere oproepen van dezelfde functie tegelijk.</p>'],
    ]);
    vragen(root, 'Compileer met de hand', [
      [`Vertaal naar RV64. ${code('long max(long a, long b) {\n    if (a < b)\n        return b;\n    return a;\n}')}`, code('max:\n  bge  a0, a1, klaar   # niet a < b\n  mv   a0, a1\nklaar:\n  ret')],
      [`Vertaal naar RV64. Welke registers moet je bewaren? ${code('long g(long x) {\n    return f(x) + x;\n}')}`, `${code('g:\n  addi sp, sp, -16\n  sd   ra, 8(sp)\n  sd   s0, 0(sp)\n  mv   s0, a0        # bewaar x\n  call f\n  add  a0, a0, s0\n  ld   s0, 0(sp)\n  ld   ra, 8(sp)\n  addi sp, sp, 16\n  ret')}<p>Je bewaart <code>ra</code>, want <code>call</code> overschrijft het. Omdat x de oproep moet overleven, komt het in <code>s0</code>. De oude waarde van <code>s0</code> moet je dan ook bewaren.</p>`],
      ['Met welke branch vertaal je <code>if (a == b) { … }</code> zonder else, met a in <code>a0</code> en b in <code>a1</code>?', '<p>Met <code>bne a0, a1, l_end</code>. Je springt over het blok als de voorwaarde niet klopt.</p>'],
    ]);
    vragen(root, 'Assembler, linker en compiler vanbinnen', [
      ['Waarom leest de assembler een bestand twee keer?', '<p>Een instructie kan naar een label verwijzen dat pas later komt. In de eerste pass zoekt hij de offset van alle labels, in de tweede codeert hij.</p>'],
      ['Waarom kan de assembler een branch binnen het bestand zelf invullen, maar <code>la a0, x</code> niet?', '<p>Een branch bevat een afstand, en die blijft gelijk waar de code ook terechtkomt. <code>la</code> heeft het echte adres nodig, en dat kiest pas de linker.</p>'],
      ['Een <code>call f</code> staat op 0x10020 en f begint op 0x10008. Wat vult de linker in?', '<p>0x10008 − 0x10020 = −0x18, dus −24 bytes.</p>'],
      ['Wat doen de lexer en de parser?', '<p>De lexer knipt de tekst in tokens. De parser gaat na of die bij de grammar passen, en bouwt er een abstract syntax tree van.</p>'],
      ['Welke tokens maakt de lexer van <code>x1 = 10; // tien</code>?', '<p>Vier, namelijk de identifier <code>x1</code>, het symbool <code>=</code>, het getal <code>10</code> en het symbool <code>;</code>. De spaties en het commentaar vallen weg.</p>'],
      ['Welke bewerking staat bovenaan in de AST van <code>1 + 2 * 3</code>?', '<p>De <code>+</code>. Links hangt 1 en rechts de knoop <code>2 * 3</code>. Wat onderaan hangt, komt eerst.</p>'],
      ['Je vergeet een puntkomma. Welke fase van de compiler merkt dat?', '<p>De parser. Elk token is in orde, dus de lexer ziet niets. De parser verwacht volgens de grammar een <code>;</code> en vindt iets anders.</p>'],
      ['Waarom zet onze code generator de linkerkant op de stack, en niet in <code>t2</code>?', '<p>De rechterkant kan zelf weer bewerkingen bevatten, die ook een register nodig hebben. Voor een heel diepe uitdrukking raken de registers op, maar de stack niet.</p>'],
      ['Er zit een fout in een gedeelde library. Welke programma’s zijn hersteld als je ze vervangt?', '<p>Alle programma’s die dynamisch gelinkt zijn, zodra ze opnieuw starten. Statisch gelinkte programma’s hebben een eigen kopie en moet je opnieuw linken.</p>'],
    ]);
    kern(root, [
      '<b>Compiler</b>: C naar assembly. <b>Assembler</b>: assembly naar object module. <b>Linker</b>: object modules samen tot een executable. <b>Loader</b>: executable in het geheugen, en starten.',
      'Een <b>pointer</b> is een adres met een type. p + 1 gaat één element verder, niet één byte.',
      '<b>Calling conventions</b>: argumenten in a0 tot a7, resultaat in a0, return address in ra.',
      '<b>Callee-saved</b>: sp en s0 tot s11. <b>Caller-saved</b>: ra, de t- en de a-registers.',
    ]);
  },
});
