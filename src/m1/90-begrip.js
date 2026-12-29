/* Module 1 · herhaling */
deel(1, 'begrip', 'Begrip toetsen', {
  lead: 'Kan je de vragen van deze module nu <b>zelf beantwoorden</b>? Probeer het eerst zonder terug te kijken.',
  bron: 'Module 1 herhaald',
  bouw(root) {
    vragen(root, 'Leg uit in je eigen woorden', [
      ['Waarom bekijk je een computer in lagen?', '<p>Hij is te ingewikkeld om in één keer te begrijpen. Elke laag verbergt de details van de laag eronder. Je hoeft dus enkel te kennen wat voor jouw doel telt.</p>'],
      ['Waarom zit er een ISA tussen C en de schakeling?', '<p>C is moeilijk rechtstreeks met een schakeling uit te voeren. De instructies van een ISA zijn eenvoudig genoeg. De compiler vertaalt C naar die instructies.</p>'],
      ['Twee laptops voeren hetzelfde programma uit, maar niet even snel. Wat is gelijk en wat verschilt?', '<p>De ISA is gelijk. De microarchitecture verschilt, en dus de CPI en de clock rate.</p>'],
      ['Waarom heeft je laptop meerdere cores?', '<p>Door de power wall kan één processor nauwelijks nog een snellere klok krijgen. Daarom zet men er meer op één chip.</p>'],
    ], 'Antwoord luidop of op papier, en klap dan open.');
    vragen(root, 'Definities zoals op het examen', [
      ['Instruction Set Architecture (ISA)', '<p>De ISA is de abstracte interface tussen de hardware en de laagste software. Ze omvat alles wat je moet weten om een correct programma in machine language te schrijven. Dat zijn de instructies en hun codering, de registers en de toegang tot het geheugen en I/O. Ze zegt wat een instructie doet, niet hoe de processor dat uitvoert. Dat laatste is de implementatie of microarchitecture. Daardoor kunnen processoren met een verschillende kost en snelheid dezelfde programma’s uitvoeren. RISC-V en x86 zijn voorbeelden.</p>'],
      ['Clock cycles per instruction (CPI)', '<p>CPI is het gemiddelde aantal clock cycles dat een instructie van een programma nodig heeft. Je berekent ze als het totale aantal cycli gedeeld door de instruction count. Het is een gemiddelde, omdat verschillende soorten instructies een verschillend aantal cycli kosten. CPI hangt dus af van de instruction mix, en ook van de processor en het geheugen. Samen met de instruction count en de clock cycle time bepaalt ze de CPU time. Een lagere CPI is enkel beter als de andere factoren gelijk blijven.</p>'],
      ['Amdahl’s Law', '<p>Deze wet zegt dat de winst van een verbetering begrensd is door het deel van de tijd waarin je die verbetering gebruikt. De nieuwe tijd is de tijd van het verbeterde deel gedeeld door de verbetering, plus de tijd van de rest. Zelfs als het verbeterde deel geen tijd meer kost, blijft de rest over. Daarom verbeter je best wat het meeste tijd kost. De wet verklaart ook waarom meer processoren een programma niet onbeperkt versnellen.</p>'],
      ['Power wall', '<p>De power wall is de praktische grens aan het vermogen van een chip: meer warmte kan je met betaalbare koeling niet afvoeren. Het dynamische vermogen is evenredig met de capacitive load, het kwadraat van de spanning en de frequentie. Lang kon de frequentie stijgen omdat de spanning daalde. Verder dalen lukt nauwelijks, omdat transistoren dan te veel lekken. Daardoor bleef de clock rate steken, en gingen fabrikanten over op meerdere cores per chip.</p>'],
    ], 'Schrijf zelf eerst ongeveer zes regels. De antwoorden zijn voorbeelden van deze site, geen officiële modeloplossingen.');
    waarOnwaar(root, [
      ['Primary memory bewaart je bestanden ook als de computer uitstaat.', 0, 'Primary memory is volatile. Bestanden staan in secondary memory.'],
      ['Een grotere die heeft een lagere yield bij evenveel defects.', 1, 'Elke die heeft dan meer kans op minstens één defect.'],
      ['Een processor met een hogere clock rate voert elk programma sneller uit.', 0, 'CPI en instruction count tellen ook mee.'],
      ['Execution time bevat ook de tijd die het programma op invoer wacht.', 1, 'CPU time bevat die tijd niet.'],
      ['CPI hangt af van het programma.', 1, 'Het is een gemiddelde over de instructies die dit programma uitvoert.'],
      ['Door de power wall kwamen er multi-core processoren.', 1, 'De klok kon niet verder versnellen, dus kwamen er meer processoren per chip.'],
      ['De hoofdstructuur van een computer verandert om de paar jaar.', 0, 'Die is al meer dan een halve eeuw stabiel. De technologie verandert wel snel.'],
    ]);
    vragen(root, 'Reken zelf', [
      ['Een programma duurt 60 s, waarvan 45 s in één functie. Je maakt die functie 3 keer zo snel. Hoelang duurt het nu, en hoeveel keer zo snel is het geheel?', '45 / 3 + 15 = 30 s. Het geheel is 60 / 30 = 2 keer zo snel.'],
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
