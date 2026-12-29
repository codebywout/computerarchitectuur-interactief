/* Module 2 · aanvullingen uit het boek */
deel(2, 'locks', 'Synchronisatie', {
  lead: 'Twee processoren tellen elk 1 op bij dezelfde teller. Hij stond op 5. Nu staat er <b>6</b>. Waar is de andere 1 gebleven?',
  bron: 'Aanvulling uit het boek §2.11 · slides 2 (kort)',
  bouw(root) {
    tekst(root, `<p>Het antwoord ligt bij iets wat je al weet. 1 optellen bij een getal in het geheugen kost <b>drie</b> instructies: een load, een add en een store. Doen twee processoren dat tegelijk, dan kunnen hun stappen door elkaar lopen. De slides behandelen dit maar kort, omdat het uitgebreid terugkomt in het vak besturingssystemen.</p>`);
    const d = demo(root, 'Een verloren optelling', '<p>De teller staat in het geheugen op 5. Beide processoren willen er 1 bij optellen.</p>'), balk = add(d, '<div></div>'), v = add(d, '<div style="margin-top:12px"><div class="bericht" aria-live="polite"></div><div data-m style="margin-top:12px"></div></div>');
    const R = [['lw t0, 0(a0)', '', 5, '–', 5, 'Processor A leest de teller: 5.'], ['', 'lw t0, 0(a0)', 5, 5, 5, 'Processor B leest ook. A heeft nog niets geschreven, dus B ziet ook 5.'], ['addi t0, t0, 1', '', 6, 5, 5, 'A telt 1 op in zijn eigen register.'], ['sw t0, 0(a0)', '', 6, 5, 6, 'A bewaart 6.'], ['', 'addi t0, t0, 1', 6, 6, 6, 'B rekent verder met zijn oude 5, en krijgt ook 6.'], ['', 'sw t0, 0(a0)', 6, 6, 6, 'B schrijft 6 over de 6 van A. Er zijn twee optellingen gebeurd, maar de teller ging maar 1 omhoog.']];
    const stop = speler(balk, R.length, i => { $('.bericht', v).innerHTML = `<div>${R[i][5]}</div>`; $('[data-m]', v).innerHTML = tabel(['Tijd', 'Processor A', 't0 van A', 'Processor B', 't0 van B', 'Teller in het geheugen'], R.map((r, k) => k > i ? [k + 1, '', '', '', '', ''] : [k + 1, r[0] ? `<code>${r[0]}</code>` : '', r[2], r[1] ? `<code>${r[1]}</code>` : '', r[3], `<b>${r[4]}</b>`]), { rij: k => k === i ? 'hier' : '' }); }, 3200);
    tekst(root, `<p>Dit heet een <b>data race</b>. Twee <b>threads</b>, stukken programma die tegelijk lopen, gebruiken dezelfde plaats in het geheugen. Minstens één ervan schrijft, en de volgorde ligt niet vast. Het gemene is dat het meestal goed gaat en soms niet.</p>
      <p>De oplossing lijkt op het slot van een toilet. Is het vrij, dan ga je binnen en doe je het slot dicht. Is het bezet, dan wacht je. In het geheugen is zo’n <b>lock</b> gewoon een getal, 0 voor vrij en 1 voor bezet. Alleen wie de lock heeft, mag aan de gedeelde data, en dat heet <b>mutual exclusion</b>.</p>
      <p>Alleen is de lock nemen zelf ook lezen en dan schrijven. Twee processoren kunnen dus allebei 0 lezen en denken dat ze binnen mogen. Daarom heb je hulp van de hardware nodig, namelijk lezen en schrijven als <b>één ondeelbaar geheel</b>. Zo’n bewerking heet <b>atomic</b>.</p>
      <p>RISC-V doet dat met twee instructies uit de A-extensie. <code>lr.w rd, (rs1)</code> (load-reserved) laadt een word en onthoudt dat je dit adres in de gaten houdt. <code>sc.w rd, rs2, (rs1)</code> (store-conditional) schrijft <b>enkel</b> als niemand intussen naar dat adres schreef. Lukt dat, dan komt er 0 in rd, en anders een ander getal. Mislukt het, dan begin je gewoon opnieuw.</p>
      ${code('      addi t2, zero, 1       # de waarde voor "bezet"\nopnieuw:\n      lr.w t0, (a0)          # lees de lock\n      bne  t0, zero, opnieuw # nog bezet: wacht\n      sc.w t1, t2, (a0)      # probeer 1 te schrijven\n      bne  t1, zero, opnieuw # iemand was eerst\n      # ... hier heb je de lock ...\n      sw   zero, 0(a0)       # geef de lock vrij')}
      <p>Zet tussen lr en sc zo weinig mogelijk instructies. Hoe langer het duurt, hoe groter de kans dat iemand ertussen komt. De <a href="#sim-riscv">simulator</a> op deze site ondersteunt lr en sc niet.</p>`);
    uitgewerkt(root, 'Verwissel een register en het geheugen in één geheel', 'Het adres staat in a0 en de nieuwe waarde in a1. Op het einde moet de oude waarde in a1 staan. Dit heet een atomic exchange.', ['Lees de oude waarde met een reservatie: <code>lr.w t0, (a0)</code>.', 'Probeer de nieuwe waarde te schrijven: <code>sc.w t1, a1, (a0)</code>.', 'Mislukt? Ga terug naar de lr: <code>bne t1, zero, opnieuw</code>.', 'Gelukt? Zet de oude waarde in a1: <code>mv a1, t0</code>.', 'Niemand kon tussen de lr en de sc schrijven, anders was de sc mislukt.']);
    quiz(root, 'Even controleren', [
      { v: 'Twee processoren voeren lr.w uit op dezelfde vrije lock. Processor A doet eerst zijn sc.w. Wat gebeurt er bij B?', juist: 1, uitleg: 'A schreef naar het adres, dus de reservatie van B is ongeldig.', opties: [['Ook B krijgt de lock'], ['De sc.w van B mislukt en B probeert opnieuw'], ['Beide sc.w mislukken']] },
      { v: 'Twee threads lezen dezelfde variabele, en niemand schrijft. Is dat een data race?', juist: 1, uitleg: 'Er moet minstens één thread schrijven.', opties: [['Ja'], ['Nee']] },
    ]);
    kern(root, ['<b>Data race</b>: gedeelde plaats, minstens één schrijft, volgorde niet vastgelegd.', 'Een <b>lock</b> laat maar één processor tegelijk toe (mutual exclusion).', '<b>Atomic</b>: lezen en schrijven zonder dat er iets tussen kan komen.', '<code>lr.w</code> leest en reserveert. <code>sc.w</code> schrijft enkel als niemand tussenkwam, en geeft dan 0.']);
    return stop;
  },
});

deel(2, 'technieken', 'Misverstanden en ontwerpprincipes', {
  lead: 'Is een programma in assembly altijd sneller dan in C? <b>Meestal niet.</b>',
  bron: 'Aanvulling uit het boek §2.22 en §2.23',
  bouw(root) {
    tekst(root, `<p>Je hebt nu de hele ISA gezien. Het boek sluit dit af met enkele ideeën die verleidelijk klinken, maar niet kloppen.</p>
      <p>Het eerste is dat krachtigere instructies sneller zijn. x86 heeft één instructie die een heel blok geheugen kopieert. Toch is een lus met gewone loads en stores ongeveer 1,5 keer zo snel, en met grotere registers zelfs 2 keer. Hoeveel instructies je nodig hebt, zegt niets over de tijd, want ook CPI en kloktijd tellen mee, zoals je in module 1 zag.</p>
      <p>Het tweede is dat je met assembly vanzelf het snelste programma krijgt. Compilers zijn heel goed geworden. Om het beter te doen, moet je veel weten over de processor en zijn geheugen. Assembly kost bovendien meer tijd en werkt maar op één ISA. Je leert ze hier dus vooral om te <b>begrijpen</b> wat een computer doet.</p>
      <p>Het derde is dat een succesvolle ISA niet verandert. Oude programma’s moeten blijven werken, dus er verdwijnt niets, maar er komt wel bij. x86 kreeg over 40 jaar gemiddeld meer dan één nieuwe instructie per maand.</p>
      <p>Daarnaast zijn er twee valkuilen in je eigen code. De eerste ken je al: words liggen 4 bytes uit elkaar, dus een pointer naar words verhoog je met 4. De tweede is het adres van een lokale array teruggeven uit een functie. Die array stond op de stack, en na de return wordt die plaats opnieuw gebruikt. Je pointer wijst dan naar iets anders.</p>
      <p>Tot slot komen de ontwerpprincipes terug die je onderweg tegenkwam. Ontwerpers zoeken een evenwicht tussen het aantal instructies, het aantal klokcycli per instructie en de snelheid van de klok. Daarbij helpen deze principes.</p>
      ${tabel(['Principe', 'Waar zag je het?'], [['<b>Simplicity favors regularity</b>', 'alle instructies zijn 32 bits, rekenen gebeurt altijd met registers, en de registervelden staan op vaste plaatsen'], ['<b>Smaller is faster</b>', '32 registers, en niet veel meer'], ['<b>Good design demands good compromises</b>', 'even lange instructies, maar wel een paar verschillende formaten']])}
      <p>Ook <i>make the common case fast</i> uit module 1 speelt mee. Constanten zijn meestal klein en passen dus in de instructie. Sprongen zijn meestal kort, zodat een kleine afstand volstaat. Ten slotte hoort bij elke constructie in een programma een soort instructie.</p>
      ${tabel(['In je programma', 'In RISC-V'], [['een toekenning zoals <code>x = a + b</code>', 'rekeninstructies'], ['arrays en andere datastructuren', 'loads en stores'], ['<code>if</code>, <code>while</code> en <code>for</code>', 'conditional branches'], ['een functie oproepen of terugkeren, en <code>switch</code>', '<code>jal</code> en <code>jalr</code>']])}`);
    sorteer(root, 'Welk principe zit hierachter?', ['Regularity', 'Smaller is faster', 'Compromises', 'Common case fast'], [
      ['Een rekeninstructie heeft altijd precies drie operanden', 0, 'Een vast aantal houdt de hardware eenvoudig.'],
      ['Er zijn 32 registers en geen 1000', 1, 'In een grote groep reizen signalen verder, en een nummer kost meer bits.'],
      ['Er zijn verschillende instruction formats, zodat er plaats is voor een constante', 2, 'Eén formaat zou regelmatiger zijn, maar dan past de constante niet.'],
      ['addi bestaat, zodat je een kleine constante niet uit het geheugen moet halen', 3, 'Constanten komen heel vaak voor.'],
      ['rs1 staat in elk formaat op dezelfde plaats', 0, 'Regelmaat: de hardware kan het register meteen lezen.'],
    ], 'Kies een principe.');
    kern(root, ['Krachtigere instructies zijn <b>niet vanzelf sneller</b>, en assembly is dat ook niet.', 'Een ISA groeit, want oude programma’s moeten blijven werken.', 'Drie principes: <b>simplicity favors regularity, smaller is faster, good design demands good compromises</b>.']);
  },
});
