/* Module 2 · herhaling */
deel(2, 'begrip', 'Begrip toetsen', {
  lead: 'Met deze vragen ga je na of je module 2 zonder hulp kan uitleggen. Beantwoord elke vraag eerst zelf, en klik ze pas daarna open.',
  bron: 'Herhaling van module 2',
  bouw(root) {
    const Z = '  li   t0, 0            # i = 0\nlus:\n  slli t1, t0, 2\n  add  t1, a0, t1\n  lw   t1, 0(t1)        # a[i]\n  bne  t1, a1, klaar\n  addi t0, t0, 1\n  j    lus\nklaar:';
    vragen(root, 'Getallen', [
      ['Schrijf 0x2F6 binair en decimaal.', `<p>Cijfer per cijfer: 0010 1111 0110. Decimaal is het 2 · 256 + 15 · 16 + 6 = ${0x2F6}.</p>`],
      ['Schrijf −37 als signed byte, binair en hexadecimaal.', `<p>37 is ${perVier(tweeB(37, 8))}. Omdraaien geeft ${perVier(tweeB(~37, 8))}, en met 1 erbij krijg je <b>${perVier(tweeB(-37, 8))}</b>, of 0x${(256 - 37).toString(16).toUpperCase()}.</p>`],
      ['Een byte heeft het patroon 1111 0000. Welk getal is dat unsigned, en welk signed?', `<p>Unsigned is het ${0xF0}. Signed is het −128 + 64 + 32 + 16 = −16.</p>`],
      ['Met 4 bits tel je 0111 en 0001 op. Is er overflow?', '<p>De bits worden 1000. Unsigned klopt dat, want 7 + 1 = 8. Signed is er wel overflow, want twee positieve getallen geven −8.</p>'],
      ['Waarom is er geen aparte optelling voor signed en unsigned, maar wel een aparte vergelijking?', '<p>Dankzij two’s complement zijn de bits van een som in beide gevallen dezelfde. Of een getal kleiner is dan een ander, hangt wel af van hoe je de bits leest. Een register vol enen is signed −1 en unsigned het grootste getal.</p>'],
    ]);
    vragen(root, 'Registers en geheugen', [
      ['Hoe lees je bits 6 tot 4 van a0?', `<p>Schuif ze naar rechts en wis de rest. Een veld van drie bits heeft het masker 0b111 nodig.</p>${code('srli t0, a0, 4\nandi t0, t0, 0b111')}`],
      ['x is een label in <code>.data</code>. Wat zet <code>la t0, x</code> in t0, en hoe krijg je de waarde van x?', '<p>Het adres van x, dus de plaats waar de waarde staat. De waarde zelf krijg je met een load op dat adres, dus met <code>lw t1, 0(t0)</code>.</p>'],
      ['Op adres 0x3000 staan de bytes 01 02 03 84. Wat geven lw, lh en lb met dat adres op RV64?', `<p>RISC-V is little-endian, dus <code>lw</code> leest 0x84030201. De hoogste bit is 1, dus na sign extension is dat negatief, namelijk ${Riscv.getal(BigInt.asIntN(32, 0x84030201n))}. <code>lh</code> leest 0x0201 = ${0x0201}, en <code>lb</code> leest 1.</p>`],
      ['Wanneer geven <code>lb</code> en <code>lbu</code> hetzelfde resultaat?', '<p>Als de hoogste bit van de byte 0 is, dus als de byte unsigned kleiner is dan 128. Beide vullen dan aan met nullen.</p>'],
      ['Een array van doublewords begint op 0x4000. Op welk adres staat element 3?', '<p>Een doubleword is 8 bytes, dus 3 · 8 = 24 = 0x18 bytes verder. Het element staat dus op 0x4018.</p>'],
    ]);
    vragen(root, 'Sprongen, functies en tekst', [
      ['Je wil code enkel uitvoeren als a0 &gt; 0. Welke branch zet je ervoor?', `<p>Een branch die erover springt als a0 ≤ 0, dus als 0 ≥ a0.</p>${code('bge zero, a0, einde')}`],
      [`i = −1 en n = 10. Springt <code>bgeu i, n, fout</code>? ${NIET}`, '<p>Ja. Unsigned is −1 een enorm getal, dus groter dan 10. Zo controleer je met één branch of een index te klein of te groot is.</p>'],
      ['Een array heeft 6 words en begint op adres p. Bij welk adres stopt een lus met een pointer?', '<p>Bij p + 24, net voorbij het laatste element. Op p + 20 begint het laatste element zelf, en dat moet nog verwerkt worden.</p>'],
      ['Wat staat er in ra na <code>jal ra, f</code> op adres 0x10020?', '<p>0x10024, het adres van de volgende instructie.</p>'],
      ['Waarom keert een functie terug met jalr en niet met jal?', '<p>Het doel van <code>jal</code> ligt vast in de code. Een functie moet telkens naar een andere plaats terug, en dat adres staat in een register.</p>'],
      ["Hoeveel bytes neemt de string \"RISC-V\" in, en hoe maak je van het teken '9' het getal 9?", "<p>7 bytes, namelijk zes tekens en de byte 0. Van een cijferteken trek je 48 af, want '0' is 48 en '9' is 57.</p>"],
    ]);
    vragen(root, 'Floats en instructies in bits', [
      ['Welk getal is 0 1000 100 in het oefenformaat met 4 bits exp en 3 bits frac?', '<p>E = 8 − 7 = 1 en M = 1,100 = 1,5. Het getal is 1,5 · 2 = 3.</p>'],
      ['Welke bits heeft 0,375 in single precision?', '<p>0,375 is binair 0,011 = 1,1 · 2⁻². Dus s = 0, exp = −2 + 127 = 125 = 0111 1101 en frac = 100…0. Samen: 0 01111101 10000000000000000000000.</p>'],
      [`Kan je elk geheel getal van 32 bits precies als single bewaren? ${NIET}`, '<p>Nee. De significand heeft maar 24 bits, dus grote gehele getallen worden soms afgerond.</p>'],
      ['Zet <code>addi x5, x6, -1</code> om naar bits. De opcode is 0010011 en funct3 is 000.', `<p>Het is een I-type, en −1 in twaalf bits is enkel enen.</p>${velden('I', Riscv.codeer({ naam: 'addi', rd: 5, rs1: 6, imm: -1 }))}<p>Als word is dat ${Riscv.hex(Riscv.codeer({ naam: 'addi', rd: 5, rs1: 6, imm: -1 }))}.</p>`],
      ['De velden zijn funct7 = 32, rs2 = 9, rs1 = 10, funct3 = 0, rd = 11 en opcode = 51. Welke instructie is dit?', '<p><code>sub x11, x10, x9</code>. De opcode 51 is 0110011, dus een R-type, en funct7 = 32 is 0100000. Bij add zou daar 0 staan, dus dit is sub.</p>'],
      ['Op adres 0x10020 staat een branch naar een label op 0x10010. Welke afstand bewaart de instructie?', '<p>0x10010 − 0x10020 = −16 bytes.</p>'],
    ]);
    vragen(root, 'Schrijf zelf assembly', [
      ['Zet de absolute waarde van a0 in a0.', code('  bge  a0, zero, klaar\n  neg  a0, a0\nklaar:')],
      ['a0 bevat het adres van een array van words, a1 een index i. Verwissel a[i] en a[i+1].', code('  slli t0, a1, 2\n  add  t0, a0, t0     # adres van a[i]\n  lw   t1, 0(t0)\n  lw   t2, 4(t0)\n  sw   t2, 0(t0)\n  sw   t1, 4(t0)')],
      ['a0 bevat het adres van een array van words. Zoek de index van het eerste element dat verschilt van a1, dus <code>while a[i] == k: i = i + 1</code>, met k in a1.', `${code(Z)}<p>Na afloop staat de index in t0.</p>`],
      ['Tel hoeveel bits in a0 op 1 staan.', code('  li   t0, 0\nlus:\n  beqz a0, klaar\n  andi t1, a0, 1      # de laatste bit\n  add  t0, t0, t1\n  srli a0, a0, 1\n  j    lus\nklaar:\n  mv   a0, t0')],
      ['a0 bevat het adres van een string. Kopieer hem naar het adres in a1, ook het NULL-teken.', code('lus:\n  lbu  t0, 0(a0)\n  sb   t0, 0(a1)\n  addi a0, a0, 1\n  addi a1, a1, 1\n  bnez t0, lus        # stop na het NULL-teken')],
    ], 'Probeer het eerst op papier. Je kan je antwoord testen in de <a href="#sim-riscv">RISC-V-simulator</a>.');
    vragen(root, 'Leg uit in ongeveer zes lijnen', [
      ['Instruction Set Architecture', '<p>De ISA beschrijft de grens tussen hardware en software. Ze legt vast uit welke toestand een computer bestaat, zoals registers, geheugen en PC. Ze legt ook vast welke instructies er zijn, wat elke instructie met die toestand doet, en met welke bits je ze schrijft. De hardware mag intern werken zoals ze wil, zolang ze zich aan deze afspraak houdt. Daardoor werkt één programma op veel verschillende processoren met dezelfde ISA. Voorbeelden zijn RISC-V, ARM en x86.</p>'],
      ['Two’s complement', '<p>Two’s complement is een voorstelling van gehele getallen met teken. Met n bits telt de hoogste bit negatief mee en is hij −2ⁿ⁻¹ waard. De andere bits tellen gewoon. In 4 bits is 1011 dus −8 + 2 + 1 = −5. Het bereik gaat van −2ⁿ⁻¹ tot 2ⁿ⁻¹ − 1. Van teken wisselen doe je door alle bits om te draaien en er 1 bij op te tellen. Het grote voordeel is dat dezelfde schakeling signed en unsigned getallen optelt. Bovendien is er maar één nul.</p>'],
      ['Little-endian', '<p>Een word bestaat uit vier bytes en neemt vier opeenvolgende adressen in. Little-endian betekent dat de minst belangrijke byte op het laagste adres staat. Het word 0x12345678 staat dan in het geheugen als 78 56 34 12. Bij big-endian is het omgekeerd. RISC-V is little-endian. Je merkt de volgorde enkel als je hetzelfde geheugen met een andere grootte leest, of als je data uitwisselt met een machine die het anders doet.</p>'],
      ['PC-relative addressing', '<p>Bij PC-relative addressing is een adres de som van de program counter en een constante in de instructie. RISC-V gebruikt dit voor conditional branches en voor jal. Een volledig adres past niet in een instructie van 32 bits. Sprongen in een if of een lus gaan meestal maar enkele instructies ver, dus een kleine afstand volstaat. Die afstand is altijd even, zodat de laatste bit niet bewaard wordt. Een branch komt zo ongeveer 4 KiB ver.</p>'],
      ['Stored-program computer', '<p>In een stored-program computer zijn instructies voorgesteld als getallen, en ze staan in hetzelfde geheugen als de data. De processor herhaalt drie stappen. Hij haalt het word op waar de program counter naar wijst (fetch), leest het als instructie (decode) en voert het uit (execute). Je verandert wat de machine doet door een ander programma te laden, zonder de hardware aan te passen. Programma’s kunnen ook andere programma’s maken, zoals een compiler doet.</p>'],
    ], 'Op het examen kan je een begrip moeten definiëren. Deze antwoorden zijn een eigen uitwerking, geen officiële modeloplossing.');
    kern(root, [
      'Alles is bits. De betekenis komt van de instructie die ze gebruikt.',
      'In <b>two’s complement</b> telt de hoogste bit negatief mee, zodat één <code>add</code> volstaat.',
      'RISC-V rekent enkel met registers. Het geheugen bereik je met load en store.',
      'Met <b>branches</b> maak je if, while en for. Een functie roep je op met <b>jal</b>, en ra onthoudt waar je terug moet.',
      '<b>Floating point</b> is (−1)<sup>s</sup> · M · 2<sup>E</sup>, met een bias en een verborgen 1.',
      'Instructies staan als getallen in het geheugen: een <b>stored-program computer</b>.',
    ]);
  },
});
