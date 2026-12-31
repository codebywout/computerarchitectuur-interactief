/* Module 2 · uitbreidingen van RISC-V en synchronisatie */
deel(2, 'extensies', 'Uitbreidingen van RISC-V', {
  lead: 'RISC-V wordt zowel in een lamp als in een supercomputer gebruikt, en die hebben niet dezelfde instructies nodig. Daarom kan een ontwerper kiezen welke er op de chip komen.',
  bron: 'Opname 02 Les 2, 1:19:32–1:22:52 · slides 2, p. 43–45 · boek §2.20',
  bouw(root) {
    tekst(root, `<p>Elke extra instructie kost plaats op de chip en energie, en een lamp hoeft niet snel te vermenigvuldigen. Daarom bestaat RISC-V uit een kleine basis die elke processor heeft, en <b>extensions</b> die een ontwerper erbij kiest.</p>
      <p>De basis legt vast hoe breed de registers zijn en hoeveel er zijn. RV32I en RV64I ken je al. <b>RV128I</b> heeft registers van 128 bits, en <b>RV32E</b> ${NIET} heeft er maar 16, voor heel kleine toestellen. Daarna volgt één letter per uitbreiding.</p>
      ${tabel(['Letter', 'Naam', 'Voegt toe'], [['<b>M</b>', 'multiply', 'vermenigvuldigen en delen van gehele getallen'], ['<b>A</b>', 'atomic', 'samenwerken van processoren die geheugen delen'], ['<b>F</b>', 'float', 'kommagetallen van 32 bits'], ['<b>D</b>', 'double', 'kommagetallen van 64 bits'], ['<b>C</b>', 'compressed', 'korte versies van 16 bits van veelgebruikte instructies, zodat programma’s kleiner worden']])}
      <p>Alles samen vormt de <b>architecture string</b>. Zo staat <code>RV64IMFD</code> voor registers van 64 bits, de basis I, en de uitbreidingen M, F en D. Voor een kleinere processor lees je misschien <code>RV32IMF</code>.</p>
      <h2>Vermenigvuldigen en delen</h2>
      <p>Met de uitbreiding M krijg je deze instructies.</p>
      ${tabel(['Instructie', 'Resultaat', 'Met 17 en 5'], [['<code>mul rd, rs1, rs2</code>', 'product', 17 * 5], ['<code>div rd, rs1, rs2</code>', 'quotiënt', Math.trunc(17 / 5)], ['<code>rem rd, rs1, rs2</code>', 'rest', 17 % 5]])}
      <p>Voor unsigned getallen zijn er <code>divu</code> en <code>remu</code>.</p>
      ${extra(`<p>Het product van twee getallen van 64 bits kan 128 bits lang zijn, en <code>mul</code> bewaart daarvan enkel de laagste 64, zonder te waarschuwen voor overflow. De hoogste helft krijg je met <code>mulh</code>, of met <code>mulhu</code> en <code>mulhsu</code> als beide getallen of enkel het tweede unsigned zijn.</p>`, 'wel op de slides')}
      <p>Heeft een processor geen M, dan kan hij nog altijd vermenigvuldigen, maar dan in software. Voor 10 · x gebruik je dat 10 = 8 + 2. Met x in a0 wordt het dan 8 · x + 2 · x.</p>
      ${code('slli t0, a0, 3    # 8 * x\nslli t1, a0, 1    # 2 * x\nadd  a0, t0, t1   # 10 * x')}
      <p>De twee andere soorten uitbreidingen vragen meer uitleg. We beginnen met de A van atomic.</p>`);
    kern(root, ['RISC-V heeft een kleine basis (I) en uitbreidingen zoals M, A, F, D en C.', 'De <b>architecture string</b>, zoals RV64IMFD, zegt wat een processor kan.', '<code>mul</code>, <code>div</code> en <code>rem</code> horen bij M. <code>mul</code> geeft de laagste helft van het product.']);
  },
});

deel(2, 'locks', 'Synchronisatie', {
  lead: 'Een teller staat op 5, en twee processoren tellen er tegelijk elk 1 bij op. Je verwacht 7, maar soms staat er daarna 6, omdat de ene het resultaat van de andere overschrijft.',
  bron: 'Opname 02 Les 2, 1:19:32–1:22:52 (kort) · slides 2, p. 46 · uitgewerkt met boek §2.11',
  nietles: 'De les noemt enkel het probleem, en zegt dat het vak besturingssystemen de rest behandelt (02 Les 2, 1:21:57–1:22:52). De uitleg hieronder komt uit het boek.',
  bouw(root) {
    tekst(root, `<p>De slides verwijzen hiervoor naar het boek, en in het vak besturingssystemen komt het uitgebreid terug. Hier volstaat het dat je het probleem en één oplossing begrijpt.</p>
      <p>1 optellen bij een getal in het geheugen kost drie instructies: een load, een add en een store. Doen processor A en B dat tegelijk, dan kunnen hun stappen door elkaar lopen.</p>
      ${tabel(['Stap', 'Processor A', 'Processor B', 'Teller'], [['1', '<code>lw</code>: leest 5', '', 5], ['2', '', '<code>lw</code>: leest ook 5', 5], ['3', '<code>addi</code>: maakt 6', '', 5], ['4', '<code>sw</code>: schrijft 6', '', '<b>6</b>'], ['5', '', '<code>addi</code>: maakt 6', 6], ['6', '', '<code>sw</code>: schrijft 6', 6]])}
      <p>B rekent verder met een waarde die intussen verouderd is, en schrijft over het resultaat van A. Dit heet een <b>data race</b>. Twee stukken programma gebruiken tegelijk dezelfde plaats in het geheugen, minstens één ervan schrijft, en de volgorde ligt niet vast. Vaak loopt het toevallig goed, en dat maakt zulke fouten moeilijk te vinden.</p>
      <h2>Een slot op de deur</h2>
      <p>De oplossing lijkt op het slot van een toilet. Is het vrij, dan ga je binnen en doe je het op slot. Is het bezet, dan wacht je. In het geheugen is zo’n <b>lock</b> gewoon een getal, 0 voor vrij en 1 voor bezet. Enkel wie de lock heeft, mag aan de teller.</p>
      <p>Alleen is een lock nemen zelf ook eerst lezen en dan schrijven. Twee processoren kunnen dus allebei 0 lezen en binnengaan. Je hebt daarom hulp van de hardware nodig, met een lees- en schrijfbewerking waar niets tussen kan komen. Zo’n bewerking heet <b>atomic</b>.</p>
      <p>De uitbreiding A heeft daar twee instructies voor, die je samen gebruikt. <code>lr.w rd, (rs1)</code> (load-reserved) laadt een word en onthoudt het adres. <code>sc.w rd, rs2, (rs1)</code> (store-conditional) schrijft rs2 naar dat adres, maar <b>enkel als niemand er intussen naar schreef</b>. In rd komt 0 als het gelukt is, en anders een ander getal.</p>
      ${code('  li   t2, 1             # de waarde voor "bezet"\nopnieuw:\n  lr.w t0, (a0)          # lees de lock\n  bne  t0, zero, opnieuw # bezet: probeer opnieuw\n  sc.w t1, t2, (a0)      # zet hem op bezet\n  bne  t1, zero, opnieuw # iemand was eerst\n  # ... hier mag je aan de teller ...\n  sw   zero, 0(a0)       # geef de lock vrij')}
      <p>Stel dat A en B op hetzelfde moment de lock willen, en dat ze allebei 0 lezen. Dan verloopt het zo.</p>
      ${tabel(['Stap', 'Processor A', 'Processor B', 'Lock'], [['1', '<code>lr.w</code>: leest 0', '', 0], ['2', '', '<code>lr.w</code>: leest ook 0', 0], ['3', '<code>sc.w</code>: gelukt, <code>t1</code> = 0', '', '<b>1</b>'], ['4', '', '<code>sc.w</code>: mislukt, <code>t1</code> ≠ 0', 1], ['5', 'past de teller aan', '<code>lr.w</code>: leest 1, wacht', 1], ['6', '<code>sw</code>: geeft de lock vrij', '', '<b>0</b>'], ['7', '', '<code>lr.w</code>: leest 0', 0], ['8', '', '<code>sc.w</code>: gelukt', '<b>1</b>']])}
      <p>In stap 4 is er sinds de <code>lr.w</code> van B naar de lock geschreven. Daarom mislukt de <code>sc.w</code> van B, en begint B opnieuw. B komt pas aan de teller als A klaar is, en leest dan de nieuwe waarde. Hou het stuk tussen <code>lr.w</code> en <code>sc.w</code> zo kort mogelijk, want dan is de kans op een botsing kleiner.</p>
      <p>Met dezelfde twee instructies kan je ook een register en een geheugenplaats in één geheel verwisselen. Dat heet een atomic exchange.</p>
      ${code('opnieuw:\n  lr.w t0, (a0)          # de oude waarde\n  sc.w t1, a1, (a0)      # schrijf de nieuwe\n  bne  t1, zero, opnieuw\n  mv   a1, t0            # a1 krijgt de oude waarde')}
      <p>De <a href="#sim-riscv">simulator</a> op deze site kent <code>lr.w</code> en <code>sc.w</code> niet. Tot hier werkten we enkel met gehele getallen. De uitbreidingen F en D voegen een heel ander soort getallen toe.</p>`);
    kern(root, ['<b>Data race</b>: een gedeelde plaats, minstens één die schrijft, en geen vaste volgorde.', 'Een <b>lock</b> laat maar één processor tegelijk toe.', '<b>Atomic</b>: er kan niets tussen het lezen en het schrijven komen.', '<code>lr.w</code> leest en onthoudt het adres, <code>sc.w</code> schrijft enkel als niemand anders dat deed.']);
  },
});
