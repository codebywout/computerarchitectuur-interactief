/* Module 2 · herhaling */
deel(2, 'begrip', 'Begrip toetsen', {
  lead: 'Kan je module 2 <b>uitleggen zonder te kijken</b>? Probeer het hier.',
  bron: 'Module 2 herhaald',
  bouw(root) {
    waarOnwaar(root, [
      ['Een word is in RISC-V altijd 32 bits, ook op RV64.', 1, 'De machine word is op RV64 wel 64 bits.'],
      ['Er bestaan aparte instructies add en addu voor signed en unsigned.', 0, 'Dankzij two’s complement volstaat één add.'],
      ['lbu en lb geven hetzelfde resultaat als de byte kleiner is dan 128.', 1, 'De hoogste bit is dan 0, dus beide vullen aan met nullen.'],
      ['Het laagste adres bevat in RISC-V de minst belangrijke byte.', 1, 'RISC-V is little-endian.'],
      ['RISC-V stopt het programma bij een overflow van add.', 0, 'De extra bit valt weg, zonder melding.'],
      ['Een branch bevat het volledige adres van zijn doel.', 0, 'Hij bevat de afstand tot de PC.'],
      ['Een pseudo-instruction voert de processor rechtstreeks uit.', 0, 'De assembler vervangt ze eerst door core instructions.'],
      ['Een functie mag s0 veranderen, als ze de oude waarde terugzet voor ze terugkeert.', 1, 'De s-registers zijn na een oproep ongewijzigd.'],
      ['Elk geheel getal van 32 bits kan je exact als single-precision float voorstellen.', 0, 'De significand heeft maar 24 bits. Grote getallen moet je soms afronden.'],
    ]);
    sorteer(root, 'Welke soort instructie heb je nodig?', ['Rekenen', 'Data transfer', 'Branch'], [
      ['Een getal uit een array halen', 1, 'Een array staat in het geheugen, dus je hebt een load nodig.'],
      ['De index met 1 verhogen', 0, 'De index staat in een register: addi.'],
      ['Beslissen of de lus nog eens moet', 2, 'Een conditional branch kiest wat de volgende instructie is.'],
      ['Het adres van a[i] berekenen', 0, 'Een adres is ook een getal. Je berekent het met slli en add.'],
      ['Een functie oproepen', 2, 'jal verandert de PC.'],
      ['Een resultaat in het geheugen bewaren', 1, 'Dat is een store.'],
    ], 'Kies een soort.');
    vragen(root, 'Schrijf zelf assembly', [
      ['Zet de absolute waarde van a0 in a0.', code('  bge  a0, zero, klaar\n  neg  a0, a0          # sub a0, zero, a0\nklaar:')],
      ['a0 bevat het adres van een array van words, a1 een index i. Verwissel a[i] en a[i+1].', code('  slli t0, a1, 2\n  add  t0, a0, t0     # adres van a[i]\n  lw   t1, 0(t0)\n  lw   t2, 4(t0)\n  sw   t2, 0(t0)\n  sw   t1, 4(t0)')],
      ['Tel hoeveel bits in a0 op 1 staan.', code('  li   t0, 0\nlus:\n  beqz a0, klaar\n  andi t1, a0, 1\n  add  t0, t0, t1\n  srli a0, a0, 1\n  j    lus\nklaar:\n  mv   a0, t0')],
      ['a0 bevat het adres van een C-string. Kopieer hem naar het adres in a1, ook het NULL-teken.', code('lus:\n  lbu  t0, 0(a0)\n  sb   t0, 0(a1)\n  addi a0, a0, 1\n  addi a1, a1, 1\n  bnez t0, lus        # stop na het NULL-teken')],
    ], 'Probeer het eerst op papier. Je kan je antwoord testen in de <a href="#sim-riscv">RISC-V-simulator</a>.');
    vragen(root, 'Reken na', [
      ['Schrijf −37 als signed byte, binair en hexadecimaal.', `<p>37 = ${perVier(tweeB(37, 8))}. Omdraaien: ${perVier(tweeB(~37, 8))}. Plus 1: <b>${perVier(tweeB(-37, 8))}</b> = 0x${(256 - 37).toString(16).toUpperCase()}.</p>`],
      ['Op adres 0x3000 staan de bytes 01 02 03 84. Wat geven lw, lh en lb met dat adres op RV64?', `<p>Little-endian: lw leest 0x84030201. De hoogste bit is 1, dus na sign extension is het negatief: ${Riscv.getal(BigInt.asIntN(32, 0x84030201n))}. lh leest 0x0201 = ${0x0201}. lb leest 0x01 = 1.</p>`],
      ['Welke single-precision bits heeft 0,375?', '<p>0,375 = 0,011 binair = 1,1 · 2⁻². s = 0, exp = −2 + 127 = 125 = 0111 1101, frac = 1000…0. Samen: 0 01111101 10000000000000000000000.</p>'],
      ['Zet addi x5, x6, −1 om naar bits. Opcode 0010011, funct3 000.', `<p>−1 in 12 bits is enkel enen.</p>${velden('I', Riscv.codeer({ naam: 'addi', rd: 5, rs1: 6, imm: -1 }))}<p>Als word: ${Riscv.hex(Riscv.codeer({ naam: 'addi', rd: 5, rs1: 6, imm: -1 }))}.</p>`],
    ]);
    vragen(root, 'Leg uit in ongeveer zes lijnen', [
      ['Instruction Set Architecture', '<p>De ISA beschrijft de grens tussen hardware en software. Ze legt vast uit welke toestand een computer bestaat, zoals registers, geheugen en PC. Ze legt ook vast welke instructies er zijn, wat elke instructie met die toestand doet, en met welke bits je ze schrijft. De hardware mag intern werken zoals ze wil, zolang ze zich aan deze afspraak houdt. Daardoor werkt één programma op veel verschillende processoren met dezelfde ISA. Voorbeelden zijn RISC-V, ARM en x86.</p>'],
      ['Two’s complement', '<p>Two’s complement is een voorstelling van gehele getallen met teken. Met n bits telt de hoogste bit negatief. Hij is −2ⁿ⁻¹ waard. De andere bits tellen gewoon. In 4 bits is 1011 dus −8 + 2 + 1 = −5. Het bereik gaat van −2ⁿ⁻¹ tot 2ⁿ⁻¹ − 1. Van teken wisselen doe je door alle bits om te draaien en 1 op te tellen. Het grote voordeel is dat dezelfde schakeling signed en unsigned getallen optelt. Bovendien is er maar één nul.</p>'],
      ['Stored-program computer', '<p>In een stored-program computer zijn instructies voorgesteld als getallen. Ze staan in hetzelfde geheugen als de data. De processor herhaalt drie stappen. Hij haalt het word op waar de Program Counter naar wijst (fetch), leest het als instructie (decode) en voert het uit (execute). Je verandert wat de machine doet door een ander programma te laden, zonder de hardware te veranderen. Programma’s kunnen ook andere programma’s maken. Een compiler doet dat.</p>'],
      ['PC-relative addressing', '<p>Bij PC-relative addressing is een adres de som van de Program Counter en een constante in de instructie. RISC-V gebruikt dit voor branches en voor jal. Een volledig adres past niet in een instructie van 32 bits. Maar sprongen in een if of een lus gaan meestal maar een paar instructies ver, dus een kleine afstand volstaat. In RISC-V is die afstand altijd even, zodat de laatste bit niet bewaard wordt. Een branch komt zo ongeveer 4 KiB ver.</p>'],
      ['Little-endian', '<p>Een word bestaat uit vier bytes en neemt vier opeenvolgende adressen in. Little-endian betekent dat de minst belangrijke byte op het laagste adres staat. Het word 0x12345678 staat dan in het geheugen als 78 56 34 12. Bij big-endian is het omgekeerd. RISC-V is little-endian. Je merkt de volgorde enkel als je hetzelfde geheugen met een andere grootte leest, of als je binaire data uitwisselt met een machine die het anders doet.</p>'],
    ], 'Op het examen kan je een begrip moeten definiëren. Schrijf het eerst zelf op. Deze antwoorden zijn een eigen uitwerking, geen officiële modeloplossing.');
    kern(root, [
      'Alles is <b>bits</b>. De betekenis komt van de instructie die ze gebruikt.',
      'In <b>two’s complement</b> telt de hoogste bit negatief. Daardoor werkt één <code>add</code> voor signed en unsigned.',
      'RISC-V rekent enkel met <b>registers</b>. Geheugen bereik je met loads en stores: load, reken, store.',
      'Een <b>branch</b> springt als een voorwaarde klopt. Daarmee maak je if, while en for.',
      'Een functie roep je op met <b>jal</b>. Het return address zit in ra.',
      '<b>Floating point</b> is (−1)<sup>s</sup> · M · 2<sup>E</sup>, met een bias en een verborgen 1.',
      'Instructies zijn zelf data in het geheugen: een <b>stored-program computer</b>.',
    ]);
  },
});
