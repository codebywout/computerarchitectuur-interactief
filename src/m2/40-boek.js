/* Module 2 · aanvullingen uit het boek */
deel(2, 'locks', 'Synchronisatie', {
  lead: 'Twee processoren tellen elk 1 op bij dezelfde teller. Hij stond op 5. Nu staat er <b>6</b>. Waar is de andere 1 gebleven?',
  bron: 'Aanvulling uit het boek §2.11 · slides 2 (kort)',
  bouw(root) {
    tekst(root, `<p>Dit onderwerp komt uitgebreid terug in het vak besturingssystemen. Hier zie je enkel welk probleem er is, en welke instructies RISC-V ervoor heeft.</p>
      <h2>Het probleem</h2>
      <p>Je weet dat 1 optellen bij een getal in het geheugen <b>drie</b> instructies kost: load, add en store. Doen twee processoren dat tegelijk, dan kunnen hun stappen door elkaar lopen.</p>`);
    const d = demo(root, 'Een verloren optelling', '<p>De teller staat in het geheugen op 5. Beide processoren willen er 1 bij optellen.</p>'), balk = add(d, '<div></div>'), v = add(d, '<div style="margin-top:12px"><div class="bericht" aria-live="polite"></div><div data-m style="margin-top:12px"></div></div>');
    const R = [['lw t0, 0(a0)', '', 5, '–', 5, 'Processor A leest de teller: 5.'], ['', 'lw t0, 0(a0)', 5, 5, 5, 'Processor B leest ook. A heeft nog niets geschreven, dus B ziet ook 5.'], ['addi t0, t0, 1', '', 6, 5, 5, 'A telt 1 op in zijn eigen register.'], ['sw t0, 0(a0)', '', 6, 5, 6, 'A bewaart 6.'], ['', 'addi t0, t0, 1', 6, 6, 6, 'B rekent verder met zijn oude 5, en krijgt ook 6.'], ['', 'sw t0, 0(a0)', 6, 6, 6, 'B schrijft 6 over de 6 van A. Er zijn twee optellingen gebeurd, maar de teller ging maar 1 omhoog.']];
    const stop = speler(balk, R.length, i => { $('.bericht', v).innerHTML = `<div>${R[i][5]}</div>`; $('[data-m]', v).innerHTML = tabel(['Tijd', 'Processor A', 't0 van A', 'Processor B', 't0 van B', 'Teller in het geheugen'], R.map((r, k) => k > i ? [k + 1, '', '', '', '', ''] : [k + 1, r[0] ? `<code>${r[0]}</code>` : '', r[2], r[1] ? `<code>${r[1]}</code>` : '', r[3], `<b>${r[4]}</b>`]), { rij: k => k === i ? 'hier' : '' }); }, 3200);
    tekst(root, `${kader('Data race', '<p>Twee threads gebruiken dezelfde plaats in het geheugen, minstens één schrijft, en de volgorde ligt niet vast. Het resultaat hangt dan af van wie toevallig eerst is.</p>')}
      <p>Een <b>thread</b> is een stuk programma dat tegelijk met andere stukken loopt. Het gemene is dat het meestal goed gaat, en soms niet.</p>
      <h2>De oplossing: een slot op de deur</h2>
      <p>Denk aan een toilet met een slot. Is het vrij, dan ga je binnen en doe je het slot dicht. Is het bezet, dan wacht je. In het geheugen is zo’n <b>lock</b> gewoon een getal: 0 is vrij, 1 is bezet. Wie de lock heeft, mag als enige aan de gedeelde data. Dat heet <b>mutual exclusion</b>.</p>
      <p>Maar de lock zelf nemen is ook lezen en dan schrijven. Twee processoren kunnen allebei 0 lezen, en allebei denken dat ze binnen mogen. Je hebt dus hulp van de hardware nodig: lezen en schrijven als <b>één ondeelbaar geheel</b>. Zo’n bewerking heet <b>atomic</b>.</p>
      <h2>lr en sc: probeer, en kijk of het gelukt is</h2>
      <p>RISC-V doet dit met twee instructies uit de A-extensie:</p>
      <ul><li><b>lr.w rd, (rs1)</b> (load-reserved): laad een word, en onthoud dat je dit adres in de gaten houdt.</li><li><b>sc.w rd, rs2, (rs1)</b> (store-conditional): schrijf <b>enkel</b> als niemand intussen naar dat adres schreef. In rd komt 0 als het gelukt is, en iets anders dan 0 als het mislukte.</li></ul>
      <p>Mislukt het, dan begin je gewoon opnieuw:</p>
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
    tekst(root, `<h2>Drie misverstanden</h2>
      <h3>“Krachtigere instructies zijn sneller”</h3>
      <p>x86 heeft één instructie die een heel blok geheugen kopieert. Toch is een lus met gewone loads en stores ongeveer <b>1,5 keer sneller</b>, en met grotere registers zelfs 2 keer. Eén instructie zegt niets over de tijd die ze kost. Je kent dat uit module 1: ook CPI en kloktijd tellen mee.</p>
      <h3>“Assembly schrijven geeft het snelste programma”</h3>
      <p>Compilers zijn heel goed geworden. Om het beter te doen moet je veel weten over de processor en zijn geheugen. Bovendien kost assembly meer tijd om te schrijven en te verbeteren, en werkt het maar op één ISA. Je leert hier assembly om te <b>begrijpen</b> wat een computer doet.</p>
      <h3>“Een succesvolle ISA verandert niet”</h3>
      <p>Oude programma’s moeten blijven werken, dus er mag niets verdwijnen. Maar er komt wel steeds bij. x86 kreeg over 40 jaar gemiddeld meer dan <b>één nieuwe instructie per maand</b>.</p>
      <h2>Twee valkuilen</h2>
      ${kader('Words liggen 4 bytes uit elkaar', '<p>Een pointer naar words verhoog je met 4, niet met 1.</p>', 'let')}
      ${kader('Een pointer naar iets dat weg is', '<p>Geef nooit het adres van een lokale array terug uit een functie. Die array stond op de stack. Na de return wordt die plaats opnieuw gebruikt, en wijst je pointer naar iets anders.</p>', 'let')}
      <h2>De drie principes, nu met voorbeelden</h2>
      <p>De ontwerpers van een ISA zoeken een evenwicht tussen het aantal instructies, het aantal klokcycli per instructie, en de snelheid van de klok. Deze principes kwam je onderweg tegen:</p>
      ${tabel(['Principe', 'Waar zag je het?'], [['<b>Simplicity favors regularity</b>', 'alle instructies zijn 32 bits, rekenen gebeurt altijd met registers, en de registervelden staan op vaste plaatsen'], ['<b>Smaller is faster</b>', '32 registers, en niet veel meer'], ['<b>Good design demands good compromises</b>', 'even lange instructies, maar wel een paar verschillende formaten']])}
      <p>Ook een idee uit module 1 komt terug: <b>make the common case fast</b>. Constanten zijn meestal klein, dus passen ze in de instructie. Sprongen zijn meestal kort, dus volstaat een kleine afstand.</p>
      <h2>Van programmeertaal naar soort instructie</h2>
      ${tabel(['In je programma', 'In RISC-V'], [['een toekenning zoals <code>x = a + b</code>', 'rekeninstructies'], ['arrays en andere datastructuren', 'loads en stores'], ['<code>if</code>, <code>while</code> en <code>for</code>', 'conditional branches'], ['een functie oproepen of terugkeren, en <code>switch</code>', '<code>jal</code> en <code>jalr</code>']])}
      <p>Niet alle instructies komen even vaak voor. Een klein aantal doet het meeste werk. Voor de performance van een processor tellen die dus het meest.</p>`);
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
