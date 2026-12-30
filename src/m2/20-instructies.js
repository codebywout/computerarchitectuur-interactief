/* Module 2 · registers en rekeninstructies */
deel(2, 'toestand', 'Registers en geheugen', {
  lead: 'Een programma verandert dingen. <b>Welke dingen</b> zijn er in een RISC-V-computer om te veranderen?',
  bron: 'Les 2 en 3 · slides 2 · boek §2.3',
  bouw(root) {
    tekst(root, `<p>Alles wat een instructie kan veranderen, noemen we samen de <b>toestand</b> van de computer. Een programma uitvoeren betekent die toestand stap voor stap aanpassen, tot het antwoord erin staat. In RISC-V bestaat de toestand uit drie delen.</p>
      <h2>1. Registers</h2>
      <p>Een <b>register</b> is een vakje in de processor dat één getal bewaart. Er zijn er 32, van <code>x0</code> tot <code>x31</code>. Rekenen kan <b>enkel</b> met getallen die in een register staan. Eén register is bijzonder: in <code>x0</code> staat altijd 0, en wat je erin schrijft, verdwijnt.</p>
      <p>Waarom niet veel meer registers? Een grotere verzameling registers is trager, en het boek vat dat samen als <i>smaller is faster</i>. Juist die snelheid maakt het grote verschil met het geheugen, zoals deze cijfers uit 2020 tonen.</p>
      ${tabel(['', 'Register', 'Geheugen'], [['Hoeveel', '32', 'miljarden bytes'], ['Tijd per toegang', '0,25 ns', '50 ns, 200 keer langer'], ['Energie per toegang', '0,1 pJ', '1000 pJ, 10 000 keer meer']])}
      <p>Elk register heeft ook een naam die zegt waarvoor je het gebruikt. In code schrijf je meestal die naam, dus <code>a0</code> in plaats van <code>x10</code>. Woorden in de tabel zoals functie, stack en return address komen later, in Functies oproepen.</p>
      ${tabel(['Naam', 'Register', 'Waarvoor'], [['<code>zero</code>', 'x0', 'altijd 0'], ['<code>a0</code>–<code>a7</code>', 'x10–x17', 'argumenten van een functie, resultaat in a0'], ['<code>t0</code>–<code>t6</code>', 'x5–x7, x28–x31', 'tijdelijke waarden'], ['<code>s0</code>–<code>s11</code>', 'x8, x9, x18–x27', 'waarden die een functie moet bewaren'], ['<code>ra</code>', 'x1', 'return address'], ['<code>sp</code>', 'x2', 'stack pointer'], ['<code>gp</code>, <code>tp</code>', 'x3, x4', 'global en thread pointer']])}
      <p>Die namen zijn een afspraak, de <b>Application Binary Interface</b> (ABI). De hardware controleert ze niet. Zonder afspraak zouden functies van verschillende makers wel niet kunnen samenwerken.</p>
      <p>Hoe breed een register is, hangt af van de versie van RISC-V. In <b>RV32I</b>, dat het boek en de kleine voorbeelden gebruiken, is een register 32 bits breed. In <b>RV64I</b>, dat de oefeningen en deze site gebruiken, is het 64 bits. Die breedte heet de <b>machine word</b>. Een gewone <b>word</b> is in RISC-V altijd 32 bits.</p>
      <h2>2. Geheugen</h2>
      <p>Wat niet in de registers past, staat in het <b>geheugen</b>. Dat is de lange rij bytes van daarnet, elk met een adres. Wil je met een waarde uit het geheugen rekenen, dan kopieer je ze eerst naar een register. Heeft een programma meer variabelen dan er registers zijn, dan zet de compiler de minst gebruikte in het geheugen. Dat heet <b>spilling</b>.</p>
      <p>Adressen zijn even breed als registers. Met 32 bits kan je 4 GiB aanduiden, en met 64 bits veel meer dan er ooit in een computer zit. Niet elk adres bestaat dus echt. Gebruik je een adres waar niets zit, zoals adres 0, dan stopt het programma met een <b>fault</b>.</p>
      <h2>3. Program counter</h2>
      <p>Het derde deel is de <b>Program Counter</b> (PC). Die bevat het adres van de instructie die aan de beurt is.</p>
      <p>In de <a href="#sim-riscv">simulator</a> kan je de toestand zelf volgen. Na elke instructie zie je er wat in de registers en in het geheugen staat. Die toestand gaan we nu veranderen, te beginnen met rekenen in de registers.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'add rd, rs1, rs2 telt rs1 en rs2 op en zet de som in rd. Wat doet add x0, x5, x6?', juist: 0, uitleg: 'De som wordt berekend, maar x0 negeert alles wat je erin schrijft.', opties: [['Niets zichtbaars'], ['x0 krijgt de som van x5 en x6', 'x0 is altijd 0.'], ['Het geeft een fout', 'De instructie is geldig.']] },
      { v: 'Een debugger, een programma om een ander programma stap voor stap te bekijken, toont voor elk register 16 hexadecimale cijfers. Welke machine is dit?', juist: 1, uitleg: '16 cijfers van 4 bits zijn 64 bits.', opties: [['RV32', 'Dan zou je 8 cijfers zien.'], ['RV64'], ['Dat kan je niet weten']] },
      { v: 'Wat staat er in t0 voor je programma iets in t0 schreef?', juist: 2, uitleg: 'De beginwaarden zijn niet vastgelegd, behalve die van x0. Zet dus altijd zelf een waarde klaar. De simulator op deze site begint met 0.', opties: [['Altijd 0'], ['Het adres van het programma'], ['Iets willekeurigs']] },
    ]);
    kern(root, ['De toestand: <b>32 registers</b>, het <b>geheugen</b> en de <b>PC</b>.', 'Rekenen kan enkel met registers. <code>x0</code> is altijd 0.', 'Een word is altijd 32 bits. Een register is 32 bits op RV32 en 64 bits op RV64.']);
  },
});

deel(2, 'rekenen', 'Rekenen met registers', {
  lead: 'In Python schrijf je <code>f = (g + h) - (i + 3)</code> in één keer. Een processor kan per instructie maar <b>één</b> bewerking doen.',
  bron: 'Les 2 · slides 2 · boek §2.2 en §2.3',
  bouw(root) {
    const stop = [];
    tekst(root, `<p>Instructies bestaan in drie soorten. <b>Computation instructions</b> rekenen met registers. <b>Data transfer instructions</b> kopiëren tussen de registers en het geheugen. <b>Branch instructions</b> bepalen waar het programma verdergaat. We beginnen met rekenen, en een optelling ziet er zo uit.</p>
      ${code('add t0, a0, a1    # t0 = a0 + a1')}
      <p>Vooraan staat de <b>bestemming</b>, die <b>rd</b> heet (register destination). Daarna volgen de twee bronnen, <b>rs1</b> en <b>rs2</b> (register source). Alles na <code>#</code> is commentaar voor de lezer. Een rekeninstructie heeft altijd precies drie operanden. Vier getallen in één keer optellen kan dus niet. Dat lijkt streng, maar een schakeling voor een vast aantal is veel eenvoudiger. Het boek noemt dit principe <i>simplicity favors regularity</i>: regelmaat houdt de hardware eenvoudig.</p>
      <p>Vaak is een van de twee getallen een vaste waarde, zoals de 1 in ‘tel er 1 bij op’. Daarvoor is er een tweede vorm.</p>
      ${code('addi t0, t0, 1    # t0 = t0 + 1')}
      <p>De 1 zit hier in de instructie zelf, en zo’n constante heet een <b>immediate</b>. De processor hoeft ze dus niet eerst uit het geheugen te halen. Dat loont, want meer dan de helft van de rekeninstructies in echte programma’s gebruikt een constante. Een immediate krijgt wel maar 12 bits en is signed, dus ze gaat van <b>−2048 tot 2047</b>. Een instructie <code>subi</code> bestaat daardoor niet. Wil je 5 aftrekken, dan tel je −5 op.</p>
      <p>Omdat een instructie maar één bewerking doet, moet je een langere uitdrukking opsplitsen. Neem <code>f = (g + h) − (i + 3)</code>. Je werkt zoals op papier: eerst de twee haakjes en dan het verschil. De tussenresultaten bewaar je in t-registers. Spreek eerst af in welk register elke waarde komt. g en f staan allebei in a0, want na de berekening heb je g niet meer nodig.</p>
      ${tabel(['Waarde', 'Register'], [['g', '<code>a0</code>'], ['h', '<code>a1</code>'], ['i', '<code>a2</code>'], ['g + h, het eerste tussenresultaat', '<code>t0</code>'], ['i + 3, het tweede tussenresultaat', '<code>t1</code>'], ['f, het eindresultaat', '<code>a0</code>']])}`);
    stop.push(programma(root, 'Voer de drie instructies uit', { bron: 'add  t0, a0, a1    # t0 = g + h\naddi t1, a2, 3     # t1 = i + 3\nsub  a0, t0, t1    # f = t0 - t1', start: { a0: 10, a1: 7, a2: 2 }, regs: ['a0', 'a1', 'a2', 't0', 't1'] }, 'Voorspel telkens welk register verandert, en druk dan op Volgende.'));
    tekst(root, `<p>Op het einde staat f in a0. De oude waarde van g is daarmee verdwenen. Een register onthoudt immers niets van wat er vroeger in stond.</p>`);
    tekst(root, `<p>Nog een voorbeeld is <code>a = b − c + 2·d</code>, met b in a0, c in a1 en d in a2. Het resultaat moet in a0 komen. Vermenigvuldigen is hier niet nodig, want 2·d is hetzelfde als d + d. Je berekent eerst b − c, dan 2·d en ten slotte de som. Drie bewerkingen geven drie instructies.</p>
      ${code('sub a0, a0, a1    # a0 = b - c\nadd t0, a2, a2    # t0 = 2 * d\nadd a0, a0, t0    # a = b - c + 2 * d')}`);
    tekst(root, `<p>Nu zie je ook waarom een register dat altijd 0 bevat handig is. Met die vaste 0 heb je voor allerlei eenvoudige opdrachten geen aparte instructie nodig. Toch bestaan er kortere namen voor. De belangrijkste is <code>li rd, getal</code> (load immediate): ze zet een getal in een register. Zo betekent <code>li t0, 5</code> dat t0 de waarde 5 krijgt.</p>
      ${tabel(['Je wil', 'Je schrijft', 'Kortere naam'], [['5 in <code>t0</code> zetten', '<code>addi t0, zero, 5</code>', '<code>li t0, 5</code> (load immediate)'], ['<code>a1</code> naar <code>t0</code> kopiëren', '<code>addi t0, a1, 0</code>', '<code>mv t0, a1</code> (move)'], ['het teken van <code>t0</code> omkeren', '<code>sub t0, zero, t0</code>', '<code>neg t0, t0</code>'], ['niets doen', '<code>addi zero, zero, 0</code>', '<code>nop</code> (no operation)']])}
      <p>De kortere namen in de laatste kolom heten <b>pseudo-instructions</b>. Je mag ze schrijven, maar de processor kent ze niet. De <b>assembler</b>, het programma dat assembly in bits omzet, vervangt ze door de echte instructie.</p>
      <p>Bij optellen en aftrekken lees je een register als één getal. Soms wil je net elke bit apart behandelen.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Hoeveel instructies zijn er minstens nodig voor a = b + c + d + e?', juist: 1, uitleg: 'Er zijn drie optellingen, en elke instructie doet er één.', opties: [['1'], ['3'], ['4', 'Er zijn vier getallen, maar drie optellingen.']] },
      { v: 'Waarom werkt addi t0, t0, 5000 niet?', juist: 1, uitleg: 'Een signed immediate van 12 bits gaat tot 2047.', opties: [['Een immediate moet even zijn'], ['5000 past niet in 12 bits'], ['t0 mag niet bron en bestemming zijn', 'Dat mag wel. Het register wordt eerst gelezen en dan geschreven.']] },
      { v: 't0 is 4 en t1 is 9. Wat doet sub t0, t0, t1?', juist: 0, uitleg: 't0 = 4 − 9 = −5. De volgorde van de bronnen telt.', opties: [['t0 wordt −5'], ['t0 wordt 5', 'Het is rs1 − rs2.'], ['t1 wordt −5', 'De bestemming staat vooraan.']] },
    ]);
    kern(root, ['Vorm: <code>bewerking rd, rs1, rs2</code>. De <b>bestemming staat vooraan</b>.', 'Een instructie doet één bewerking. Een lange uitdrukking splits je op met t-registers.', 'Een <b>immediate</b> is een constante in de instructie zelf, van −2048 tot 2047.', '<code>li</code>, <code>mv</code>, <code>neg</code> en <code>nop</code> zijn pseudo-instructions.']);
    return stop;
  },
});

deel(2, 'bitwise', 'Werken met losse bits', {
  lead: 'Een register hoeft geen getal voor te stellen. Je kan de 64 bits ook zien als 64 losse <b>schakelaars</b>. Hoe zet je er één aan zonder de andere te veranderen?',
  bron: 'Les 2 · slides 2 · boek §2.6',
  bouw(root) {
    tekst(root, `<p>Denk aan de rechten van een bestand: lezen, schrijven en uitvoeren. Elk recht is ja of nee, dus drie bits volstaan. 101 betekent dan dat je mag lezen en uitvoeren, maar niet schrijven. Zo passen er acht ja-neevragen in één byte. Daarvoor moet je wel één bit kunnen bekijken of veranderen zonder de andere te raken.</p>
      <p>Daar dienen de <b>logische instructies</b> voor. Ze behandelen elke bitplaats apart, zonder overdracht zoals bij optellen. Elk van de drie bestaat ook met een immediate: <code>andi</code>, <code>ori</code> en <code>xori</code>.</p>
      ${tabel(['Instructie', 'De resultaatbit is 1 als…'], [['<code>and</code>, <code>andi</code>', '<b>beide</b> bits 1 zijn'], ['<code>or</code>, <code>ori</code>', '<b>minstens één</b> bit 1 is'], ['<code>xor</code>, <code>xori</code>', 'de bits <b>verschillen</b>']])}
      <p>Meestal is de ene operand je data. De andere is een patroon dat je zelf kiest om bits aan te wijzen. Probeer uit wat zo’n patroon met de data doet.</p>`);
    const d = demo(root, 'Combineer data met een masker', '<p>Bovenaan staat de data, daaronder het masker. Klik op de bits.</p>');
    add(d, '<p class="codetitel">Data</p>'); let v1 = 0b10101100, v2 = 0b00001111, klaar = false, toon = null;
    const vers = () => { if (!klaar) return; const B = v => `<code>${perVier(tweeB(v, 8))}</code>`; toon(tabel(['Bewerking', 'Resultaat', 'Wat doet een 1 in het masker?', 'Wat doet een 0?'], [['<code>and</code>', B(v1 & v2), 'laat de databit staan', 'maakt de bit 0'], ['<code>or</code>', B(v1 | v2), 'maakt de bit 1', 'laat de databit staan'], ['<code>xor</code>', B(v1 ^ v2), 'draait de databit om', 'laat de databit staan']])); };
    bitveld(d, 8, v1, v => { v1 = v; vers(); }); add(d, '<p class="codetitel">Masker</p>'); bitveld(d, 8, v2, v => { v2 = v; vers(); }); toon = vulvak(d); klaar = true; vers();
    tekst(root, `<p>Zo’n patroon heet een <b>masker</b>. Met <code>and</code> kies je er bits mee uit: waar het masker 0 is, wordt het resultaat 0, en waar het 1 is, blijft de data staan. Alle bits omdraaien (NOT) kan ook zonder aparte instructie, met <code>xori t0, t0, -1</code>. Het getal −1 is immers een rij van enkel enen, en xor met 1 draait een bit om.</p>
      <p>Je kan bits niet enkel combineren, maar ook verschuiven. Schuif je 6, of 0110, één plaats naar links, dan krijg je 1100, of 12. Elke bit is nu twee keer zoveel waard. <b>Links schuiven over n plaatsen is dus maal 2ⁿ</b>, zoals een nul achter een decimaal getal maal 10 betekent. Naar rechts schuiven is delen door 2ⁿ, en de bits die rechts wegvallen, ben je kwijt. Alleen moet er dan links iets bijkomen. Wat dat is, hangt af van hoe je het getal leest.</p>
      ${tabel(['Instructie', 'Wat komt erbij?', 'Klopt voor'], [['<code>sll</code>, <code>slli</code> (shift left logical)', 'rechts: nullen', 'signed en unsigned'], ['<code>srl</code>, <code>srli</code> (shift right <b>logical</b>)', 'links: nullen', 'unsigned'], ['<code>sra</code>, <code>srai</code> (shift right <b>arithmetic</b>)', 'links: kopieën van de hoogste bit', 'signed']])}`);
    const e = demo(root, 'Schuiven op 8 bits', '<p>Kies een getal en het aantal plaatsen. Probeer ook een negatief getal.</p>'), toonE = vulvak(e);
    regelaars(e, [['x', 'Getal (signed)', -128, 127, 1, -24], ['n', 'Plaatsen', 0, 7, 1, 2]], v => {
      const u = v.x & 255, L = u << v.n & 255, R = u >> v.n, A = v.x >> v.n, g = q => signedVan(q, 8), m = 2 ** v.n, W = (q, ok) => `${komma(q)} ${ok ? '<span class="ja">juist</span>' : '<span class="nee">niet juist</span>'}`;
      toonE(tabel(['', 'Bits', 'Signed waarde'], [['Begin', `<code>${perVier(tweeB(u, 8))}</code>`, komma(v.x)], [`<code>slli</code>: maal ${m}`, `<code>${perVier(tweeB(L, 8))}</code>`, W(g(L), g(L) === v.x * m)], [`<code>srli</code>: gedeeld door ${m}`, `<code>${perVier(tweeB(R, 8))}</code>`, W(g(R), g(R) === Math.floor(v.x / m))], [`<code>srai</code>: gedeeld door ${m}`, `<code>${perVier(tweeB(A & 255, 8))}</code>`, W(A, true)]]));
    }, 0);
    tekst(root, `<p>Komt een deling niet uit, dan rondt schuiven naar beneden af. Zo geeft 15 één plaats naar rechts 7. Bij schuiven naar links kan er overflow zijn, zoals bij elke vermenigvuldiging.</p>
      <p>Schuiven en maskeren samen lossen een probleem op dat je vaak tegenkomt. In één word zitten dikwijls meerdere kleine getallen, elk in een <b>veld</b> van enkele bits. Zo’n veld lees je uit door het eerst naar rechts te schuiven en daarna de rest met een masker te verbergen.</p>
      `);
    tekst(root, `<p>Met een shift en een masker lees je een stuk uit een register. Stel dat in a0 de bits ${perVier(tweeB(0b10101100, 8))} staan en dat je bits 5 tot 2 wil. Eerst schuif je 2 plaatsen naar rechts met <code>srli t0, a0, 2</code>, zodat bit 2 op plaats 0 komt. Dan staat er <code>${perVier(tweeB(0b10101100 >> 2, 8))}</code>, met links nog bits die je niet wil. Die wis je met een masker van vier enen: <code>andi t0, t0, 0b1111</code>. Het resultaat is <code>${tweeB(0b10101100 >> 2 & 15, 4)}</code>, of <b>${0b10101100 >> 2 & 15}</b>.</p>`);
    tekst(root, `<p>Je kan ook één bit veranderen en alle andere laten staan. Bit 3 van a0 zet je aan met een or en een 1 op die plaats: <code>ori a0, a0, 0b1000</code>. Bit 0 zet je uit met een and, met een 0 op die plaats en overal elders een 1. Een rij van enkel enen is −1, en zonder bit 0 wordt dat −2. De instructie is dus <code>andi a0, a0, -2</code>. Dat werkt omdat sign extension de immediate breder maakt.</p>
      <p>Alle getallen stonden tot hier al in registers. In een echt programma moeten ze meestal eerst uit het geheugen komen.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Welke instructie vermenigvuldigt a0 met 8?', juist: 0, uitleg: '8 = 2³, dus schuif 3 plaatsen naar links.', opties: [['slli a0, a0, 3'], ['slli a0, a0, 8', 'Dat is maal 2⁸ = 256.'], ['srli a0, a0, 3', 'Dat is delen door 8.']] },
      { v: 'Welke instructie houdt enkel de laagste byte van t0 over?', juist: 0, uitleg: '0xff heeft enkel enen in de laagste 8 bits.', opties: [['andi t0, t0, 0xff'], ['ori t0, t0, 0xff', 'Dat zet die 8 bits net allemaal op 1.'], ['srli t0, t0, 8', 'Dat gooit de laagste byte weg.']] },
      { v: 't0 is −8. Wat geeft srai t0, t0, 1?', juist: 1, uitleg: 'De tekenbit wordt herhaald, dus −8 / 2 = −4.', opties: [['Een heel groot positief getal', 'Dat geeft srli.'], ['−4'], ['4']] },
    ]);
    kern(root, ['<b>and</b> kiest bits, <b>or</b> zet bits op 1, <b>xor</b> draait bits om.', 'NOT is <code>xori rd, rs, -1</code>.', 'Links schuiven over n plaatsen is <b>maal 2ⁿ</b>. Rechts schuiven is delen door 2ⁿ.', 'Rechts: <b>logical</b> vult aan met 0 (unsigned), <b>arithmetic</b> herhaalt de tekenbit (signed).', 'Een veld uitlezen: eerst schuiven, dan <code>and</code> met een masker.']);
  },
});
