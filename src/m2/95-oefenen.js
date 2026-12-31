/* Module 2 · extra oefeningen met uitgewerkte oplossing */
deel(2, 'oefenen', 'Oefeningen met oplossing', {
  lead: 'Op het examen moet je vooral code kunnen lezen. Daarom krijg je hier programma’s waarvan je zelf uitzoekt wat ze doen, en programma’s waarin fouten zitten.',
  bron: 'Eigen oefeningen bij module 2',
  bouw(root) {
    const ODD = '  li   t0, 0\n  li   t1, 1\nlus:\n  blt  a0, t1, klaar\n  add  t0, t0, t1\n  addi t1, t1, 2\n  j    lus\nklaar:';
    const MAX = '  lw   t0, 0(a0)\n  li   t1, 1\nlus:\n  bge  t1, a1, klaar\n  slli t2, t1, 2\n  add  t2, a0, t2\n  lw   t2, 0(t2)\n  bge  t0, t2, verder\n  mv   t0, t2\nverder:\n  addi t1, t1, 1\n  j    lus\nklaar:';
    const BYTES = '  li   t0, 0x11223344\n  sw   t0, 0(a0)\n  li   t1, 0xFF\n  sb   t1, 1(a0)\n  lw   t2, 0(a0)\n  lh   t3, 0(a0)\n  lhu  t4, 2(a0)';
    const FOUT = 'som:\n  li   s0, 0\n  li   t0, 0\nlus:\n  blt  a1, t0, klaar\n  add  t1, a0, t0\n  lw   t1, 0(t1)\n  add  s0, s0, t1\n  addi t0, t0, 1\n  j    lus\nklaar:\n  mv   a0, s0\n  ret';
    const GOED = 'som:\n  li   t2, 0\n  li   t0, 0\nlus:\n  bge  t0, a1, klaar\n  slli t1, t0, 2\n  add  t1, a0, t1\n  lw   t1, 0(t1)\n  add  t2, t2, t1\n  addi t0, t0, 1\n  j    lus\nklaar:\n  mv   a0, t2\n  ret';
    const GCD = 'lus:\n  beq  a0, a1, klaar\n  blt  a0, a1, kleiner\n  sub  a0, a0, a1    # a > b\n  j    lus\nkleiner:\n  sub  a1, a1, a0    # a < b\n  j    lus\nklaar:';
    const LW = Riscv.codeer({ naam: 'lw', rd: 6, rs1: 5, imm: -8 });
    tekst(root, `<p>Los elke oefening eerst op papier op. Alle code is voor RV32. Je kan je antwoord daarna testen in de <a href="#sim-riscv">RISC-V-simulator</a>. De opgaven en oplossingen zijn eigen werk van deze site, geen officiële examenvragen.</p>`);
    vragen(root, 'Wat doet deze code?', [
      [`In <code>a0</code> staat 7. Wat staat er op het einde in <code>t0</code>, en wat berekent deze code in het algemeen? ${code(ODD)}`,
        `<p>Schrijf de registers op telkens als het programma bij <code>lus</code> komt.</p>${rondes(ODD, 'lus', ['t1', 't0'], { start: { a0: 7 } })}<p>Bij de vijfde test is <code>t1</code> 9. Dat is groter dan 7, en de lus stopt. In <code>t0</code> staat 1 + 3 + 5 + 7 = 16. De code telt alle oneven getallen op van 1 tot en met <code>a0</code>.</p>`],
      ['Hoeveel instructies voert de vorige code uit als <code>a0</code> gelijk is aan 7?',
        '<p>Voor de lus zijn er 2 instructies. Elke volledige ronde telt er 4, namelijk <code>blt</code>, <code>add</code>, <code>addi</code> en <code>j</code>, en er zijn 4 rondes. Bij de laatste test wordt enkel de <code>blt</code> nog uitgevoerd. Samen zijn dat 2 + 4 × 4 + 1 = 19 instructies.</p>'],
      [`In <code>a0</code> staat het adres van een array van words en in <code>a1</code> het aantal elementen. Wat staat er op het einde in <code>t0</code> voor de array 4, −3, 9, 7? Voor welke array werkt de code niet? ${code(MAX)}`,
        `<p>Eerst komt a[0] in <code>t0</code>. Daarna vergelijkt de lus <code>t0</code> met elk volgend element, en vervangt het als dat element groter is.</p>${rondes(`.data\na: .word 4, -3, 9, 7\n.text\nmain:\n  la   a0, a\n  li   a1, 4\n${MAX}`, 'lus', ['t1', 't0'], { kop: ['t1', 't0'] })}<p>Op het einde staat er 9, het grootste element. Voor een lege array werkt de code niet. De eerste <code>lw</code> leest dan een element dat niet bestaat, nog voor het aantal getest wordt.</p>`],
      [`<code>a0</code> bevat een geldig adres dat een veelvoud van 4 is. Wat staat er op het einde in <code>t2</code>, <code>t3</code> en <code>t4</code>? Schrijf ze hexadecimaal. ${code(BYTES)}`,
        `<p>RISC-V is little-endian. Na de <code>sw</code> staan de bytes dus van het laagste naar het hoogste adres als 44 33 22 11. De <code>sb</code> vervangt de tweede byte.</p>${tabel(['Offset', '0', '1', '2', '3'], [['na sw', '44', '33', '22', '11'], ['na sb', '44', '<b>FF</b>', '22', '11']])}<ul><li><code>lw</code> leest vier bytes, dus <code>t2</code> is 0x1122FF44.</li><li><code>lh</code> leest 0xFF44. De hoogste bit is 1, dus vult sign extension aan met enen. <code>t3</code> is 0xFFFFFF44, of ${komma(0xFF44 - 65536)}.</li><li><code>lhu</code> leest de bytes op offset 2 en 3, en vult aan met nullen. <code>t4</code> is 0x00001122.</li></ul>`],
    ]);
    vragen(root, 'Zoek de fouten', [
      [`De functie <code>som</code> krijgt in <code>a0</code> het adres van een array van words en in <code>a1</code> het aantal elementen n. Ze moet de som teruggeven in <code>a0</code>. Er zitten drie fouten in. ${code(FOUT)}`,
        `<ol><li><b>De lus loopt één keer te ver.</b> De <code>blt</code> springt pas als n kleiner is dan i. De lus leest dus ook a[n], en dat element bestaat niet. Het moet <code>bge t0, a1, klaar</code> zijn, zodat ze stopt bij i = n.</li><li><b>De index is geen afstand in bytes.</b> Een word telt 4 bytes, dus a[i] staat 4 × i bytes voorbij het begin. Er ontbreekt een <code>slli</code>.</li><li><b><code>s0</code> wordt overschreven.</b> Een functie moet de s-registers ongewijzigd teruggeven. Hier volstaat een t-register, want <code>som</code> roept zelf niets op.</li></ol><p>Dit is een juiste versie.</p>${code(GOED)}`],
      [`Iemand wil code uitvoeren als <code>a0</code> kleiner is dan 10, en schrijft dit. Waarom klopt het niet? ${code('  li   t0, 10\n  blt  a0, t0, einde\n  addi a1, a1, 1     # enkel als a0 < 10\neinde:')}`,
        `<p>De branch springt net over de code als <code>a0</code> kleiner is dan 10. De <code>addi</code> gebeurt dus enkel in het andere geval. Je moet springen als de voorwaarde niet klopt, dus met de omgekeerde test.</p>${code('  li   t0, 10\n  bge  a0, t0, einde\n  addi a1, a1, 1\neinde:')}`],
    ]);
    vragen(root, 'Schrijf zelf', [
      [`In <code>a0</code> en <code>a1</code> staan twee positieve getallen. Vertaal deze Python-code. Wat berekent ze? ${code('while a != b:\n    if a > b:\n        a = a - b\n    else:\n        b = b - a')}`,
        `${code(GCD)}<p>Zo verloopt het voor 12 en 18.</p>${rondes(GCD, 'lus', ['a0', 'a1'], { start: { a0: 12, a1: 18 } })}<p>De code berekent de grootste gemene deler, hier 6. Bij <code>kleiner</code> weet je al dat a en b verschillen, dus is geen tweede test nodig.</p>`],
      ['In <code>a0</code> staat een kleur als 0x00RRGGBB, met 8 bits voor rood, groen en blauw. Zet de waarde van groen in <code>t0</code>. Zet daarna in <code>a0</code> dezelfde kleur zonder groen.',
        `${code('  srli t0, a0, 8\n  andi t0, t0, 0xFF       # groen\n  li   t1, 0xFFFF00FF\n  and  a0, a0, t1         # groen wordt 0')}<p>Groen staat in bits 15 tot 8. Na 8 plaatsen naar rechts schuiven staan ze achteraan, en het masker 0xFF wist wat ervoor staat. Voor de tweede vraag heb je een masker met nullen op de plaats van groen, en overal elders enen. Uit 0x00336699 krijg je zo 0x66 = 102 en 0x00330099.</p>`],
    ]);
    vragen(root, 'Bits en getallen', [
      ['Zet <code>lw x6, -8(x5)</code> om naar een word. De opcode is 0000011 en funct3 is 010.',
        `<p>Een load is een I-type. De immediate is −8, in twaalf bits 1111 1111 1000.</p>${velden('I', LW)}<p>Per vier bits lees je dan ${Riscv.hex(LW)}.</p>`],
      ['Welke instructie is 0x00A30333? De opcode 0110011 is die van een R-type, en funct3 = 000 met funct7 = 0 is add.',
        `<p>Schrijf het word binair en knip het in de velden van een R-type.</p>${velden('R', 0x00A30333)}<p>rd is 00110 = 6, rs1 is 00110 = 6 en rs2 is 01010 = 10. De instructie is dus <code>add x6, x6, x10</code>.</p>`],
      ['Met welke <code>lui</code> en <code>addi</code> zet je 0x0BADCAFE in <code>t0</code>?',
        `<p>De laagste twaalf bits zijn 0xAFE. Die beginnen met een 1, dus <code>addi</code> leest ze als een negatief getal, namelijk 0xAFE − 0x1000 = ${komma(0xAFE - 0x1000)}. Dat is 0x1000 te weinig. Je maakt dat goed door het getal van <code>lui</code> met 1 te verhogen, van 0x0BADC naar 0x0BADD.</p>${code('lui  t0, 0x0BADD       # 0x0BADD000\naddi t0, t0, -1282     # 0x0BADCAFE')}`],
      ['Je telt in 8 bits 100 en 50 op. Welke bits krijg je, en wat betekenen ze signed en unsigned? Is er overflow?',
        `<p>100 is ${bits8(100)} en 50 is ${bits8(50)}. De som is ${bits8(150)}.</p><p>Unsigned is dat 150, en dat klopt. Signed is het 150 − 256 = −106. Twee positieve getallen geven dus een negatief getal, en dat is overflow. Met 8 bits gaat signed maar tot 127.</p>`],
      ['Schrijf −10,75 in single precision, ook als hexadecimaal word.',
        '<p>Het getal is negatief, dus s = 1. Binair is 10,75 gelijk aan 1010,11, want 0,75 = 0,5 + 0,25. Schuif de komma drie plaatsen naar links, en je krijgt 1,01011 · 2³.</p><p>De exponent is 3, dus exp = 3 + 127 = 130 = 1000 0010. De 1 voor de komma bewaar je niet, dus frac begint met 01011, en de rest is 0.</p><p>Samen is dat 1 10000010 01011000000000000000000. In groepen van vier krijg je 0xC12C0000.</p>'],
      ['Welk getal stelt 0x40600000 voor als single?',
        '<p>De bits zijn 0100 0000 0110 0000 en dan enkel nullen. Dus is s = 0, exp = 1000 0000 = 128 en begint frac met 11.</p><p>De exponent is 128 − 127 = 1. De significand is 1,11 binair, of 1 + 0,5 + 0,25 = 1,75. Het getal is 1,75 · 2 = 3,5.</p>'],
    ]);
  },
});
