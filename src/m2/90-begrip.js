/* Module 2 · herhaling */
deel(2, 'begrip', 'Begrip toetsen', {
  lead: 'Op ISA-niveau is alles binaire data: getallen, tekst en ook de instructies zelf.',
  bron: 'Module 2 herhaald',
  bouw(root) {
    waarOnwaar(root, [
      ['Een word is in RISC-V altijd 32 bits, ook op RV64.', 1, 'De machine word is op RV64 wel 64 bits.'],
      ['Er bestaan aparte instructies add en addu voor signed en unsigned.', 0, 'Dankzij two’s complement volstaat één add.'],
      ['lbu en lb geven hetzelfde resultaat als de byte kleiner is dan 128.', 1, 'De hoogste bit is dan 0, dus beide vullen aan met nullen.'],
      ['Een branch bevat het volledige adres van zijn doel.', 0, 'Hij bevat de afstand tot de PC.'],
      ['Een pseudo-instruction voert de processor rechtstreeks uit.', 0, 'De assembler vervangt ze eerst door core instructions.'],
      ['Elk geheel getal van 32 bits kan je exact als single-precision float voorstellen.', 0, 'De significand heeft maar 24 bits. Grote getallen moet je afronden.'],
      ['Het laagste adres bevat in RISC-V de minst belangrijke byte.', 1, 'RISC-V is little-endian.'],
    ]);
    vragen(root, 'Schrijf zelf assembly', [
      ['Zet de absolute waarde van a0 in a0.', code('  bge  a0, zero, klaar\n  neg  a0, a0          # sub a0, zero, a0\nklaar:')],
      ['a0 bevat het adres van een array van words, a1 een index i. Verwissel a[i] en a[i+1].', code('  slli t0, a1, 2\n  add  t0, a0, t0     # adres van a[i]\n  lw   t1, 0(t0)\n  lw   t2, 4(t0)\n  sw   t2, 0(t0)\n  sw   t1, 4(t0)')],
      ['Tel hoeveel bits in a0 op 1 staan.', code('  li   t0, 0\nlus:\n  beqz a0, klaar\n  andi t1, a0, 1\n  add  t0, t0, t1\n  srli a0, a0, 1\n  j    lus\nklaar:\n  mv   a0, t0')],
    ], 'Probeer het eerst op papier. Je kan je antwoord testen in de <a href="#sim-riscv">RISC-V-simulator</a>.');
    kern(root, [
      'Alles is <b>bits</b>. De betekenis komt van de instructie die ze gebruikt.',
      'In <b>two’s complement</b> telt de hoogste bit negatief. Daardoor werkt één <code>add</code> voor signed en unsigned.',
      'RISC-V rekent enkel met <b>registers</b>. Geheugen bereik je met loads en stores.',
      'Een <b>branch</b> springt als een voorwaarde klopt. Zijn doel is een afstand tot de PC.',
      'Instructies zijn zelf data in het geheugen: een <b>stored-program computer</b>.',
    ]);
  },
});
