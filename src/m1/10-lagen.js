/* Module 1 · abstractielagen en evolutie */
deel(1, 'lagen', 'Abstractielagen', {
  lead: 'Een computer is te ingewikkeld om in één keer te begrijpen. Daarom bekijk je hem <b>laag per laag</b>.',
  bron: 'Slides 1 · boek §1.1–1.4',
  bouw(root) {
    tekst(root, `<h2>Drie ideeën achter de informatierevolutie</h2>
      <ul><li><b>Universele digitale voorstelling</b>: getallen, tekst, geluid, beeld en ook programma’s stel je op één manier voor, met bits.</li>
      <li><b>Universele digitale computer</b>: één machine kan in principe elke soort verwerking uitvoeren.</li>
      <li><b>Universele digitale communicatie</b>: één netwerk verbindt al die computers.</li></ul>
      <p>Deze cursus gaat over het tweede idee: hoe werkt zo’n computer? Daarvoor heb je ook een stuk van het eerste nodig.</p>
      <h2>Van C tot schakeling</h2>
      <p>Neem de C-functie die een getal kwadrateert:</p>
      ${naast('int square(int num) {\n    return num * num;\n}', 'square:\n    mul a0, a0, a0\n    ret')}
      <p>De hardware begrijpt geen C. Een compiler vertaalt de functie naar instructies van de processor. De processor is op zijn beurt een digitale schakeling die elke instructie uitvoert. Elke laag gebruikt enkel wat de laag eronder aanbiedt.</p>
      ${kader('Abstractie', '<p>Je laat details weg en houdt enkel de eigenschappen over die je voor een bepaald doel nodig hebt.</p>')}
      ${kader('Abstract machine', '<p>Een computer zoals je hem op één laag ziet. Voor een programmeur is het een machine die C uitvoert. Voor wie een compiler schrijft, is het een machine die RISC-V-instructies uitvoert. Voor wie een processor bouwt, is het een digitale schakeling.</p>')}
      <p>Een computersysteem bestaat uit zulke lagen op elkaar: elke abstract machine wordt gebouwd met de abstract machine eronder.</p>
      ${lagen(-1)}
      <p>De volle blokken zijn de drie lagen die je in deze cursus leert gebruiken. De gestreepte blokken zijn de vertaling van een laag naar de laag eronder: module 3 behandelt de compiler, module 5 de processor.</p>
      <h2>Wat blijft en wat verandert</h2>
      <p>De grote structuur van een computer is al meer dan een halve eeuw dezelfde. Ook de lagen zijn stabiel:</p>
      <ul><li>De meeste programmeertalen lijken op C.</li>
      <li>De meeste ISA’s zien het geheugen als één lange rij bytes, en hebben instructies om te rekenen, te laden, te bewaren en te springen.</li>
      <li>Schakelingen beschrijf je meestal in een taal als Verilog.</li></ul>
      <p>Wat wel snel verandert, is de <b>technologie</b>: hoeveel transistoren op een chip passen, hoeveel een geheugenchip kan bewaren, hoe snel de klok tikt. Die cijfers verouderen. In de cursus dienen ze enkel als voorbeeld.</p>
      ${kader('Power wall', '<p>Lang werden processoren sneller doordat hun klok sneller tikte. Een snellere klok verbruikt meer vermogen en geeft meer warmte. Rond 2004 kon men die warmte niet meer goed afvoeren. De clock rate stijgt sindsdien nog nauwelijks. Fabrikanten zetten in plaats daarvan meerdere processoren (cores) op één chip: <b>multi-core</b>.</p>', 'let')}`);
    check(root, 'Welke laag is de grens tussen hardware en software?', [['De Instruction Set Architecture', ''], ['De hardware description language', 'Die beschrijft de hardware zelf.'], ['De compiler', 'Die is software en vertaalt naar de laag die we zoeken.']], 0, 'De ISA legt vast wat de hardware doet. Software moet zich enkel aan die afspraak houden.');
  },
});

deel(1, 'performance', 'Performance', {
  lead: 'Wanneer is een computer <b>sneller</b>? Dat hangt af van wat je meet.',
  bron: 'Slides 1 · boek §1.6',
  bouw(root) {
    tekst(root, `<h2>Auto of bus?</h2>
      <p>Een auto brengt 4 mensen in 1 uur van Leuven naar zee. Een bus brengt 50 mensen in 1,5 uur. De auto is sneller voor één rit. De bus brengt meer mensen per uur: 50 / 1,5 ≈ 33 tegen 4. Voor computers bestaan dezelfde twee maten.</p>
      ${kader('Execution time', '<p>De totale tijd om één taak af te werken, met alles erbij: rekenen, invoer en uitvoer, en het werk van het besturingssysteem. Het boek noemt dit ook response time.</p>')}
      ${kader('Throughput', '<p>Het aantal taken dat klaar is per tijdseenheid.</p>')}
      ${kader('CPU execution time', '<p>De tijd die de processor (CPU) echt aan de taak rekent. Wachten op invoer en uitvoer telt niet mee. Je splitst ze in <b>user CPU time</b> (het programma zelf) en <b>system CPU time</b> (het besturingssysteem dat voor het programma werkt).</p>')}
      <h2>CPU time berekenen</h2>
      <p>Een processor werkt op het ritme van een klok. In elke <b>clock cycle</b> zet de hardware één basisstap. Een instructie kan meerdere stappen nodig hebben.</p>
      <p>Stel dat een programma 1000 instructies uitvoert, dat elke instructie gemiddeld 2 cycli duurt, en dat een cyclus 0,5 ns duurt. Dan is de CPU time 1000 · 2 · 0,5 ns = 1000 ns.</p>
      <p class="formule"><b>CPU time = instruction count × CPI × clock cycle time</b></p>
      <ul><li><b>Instruction count</b>: het aantal instructies dat wordt uitgevoerd. Een instructie in een lus telt telkens opnieuw mee.</li>
      <li><b>CPI</b> (clock cycles per instruction): het gemiddelde aantal cycli per instructie, voor dit programma.</li>
      <li><b>Clock cycle time</b>: de duur van één cyclus. De <b>clock rate</b> is het omgekeerde: 1 / 0,5 ns = 2 GHz.</li></ul>`);
    const d = demo(root, 'Vergelijk twee computers', '<p>Beide computers voeren hetzelfde programma van 1 miljard instructies uit. Computer A blijft vast op CPI 2 en 4 GHz. Stel B in.</p>');
    regelaars(d, [['cpi', 'CPI van B', .5, 4, .1, 1.2], ['ghz', 'Clock rate van B (GHz)', 1, 5, .1, 2]], v => {
      const A = 2 / 4, B = v.cpi / v.ghz, m = Math.max(A, B, 1); let u = $('[data-u]', d); u ??= add(d, '<div data-u style="margin-top:12px"></div>');
      u.innerHTML = `${kansbalken([['A', A / m, `${komma(A, 2)} s`], ['B', B / m, `${komma(B, 2)} s`]])}<p style="margin-top:12px">B: 10⁹ × ${komma(v.cpi, 1)} × ${komma(1 / v.ghz, 3)} ns = ${komma(B, 2)} s. ${Math.abs(A - B) < .005 ? '<b>Even snel.</b>' : `<b>${A < B ? 'A' : 'B'} is ${komma(Math.max(A, B) / Math.min(A, B), 2)} keer sneller.</b>`}</p>`;
    }, 1);
    tekst(root, `<p>Een hogere clock rate alleen zegt dus niets. Je hebt de drie factoren samen nodig.</p>
      <h2>Wat beïnvloedt welke factor?</h2>
      ${tabel(['Keuze', 'Instruction count', 'CPI', 'Clock cycle time'], [
        ['<b>Algoritme</b>', 'ja', 'mogelijk', '–'], ['<b>Programmeertaal</b>', 'ja', 'ja', '–'], ['<b>Compiler</b>', 'ja', 'ja', '–'], ['<b>ISA</b>', 'ja', 'ja', 'ja']])}
      <p>Een beter algoritme voert bijvoorbeeld minder instructies uit. De ISA beïnvloedt alles: ze bepaalt welke instructies er zijn en hoe eenvoudig de hardware kan zijn.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Een compiler maakt een programma met half zoveel instructies, maar de CPI stijgt van 1 naar 1,5. De klok blijft gelijk. Wat gebeurt er met de CPU time?', juist: 1, uitleg: '0,5 × 1,5 = 0,75. De CPU time daalt met een kwart.', opties: [['Ze wordt 1,5 keer groter', 'Je vergat dat er minder instructies zijn.'], ['Ze wordt 0,75 keer zo groot'], ['Ze halveert', 'Je vergat de hogere CPI.']] },
      { v: 'Je vervangt één processor door vier gelijke processoren, die elk een andere taak uitvoeren. Wat verbetert er zeker?', juist: 0, uitleg: 'Er raken meer taken klaar per seconde. Eén taak loopt nog altijd op één processor en duurt even lang.', opties: [['De throughput'], ['De CPU time van één taak'], ['De CPI']] },
    ]);
  },
});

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
  },
});
