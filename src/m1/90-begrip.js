/* Module 1 · herhaling */
deel(1, 'begrip', 'Begrip toetsen', {
  lead: 'De ISA is de afspraak tussen hardware en software. Performance hangt af van drie factoren samen.',
  bron: 'Module 1 herhaald',
  bouw(root) {
    waarOnwaar(root, [
      ['Een processor met een hogere clock rate voert elk programma sneller uit.', 0, 'CPI en instruction count tellen ook mee.'],
      ['Execution time bevat ook de tijd die het programma op invoer wacht.', 1, 'CPU time bevat die tijd niet.'],
      ['CPI hangt af van het programma.', 1, 'Het is een gemiddelde over de instructies die dit programma uitvoert.'],
      ['Door de power wall kwamen er multi-core processoren.', 1, 'De klok kon niet verder versnellen, dus kwamen er meer processoren per chip.'],
      ['De hoofdstructuur van een computer verandert om de paar jaar.', 0, 'Die is al meer dan een halve eeuw stabiel. De technologie verandert wel snel.'],
    ]);
    vragen(root, 'Reken zelf', [
      ['Een programma voert 3 miljard instructies uit met CPI 1,5 op 3 GHz. Wat is de CPU time?', '3·10⁹ × 1,5 / (3·10⁹ per seconde) = 1,5 s.'],
      ['Computer A: 250 ps per cyclus en CPI 2. Computer B: 500 ps en CPI 1,2. Zelfde ISA, zelfde programma. Welke is sneller?', 'Per instructie: A heeft 2 × 250 = 500 ps nodig, B 1,2 × 500 = 600 ps. A is 600 / 500 = 1,2 keer sneller.'],
    ]);
    kern(root, [
      'CPU time = <b>instruction count × CPI × clock cycle time</b>. Eén factor alleen zegt niets.',
      '<b>Execution time</b> is de tijd voor één taak. <b>Throughput</b> is het aantal taken per tijdseenheid.',
      'De <b>ISA</b> zegt wat instructies doen. De <b>microarchitecture</b> zegt hoe een processor ze uitvoert.',
      '<b>Amdahl</b>: het deel dat je niet versnelt, begrenst de winst.',
    ]);
  },
});
