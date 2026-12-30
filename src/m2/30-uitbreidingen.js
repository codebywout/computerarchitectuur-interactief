/* Module 2 · uitbreidingen, floating point en machine code */
deel(2, 'extensies', 'Uitbreidingen en directives', {
  lead: 'Een RISC-V-chip in een lamp en één in een supercomputer. Moeten die <b>dezelfde instructies</b> kennen?',
  bron: 'Les 2 · slides 2 · boek §2.20',
  bouw(root) {
    tekst(root, `<p>Dat hoeft niet. Elke extra instructie kost plaats op de chip en energie, en een lamp hoeft niet snel met kommagetallen te rekenen. Daarom is RISC-V <b>modulair</b>. Er is een kleine <b>basis</b> die elke processor heeft, en daarbovenop <b>extensions</b> (uitbreidingen) naar keuze. Wat een processor kan, lees je in zijn <b>architecture string</b>. Zo lees je <code>RV64IMFD</code>.</p>
      ${keten([['RV', 'RISC-V'], ['64', 'registers van 64 bits'], ['I', 'gehele getallen: de basis'], ['M F D', 'drie uitbreidingen']])}
      ${tabel(['Letter', 'Staat voor', 'Voegt toe'], [['<b>I</b>', 'integer', 'de basis: alles wat je tot nu zag, in ongeveer 50 instructies'], ['<b>M</b>', 'multiply', 'vermenigvuldigen en delen van gehele getallen'], ['<b>A</b>', 'atomic', 'veilig samenwerken van processoren die hetzelfde geheugen delen, zie <a href="#m2-locks">Synchronisatie</a>'], ['<b>F</b>', 'float', 'kommagetallen van 32 bits (single precision)'], ['<b>D</b>', 'double', 'kommagetallen van 64 bits (double precision)'], ['<b>C</b>', 'compressed', 'korte versies van 16 bits van veelgebruikte instructies. Er komt geen nieuwe functie bij, maar programma’s worden kleiner']])}
      <p>Ook van de basis bestaan er enkele versies, die verschillen in de breedte en het aantal registers. <b>RV32I</b> en <b>RV64I</b> ken je al. <b>RV128I</b> heeft registers van 128 bits. <b>RV32E</b> heeft er maar 16 in plaats van 32, voor heel kleine toestellen. Een andere volledige string is bijvoorbeeld <code>RV32IMF</code>.</p>
      <p>Het lijkt vreemd dat vermenigvuldigen niet in de basis zit. Toch kan het ook in software, met optellen en schuiven, en in hardware vraagt het een grote schakeling. Heeft de processor de M-extensie, zoals in de oefeningen, dan gebruik je deze instructies.</p>
      ${tabel(['Instructie', 'Resultaat', 'Voorbeeld met 17 en 5'], [['<code>mul rd, rs1, rs2</code>', 'het product (laagste helft)', '85'], ['<code>div rd, rs1, rs2</code>', 'het quotiënt', '3'], ['<code>rem rd, rs1, rs2</code>', 'de rest', '2'], ['<code>divu</code>, <code>remu</code>', 'hetzelfde, unsigned', ''], ['<code>mulh</code>, <code>mulhu</code>, <code>mulhsu</code>', 'de <b>hoogste</b> helft van het product', '0']])}
      <p>De hoogste helft heeft een eigen instructie, omdat het product van twee getallen van 64 bits tot 128 bits lang kan zijn. Dat past niet in één register. <code>mul</code> geeft de laagste 64 bits en meldt geen overflow. Zonder M bouw je een product zelf op.</p>`);
    tekst(root, `<p>Zo bereken je 10 · x met enkel basisinstructies, als x in a0 staat. Omdat 10 = 8 + 2, is 10 · x gelijk aan 8 · x + 2 · x. Maal 8 en maal 2 doe je door te schuiven.</p>
      ${code('slli t0, a0, 3    # 8 * x\nslli t1, a0, 1    # 2 * x\nadd  a0, t0, t1   # 10 * x')}`);
    tekst(root, `<p>In de programma’s zag je ook regels die met een punt beginnen. Dat zijn geen instructies, en de processor krijgt ze nooit te zien. Het zijn <b>directives</b>, opdrachten voor de assembler. In de oefeningen gebruik je deze.</p>
      ${tabel(['Directive', 'Betekenis'], [['<code>.text</code>', 'wat volgt, zijn instructies'], ['<code>.data</code>', 'wat volgt, is data die bij de start in het geheugen staat'], ['<code>.dword</code>, <code>.word 1, 2</code>, <code>.half</code>, <code>.byte</code>', 'zet getallen van 8, 4, 2 of 1 bytes klaar'], ['<code>.zero 40</code>', 'reserveer 40 bytes met waarde 0'], ['<code>.string "Hoi"</code>', 'zet tekst klaar, met een byte 0 op het einde'], ['<code>.align 3</code>', 'begin het volgende op een veelvoud van 2³ = 8 bytes'], ['<code>.equ MAX, 10</code>', 'geef de constante 10 de naam MAX'], ['<code>.global naam</code>', 'maak dit label zichtbaar voor andere bestanden, zoals een C-programma dat je functie oproept']])}
      <p>Eén uitbreiding verdient meer uitleg, omdat ze een nieuw soort getallen toevoegt.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Kan een RV32I-processor vermenigvuldigen?', juist: 1, uitleg: 'Zonder M is er geen mul, maar een programma kan het product zelf opbouwen.', opties: [['Ja, met mul', 'mul hoort bij de M-extensie.'], ['Enkel in software: optellen en schuiven'], ['Nee, onmogelijk']] },
      { v: 'Welke instructie controleert of een getal even is, met de M-extensie?', juist: 0, uitleg: 'De rest bij deling door 2 is 0 voor even getallen. Met <code>andi t0, a0, 1</code> kan het ook zonder M.', opties: [['rem, met 2 in een register'], ['div, met 2 in een register', 'Het quotiënt zegt niets over even of oneven.'], ['mulh']] },
      { v: 'Hoeveel bytes reserveer je voor een array van 10 words?', juist: 1, uitleg: '10 · 4 = 40.', opties: [['.zero 10'], ['.zero 40'], ['.zero 320', 'Dat zijn bits. .zero telt bytes.']] },
    ]);
    kern(root, ['RISC-V is <b>modulair</b>: een kleine basis (I) plus uitbreidingen zoals M, A, F, D en C.', 'De <b>architecture string</b>, zoals RV64IM, zegt wat een processor kan.', '<code>mul</code>, <code>div</code> en <code>rem</code> horen bij M.', '<b>Directives</b> beginnen met een punt en zijn bedoeld voor de assembler, niet voor de processor.']);
  },
});

deel(2, 'kommagetallen', 'Kommagetallen', {
  lead: 'Met 32 bits kan je tot 4 miljard tellen. Maar <b>0,5</b> kan je er niet mee schrijven, en de afstand tot de zon in millimeter ook niet.',
  bron: 'Les 4 · slides 2 · boek §3.5',
  bouw(root) {
    tekst(root, `<p>Gehele getallen hebben twee beperkingen. Tussen 0 en 1 is er niets, en het bereik houdt ergens op. Je zou dat in software kunnen oplossen, bijvoorbeeld met een teller en een noemer, maar dat is traag. Daarom kent de hardware een eigen voorstelling. Ze steunt op twee ideeën die je van op school kent.</p>
      <p>Het eerste zijn cijfers na de komma. In 2,37 staat de 3 voor drie tienden en de 7 voor zeven honderdsten, telkens tien keer minder. Binair is elke plaats twee keer minder waard, dus na de komma komen ½, ¼, ⅛ enzovoort.</p>`);
    const d = demo(root, 'Bits voor en na de komma', '<p>Klik op de bits. De komma staat tussen de vierde en de vijfde bit.</p>'), toon = vulvak(d);
    bitveld(d, 8, 0b01011100, v => { const N = ['8', '4', '2', '1', '½', '¼', '⅛', '¹⁄₁₆'], b = tweeB(v, 8); toon(`<p><code>${b.slice(0, 4)},${b.slice(4)}</code> = ${N.filter((_, i) => b[i] === '1').join(' + ') || 0} = <b>${komma(v / 16, 4)}</b></p>`); }, { kop: i => i > 3 ? 2 ** (i - 4) : ['¹⁄₁₆', '⅛', '¼', '½'][i], klasse: i => i > 3 ? 's-exp' : 's-frac' });
    tekst(root, `<p>Staat de komma altijd op dezelfde plaats, dan heet dat <b>fixed point</b>. Je kan nu 0,5 schrijven, maar het grootste getal is gezakt tot 15,9375. Wat je achter de komma wint, verlies je ervoor. Bovendien komt niet elk decimaal getal binair mooi uit.</p>`);
    tekst(root, `<p>Een getal na de komma zet je om door telkens met 2 te vermenigvuldigen. Het cijfer voor de komma is dan de volgende bit. Voor 0,625 krijg je eerst <b>1</b>,25, dus de eerste bit is 1. Met de rest, 0,25, krijg je <b>0</b>,5. De rest 0,5 geeft <b>1</b>,0, en dan blijft er niets over. Dus is 0,625 binair 0,101, of ½ + ⅛.</p>`);
    tekst(root, `<p>Probeer op dezelfde manier 0,1. Je krijgt 0,2, 0,4, 0,8, 1,6, 1,2 en weer 0,4, en vanaf daar herhaalt alles zich. <b>0,1 heeft binair oneindig veel cijfers</b>, zoals ⅓ in het decimale stelsel. Een computer moet het dus afronden.</p>
      <p>Het tweede idee lost het probleem van het bereik op. De afstand tot de zon schrijf je als 1,5 · 10¹⁴ mm. Je noteert enkel de belangrijke cijfers, en apart hoe ver de komma opschuift. Binair doe je hetzelfde met een macht van 2.</p>
      <p class="formule">waarde = (−1)<sup>s</sup> · M · 2<sup>E</sup></p>
      ${tabel(['Deel', 'Naam', 'Betekenis', 'In −1,01 · 2³'], [['<b>s</b>', 'teken', '0 is positief, 1 is negatief', '1'], ['<b>M</b>', 'significand', 'de cijfers van het getal', '1,01 (dat is 1,25)'], ['<b>E</b>', 'exponent', 'hoe ver de komma opschuift', '3']])}
      <p>Het voorbeeld in de laatste kolom is dus −1,25 · 8 = −10. De komma staat hier niet op een vaste plaats, en daarom heten zulke getallen <b>floating point</b>. Zo kan je wel één getal op meerdere manieren schrijven, zoals 1,5 · 10¹⁴ en 15 · 10¹³. Daarom spreekt men af dat er precies één cijfer voor de komma staat, en dat dat cijfer niet 0 is. Zo’n getal heet <b>normalized</b>. Binair kan dat cijfer enkel een 1 zijn, dus een genormaliseerd getal begint altijd met ‘1,’. Straks levert dat een gratis bit op.</p>`);
    tekst(root, `<p>Neem 13,25. Binair is 13 gelijk aan 1101 en 0,25 aan 0,01, samen 1101,01. Schuif de komma 3 plaatsen naar links, tot 1,10101. Daardoor is het getal 2³ keer kleiner geworden, en dat herstel je met de exponent E = 3. Je krijgt 13,25 = <b>1,10101 · 2³</b>.</p>`);
    tekst(root, `<p>De bits die je hebt, moet je verdelen over M en E. Meer bits voor de significand geven meer juiste cijfers, de <b>precisie</b>. Meer bits voor de exponent laten grotere en kleinere getallen toe, het <b>bereik</b>. Welke verdeling men gekozen heeft, zie je in het volgende deel.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Welk getal is 10,10 binair?', juist: 1, uitleg: '2 + ½ = 2,5.', opties: [['10,1'], ['2,5'], ['2,1', 'De eerste plaats na de komma is ½ waard, niet 0,1.']] },
      { v: 'Hoe normaliseer je 0,0011 binair?', juist: 2, uitleg: 'De komma gaat 3 plaatsen naar rechts, dus de exponent is −3.', opties: [['1,1 · 2³', 'Dat is 12, veel groter dan het begin.'], ['0,11 · 2⁻²', 'Er moet een 1 voor de komma staan.'], ['1,1 · 2⁻³']] },
    ]);
    kern(root, ['Na de binaire komma zijn de plaatsen ½, ¼, ⅛, … waard.', 'Sommige getallen, zoals 0,1, hebben binair oneindig veel cijfers. Die moet je afronden.', '<b>Floating point</b>: (−1)<sup>s</sup> · M · 2<sup>E</sup>, met teken, significand en exponent.', '<b>Normalized</b>: precies één 1 voor de komma.', 'Meer bits voor M geeft precisie, meer bits voor E geeft bereik.']);
  },
});

/* Getallenlijn met alle positieve waarden van het formaat 1-4-3 tot max */
function floatlijn(max, t) {
  const A = []; for (let v = 0; v < 120; v++) { const e = v >> 3, f = v & 7, w = e ? (1 + f / 8) * 2 ** (e - 7) : f / 8 * 2 ** -6; if (w <= max) A.push([w, e]); }
  const X = w => 20 + w / max * 600;
  return `<div class="schuif"><svg class="beeld floatlijn" style="max-width:700px;--min:560px" viewBox="0 0 640 74" role="img" aria-label="Alle voorstelbare getallen van 0 tot ${komma(max)}"><path class="aslijn" d="M20 44H620"/>${A.map(([w, e]) => `<path class="${e ? 'n' : 'd'}" d="M${X(w).toFixed(1)} 20V44"/>`).join('')}${t.map(([w, l]) => `<text class="as" x="${X(w)}" y="60">${l}</text>`).join('')}</svg></div>`;
}

deel(2, 'floats', 'Floating point in bits', {
  lead: 'De bits <code>0x40490FDB</code> zijn de beste benadering van <b>π</b> in 32 bits. Hoe lees je dat?',
  bron: 'Les 4 · slides 2 · boek §3.5',
  bouw(root) {
    tekst(root, `<p>Nu moeten s, M en E nog in bits. Bijna alle computers sinds 1980 doen dat volgens dezelfde standaard, <b>IEEE 754</b>. Zo geeft hetzelfde programma overal hetzelfde resultaat. Een getal wordt verdeeld in drie velden, <b>s</b>, <b>exp</b> en <b>frac</b>.</p>
      ${tabel(['Formaat', 's', 'exp', 'frac', 'Totaal'], [['<b>single precision</b> (<code>float</code> in C)', 1, 8, 23, 32], ['<b>double precision</b> (<code>double</code> in C)', 1, 11, 52, 64], ['<b>mini</b>: het oefenformaat uit de les', 1, 4, 3, 8]])}
      <p>Het veld s is gewoon het teken, maar exp is niet zomaar E en frac niet zomaar M. De exponent moet ook negatief kunnen zijn, en toch gebruikt men daarvoor geen two’s complement. Men telt bij E een vast getal op, de <b>bias</b>, zodat het resultaat nooit negatief is. Dat resultaat komt in exp. Met k bits voor exp geldt het volgende.</p>
      <p class="formule">E = exp − bias &nbsp;&nbsp;met&nbsp;&nbsp; bias = 2<sup>k−1</sup> − 1</p>
      <p>Voor het miniformaat is de bias dus 7, voor single 127 en voor double 1023. Zo heeft een groter getal ook een groter patroon in exp. Omdat exp vóór frac staat, kan je positieve floats vergelijken alsof het gehele getallen zijn.</p>
      <p>Ook M wordt slim bewaard. Een genormaliseerd getal begint altijd met ‘1,’, dus die 1 hoef je niet op te slaan. In frac staat enkel wat na de komma komt, en M is dan 1,frac. Zo telt de significand van single precision 24 bits, hoewel frac er maar 23 heeft. Deze regels gelden voor de <b>normalized</b> getallen. Dat zijn alle patronen waarbij exp niet uit enkel nullen of enkel enen bestaat.</p>`);
    tekst(root, `<p>Lees zo de bits 0 1001 010 in een miniformaat met bias 7. De tekenbit is 0, dus het getal is positief. In exp staat 1001, of 9, en dus is E = 9 − 7 = 2. In frac staat 010, zodat M = 1,010 = 1,25. De waarde is 1,25 · 2² = <b>5</b>.</p>`);
    const d = demo(root, 'Een getal in het miniformaat', '<p>Klik op de bits, of kies een voorbeeld.</p>'), uit = document.createElement('div');
    const lees = v => {
      const s = v >> 7, e = v >> 3 & 15, f = v & 7, t = s ? '−' : '+', fb = tweeB(f, 3);
      if (e === 15) return ['speciaal', '–', '–', f ? 'NaN' : `${t}∞`];
      const n = e > 0, E = n ? e - 7 : -6, M = (n ? 1 : 0) + f / 8; return [n ? 'normalized' : 'denormalized', n ? `${e} − 7 = ${komma(E)}` : `1 − 7 = −6`, `${n ? 1 : 0},${fb} = ${komma(M)}`, `${s ? '−' : ''}${komma(M)} · 2<sup>${komma(E)}</sup> = <b>${s && !e && !f ? '−0' : komma((s ? -1 : 1) * M * 2 ** E, 9)}</b>`];
    };
    const b = bitveld(d, 8, 0b01001010, v => { const [soort, E, M, w] = lees(v); uit.innerHTML = tabel(null, [['Soort', soort], ['E', E], ['M', M], ['Waarde', w]]); }, { klasse: i => i === 7 ? 's-teken' : i > 2 ? 's-exp' : 's-frac', kop: i => i === 7 ? 's' : i > 2 ? 'exp' : 'frac' });
    d.append(uit);
    const r = add(d, `<div class="rij" style="margin-top:12px">${[['1', 0b00111000], ['Grootste', 0b01110111], ['Kleinste normalized', 0b00001000], ['Grootste denormalized', 0b00000111], ['Kleinste boven 0', 1], ['0', 0], ['∞', 0b01111000], ['NaN', 0b01111100]].map(([t, v]) => `<button type="button" data-v="${v}">${t}</button>`).join('')}</div>`);
    r.addEventListener('click', e => { const k = e.target.closest('button'); if (k) b.zet(+k.dataset.v); });
    tekst(root, `<p>Begint elk getal met ‘1,’, dan kan je 0 niet schrijven. Daarom heeft exp met enkel nullen een andere betekenis. Het gaat dan om de <b>denormalized</b> getallen, met M = 0,frac en E = 1 − bias. Staat alles op nul, dan is het getal 0, hetzelfde patroon als het gehele getal 0. Dat E hier <b>1</b> − bias is en niet 0 − bias, zie je aan de overgang in het miniformaat.</p>
      ${tabel(['Bits en soort', 'Berekening', 'Waarde'], [6, 7, 8, 9].map(v => { const e = v >> 3, f = v & 7; return [`<code>0 ${tweeB(e, 4)} ${tweeB(f, 3)}</code><br><span class="zacht">${e ? 'normalized' : 'denormalized'}</span>`, `${e ? 1 : 0},${tweeB(f, 3)} · 2${hoog('−6')}`, `<b>${v}/512</b>`]; }))}
      <p>De waarden lopen mooi door: 6, 7, 8 en 9 gedeeld door 512, omdat beide soorten dezelfde exponent −6 gebruiken. Met 0 − bias zou er een sprong zijn.</p>
      <p>Ook exp met enkel enen is apart. Is frac dan 0, dan betekent het <b>oneindig</b> (+∞ of −∞), bijvoorbeeld als resultaat van 1/0. In alle andere gevallen is het <b>NaN</b>, ‘not a number’, zoals bij 0/0 of ∞ − ∞. Er zijn dus meerdere patronen voor NaN. Voor het miniformaat geeft dat deze grenzen.</p>
      ${tabel(['Getal', 's exp frac', 'Waarde'], [['kleinste denormalized boven 0', '<code>0 0000 001</code>', '1/512 = 2<sup>−9</sup>'], ['grootste denormalized', '<code>0 0000 111</code>', '7/512'], ['kleinste normalized', '<code>0 0001 000</code>', '8/512 = 2<sup>−6</sup>'], ['grootste normalized', '<code>0 1110 111</code>', '1,875 · 2⁷ = 240'], ['oneindig', '<code>0 1111 000</code>', '+∞']])}
      <p>Tussen die grenzen kan je lang niet elk getal voorstellen. Op de getallenlijn hieronder zie je welke wel.</p>`);
    const g = demo(root, 'Alle positieve getallen van het miniformaat', '<p>Elk streepje is een getal dat precies kan. Daartussen moet je afronden.</p>');
    wissel(g, 'Bekijk', [['8', '0 tot 8'], ['0.0625', 'heel dicht bij 0']], '8', (u, k) => { u.innerHTML = k === '8' ? `${floatlijn(8, [0, 1, 2, 4, 8].map(q => [q, q]))}<p>Bij elke macht van 2 wordt de afstand tussen twee buren <b>dubbel zo groot</b>. Kleine getallen zijn dus nauwkeuriger dan grote.</p>` : `${floatlijn(1 / 16, [[0, '0'], [1 / 64, '1/64'], [1 / 32, '1/32'], [1 / 16, '1/16']])}<p>De groene streepjes zijn denormalized. Ze vullen het gat tussen 0 en 1/64 met gelijke stapjes.</p>`; });
    tekst(root, `<p>Nu kan je de vraag van het begin beantwoorden: welk getal is <code>0x40490FDB</code> in single precision? Knip de bits in stukken van 1, 8 en 23: <code>0 ${tweeB(0x40490FDB, 32).slice(1, 9)} ${tweeB(0x40490FDB, 32).slice(9)}</code>. In exp staat 128, dus E = 128 − 127 = 1. Tel je alle bits van frac op, dan is M ongeveer ${komma(Math.fround(Math.PI) / 2, 7)}. De waarde is dus M · 2, ongeveer <b>${komma(Math.fround(Math.PI), 7)}</b>. De echte π is 3,14159265…, dus vanaf het zevende cijfer na de komma wijkt het af.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Wat is 0 1000 100 in het miniformaat?', juist: 0, uitleg: 'E = 8 − 7 = 1 en M = 1,100 = 1,5. Dus 1,5 · 2 = 3.', opties: [['3'], ['1', 'Je vergat de verborgen 1.'], ['1,5', 'Je vergat de exponent.']] },
      { v: 'Een single heeft exp = 0111 1110. Wat is E?', juist: 1, uitleg: '126 − 127 = −1.', opties: [['126', 'Je moet de bias nog aftrekken.'], ['−1'], ['1']] },
      { v: 'Waarom slaat men de 1 voor de komma niet op?', juist: 1, uitleg: 'Bij normalized getallen is ze altijd 1. Zo win je een bit precisie.', opties: [['Ze is te groot voor frac'], ['Ze is altijd 1'], ['Ze zit in exp']] },
    ]);
    kern(root, ['Drie velden: <b>s</b>, <b>exp</b> en <b>frac</b>. Single is 1 + 8 + 23, double is 1 + 11 + 52.', '<b>Normalized</b>: E = exp − bias, M = 1,frac. Bias = 2<sup>k−1</sup> − 1: 127 bij single, 1023 bij double.', '<b>Denormalized</b> (exp = 0): E = 1 − bias, M = 0,frac. Voor 0 en getallen dicht bij 0.', 'exp vol enen: frac 0 is ∞, anders NaN.', 'De afstand tussen twee floats verdubbelt bij elke macht van 2.']);
  },
});

deel(2, 'floatriscv', 'Omzetten en rekenen met floats', {
  lead: 'Tel in Python 0,1 en 0,2 op. Het antwoord is <b>0,30000000000000004</b>. Dat is geen bug.',
  bron: 'Les 4 · slides 2 · boek §3.5',
  bouw(root) {
    const F = v => { const q = new DataView(new ArrayBuffer(4)); q.setFloat32(0, v); return q.getUint32(0); }, B = v => { const b = tweeB(F(v), 32); return `${b[0]} ${b.slice(1, 9)} ${b.slice(9)}`; };
    tekst(root, `<p>Waar die 4 achteraan vandaan komt, begrijp je als je zelf een getal omzet. Van een getal naar bits zet je altijd dezelfde stappen.</p>`);
    tekst(root, `<p>Neem −6,5. Het getal is negatief, dus s = 1, en je werkt verder met 6,5. Binair is dat 110,1, want 6 is 110 en 0,5 is 0,1. Genormaliseerd wordt het 1,101 · 2², dus E = 2. In exp komt 2 + 127 = 129, of 1000 0001. In frac komt wat na de komma staat: 101 en dan twintig nullen. Samen geeft dat <code>${B(-6.5)}</code>, of <code>${Riscv.hex(F(-6.5)).toUpperCase().replace('X', 'x')}</code>.</p>`);
    tekst(root, `<p>In de andere richting volg je dezelfde weg terug.</p>`);
    tekst(root, `<p>Neem <code>0x41480000</code>. Gesplitst in 1, 8 en 23 bits is dat <code>${B(12.5)}</code>. De tekenbit is 0, dus het getal is positief. In exp staat 1000 0010, of 130, en dus is E = 3. De significand is M = 1,1001 = 1,5625. De waarde is 1,5625 · 8 = <b>12,5</b>.</p>`);
    const d = demo(root, 'Bekijk elk getal als single', '<p>Typ een kommagetal. Probeer 0,1 en 16777217.</p><div class="velder"><label class="lang">Getal<input type="text" value="0,1" inputmode="decimal" autocomplete="off" spellcheck="false" style="max-width:240px"></label></div>'), toon = vulvak(d), inp = $('input', d);
    const vers = () => {
      const t = inp.value.trim().replace(',', '.').replace('−', '-'), v = Number(t); if (!t || !Number.isFinite(v)) return toon('<div class="bericht laat">Typ een getal, bijvoorbeeld 0,1 of −12,75.</div>');
      const f = Math.fround(v), w = F(v), e = w >>> 23 & 255, X = q => Number.isFinite(q) ? (Math.abs(q) >= 1e15 || q && Math.abs(q) < 1e-6 ? q.toExponential(8) : `${+q.toPrecision(17)}`).replace('.', ',').replace(/-/g, '−') : `${q < 0 ? '−' : ''}∞`;
      toon(tabel(null, [['s · exp · frac', `<code>${B(v)}</code>`], ['Hexadecimaal', `<code>${Riscv.hex(w)}</code>`], ['E', e === 255 ? 'speciaal' : e ? `${e} − 127 = ${komma(e - 127)}` : '1 − 127 = −126'], ['Bewaarde waarde', `<b>${X(f)}</b>`], ['', !Number.isFinite(f) ? '<span class="nee">overflow: te groot voor single</span>' : v && !f ? '<span class="nee">underflow: te klein, het wordt 0</span>' : f === v ? '<span class="ja">dit getal past precies</span>' : '<span class="nee">afgerond</span>']]));
    };
    inp.addEventListener('input', vers); vers();
    tekst(root, `<p>Het getal 16 777 217 is 2²⁴ + 1. De significand van single heeft maar 24 bits, dus valt de laatste 1 weg. Een float kan dus <b>niet</b> elk geheel getal van 32 bits voorstellen. Hoe ver de twee formaten reiken, zie je hier.</p>
      ${tabel(['', 'Single', 'Double'], [['Kleinste normalized getal', '≈ 1,2 · 10⁻³⁸', '≈ 2,2 · 10⁻³⁰⁸'], ['Grootste getal', '≈ 3,4 · 10³⁸', '≈ 1,8 · 10³⁰⁸'], ['Juiste decimale cijfers', 'ongeveer 7', 'ongeveer 16']])}
      <p>Bij het rekenen kunnen drie dingen misgaan. Bij <b>overflow</b> is de exponent te groot en wordt het resultaat oneindig. Bij <b>underflow</b> is het getal niet 0, maar te klein om voor te stellen, en wordt het toch 0. In de les wordt de kleinste float, ongeveer 1,4 · 10⁻⁴⁵, door 2 gedeeld, en dat geeft 0. Ten slotte is er bijna altijd <b>afronding</b>, omdat een resultaat tussen twee voorstelbare getallen valt. Test daarom niet zomaar of twee floats gelijk zijn.</p>
      <p>RISC-V stopt het programma in geen van deze gevallen. Het noteert enkel in een statusregister (<code>fcsr</code>) wat er gebeurd is. Programma’s schrijven die daar goed mee omgaan, is een vak apart en komt in andere cursussen aan bod.</p>
      <p>Om met floats te rekenen voegen de extensies F en D <b>32 aparte registers</b> toe, <code>f0</code> tot <code>f31</code>. Elk bevat een single of een double. Er komen ook eigen instructies bij, waarin <code>.s</code> single en <code>.d</code> double betekent.</p>
      ${tabel(['Soort', 'Instructies', 'Let op'], [['Rekenen', '<code>fadd.s</code>, <code>fsub.s</code>, <code>fmul.s</code>, <code>fdiv.s</code>, <code>fsqrt.s</code>', 'enkel met f-registers'], ['Vergelijken', '<code>feq.s</code>, <code>flt.s</code>, <code>fle.s</code>', 'het antwoord (0 of 1) komt in een <b>gewoon</b> register, zodat je er met beq of bne op kan springen'], ['Load en store', '<code>flw</code>, <code>fsw</code> (single), <code>fld</code>, <code>fsd</code> (double)', 'het adres staat in een <b>gewoon</b> register']])}
      <p>Met de directive <code>.float</code> zet je een kommagetal in het geheugen. Zo tel je er twee op, met in a0 het adres van het eerste.</p>
      ${code('flw    f0, 0(a0)      # eerste getal\nflw    f1, 4(a0)      # tweede getal, 4 bytes verder\nfadd.s f2, f0, f1     # f2 = f0 + f1\nfsw    f2, 8(a0)      # bewaar de som')}
      <p>De simulator op deze site kent geen floating point, de ontwikkelomgeving van het vak wel. Hoe de hardware floats optelt en vermenigvuldigt, hoort niet bij de leerstof.</p>
      <p>Je weet nu hoe data in bits staat. Rest nog de vraag hoe de instructies zelf in bits staan.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Wat zijn de bits van 1,0 in single precision?', juist: 1, uitleg: '1,0 = 1,0 · 2⁰. Dus exp = 0 + 127 = 0111 1111 en frac = 0.', opties: [['0 00000001 000…0'], ['0 01111111 000…0'], ['0 01111111 100…0', 'Dat is 1,5. De 1 voor de komma sla je niet op.']] },
      { v: 'In welk register komt het resultaat van flt.s?', juist: 0, uitleg: 'Het is 0 of 1, een gewoon geheel getal. Zo kan een branch het gebruiken.', opties: [['In een gewoon register, zoals t0'], ['In een f-register'], ['In de PC']] },
      { v: 'Wanneer kies je double in plaats van single?', juist: 1, uitleg: 'Double heeft vooral een veel langere significand.', opties: [['Als je programma sneller moet zijn'], ['Als je meer juiste cijfers of een groter bereik nodig hebt'], ['Als je gehele getallen wil bewaren']] },
    ]);
    kern(root, ['Getal → bits: <b>teken, binair, normaliseer, exp = E + bias, frac</b>.', 'Bits → getal: splits 1 – 8 – 23, trek 127 af, zet ‘1,’ voor frac.', 'Rekenen met floats kan <b>overflow</b> (∞), <b>underflow</b> (0) en <b>afrondingsfouten</b> geven, zonder dat het programma stopt.', 'F en D voegen registers <b>f0–f31</b> toe. <code>.s</code> is single, <code>.d</code> is double.']);
  },
});

deel(2, 'machinecode', 'Instructies als bits', {
  lead: 'De processor leest geen tekst. Hoe wordt <code>add x9, x20, x21</code> een rij van <b>32 bits</b>?',
  bron: 'Les 4 · slides 2 · boek §2.5',
  bouw(root) {
    const w = (n, o) => Riscv.codeer({ naam: n, ...o }), H = v => `<code>${Riscv.hex(v)}</code>`;
    tekst(root, `<p>Tot nu schreef je instructies als tekst. De processor kan enkel bits lezen, dus ook een instructie moet een rij bits worden, de <b>machine code</b>. Neem <code>add x9, x20, x21</code>. Om die uit te voeren, moet de processor vier dingen weten: dat het een optelling is, dat de bronnen de registers 20 en 21 zijn en dat de bestemming register 9 is. Schrijf elk daarvan als een getal en zet de getallen naast elkaar.</p>${velden('R', w('add', { rd: 9, rs1: 20, rs2: 21 }))}
      <p>Elk stuk heet een <b>veld</b>, en de indeling in velden het <b>instruction format</b>. <b>rd</b>, <b>rs1</b> en <b>rs2</b> zijn registernummers. Elk kost 5 bits, omdat er 2⁵ = 32 registers zijn. De <b>opcode</b> (operation code) zegt om welk soort instructie het gaat, en dus ook hoe de rest is ingedeeld. <b>funct3</b> en <b>funct7</b> kiezen de precieze bewerking. Zo verschillen add en sub enkel in funct7. Schrijf je <code>a0</code>, dan moet je hier wel weten dat dat x10 is.</p>
      <p>Zo’n indeling kiezen is minder eenvoudig dan het lijkt, omdat drie wensen botsen. Regelmaat houdt de hardware eenvoudig (<i>simplicity favors regularity</i>), dus liefst zijn alle instructies even lang en op dezelfde manier ingedeeld. Kleiner is ook sneller (<i>smaller is faster</i>). Je wil dus korte instructies en niet te veel registers, want bij 128 registers kost elk nummer 7 bits. En een goed ontwerp sluit compromissen (<i>good design demands good compromises</i>).</p>
      <p>RISC-V maakt alle instructies <b>32 bits</b> lang, op de C-extensie na, die we niet bestuderen. Eén indeling voor alles volstaat niet. Een <code>addi</code> heeft geen rs2 nodig, maar wel een constante, en in de 5 bits van rs2 passen enkel getallen tot 31. Daarom zijn er enkele formaten, vier of zes naargelang hoe je telt, die zo veel mogelijk op elkaar lijken. Het <b>R-type</b> zag je al, voor rekenen met drie registers. Het <b>I-type</b> dient voor rekenen met een constante en voor loads.</p>${velden('I')}
      <p>Hier hebben rs2 en funct7 plaatsgemaakt voor een immediate van <b>12 bits</b>, en daarom gaat die van −2048 tot 2047. De prijs is dat er om instructies te onderscheiden maar 10 bits overblijven (opcode en funct3) in plaats van 17. Van dit type kunnen er dus veel minder instructies zijn. Voor stores dient het <b>S-type</b>.</p>${velden('S')}
      <p>Een store heeft twee bronnen, het adres en de data, en geen bestemming. Er is dus geen rd, en de immediate is in twee stukken geknipt. Eenvoudiger was geweest om de data op de plaats van rd te zetten. Dan zag een store eruit als een load, en sommige oudere ISA’s deden dat ook.</p>
      <p>RISC-V doet dat niet, omdat rs1 en rs2 nu in elk formaat op <b>dezelfde plaats</b> staan. De hardware kan de registers dan al beginnen te lezen <b>voor ze weet welke instructie het is</b>. Dat wint tijd bij elke instructie. De twee stukken van de immediate weer samenvoegen kost niets, want dat zijn enkel draden die anders lopen. In module 5 bouw je die hardware.</p>`);
    tekst(root, `<p>Zet als voorbeeld <code>sub x5, x6, x7</code> om, met opcode 0110011, funct3 000 en funct7 0100000. Het is een R-type met drie registers: rd = 5 = 00101, rs1 = 6 = 00110 en rs2 = 7 = 00111. In de juiste volgorde geeft dat deze velden.</p>
      ${velden('R', w('sub', { rd: 5, rs1: 6, rs2: 7 }))}
      <p>Hexadecimaal is dat ${H(w('sub', { rd: 5, rs1: 6, rs2: 7 }))}.</p>`);
    tekst(root, `<p>Bij <code>sw x9, 120(x10)</code>, met opcode 0100011 en funct3 010, heb je een S-type. De data zit in x9, dus rs2 = 01001. Het adres zit in x10, dus rs1 = 01010. De immediate 120 is in 12 bits <code>${tweeB(120, 12)}</code>. Die knip je in de hoogste 7 bits, <code>${tweeB(120, 12).slice(0, 7)}</code>, en de laagste 5 bits, <code>${tweeB(120, 12).slice(7)}</code>.</p>
      ${velden('S', w('sw', { rs1: 10, rs2: 9, imm: 120 }))}
      <p>Als word is dat ${H(w('sw', { rs1: 10, rs2: 9, imm: 120 }))}.</p>`);
    const d = demo(root, 'Zet een instructie om', '<p>Typ een instructie, of kies een voorbeeld. <code>lui</code>, <code>jal</code> en de formaten B, U en J leer je in het volgende deel.</p><div class="velder"><label class="lang">Instructie<input type="text" value="lw t0, 8(a0)" spellcheck="false" autocapitalize="off" autocomplete="off"></label></div>');
    const r = add(d, `<div class="rij" style="margin-bottom:12px">${['add x9, x20, x21', 'addi a0, a0, -1', 'sw t0, 12(sp)', 'beq a0, zero, 12', 'lui t0, 0x12345', 'jal ra, 2048'].map(t => `<button type="button">${t}</button>`).join('')}</div>`), uit = add(d, '<div style="min-height:150px" aria-live="polite"></div>'), veld = $('input', d);
    const vers = () => {
      try {
        const m = veld.value.trim().match(/^(b\w+|jal)\s+(.*),\s*(-?\d+)$/), p = m && Riscv.I[m[1]] ? null : Riscv.assembleer(veld.value).instr[0];
        let i = p; if (m && !p) { const a = m[2].split(','); const imm = +m[3]; if (imm % 2) throw new Error('Een sprong kan enkel naar een even afstand.'); if (Math.abs(imm) > (m[1] === 'jal' ? 1048574 : 4094)) throw new Error('Die afstand past niet in de immediate.'); i = m[1] === 'jal' ? { naam: 'jal', fmt: 'J', rd: Riscv.reg(a[0]), imm } : { naam: m[1], fmt: 'B', rs1: Riscv.reg(a[0]), rs2: Riscv.reg(a[1]), imm }; i.woord = Riscv.codeer(i); }
        if (!i) throw new Error('Typ een instructie.'); if (!VELDEN[i.fmt]) throw new Error('Deze instructie heeft geen velden om te tonen.');
        uit.innerHTML = `${velden(i.fmt, i.woord)}<p><b>${i.fmt}-type.</b> Als word: <code>${Riscv.hex(i.woord)}</code>. ${i.imm !== undefined ? `De immediate is ${Riscv.getal(i.imm)}${i.fmt === 'B' || i.fmt === 'J' ? '. Bit 0 is altijd 0 en staat dus niet in de instructie' : ''}.` : ''}</p>`;
      } catch (e) { uit.innerHTML = `<div class="bericht laat">${e.message}</div>`; }
    };
    veld.addEventListener('input', vers); r.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { veld.value = b.textContent; vers(); } }); vers();
    tekst(root, `<p>Je moet ook de andere richting kunnen, van bits naar assembly. Begin altijd bij de opcode, de laagste 7 bits. Die zegt welk formaat het is, en dus hoe je de rest moet knippen. De codes hoef je niet van buiten te leren.</p>
      ${tabel(['Opcode', 'Formaat', 'Instructies'], [['0110011', 'R', 'add, sub, and, or, xor, sll, srl, sra, slt'], ['0010011', 'I', 'addi, andi, ori, xori, slli, srli, srai, slti'], ['0000011', 'I', 'loads'], ['0100011', 'S', 'stores'], ['1100011', 'B', 'beq, bne, blt, bge'], ['1101111', 'J', 'jal'], ['1100111', 'I', 'jalr'], ['0110111', 'U', 'lui']].map(r => [`<code>${r[0]}</code>`, ...r.slice(1)]))}
      `);
    tekst(root, `<p>Je kan ook de andere kant op. Het boek neemt als voorbeeld het word <code>0x00578833</code>, binair <code>${perVier(tweeB(0x00578833, 32))}</code>. De laagste 7 bits zijn de opcode 0110011, en dus is het een R-type. Knip de bits volgens dat formaat.</p>
      ${velden('R', 0x00578833)}
      <p>funct7 en funct3 zijn 0, dus de bewerking is <code>add</code>. Verder is rd = 16, rs1 = 15 en rs2 = 5. De instructie is <b>add x16, x15, x5</b>.</p>
      <p>Eén soort waarde past niet in zulke velden, namelijk een groot getal.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Waarom heeft een store geen rd-veld?', juist: 0, uitleg: 'Een store schrijft naar het geheugen, niet naar een register.', opties: [['Een store verandert geen register'], ['Er is geen plaats voor'], ['rd staat in funct3']] },
      { v: 'Stel dat RISC-V 128 registers had. Hoeveel bits kost add dan extra?', juist: 2, uitleg: '2⁷ = 128, dus 7 bits per register in plaats van 5. Drie registers: 3 · 2 = 6 bits extra.', opties: [['2', 'Dat is per register.'], ['3'], ['6'], ['96']] },
      { v: 'De velden zijn funct7 = 32, rs2 = 9, rs1 = 10, funct3 = 0, rd = 11, opcode = 51. Welke instructie is dit?', juist: 1, uitleg: 'funct7 = 32 = 0100000 is sub. De volgorde is rd, rs1, rs2.', opties: [['add x11, x10, x9', 'Dan is funct7 0.'], ['sub x11, x10, x9'], ['sub x11, x9, x10', 'rs1 is 10 en rs2 is 9.']] },
    ]);
    kern(root, ['Elke instructie is <b>32 bits</b>, verdeeld in velden volgens een <b>instruction format</b>.', '<b>R</b>: drie registers. <b>I</b>: constante van 12 bits, en loads. <b>S</b>: stores.', 'rs1, rs2 en rd staan altijd op dezelfde plaats, zodat de hardware de registers meteen kan lezen.', 'Terug lezen: begin bij de <b>opcode</b>, de laagste 7 bits.']);
  },
});

deel(2, 'sprongen', 'Grote constanten en verre sprongen', {
  lead: 'Een instructie is 32 bits. Hoe krijg je dan een <b>constante van 32 bits</b> in een register?',
  bron: 'Les 4 · slides 2 · boek §2.10 en §2.20',
  bouw(root) {
    tekst(root, `<p>De immediate van addi heeft maar 12 bits, en een register heeft er minstens 32. Eén instructie van 32 bits volstaat niet, want er moeten ook nog een opcode en een registernummer in. Daarom gebeurt het in twee keer. <code>lui rd, imm</code> (load upper immediate) zet een getal van 20 bits in de <b>hoogste</b> 20 bits van een word en maakt de laagste 12 bits 0. Daarna vult <code>addi</code> die laatste 12 in. Ook lui heeft een eigen formaat, het <b>U-type</b>, met veel plaats voor de constante.</p>${velden('U')}
      ${naast('li t0, 0x12345678', 'lui  t0, 0x12345\naddi t0, t0, 0x678', 'Jij schrijft', 'De assembler maakt')}
      <p>Vijf hexadecimale cijfers zijn 20 bits en drie cijfers zijn er 12, dus knip je het getal na het vijfde cijfer. Een kleine constante zoals 18 past in 12 bits, en dan is <code>li</code> maar één instructie.</p>
      <p>Er is wel een addertje onder het gras: de immediate van addi is signed. Begint het laatste stuk met een 1, dan telt addi een <b>negatief</b> getal op en kom je 4096 te laag uit. Tel in dat geval vooraf 1 op bij het getal van lui, want die 1 is daar 4096 waard.</p>`);
    tekst(root, `<p>Wil je bijvoorbeeld <code>0x00ABC9A0</code> laden, dan knip je het in 0x00ABC en 0x9A0. Het laatste stuk begint met een 1, want 9 is 1001. <code>addi</code> leest 0x9A0 daarom als ${0x9A0} − 4096 = −${4096 - 0x9A0}. Je verhoogt dus het eerste stuk met 1, tot 0x00ABD. De assembler maakt dan deze twee instructies.</p>
      ${code(`lui  t0, 0xABD\naddi t0, t0, -${4096 - 0x9A0}`)}
      <p>Dat klopt, want 0xABD000 − ${4096 - 0x9A0} = 0x${(0xABD000 - (4096 - 0x9A0)).toString(16).toUpperCase()}.</p>`);
    const P = Riscv.assembleer('lus:\n  slli t1, t0, 2\n  add  t1, a0, t1\n  lw   t1, 0(t1)\n  bne  t1, a1, klaar\n  addi t0, t0, 1\n  j    lus\nklaar:\n  mv   a0, t0');
    tekst(root, `<p>Ook sprongen hebben last van een korte immediate. Een branch heeft een opcode, funct3 en twee registers nodig. Voor het doel blijven er 12 bits over, te weinig voor een volledig adres. Bij een if of een lus spring je wel meestal maar enkele instructies ver. Daarom bewaart de instructie niet het adres van het doel, maar de <b>afstand</b> vanaf de sprong zelf.</p>
      <p class="formule">doel = PC + afstand</p>
      <p>Dat heet <b>PC-relative addressing</b>, en het heeft een mooi gevolg. Staat het programma op een andere plaats in het geheugen, dan blijven de afstanden gelijk. Voor de lus ‘zoek het eerste verschil’ rekent de assembler ze zo uit.</p>
      ${tabel(['Adres', 'Instructie', 'Afstand', 'Doel'], P.instr.map(i => [`<code>${Riscv.hex(i.adres, 5)}</code>`, `<code>${i.tekst}</code>`, i.doel ? `${i.imm > 0 ? '+' : '−'}${Math.abs(i.imm)}` : '', i.doel ? `<code>${Riscv.hex(i.adres + i.imm, 5)}</code>` : '']), { rij: k => P.instr[k].doel ? 'hier' : '' })}
      <p>Een afstand vooruit is positief en terug negatief, en drie instructies verder is 3 · 4 = 12 bytes. Instructies staan altijd op een <b>even</b> adres, dus de laatste bit van de afstand is altijd 0. Die bit wordt niet bewaard, en zo stellen 12 bits een afstand van 13 bits voor. Branches gebruiken daarvoor het <b>B-type</b>.</p>${velden('B')}
      <p><code>jal</code> gebruikt het <b>J-type</b>, met meer plaats.</p>${velden('J')}
      ${tabel(['Instructie', 'Bits voor de afstand', 'Bereik vanaf de PC'], [['branch (<code>beq</code>, …)', '12, dus 13 met de vaste 0', `−4096 tot +4094 bytes: ongeveer 4 KiB ver`], ['<code>jal</code>', '20, dus 21 met de vaste 0', 'ongeveer 1 MiB ver'], ['<code>auipc</code> + <code>jalr</code>', '20 + 12', 'elk adres binnen ongeveer 2 GiB']])}
      <p>Bij B en J staan de bits van de immediate door elkaar, ook weer om de hardware eenvoudig te houden. Het boek noemt deze formaten SB en UJ. De laatste rij gebruikt <code>auipc rd, imm</code> (add upper immediate to PC). Die werkt als lui, maar telt er de PC bij op. Zo bouw je ook een verre afstand in twee stappen op.</p>`);
    tekst(root, `<p>Ook een branch kan te kort schieten. Stel dat je <code>beq t0, zero, L</code> schrijft, maar L ligt 20 KiB verder. Een branch komt maar 4 KiB ver. <code>jal</code> komt 1 MiB ver, maar heeft geen voorwaarde. Daarom keer je de voorwaarde om, en spring je met de branch <b>over</b> de jal. De assembler doet dat vanzelf.</p>
      ${code('  bne t0, zero, verder\n  jal zero, L\nverder:')}`);
    tekst(root, `<p>Je zag nu al verschillende instructies die je mag schrijven, maar die de processor niet kent. <b>Core instructions</b> staan rechtstreeks in 32 bits. <b>Pseudo-instructions</b> vervangt de assembler door één of twee core instructions. Zo blijft de hardware klein en je code leesbaar. Er zijn er een vijftigtal, en dit zijn de gebruikelijkste.</p>
      ${tabel(['Pseudo-instruction', 'Wordt', 'Betekenis'], [['<code>nop</code>', '<code>addi zero, zero, 0</code>', 'doe niets'], ['<code>li rd, 5</code>', '<code>addi rd, zero, 5</code>', 'kleine constante'], ['<code>li rd, 0x12345678</code>', '<code>lui</code> + <code>addi</code>', 'grote constante'], ['<code>la rd, naam</code>', 'twee instructies', 'adres van een label'], ['<code>mv rd, rs</code>', '<code>addi rd, rs, 0</code>', 'kopieer'], ['<code>beqz rs, L</code>', '<code>beq rs, zero, L</code>', 'spring als 0'], ['<code>bnez rs, L</code>', '<code>bne rs, zero, L</code>', 'spring als niet 0'], ['<code>blez rs, L</code>', '<code>bge zero, rs, L</code>', 'spring als ≤ 0'], ['<code>j L</code>', '<code>jal zero, L</code>', 'spring altijd'], ['<code>jr rs</code>', '<code>jalr zero, 0(rs)</code>', 'spring naar het adres in rs'], ['<code>call f</code>', 'een of twee instructies', 'roep f op'], ['<code>ret</code>', '<code>jalr zero, 0(ra)</code>', 'keer terug']])}
      <p>Zie je in de debugger meer instructies dan je schreef, dan komt dat hierdoor. In de ontwikkelomgeving van het vak toont de <b>disassembly view</b> het geheugen waar je programma staat, met elk word weer als instructie gelezen. Daar verschijnt een grote <code>li</code> als een <code>lui</code> en een optelling.</p>
      <p>Tot slot kan je nu alle manieren overzien waarop een instructie zegt waar haar operand zit. Dat zijn de <b>addressing modes</b>, en RISC-V heeft er vier.</p>
      ${tabel(['Addressing mode', 'Waar zit de operand?', 'Voorbeeld'], [['<b>Immediate</b>', 'in de instructie zelf', '<code>addi t0, t0, 4</code>'], ['<b>Register</b>', 'in een register', '<code>add t0, t1, t2</code>'], ['<b>Base</b>', 'in het geheugen, op register + constante', '<code>lw t0, 8(a0)</code>'], ['<b>PC-relative</b>', 'op PC + constante', '<code>beq t0, t1, L</code>']])}`);
    quiz(root, 'Even controleren', [
      { v: 'Hoeveel instructies zijn er nodig voor li t0, 100000?', juist: 1, uitleg: '100 000 past niet in 12 bits, dus lui en addi.', opties: [['1'], ['2'], ['3']] },
      { v: 'Op adres 0x10020 staat een branch naar een label op 0x10010. Wat is de afstand?', juist: 2, uitleg: '0x10010 − 0x10020 = −0x10 = −16.', opties: [['0x10010', 'Dat is het adres zelf.'], ['−4', 'Dat zijn vier instructies, maar de afstand telt bytes.'], ['−16']] },
      { v: 'Welke addressing mode gebruikt ld a0, 16(sp)?', juist: 1, uitleg: 'Register plus constante geeft een adres in het geheugen.', opties: [['Immediate'], ['Base'], ['PC-relative']] },
    ]);
    kern(root, ['Een constante van 32 bits: <b>lui</b> voor de hoogste 20 bits, <b>addi</b> voor de laagste 12.', 'Begint het laagste stuk met een 1, dan is het getal van lui <b>1 hoger</b>.', 'Branches en jal zijn <b>PC-relative</b>: ze bewaren een even afstand in bytes, geen adres.', 'Een branch komt ongeveer 4 KiB ver, jal ongeveer 1 MiB.', 'Vier addressing modes: <b>immediate, register, base, PC-relative</b>.']);
  },
});

deel(2, 'storedprogram', 'De stored-program computer', {
  lead: 'Waarom kan dezelfde machine nu een boekhouder zijn, en een seconde later een schaakcomputer?',
  bron: 'Les 4 · slides 2 · boek §2.5 en §2.23',
  bouw(root) {
    const P = Riscv.assembleer('li a1, 4\nli a2, 5\nadd a0, a1, a2\nret');
    tekst(root, `<p>Tot nu deden we alsof het programma ergens apart stond, naast de registers en het geheugen. Maar een instructie is een word van 32 bits, en een word kan je in het <b>geheugen</b> bewaren, zoals elk ander getal. Dat is precies wat er gebeurt. Instructies zijn getallen, en programma’s staan in hetzelfde geheugen als data, waar je ze kan lezen en schrijven. Zo’n machine heet een <b>stored-program computer</b>.</p>
      <p>In dat ene geheugen kunnen dus heel verschillende dingen naast elkaar staan: een boekhoudprogramma, een tekstverwerker met je brief en een compiler met de code die hij maakt. Wil je dat de machine iets anders doet, dan laad je een ander programma en laat je de PC ernaar wijzen. Aan de hardware verandert er niets.</p>
      <p>Omdat programma’s data zijn, kan een programma ook programma’s maken. Een compiler doet dat. Je browser doet het zelfs terwijl een webpagina draait: hij zet JavaScript om in machine code en springt ernaartoe. Een programma verspreid je bovendien als een bestand vol getallen, dat werkt op elke computer met dezelfde ISA. Dat heet <b>binary compatibility</b>.</p>
      <p>Wat moet de processor dan eigenlijk doen? Verrassend weinig, namelijk steeds dezelfde drie stappen.</p>
      <ol><li><b>Fetch</b>: haal het word op dat op het adres in de PC staat.</li><li><b>Decode</b>: lees dat word als instructie. Welke is het, en met welke registers?</li><li><b>Execute</b>: voer ze uit, en pas registers, geheugen en PC aan.</li></ol>
      <p>Volg die cyclus hieronder voor een klein programma.</p>`);
    const el = demo(root, 'Fetch, decode, execute'), balk = add(el, '<div></div>'), v = add(el, '<div class="toestand" style="margin-top:12px"><div class="bericht" aria-live="polite"></div><div data-m></div></div>');
    const m = Riscv.machine(P), st = [];
    for (const i of P.instr) {
      const voor = [...m.x], tab = f => `${tabel(['Adres', 'Word in het geheugen', 'Als instructie'], P.instr.map(q => [`<code>${Riscv.hex(q.adres, 5)}</code>${q === i ? ' ← PC' : ''}`, `<code>${Riscv.hex(q.woord)}</code>`, q === i && f === 0 ? '?' : `<code>${q.tekst}</code>`]), { rij: k => P.instr[k] === i ? 'hier' : '' })}`;
      const r0 = regTabel(m.x, [10, 11, 12]);
      st.push([`<b>Fetch.</b> De PC is ${Riscv.hex(i.adres, 5)}. Haal het word op dat adres op: ${Riscv.hex(i.woord)}.`, tab(0) + r0]);
      st.push([`<b>Decode.</b> De opcode is ${bitsVan(i.woord, 6, 0)}, dus dit is een ${i.fmt}-type: <code>${i.tekst}</code>.`, tab(1) + r0]);
      const r = m.stap(); st.push([`<b>Execute.</b> ${Riscv.vertel(r, voor, m, 64)}${m.klaar ? '' : ` De PC wordt ${Riscv.hex(m.pc, 5)}.`}`, tab(1) + regTabel(m.x, [10, 11, 12], { nieuw: r.rd })]);
    }
    const stop = speler(balk, st.length, i => { $('.bericht', v).innerHTML = `<div>${st[i][0]}</div>`; $('[data-m]', v).innerHTML = st[i][1]; });
    tekst(root, `<p>Ook een sprong past in dit schema. Een branch schrijft gewoon een ander adres in de PC, en de volgende fetch begint daar.</p>
      <p>Daarmee is het probleem van het begin een stuk kleiner geworden. Een schakeling bouwen die Python uitvoert, lijkt onbegonnen werk. Een schakeling die een word ophaalt, enkele formaten herkent en ongeveer 50 eenvoudige instructies uitvoert, is wel haalbaar. Op dit niveau is alles, van getallen tot instructies en tekst, immers gewoon bits. Die schakeling bouw je in module 4 en 5, en hoe je van C bij deze instructies komt, zie je in module 3.</p>
      <p>Eerst blijft er nog één vraag over. Wat gebeurt er als twee processoren hetzelfde geheugen gebruiken?</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Hoe weet de processor of een word een getal of een instructie is?', juist: 1, uitleg: 'De betekenis volgt uit het gebruik. Dat is hetzelfde idee als in het eerste deel van deze module.', opties: [['Dat staat in een extra bit'], ['Dat weet hij niet: wat hij via de PC ophaalt, behandelt hij als instructie'], ['Instructies staan altijd op een even adres', 'Dat geldt ook voor veel data.']] },
      { v: 'Door een fout wijst de PC naar een array met getallen. Wat gebeurt er?', juist: 1, uitleg: 'De processor leest de getallen als instructies. Meestal komt hij snel iets ongeldigs tegen.', opties: [['De processor slaat de array over'], ['Hij probeert de getallen uit te voeren als instructies'], ['De array wordt gewist']] },
      { v: 'Een programma voor RISC-V werkt niet op een laptop met x86. Waarom?', juist: 0, uitleg: 'Dezelfde bits betekenen op x86 iets anders, of niets.', opties: [['De ISA verschilt'], ['Het geheugen is te klein'], ['De klok is anders']] },
    ]);
    kern(root, ['<b>Stored program</b>: instructies zijn getallen, en ze staan in hetzelfde geheugen als data.', 'Een ander programma laden maakt van dezelfde machine een ander toestel.', 'De processor herhaalt <b>fetch, decode, execute</b>. De PC zegt welke instructie aan de beurt is.', 'Een sprong is niets anders dan een nieuwe waarde in de PC.']);
    return stop;
  },
});
