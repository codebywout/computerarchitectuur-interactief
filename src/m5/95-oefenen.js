/* Module 5 · extra oefeningen met uitgewerkte oplossing */
deel(5, 'oefenen', 'Oefeningen met oplossing', {
  lead: 'Of je een processor begrijpt, merk je als je één instructie helemaal kan volgen, of als je kan voorspellen wat er misgaat wanneer een draad stuk is. Daarna teken je hier zelf pipeline-diagrammen en tel je cycli.',
  bron: 'Eigen oefeningen bij module 5',
  bouw(root) {
    const D = 'add x1, x2, x3\nlw  x4, 0(x1)\nsub x5, x4, x1\nand x6, x5, x4', E1 = 'lw   x1, 0(x10)\naddi x1, x1, 1\nsw   x1, 0(x10)\nlw   x2, 4(x10)\naddi x2, x2, 1\nsw   x2, 4(x10)', E2 = 'lw   x1, 0(x10)\nlw   x2, 4(x10)\naddi x1, x1, 1\naddi x2, x2, 1\nsw   x1, 0(x10)\nsw   x2, 4(x10)';
    const L1 = 'lus: lw   x5, 0(x10)\n     add  x6, x6, x5\n     addi x10, x10, 4\n     bne  x10, x11, lus', L2 = 'lus: lw   x5, 0(x10)\n     addi x10, x10, 4\n     add  x6, x6, x5\n     bne  x10, x11, lus';
    const T = { IF: 250, ID: 100, EX: 150, MEM: 250, WB: 100 }, som = Object.values(T).reduce((a, b) => a + b), snel = 1000 * som / (1004 * 250), cpi = f => 1 + .3 * .4 + .15 * .6 * f;
    tekst(root, `<p>Los elke oefening eerst op papier op. Je kan je diagrammen daarna nakijken in de <a href="#sim-pipeline">pipeline-simulator</a>. De opgaven en oplossingen zijn eigen werk van deze site, geen officiële examenvragen.</p>`);
    vragen(root, 'De single-cycle processor', [
      [`In x5 staat 100 en in x6 staat 7. Elk van deze instructies staat op adres 40. Geef per instructie de stuursignalen, de uitkomst van de ALU en de volgende PC. ${code('sub x7, x5, x6\nsw  x6, 8(x5)\nbeq x5, x6, -12')}`,
        `${tabel(['', 'sub', 'sw', 'beq'], [['ALUSrc', 0, 1, 0], ['RegWrite', 1, 0, 0], ['MemWrite', 0, 1, 0], ['Branch', 0, 0, 1], ['ALU', '93', '108', '93'], ['PC', '44', '44', '44']])}<p>De <code>sub</code> zet 93 in x7. De <code>sw</code> berekent het adres 100 + 8, en schrijft daar 7.</p><p>De <code>beq</code> trekt de registers van elkaar af. Het verschil is niet 0, dus isZero is 0 en de branch springt niet. Waren ze gelijk, dan werd de PC 40 − 12 = 28.</p>`],
      ['Door een fout in de chip staat ALUSrc altijd op 1. Welke van onze zeven instructies werken nog? En als MemWrite altijd 1 is?',
        '<p>Met ALUSrc op 1 krijgt de ALU altijd de immediate. Dat is juist voor <code>lw</code> en <code>sw</code>. De vier rekeninstructies en <code>beq</code> hebben rs2 nodig, en rekenen nu met een verkeerd getal.</p><p>Met MemWrite op 1 schrijft elke instructie in het data memory. Enkel <code>sw</code> is dan nog juist. De andere zetten hun register of sprong wel goed, maar overschrijven ook een word op het adres dat uit de ALU komt.</p>'],
      ['Stel dat we een instructie <code>addm rd, rs1, imm(rs2)</code> willen, die een getal uit het geheugen haalt en er rs1 bij telt. Kan ons datapath dat met enkel nieuwe stuursignalen?',
        '<p>Nee. De ALU moet eerst het adres rs2 + imm berekenen. Pas daarna komt de waarde uit het geheugen, en die moet nog opgeteld worden. In één cyclus kan de ALU maar één bewerking doen.</p><p>Er is dus een extra optelschakeling nodig na het data memory, en een extra ingang op de mux voor rd. Ook wordt het langste pad langer, zodat de klok voor alle instructies trager wordt. RISC-V gebruikt hiervoor liever twee instructies, een <code>lw</code> en een <code>add</code>.</p>'],
    ]);
    vragen(root, 'Tijd', [
      [`De onderdelen van een processor duren zo lang. Hoe lang duurt een cyclus zonder en met pipeline? Hoeveel keer zo snel gaan 1000 instructies, als er niemand moet wachten? ${tabel(Object.keys(T), [Object.values(T).map(t => `${t} ps`)])}`,
        `<p>Zonder pipeline moet de klok wachten op een <code>lw</code>, die alle vijf de stappen gebruikt. Dat is ${som} ps. Met een pipeline telt enkel de traagste stage, dus 250 ps.</p><p>Zonder pipeline duren 1000 instructies ${duizend(`${1000 * som}`)} ps. Met een pipeline zijn dat 1004 cycli van 250 ps, of ${duizend(`${1004 * 250}`)} ps. Dat is ${komma(snel, 1)} keer zo snel.</p>`],
      ['Je mag in de vorige pipeline één stage in twee gelijke helften splitsen. Wordt de klok daar sneller van? En als je er twee mag splitsen?',
        '<p>Met één splitsing niet. IF en MEM duren allebei 250 ps, dus blijft er altijd een van de twee over.</p><p>Splits je ze allebei, dan duren die helften 125 ps. EX is dan de traagste, en de klok kan tikken om de 150 ps. Er zijn wel zeven stages, dus kost een foute gok bij een branch meer cycli.</p>'],
    ]);
    vragen(root, 'Hazards', [
      [`Teken het diagram met forwarding. Hoeveel cycli duurt het? En zonder forwarding? ${code(D)}`,
        `${pijpfiguur(D, true, 'De lw krijgt x1 door forwarding, de sub wacht één cyclus op x4 en de and krijgt x5 door forwarding.')}<p>Met forwarding zijn het ${pijpcycli(D, true)} cycli. De <code>sub</code> gebruikt x4 vlak na de load, en moet dus één cyclus wachten. De <code>and</code> wacht mee in IF.</p><p>Zonder forwarding zijn het er ${pijpcycli(D, false)}. Dan wachten de <code>lw</code>, de <code>sub</code> en de <code>and</code> elk twee cycli, tot de vorige instructie in WB zit.</p>`],
      [`Welke waarden hebben ForwardA en ForwardB als de <code>or</code> in EX zit? ${code('add x3, x1, x2\nsub x4, x3, x1\nor  x5, x3, x4')}`,
        '<p>De <code>or</code> leest x3 als rs1 en x4 als rs2. De <code>add</code> is dan al in WB, dus x3 komt uit MEM/WB en ForwardA is 01. De <code>sub</code> zit in MEM, dus x4 komt uit EX/MEM en ForwardB is 10.</p>'],
      [`Moet er hier een waarde doorgegeven worden? ${code('add x0, x1, x2\nadd x3, x0, x4')}`,
        '<p>Nee. x0 is altijd 0, ook al lijkt de eerste instructie er iets naartoe te schrijven. Zou de forwarding unit enkel de nummers vergelijken, dan kreeg de tweede <code>add</code> de som van x1 en x2. Daarom staat in de voorwaarde dat rd niet x0 mag zijn.</p>'],
      [`Hoeveel cycli duurt deze code met forwarding? Verander de volgorde zodat er geen stalls meer zijn. ${code(E1)}`,
        `<p>Elke <code>addi</code> gebruikt de waarde van de load er vlak voor. Dat zijn twee stalls, en samen ${pijpcycli(E1, true)} cycli. Zet je de loads samen, dan staat er telkens een instructie tussen.</p>${code(E2)}<p>Dit duurt ${pijpcycli(E2, true)} cycli. Het mag, want de tweede load leest een ander adres dan de <code>sw</code> waar hij voorbij gaat.</p>`],
      [`Mag de compiler deze twee instructies van plaats wisselen? ${code('sw  x5, 0(x10)\nlw  x6, 0(x11)')}`,
        '<p>Enkel als hij zeker weet dat x10 en x11 verschillende adressen bevatten. Wijzen ze naar dezelfde plaats, dan moet de load de nieuwe waarde lezen, en na het wisselen krijgt hij de oude. Kan de compiler dat niet uitsluiten, dan laat hij de volgorde staan.</p>'],
    ]);
    vragen(root, 'Branches en exceptions', [
      [`Deze lus loopt 100 keer. De pipeline heeft forwarding, beslist een branch in ID en voorspelt altijd ‘springt niet’. Hoeveel cycli duurt de lus? ${code(L1)}`,
        `<p>Tel eerst wat één ronde kost.</p><ul><li>4 cycli voor de 4 instructies.</li><li>1 stall, want de <code>add</code> gebruikt x5 vlak na de load.</li><li>1 stall, want de <code>bne</code> vergelijkt x10 al in ID, en de <code>addi</code> berekent hem net ervoor.</li><li>1 cyclus voor de flush, telkens als de branch springt.</li></ul><p>Dat is 7 cycli per ronde. In de laatste ronde springt de branch niet, dus valt daar 1 cyclus weg. De laatste instructie heeft na haar IF nog 4 cycli nodig.</p><p class="formule">100 × 7 − 1 + 4 = 703 cycli</p>`],
      ['Kan je in die lus de stalls vermijden door de volgorde te veranderen?',
        `<p>Ja. Zet de <code>addi</code> tussen de load en de <code>add</code>.</p>${code(L2)}<p>De <code>add</code> staat nu niet meer vlak na de load, en de <code>bne</code> niet meer vlak na de <code>addi</code>. De load heeft x10 al gelezen voor hij verandert. Een ronde kost nog 5 cycli, samen 100 × 5 − 1 + 4 = 503. De flush blijft over, want de voorspelling is nog altijd fout.</p>`],
      ['In een programma is 30% van de instructies een load, en 40% daarvan geeft een load-use hazard. Verder is 15% een branch, waarvan 60% springt. De processor voorspelt ‘springt niet’ en beslist in ID. Wat is de CPI? En als hij pas in MEM beslist? Andere stalls tellen we niet mee.',
        `<p>Een load-use hazard kost 1 cyclus, en een foute voorspelling in ID ook.</p><p class="formule">CPI = 1 + 0,30 × 0,40 + 0,15 × 0,60 × 1 = ${komma(cpi(1), 2)}</p><p>Valt de beslissing in MEM, dan kost een fout 3 cycli. De CPI is dan 1 + 0,12 + 0,27 = ${komma(cpi(3), 2)}.</p>`],
      [`Een branch springt telkens twee keer en dan één keer niet, dus T, T, N, en zo verder. Hoe vaak is een predictor met 1 bit fout? En een met 2 bits, die begint in ‘zeker T’? ${NIET}`,
        '<p>Met 1 bit voorspelt hij wat de branch de vorige keer deed. De eerste T komt na een N en is fout, de tweede T is juist, en de N is weer fout. Dat is 2 keer op 3.</p><p>Met 2 bits brengt de N hem van ‘zeker T’ naar ‘misschien T’, en de volgende T weer terug. Hij voorspelt dus altijd T, en is enkel bij de N fout. Dat is 1 keer op 3.</p>'],
      [`De <code>lw</code> leest een adres waar geen geheugen is, en dat blijkt in MEM. Welke instructies werken af, welke worden weggegooid, en wat komt er in SEPC? ${code('0x100  add x1, x2, x3\n0x104  lw  x4, 0(x1)\n0x108  sub x5, x6, x7\n0x10C  or  x8, x6, x7\n0x110  sw  x8, 0(x9)')}`,
        '<p>Op dat moment zit de <code>add</code> in WB. Hij is ouder en werkt af. De <code>lw</code> zelf wordt weggegooid, zodat x4 zijn oude waarde houdt. Ook de drie jongere instructies in EX, ID en IF gaan weg.</p><p>In SEPC komt 0x104, het adres van de <code>lw</code>. Daarna haalt de processor de eerste instructie van de exception handler op.</p>'],
    ]);
  },
});
