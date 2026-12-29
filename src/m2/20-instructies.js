/* Module 2 · registers en instructies */
deel(2, 'toestand', 'Registers en geheugen', {
  lead: 'Een assemblyprogramma werkt op twee soorten opslag: <b>32 registers</b> en het <b>geheugen</b>.',
  bron: 'Slides 2 · boek §2.2–2.3',
  bouw(root) {
    tekst(root, `<p><b>Machine code</b> is een programma als rij bits. <b>Assembly language</b> is dezelfde code in leesbare vorm: één regel per instructie.</p>
      ${code('add a0, a1, a2   # a0 = a1 + a2')}
      <h2>De program state</h2>
      <ul><li><b>Registers</b>: 32 kleine, snelle vakjes in de processor, <code>x0</code> tot <code>x31</code>. Rekenen kan enkel met waarden in registers.</li>
      <li><b>Geheugen</b>: een veel grotere tabel die bij elk geldig adres één byte bewaart. Niet elk adres is geldig. Gebruik je een ongeldig adres, dan krijg je een <b>fault</b>.</li>
      <li><b>Program Counter</b> (PC): het adres van de instructie die aan de beurt is.</li></ul>
      <p>Register <code>x0</code> bevat altijd 0. Schrijven naar x0 heeft geen effect.</p>
      ${kader('RV32I en RV64I', '<p>Op <b>RV32I</b> zijn registers en adressen 32 bits breed, op <b>RV64I</b> 64 bits. Een <b>word</b> is in RISC-V altijd 32 bits. De registerbreedte heet de <b>machine word</b>. Op RV64I is een machine word dus een doubleword.</p>', 'let')}
      <h2>Elk register heeft een afgesproken rol</h2>
      <p>De Application Binary Interface (<b>ABI</b>) geeft elk register een naam en een gebruik. De hardware dwingt dat niet af, behalve bij x0. Maar functies van verschillende makers werken enkel samen als iedereen zich eraan houdt.</p>
      ${tabel(['Register', 'ABI-naam', 'Gebruik'], [['x0', '<code>zero</code>', 'altijd 0'], ['x1', '<code>ra</code>', 'return address: waar je na een functie verdergaat'], ['x2', '<code>sp</code>', 'stack pointer'], ['x3, x4', '<code>gp</code>, <code>tp</code>', 'global pointer en thread pointer'], ['x5–x7, x28–x31', '<code>t0</code>–<code>t6</code>', 'tijdelijke waarden (temporaries)'], ['x8, x9, x18–x27', '<code>s0</code>–<code>s11</code>', 'bewaarde waarden (saved). s0 heet ook <code>fp</code>, frame pointer'], ['x10–x17', '<code>a0</code>–<code>a7</code>', 'argumenten van functies; het resultaat komt in a0']])}
      <p>Het verschil tussen t- en s-registers komt terug bij functies, in module 3.</p>`);
    check(root, 'Wat doet add x0, x5, x6?', [['Niets zichtbaars', ''], ['x0 krijgt de som van x5 en x6', 'x0 is vast 0.'], ['Het geeft een fout', 'De instructie is geldig.']], 0, 'De som wordt berekend, maar x0 negeert alles wat je erin schrijft.');
  },
});

deel(2, 'rekenen', 'Rekenen', {
  lead: 'Computation instructions nemen waarden uit registers en zetten het resultaat in een register.',
  bron: 'Slides 2 · boek §2.2 en §2.6',
  bouw(root) {
    const stop = [];
    tekst(root, `<h2>Optellen en aftrekken</h2>
      <p>Hoe bereken je <code>f = (g + h) − (i + 3)</code>? Een instructie doet maar één bewerking, dus je splitst de uitdrukking op. Stel dat g in a0 staat, h in a1 en i in a2:</p>`);
    stop.push(programma(root, 'Stap voor stap', { bron: 'add  t0, a0, a1    # t0 = g + h\naddi t1, a2, 3     # t1 = i + 3\nsub  a0, t0, t1    # f = t0 - t1', start: { a0: 10, a1: 7, a2: 2 }, regs: ['a0', 'a1', 'a2', 't0', 't1'] }));
    tekst(root, `<p>Het eerste register is altijd de <b>bestemming</b> (rd). Daarna komen de bronnen (rs1, rs2). Bij <code>addi</code> is de tweede bron een <b>immediate</b>: een vast getal in de instructie zelf. Het is een signed getal van 12 bits, dus van −2048 tot 2047. <code>subi</code> bestaat niet, want je kan een negatief getal optellen.</p>
      <h2>Bit per bit</h2>
      <p>Logische instructies zien een register als 32 of 64 losse bits:</p>
      ${tabel(['Instructie', 'Resultaatbit is 1 als', 'Waarvoor'], [['<code>and</code>, <code>andi</code>', 'beide bits 1 zijn', 'bits uitkiezen: <code>andi t0, a0, 0xF</code> houdt de laatste 4 bits over'], ['<code>or</code>, <code>ori</code>', 'minstens één bit 1 is', 'bits op 1 zetten'], ['<code>xor</code>, <code>xori</code>', 'precies één bit 1 is', 'bits omdraaien: <code>xori t0, a0, -1</code> draait alles om']])}
      <h2>Schuiven</h2>
      <p>Schuif je 6 = 0110 één plaats naar links, dan krijg je 1100 = 12. Eén plaats naar links is dus maal 2, n plaatsen is maal 2ⁿ. Naar rechts is delen door 2ⁿ. Daar bestaan twee vormen van:</p>
      <ul><li><b>Logical</b> (<code>srl</code>, <code>srli</code>): vult links aan met 0. Dit klopt voor unsigned getallen.</li>
      <li><b>Arithmetic</b> (<code>sra</code>, <code>srai</code>): herhaalt links de hoogste bit. Zo blijft een negatief getal negatief.</li></ul>`);
    const d = demo(root, 'Schuiven op 8 bits', '<p>Kies een getal en het aantal plaatsen.</p>');
    regelaars(d, [['x', 'Getal (signed)', -128, 127, 1, -24], ['n', 'Plaatsen', 0, 7, 1, 2]], v => {
      const u = v.x & 255, L = u << v.n & 255, R = u >> v.n, A = v.x >> v.n, g = q => q > 127 ? q - 256 : q; let k = $('[data-u]', d); k ??= add(d, '<div data-u style="margin-top:12px"></div>');
      k.innerHTML = tabel(['', 'Bits', 'Signed waarde'], [['Begin', `<code>${tweeB(u, 8)}</code>`, komma(v.x)], ['<code>slli</code>', `<code>${tweeB(L, 8)}</code>`, komma(g(L))], ['<code>srli</code>', `<code>${tweeB(R, 8)}</code>`, komma(g(R))], ['<code>srai</code>', `<code>${tweeB(A & 255, 8)}</code>`, komma(A)]]);
    }, 0);
    tekst(root, `<h2>Eén bit testen</h2><p>Is bit 3 van a0 gelijk aan 1? Schuif hem naar plaats 0 en houd enkel die bit over:</p>${code('srli t0, a0, 3\nandi t0, t0, 1    # t0 is nu bit 3')}
      <h2>Vergelijken</h2><p><code>slt rd, rs1, rs2</code> (set less than) zet rd op 1 als rs1 &lt; rs2, en anders op 0. <code>slti</code> vergelijkt met een immediate. <code>sltu</code> en <code>sltiu</code> doen hetzelfde met unsigned getallen.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Welke instructie vermenigvuldigt a0 met 8?', juist: 0, uitleg: '8 = 2³, dus schuif 3 plaatsen naar links.', opties: [['slli a0, a0, 3'], ['slli a0, a0, 8', 'Dat is maal 2⁸ = 256.'], ['srli a0, a0, 3', 'Dat is delen door 8.']] },
      { v: 'Waarom kan addi t0, t0, 5000 niet?', juist: 1, uitleg: 'Een immediate van 12 bits gaat tot 2047.', opties: [['Een immediate moet even zijn'], ['5000 past niet in 12 bits'], ['t0 mag niet bron en bestemming zijn', 'Dat mag wel.']] },
    ]);
    return stop;
  },
});

deel(2, 'geheugen', 'Laden en bewaren', {
  lead: 'Een <b>load</b> haalt data uit het geheugen naar een register. Een <b>store</b> doet het omgekeerde.',
  bron: 'Slides 2 · boek §2.3 en §2.9',
  bouw(root) {
    const stop = [];
    tekst(root, `<h2>Adres = register + offset</h2>
      <p><code>lw t0, 8(a0)</code> neemt het adres in a0, telt er 8 bij op, en laadt het word van 4 bytes dat daar begint. <code>sw t0, 8(a0)</code> schrijft het word uit t0 naar die plaats. Let op: bij een store staat de bron vooraan.</p>
      ${tabel(['Grootte', 'Load signed', 'Load unsigned', 'Store'], [['byte (1)', '<code>lb</code>', '<code>lbu</code>', '<code>sb</code>'], ['halfword (2)', '<code>lh</code>', '<code>lhu</code>', '<code>sh</code>'], ['word (4)', '<code>lw</code>', '<code>lwu</code> (RV64)', '<code>sw</code>'], ['doubleword (8)', '<code>ld</code> (RV64)', '', '<code>sd</code> (RV64)']])}
      <p>Een byte is kleiner dan een register. <code>lb</code> vult de rest aan met sign extension, <code>lbu</code> met nullen. Bij een store is er geen verschil: enkel de laagste bytes van het register gaan naar het geheugen.</p>
      <h2>In welke volgorde staan de bytes?</h2>
      <p>Bewaar het word <code>0x12345678</code> op adres 0x1000. RISC-V zet de <b>minst</b> belangrijke byte eerst:</p>
      ${strook([['0x78', 2], ['0x56', 2, ''], ['0x34', 2], ['0x12', 2]].map(([t, n]) => [t, n]), { U: 34, adres: a => `0x${(0x1000 + a / 2).toString(16)}`, aria: 'De bytes 78, 56, 34 en 12 op opeenvolgende adressen' })}
      ${kader('Little-endian en big-endian', '<p><b>Little-endian</b>: de minst belangrijke byte staat op het laagste adres. RISC-V werkt zo. <b>Big-endian</b>: de belangrijkste byte staat op het laagste adres.</p>')}
      <p>Je merkt de volgorde pas als je hetzelfde geheugen met een andere grootte leest, of als je data uitwisselt met een andere machine.</p>`);
    stop.push(programma(root, 'Bewaar een word en lees losse bytes', { bron: '.data\nplek: .zero 4\n.text\nmain:\n  la  a0, plek\n  li  t0, 0x123456F8\n  sw  t0, 0(a0)\n  lb  t1, 0(a0)     # signed\n  lbu t2, 0(a0)     # unsigned\n  lb  t3, 3(a0)', regs: ['a0', 't0', 't1', 't2', 't3'], mem: [{ naam: 'Geheugen (bytes)', adres: 'plek', n: 4, maat: 1, hex: true }] }, 'Op adres <code>plek</code> staat na de store byte 0xF8. De load ziet er −8 of 248 in.'));
    tekst(root, `<h2>Grote constanten</h2><p><code>lui rd, imm</code> (load upper immediate) zet een getal van 20 bits in bit 31 tot 12 van rd, en maakt de laagste 12 bits 0. Een <code>addi</code> vult die daarna in. De demo doet dat voor <code>li t0, 0x123456F8</code>. Meer hierover staat in het deel over machine code.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Op adres 0x100 staat het word 0xAABBCCDD (little-endian). Wat laadt lbu t0, 1(a0) als a0 = 0x100?', juist: 1, uitleg: 'Op 0x100 staat DD, op 0x101 staat CC.', opties: [['0xBB', 'Dat krijg je bij big-endian.'], ['0xCC'], ['0xDD', 'Dat staat op offset 0.']] },
      { v: 'Een byte bevat 0x80. Wat staat er na lb in het register?', juist: 0, uitleg: 'De hoogste bit is 1, dus sign extension vult aan met enen: −128.', opties: [['−128'], ['128', 'Dat geeft lbu.'], ['0']] },
    ]);
    return stop;
  },
});

deel(2, 'arrays', 'Arrays', {
  lead: 'De elementen van een <b>array</b> staan vlak na elkaar in het geheugen.',
  bron: 'Slides 2 · boek §2.3',
  bouw(root) {
    tekst(root, `<p>Neem een array van 4 words: 10, 20, 30 en 40. Elk word is 4 bytes. Het beginadres stelt de hele array voor.</p>
      ${strook([['10', 4, '', 'a[0]'], ['20', 4, '', 'a[1]'], ['30', 4, 'groen', 'a[2]'], ['40', 4, '', 'a[3]']], { U: 24, adres: a => `+${a}`, aria: 'Array van vier words' })}
      <p>Element 2 begint 2 · 4 = 8 bytes na het begin.</p>
      <p class="formule">adres van a[i] = beginadres + i · grootte van een element</p>
      <p>Bij een vaste index zet je de offset in de instructie: <code>lw t0, 8(a0)</code>. Staat i in een register, dan bereken je het adres eerst. Maal 4 doe je door 2 plaatsen naar links te schuiven.</p>`);
    const stop = programma(root, 'Lees a[i]', { bron: '.data\na: .word 10, 20, 30, 40\n.text\nmain:\n  la   a0, a\n  li   a1, 3        # i = 3\n  slli t0, a1, 2    # i * 4\n  add  t0, a0, t0   # adres van a[i]\n  lw   t1, 0(t0)    # a[i]', regs: ['a0', 'a1', 't0', 't1'], mem: [{ naam: 'Array a', adres: 'a', n: 4, namen: ['a[0]', 'a[1]', 'a[2]', 'a[3]'] }] });
    tekst(root, '<p>Dit werkt voor elementen van elke grootte: bytes, doublewords, maar ook arrays van arrays. Bij een doubleword schuif je 3 plaatsen, want 8 = 2³.</p>');
    check(root, 'Een array van doublewords begint op 0x2000. Waar staat element 5?', [['0x2028', ''], ['0x2005', 'Je moet de index met de grootte vermenigvuldigen.'], ['0x2014', 'Dat klopt voor words van 4 bytes.']], 0, '5 · 8 = 40 = 0x28.');
    return stop;
  },
});

deel(2, 'branches', 'Branches en lussen', {
  lead: 'Een <b>branch</b> verandert welke instructie volgt. Zo maak je keuzes en lussen.',
  bron: 'Slides 2 · boek §2.7',
  bouw(root) {
    const stop = [];
    tekst(root, `<p>Normaal gaat de processor naar de volgende instructie: PC wordt PC + 4, want een instructie is 4 bytes groot. Een branch kan een ander adres in de PC zetten.</p>
      <h2>Voorwaardelijk springen</h2>
      ${tabel(['Instructie', 'Springt als'], [['<code>beq a, b, label</code>', 'a = b'], ['<code>bne a, b, label</code>', 'a ≠ b'], ['<code>blt a, b, label</code>', 'a &lt; b'], ['<code>bge a, b, label</code>', 'a ≥ b'], ['<code>bltu</code>, <code>bgeu</code>', 'idem, maar met unsigned getallen']])}
      <p>Er is geen “groter dan”. Voor a &gt; b schrijf je <code>blt b, a, label</code>.</p>
      <p>Een <b>label</b> is een naam voor een plaats in de code. De assembler vervangt hem door de afstand tot de PC.</p>
      <h2>Altijd springen</h2>
      <ul><li><code>jal rd, label</code> (jump and link) zet PC + 4 in rd en springt naar het label.</li><li><code>jalr rd, offset(rs1)</code> (jump and link register) zet PC + 4 in rd en springt naar het adres rs1 + offset.</li></ul>
      <p>PC + 4 is het adres van de volgende instructie. Dat heb je nodig om uit een functie terug te keren. Heb je het niet nodig, gebruik dan <code>zero</code> als rd. Dat is wat <code>j label</code> doet.</p>
      <h2>De som van de positieve getallen</h2>
      <p>We lopen over een array met 4 getallen en tellen enkel de positieve op:</p>
      ${code('for (i = 0; i < n; i++)\n    if (a[i] > 0) som += a[i];')}`);
    stop.push(programma(root, 'Voer de lus uit', { bron: '.data\narr: .word 5, -3, 8, -1\n.text\nmain:\n  la   a0, arr\n  li   a1, 4            # n\n  li   t0, 0            # i\n  li   t1, 0            # som\nlus:\n  bge  t0, a1, einde    # i >= n?\n  slli t2, t0, 2\n  add  t2, a0, t2\n  lw   t2, 0(t2)        # a[i]\n  blez t2, verder       # niet positief\n  add  t1, t1, t2\nverder:\n  addi t0, t0, 1\n  j    lus\neinde:\n  mv   a0, t1', regs: ['a0', 'a1', 't0', 't1', 't2'], mem: [{ naam: 'arr', adres: 'arr', n: 4 }] }));
    tekst(root, '<p>Merk op dat de voorwaarden <b>omgekeerd</b> staan. In C staat er “doe dit als a[i] &gt; 0”. In assembly spring je <b>over</b> de code als a[i] ≤ 0.</p>');
    quiz(root, 'Even controleren', [
      { v: 't0 = −1 en t1 = 1. Springt bltu t0, t1, L?', juist: 1, uitleg: 'Unsigned is −1 het grootste getal dat er is, dus niet kleiner dan 1.', opties: [['Ja', 'Dat geldt voor blt.'], ['Nee']] },
      { v: 'Wat staat er in ra na jal ra, f op adres 0x10020?', juist: 2, uitleg: 'Het adres van de volgende instructie: PC + 4.', opties: [['0x10020', 'Dan zou je eeuwig dezelfde sprong herhalen.'], ['Het adres van f', 'Dat komt in de PC.'], ['0x10024']] },
    ]);
    return stop;
  },
});

deel(2, 'io', 'Tekst en system calls', {
  lead: 'Tekst is een rij getallen. Om ze te tonen vraag je hulp aan het <b>besturingssysteem</b>.',
  bron: 'Slides 2 · boek §2.9',
  bouw(root) {
    tekst(root, `<h2>Tekens als getallen</h2>
      <p><b>ASCII</b> geeft 128 tekens een nummer van 7 bits. Handig om te onthouden: '0' is 48 (0x30), 'A' is 65 (0x41) en 'a' is 97 (0x61). Cijfers en letters volgen elkaar op, dus 'C' is 65 + 2 = 67.</p>
      <p><b>Unicode</b> bevat meer dan 100 000 tekens uit alle talen. De codering <b>UTF-8</b> gebruikt 1 tot 4 bytes per teken. De eerste 128 tekens zijn dezelfde als in ASCII, dus ASCII-tekst is ook geldige UTF-8.</p>
      <h2>Een string</h2>
      <p>Een <b>string</b> is een array van bytes. Je moet weten waar hij eindigt. Dat kan door de lengte erbij te bewaren, of met een speciaal teken op het einde. C kiest het tweede: de byte 0, het <b>NULL-teken</b>. “Hi” neemt dus 3 bytes in.</p>
      ${strook([["'H'", 2, '', '0x48'], ["'i'", 2, '', '0x69'], ['0', 2, 'leeg', 'einde']], { U: 36, adres: a => `+${a / 2}`, aria: 'De string Hi met een nulbyte op het einde' })}
      <h2>Hulp vragen met ecall</h2>
      <p>Een scherm of toetsenbord aansturen is het werk van het besturingssysteem. De instructie <code>ecall</code> vraagt het om een dienst: een <b>system call</b>. Op Linux zet je vooraf:</p>
      <ul><li>het nummer van de system call in <code>a7</code>;</li><li>de argumenten in <code>a0</code> tot <code>a5</code>.</li></ul>
      <p>Het antwoord komt in <code>a0</code>.</p>
      ${tabel(['System call', 'a7', 'Argumenten', 'Antwoord'], [['read', 63, 'a0 = file descriptor, a1 = adres, a2 = maximum aantal bytes', 'aantal gelezen bytes'], ['write', 64, 'a0 = file descriptor, a1 = adres, a2 = aantal bytes', 'aantal geschreven bytes'], ['exit', 93, 'a0 = status', '–']])}
      <p>Een <b>file descriptor</b> is een nummer voor een stroom van invoer of uitvoer: 0 is standaardinvoer, 1 standaarduitvoer en 2 de foutuitvoer.</p>`);
    const stop = programma(root, 'Tel de tekens en toon de tekst', { uit: true, bron: '.data\ntekst: .string "Hoi!"\n.text\nmain:\n  la   a1, tekst\n  li   a2, 0            # lengte\nlus:\n  add  t0, a1, a2\n  lbu  t0, 0(t0)\n  beqz t0, toon         # 0 = einde\n  addi a2, a2, 1\n  j    lus\ntoon:\n  li   a0, 1            # standaarduitvoer\n  li   a7, 64           # write\n  ecall\n  li   a0, 0\n  li   a7, 93           # exit\n  ecall', regs: ['a0', 'a1', 'a2', 'a7', 't0'], mem: [{ naam: 'tekst', adres: 'tekst', n: 5, maat: 1, tekst: true }] });
    check(root, 'Hoeveel bytes neemt de C-string "RISC-V" in?', [['6', 'Je vergat het NULL-teken.'], ['7', ''], ['8', '']], 1, '6 tekens en de byte 0 op het einde.');
    return stop;
  },
});
