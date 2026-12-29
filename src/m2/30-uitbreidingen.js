/* Module 2 · uitbreidingen, floating point en machine code */
deel(2, 'extensies', 'Uitbreidingen en directives', {
  lead: 'Een RISC-V-chip in een lamp en één in een supercomputer. Moeten die <b>dezelfde instructies</b> kennen?',
  bron: 'Les 2 · slides 2 · boek §2.20',
  bouw(root) {
    tekst(root, `<p>Nee. Een lamp hoeft niet snel met kommagetallen te rekenen. Elke extra instructie kost plaats op de chip en energie. Daarom bestaat RISC-V uit een kleine <b>basis</b> die iedereen heeft, plus <b>extensions</b> (uitbreidingen) naar keuze.</p>
      <h2>De architecture string</h2>
      <p>Eén woord zegt precies wat een processor kan. Lees <code>RV64IMFD</code> zo:</p>
      ${keten([['RV', 'RISC-V'], ['64', 'registers van 64 bits'], ['I', 'gehele getallen: de basis'], ['M F D', 'drie uitbreidingen']])}
      ${tabel(['Letter', 'Staat voor', 'Voegt toe'], [['<b>I</b>', 'integer', 'de basis: alles wat je tot nu zag, in ongeveer 50 instructies'], ['<b>M</b>', 'multiply', 'vermenigvuldigen en delen van gehele getallen'], ['<b>A</b>', 'atomic', 'veilig samenwerken van processoren, zie <a href="#m2-locks">Synchronisatie</a>'], ['<b>F</b>', 'float', 'kommagetallen van 32 bits (single precision)'], ['<b>D</b>', 'double', 'kommagetallen van 64 bits (double precision)'], ['<b>C</b>', 'compressed', 'korte versies van 16 bits van veelgebruikte instructies. Er komt geen nieuwe functie bij, maar programma’s worden kleiner']])}
      <p>Ook de basis bestaat in enkele versies:</p>
      ${tabel(['Basis', 'Registerbreedte', 'Aantal registers'], [['RV32I', '32 bits', 32], ['RV64I', '64 bits', 32], ['RV128I', '128 bits', 32], ['RV32E', '32 bits', '16, voor heel kleine toestellen']])}
      <h2>Vermenigvuldigen en delen</h2>
      <p>De basis kan niet vermenigvuldigen. Dat lijkt vreemd, maar het kan ook met optellen en schuiven in software. In hardware is het een grote schakeling. Heb je de M-extensie wel, zoals in de oefeningen, dan gebruik je:</p>
      ${tabel(['Instructie', 'Resultaat', 'Voorbeeld met 17 en 5'], [['<code>mul rd, rs1, rs2</code>', 'het product (laagste helft)', '85'], ['<code>div rd, rs1, rs2</code>', 'het quotiënt', '3'], ['<code>rem rd, rs1, rs2</code>', 'de rest', '2'], ['<code>divu</code>, <code>remu</code>', 'hetzelfde, unsigned', ''], ['<code>mulh</code>, <code>mulhu</code>, <code>mulhsu</code>', 'de <b>hoogste</b> helft van het product', '0']])}
      <p>Waarom twee helften? Een product van twee getallen van 64 bits kan 128 bits lang zijn. Dat past niet in één register. <code>mul</code> geeft de laagste 64 bits en meldt geen overflow.</p>`);
    uitgewerkt(root, 'Vermenigvuldig met 10 zonder M', 'a0 bevat x. Bereken 10·x met enkel basisinstructies.', ['10 = 8 + 2, dus 10·x = 8·x + 2·x.', 'Maal 8 en maal 2 doe je door te schuiven.', code('slli t0, a0, 3    # 8 * x\nslli t1, a0, 1    # 2 * x\nadd  a0, t0, t1   # 10 * x')]);
    tekst(root, `<h2>Directives: opdrachten voor de assembler</h2>
      <p>Regels die met een punt beginnen, zijn geen instructies. De processor ziet ze nooit. Het zijn <b>directives</b>: ze zeggen de assembler wat hij moet doen.</p>
      ${tabel(['Directive', 'Betekenis'], [['<code>.text</code>', 'wat volgt, zijn instructies'], ['<code>.data</code>', 'wat volgt, is data die bij de start in het geheugen staat'], ['<code>.word 1, 2</code>, <code>.half</code>, <code>.byte</code>', 'zet getallen van 4, 2 of 1 bytes klaar'], ['<code>.zero 40</code>', 'reserveer 40 bytes met waarde 0'], ['<code>.string "Hoi"</code>', 'zet tekst klaar, met een byte 0 op het einde'], ['<code>.align 3</code>', 'begin het volgende op een veelvoud van 2³ = 8 bytes'], ['<code>.equ MAX, 10</code>', 'geef de constante 10 de naam MAX'], ['<code>.global naam</code>', 'maak dit label zichtbaar voor andere bestanden']])}`);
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
    tekst(root, `<p>Gehele getallen hebben dus twee beperkingen: er is niets tussen 0 en 1, en grote getallen passen niet. We lossen ze één voor één op, met trucken die je al kent van op school.</p>
      <h2>Truc 1: cijfers na de komma</h2>
      <p>In 2,37 is de 3 drie tienden waard en de 7 zeven honderdsten. Elke plaats is tien keer minder waard dan de vorige. Binair gaat het met <b>twee</b>: na de komma komen ½, ¼, ⅛, enzovoort.</p>`);
    const d = demo(root, 'Bits voor en na de komma', '<p>Klik op de bits. De komma staat tussen de vierde en de vijfde bit.</p>'), toon = vulvak(d);
    bitveld(d, 8, 0b01011100, v => { const N = ['8', '4', '2', '1', '½', '¼', '⅛', '¹⁄₁₆'], b = tweeB(v, 8); toon(`<p><code>${b.slice(0, 4)},${b.slice(4)}</code> = ${N.filter((_, i) => b[i] === '1').join(' + ') || 0} = <b>${komma(v / 16, 4)}</b></p>`); }, { kop: i => i > 3 ? 2 ** (i - 4) : ['¹⁄₁₆', '⅛', '¼', '½'][i], klasse: i => i > 3 ? 's-exp' : 's-frac' });
    tekst(root, `<p>Staat de komma altijd op dezelfde plaats, dan heet dat <b>fixed point</b>. Zo kan je 0,5 schrijven. Maar het grootste getal is nu 15,9375. Je won cijfers na de komma, en verloor er voor de komma.</p>`);
    uitgewerkt(root, 'Schrijf 0,625 binair', 'Vermenigvuldig telkens met 2. Het cijfer voor de komma is de volgende bit.', ['0,625 · 2 = <b>1</b>,25. Eerste bit: 1. Ga verder met 0,25.', '0,25 · 2 = <b>0</b>,5. Tweede bit: 0. Ga verder met 0,5.', '0,5 · 2 = <b>1</b>,0. Derde bit: 1. Er blijft 0 over, dus klaar.', '0,625 = 0,101 binair. Controle: ½ + ⅛ = 0,625.']);
    tekst(root, `<p>Niet elk getal komt uit. Probeer 0,1: je krijgt 0,2 – 0,4 – 0,8 – 1,6 – 1,2 – 0,4, en dan begint alles opnieuw. <b>0,1 heeft binair oneindig veel cijfers</b>, zoals ⅓ in het decimale stelsel. Een computer moet het dus afronden.</p>
      <h2>Truc 2: wetenschappelijke notatie</h2>
      <p>De afstand tot de zon is ongeveer 1,5 · 10¹⁴ mm. Je schrijft enkel de belangrijke cijfers op, en apart hoe ver de komma moet opschuiven. Zo schrijf je reusachtige en piepkleine getallen met weinig cijfers. Binair neem je een macht van 2:</p>
      <p class="formule">waarde = (−1)<sup>s</sup> · M · 2<sup>E</sup></p>
      ${tabel(['Deel', 'Naam', 'Betekenis', 'In −1,01 · 2³'], [['<b>s</b>', 'teken', '0 is positief, 1 is negatief', '1'], ['<b>M</b>', 'significand', 'de cijfers van het getal', '1,01 (dat is 1,25)'], ['<b>E</b>', 'exponent', 'hoe ver de komma opschuift', '3']])}
      <p>Dit getal is dus −1,25 · 8 = −10. Omdat de komma niet vast staat, heten zulke getallen <b>floating point</b>.</p>
      <h2>Eén cijfer voor de komma</h2>
      <p>1,5 · 10¹⁴ en 15 · 10¹³ zijn hetzelfde getal. Om verwarring te vermijden spreken we af: er staat precies één cijfer voor de komma, en dat is niet 0. Dat heet <b>normalized</b>.</p>
      <p>Binair is er iets leuks aan de hand. Een cijfer dat niet 0 is, is altijd 1. Een normalized binair getal begint dus <b>altijd</b> met “1,”. Dat hoef je niet op te slaan. Straks gebruiken we dat om een bit te winnen.</p>`);
    uitgewerkt(root, 'Normaliseer 13,25', 'Schrijf het als M · 2<sup>E</sup> met één 1 voor de komma.', ['13 = 1101 en 0,25 = 0,01. Dus 13,25 = 1101,01.', 'Schuif de komma 3 plaatsen naar links: 1,10101.', 'Daardoor werd het getal 2³ keer kleiner. Herstel dat met de exponent: E = 3.', '13,25 = <b>1,10101 · 2³</b>.']);
    tekst(root, `<h2>De keuze: precisie of bereik</h2>
      <p>Je hebt een vast aantal bits te verdelen. Meer bits voor de significand geven meer juiste cijfers: <b>precisie</b>. Meer bits voor de exponent laten grotere en kleinere getallen toe: <b>bereik</b>. Allebei tegelijk kan niet.</p>`);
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
    tekst(root, `<p>Je kent de vorm: (−1)<sup>s</sup> · M · 2<sup>E</sup>. Nu moeten s, M en E in bits. Bijna alle computers sinds 1980 doen dat volgens dezelfde standaard: <b>IEEE 754</b>. Zo geeft hetzelfde programma overal hetzelfde resultaat.</p>
      <h2>Drie velden</h2>
      <p>Het word wordt verdeeld in drie velden: <b>s</b>, <b>exp</b> en <b>frac</b>.</p>
      ${tabel(['Formaat', 's', 'exp', 'frac', 'Totaal'], [['<b>single precision</b> (<code>float</code> in C)', 1, 8, 23, 32], ['<b>double precision</b> (<code>double</code> in C)', 1, 11, 52, 64], ['<b>mini</b>: het oefenformaat uit de les', 1, 4, 3, 8]])}
      <p>s is het teken. Maar exp is niet zomaar E, en frac is niet zomaar M. Er zitten twee slimmigheden in.</p>
      <h2>Slimmigheid 1: de exponent krijgt een bias</h2>
      <p>E moet ook negatief kunnen zijn. Toch gebruikt men geen two’s complement. In plaats daarvan telt men bij E een vast getal op, de <b>bias</b>, zodat het resultaat positief is. Dat resultaat staat in exp.</p>
      <p class="formule">E = exp − bias &nbsp;&nbsp;met&nbsp;&nbsp; bias = 2<sup>k−1</sup> − 1 &nbsp;&nbsp;(k = aantal bits van exp)</p>
      ${tabel(['Formaat', 'k', 'Bias'], [['mini', 4, `2${hoog(3)} − 1 = 7`], ['single', 8, `2${hoog(7)} − 1 = 127`], ['double', 11, `2${hoog(10)} − 1 = 1023`]])}
      <p>Waarom zo? Nu heeft een groter getal ook een groter patroon in exp. En omdat exp <b>voor</b> frac staat, kan je twee positieve floats vergelijken alsof het gehele getallen zijn. Dat maakt sorteren snel.</p>
      <h2>Slimmigheid 2: de eerste 1 staat er niet</h2>
      <p>Een normalized getal begint altijd met “1,”. Dus bewaart men enkel wat er na de komma komt: M = 1,frac. Zo win je gratis één bit precisie. Single precision heeft 23 bits in frac, maar 24 bits in de significand.</p>
      ${kader('Normalized: exp is niet alleen nullen en niet alleen enen', '<p>E = exp − bias &nbsp; en &nbsp; M = 1,frac</p>')}`);
    uitgewerkt(root, 'Lees 0 1001 010 in het miniformaat', 'De bias is 7.', ['s = 0, dus het getal is positief.', 'exp = 1001 = 9. Dus E = 9 − 7 = 2.', 'frac = 010. Dus M = 1,010 = 1 + ¼ = 1,25.', 'Waarde: 1,25 · 2² = <b>5</b>.']);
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
    tekst(root, `<h2>Het gat rond nul</h2>
      <p>Als elk getal met “1,” begint, dan kan je 0 niet schrijven. Daarom krijgt exp = 0 een aparte betekenis. Zulke getallen heten <b>denormalized</b>.</p>
      ${kader('Denormalized: exp is alleen nullen', '<p>E = 1 − bias &nbsp; en &nbsp; M = 0,frac</p>')}
      <p>Alleen nullen is nu precies het getal 0. Dat is hetzelfde patroon als het gehele getal 0.</p>
      <p>Waarom is E hier <b>1</b> − bias, en niet 0 − bias? Bekijk de overgang in het miniformaat:</p>
      ${tabel(['Bits', 'Soort', 'Berekening', 'Waarde'], [6, 7, 8, 9].map(v => { const e = v >> 3, f = v & 7; return [`<code>0 ${tweeB(e, 4)} ${tweeB(f, 3)}</code>`, e ? 'normalized' : 'denormalized', `${e ? 1 : 0},${tweeB(f, 3)} · 2${hoog('−6')}`, `<b>${v}/512</b>`]; }))}
      <p>De waarden lopen netjes door: 6, 7, 8, 9 vijfhonderdtwaalfden. Van 0,111 naar 1,000 is één stapje, <b>omdat beide dezelfde exponent −6 gebruiken</b>. Met 0 − bias zou er een sprong zijn.</p>
      ${kader('Speciale waarden: exp is alleen enen', '<p>Is frac 0, dan is het <b>oneindig</b> (+∞ of −∞), bijvoorbeeld het resultaat van 1/0. Anders is het <b>NaN</b>, “not a number”, bijvoorbeeld het resultaat van 0/0 of ∞ − ∞.</p>')}
      <h2>Welke getallen bestaan er?</h2>`);
    const g = demo(root, 'Alle positieve getallen van het miniformaat', '<p>Elk streepje is een getal dat precies kan. Daartussen moet je afronden.</p>');
    wissel(g, 'Bekijk', [['8', '0 tot 8'], ['0.0625', 'heel dicht bij 0']], '8', (u, k) => { u.innerHTML = k === '8' ? `${floatlijn(8, [0, 1, 2, 4, 8].map(q => [q, q]))}<p>Bij elke macht van 2 wordt de afstand tussen twee buren <b>dubbel zo groot</b>. Kleine getallen zijn dus nauwkeuriger dan grote.</p>` : `${floatlijn(1 / 16, [[0, '0'], [1 / 64, '1/64'], [1 / 32, '1/32'], [1 / 16, '1/16']])}<p>De groene streepjes zijn denormalized. Ze vullen het gat tussen 0 en 1/64 met gelijke stapjes.</p>`; });
    uitgewerkt(root, 'De bits van π', `Terug naar de vraag van het begin: welk getal is <code>0x40490FDB</code> in single precision?`, [`Knip 1 – 8 – 23: <code>0 ${tweeB(0x40490FDB, 32).slice(1, 9)} ${tweeB(0x40490FDB, 32).slice(9)}</code>.`, 'exp = 128, dus E = 128 − 127 = 1.', `M = 1,frac. Als je alle bits van frac optelt, krijg je M ≈ ${komma(Math.fround(Math.PI) / 2, 7)}.`, `Waarde: ${komma(Math.fround(Math.PI) / 2, 7)} · 2 ≈ <b>${komma(Math.fround(Math.PI), 7)}</b>. De echte π is 3,14159265…, dus vanaf het zevende cijfer na de komma wijkt het af.`]);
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
    tekst(root, `<h2>Van getal naar bits</h2><p>Deze stappen werken altijd.</p>`);
    uitgewerkt(root, 'Zet −6,5 om naar single precision', 'Doe het eerst zelf op papier.', ['<b>Teken.</b> Negatief, dus s = 1. Werk verder met 6,5.', '<b>Binair.</b> 6 = 110 en 0,5 = 0,1. Dus 110,1.', '<b>Normaliseer.</b> 1,101 · 2². Dus E = 2.', '<b>exp</b> = 2 + 127 = 129 = 1000 0001.', '<b>frac</b> = wat na de komma staat, aangevuld met nullen: 101 en dan twintig nullen.', `Samen: <code>${B(-6.5)}</code> = <code>${Riscv.hex(F(-6.5)).toUpperCase().replace('X', 'x')}</code>.`]);
    tekst(root, `<h2>Van bits naar getal</h2>`);
    uitgewerkt(root, 'Welk getal is 0x41480000?', 'De bits zijn single precision.', [`Schrijf de bits en splits ze 1 – 8 – 23: <code>${B(12.5)}</code>.`, 's = 0, dus positief.', 'exp = 1000 0010 = 130. Dus E = 130 − 127 = 3.', 'M = 1,1001 = 1 + ½ + ¹⁄₁₆ = 1,5625.', 'Waarde: 1,5625 · 8 = <b>12,5</b>.']);
    const d = demo(root, 'Bekijk elk getal als single', '<p>Typ een kommagetal. Probeer 0,1 en 16777217.</p><div class="velder"><label class="lang">Getal<input type="text" value="0,1" inputmode="decimal" autocomplete="off" spellcheck="false" style="max-width:240px"></label></div>'), toon = vulvak(d), inp = $('input', d);
    const vers = () => {
      const t = inp.value.trim().replace(',', '.').replace('−', '-'), v = Number(t); if (!t || !Number.isFinite(v)) return toon('<div class="bericht laat">Typ een getal, bijvoorbeeld 0,1 of −12,75.</div>');
      const f = Math.fround(v), w = F(v), e = w >>> 23 & 255, X = q => Number.isFinite(q) ? (Math.abs(q) >= 1e15 || q && Math.abs(q) < 1e-6 ? q.toExponential(8) : `${+q.toPrecision(17)}`).replace('.', ',').replace(/-/g, '−') : `${q < 0 ? '−' : ''}∞`;
      toon(tabel(null, [['s · exp · frac', `<code>${B(v)}</code>`], ['Hexadecimaal', `<code>${Riscv.hex(w)}</code>`], ['E', e === 255 ? 'speciaal' : e ? `${e} − 127 = ${komma(e - 127)}` : '1 − 127 = −126'], ['Bewaarde waarde', `<b>${X(f)}</b>`], ['', !Number.isFinite(f) ? '<span class="nee">overflow: te groot voor single</span>' : v && !f ? '<span class="nee">underflow: te klein, het wordt 0</span>' : f === v ? '<span class="ja">dit getal past precies</span>' : '<span class="nee">afgerond</span>']]));
    };
    inp.addEventListener('input', vers); vers();
    tekst(root, `<p>16 777 217 is 2²⁴ + 1. De significand van single heeft maar 24 bits, dus de laatste 1 valt weg. Een float kan dus <b>niet</b> elk geheel getal van 32 bits voorstellen.</p>
      <h2>Hoe groot en hoe klein?</h2>
      ${tabel(['', 'Single', 'Double'], [['Kleinste normalized getal', '≈ 1,2 · 10⁻³⁸', '≈ 2,2 · 10⁻³⁰⁸'], ['Grootste getal', '≈ 3,4 · 10³⁸', '≈ 1,8 · 10³⁰⁸'], ['Juiste decimale cijfers', 'ongeveer 7', 'ongeveer 16']])}
      <h2>Drie dingen die misgaan</h2>
      <ul><li><b>Overflow</b>: de exponent is te groot. Het resultaat wordt oneindig.</li><li><b>Underflow</b>: het getal is niet 0, maar te klein om voor te stellen. Het wordt 0. Deel het kleinste getal door 2, en je krijgt 0.</li><li><b>Afronding</b>: het resultaat valt tussen twee voorstelbare getallen. Dat gebeurt bijna altijd. Vergelijk floats daarom niet zomaar met “is gelijk aan”.</li></ul>
      <p>RISC-V stopt het programma in geen van deze gevallen. Het houdt wel in een apart register (<code>fcsr</code>) bij of er overflow of underflow was. Software kan dat nakijken.</p>
      <h2>Floats in RISC-V</h2>
      <p>De extensies F en D voegen <b>32 aparte registers</b> toe: <code>f0</code> tot <code>f31</code>. In elk past een single of een double. Er komen ook nieuwe instructies bij. De letter na de punt kiest de precisie: <code>.s</code> voor single en <code>.d</code> voor double.</p>
      ${tabel(['Soort', 'Instructies', 'Let op'], [['Rekenen', '<code>fadd.s</code>, <code>fsub.s</code>, <code>fmul.s</code>, <code>fdiv.s</code>, <code>fsqrt.s</code>', 'enkel met f-registers'], ['Vergelijken', '<code>feq.s</code>, <code>flt.s</code>, <code>fle.s</code>', 'het antwoord (0 of 1) komt in een <b>gewoon</b> register, zodat je er met beq of bne op kan springen'], ['Load en store', '<code>flw</code>, <code>fsw</code> (single), <code>fld</code>, <code>fsd</code> (double)', 'het adres staat in een <b>gewoon</b> register']])}
      <p>Zo tel je twee singles uit het geheugen op. a0 bevat hun adres:</p>
      ${code('flw    f0, 0(a0)      # eerste getal\nflw    f1, 4(a0)      # tweede getal, 4 bytes verder\nfadd.s f2, f0, f1     # f2 = f0 + f1\nfsw    f2, 8(a0)      # bewaar de som')}
      <p>De simulator op deze site kent geen floating point. In de ontwikkelomgeving van het vak werkt dit wel. Hoe de hardware floats optelt en vermenigvuldigt, hoort niet bij de leerstof.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Wat zijn de bits van 1,0 in single precision?', juist: 1, uitleg: '1,0 = 1,0 · 2⁰. Dus exp = 0 + 127 = 0111 1111 en frac = 0.', opties: [['0 00000001 000…0'], ['0 01111111 000…0'], ['0 01111111 100…0', 'Dat is 1,5. De 1 voor de komma sla je niet op.']] },
      { v: 'In welk register komt het resultaat van flt.s?', juist: 0, uitleg: 'Het is 0 of 1, een gewoon geheel getal. Zo kan een branch het gebruiken.', opties: [['In een gewoon register, zoals t0'], ['In een f-register'], ['In de PC']] },
      { v: 'Wanneer kies je double in plaats van single?', juist: 1, uitleg: 'Double heeft vooral een veel langere significand.', opties: [['Als je programma sneller moet zijn'], ['Als je meer juiste cijfers of een groter bereik nodig hebt'], ['Als je gehele getallen wil bewaren']] },
    ]);
    kern(root, ['Getal → bits: <b>teken, binair, normaliseer, exp = E + bias, frac</b>.', 'Bits → getal: splits 1 – 8 – 23, trek 127 af, zet “1,” voor frac.', 'Rekenen met floats kan <b>overflow</b> (∞), <b>underflow</b> (0) en <b>afrondingsfouten</b> geven, zonder dat het programma stopt.', 'F en D voegen registers <b>f0–f31</b> toe. <code>.s</code> is single, <code>.d</code> is double.']);
  },
});

deel(2, 'machinecode', 'Instructies als bits', {
  lead: 'De processor leest geen tekst. Hoe wordt <code>add x9, x20, x21</code> een rij van <b>32 bits</b>?',
  bron: 'Les 4 · slides 2 · boek §2.5',
  bouw(root) {
    const w = (n, o) => Riscv.codeer({ naam: n, ...o }), H = v => `<code>${Riscv.hex(v)}</code>`;
    tekst(root, `<h2>Wat moet er in staan?</h2>
      <p>Om deze instructie uit te voeren, moet de processor vier dingen weten: het is een optelling, de bronnen zijn registers 20 en 21, en de bestemming is register 9. Schrijf elk ding als een getal, en zet die getallen naast elkaar:</p>${velden('R', w('add', { rd: 9, rs1: 20, rs2: 21 }))}
      <p>Elk stuk heet een <b>veld</b> (field). De indeling in velden heet het <b>instruction format</b>.</p>
      <ul><li><b>rd, rs1, rs2</b>: nummers van registers. Er zijn 32 registers en 2⁵ = 32, dus elk nummer kost 5 bits.</li><li><b>opcode</b>: de soort instructie. Ze zegt ook in welk formaat de andere bits staan.</li><li><b>funct3</b> en <b>funct7</b>: kiezen de precieze bewerking binnen die soort. add en sub verschillen enkel in funct7.</li></ul>
      <p>Je ziet hier waarom je best x-nummers gebruikt als je met bits werkt: x9 is gewoon 01001. Voor <code>a0</code> moet je eerst weten dat het x10 is.</p>
      <h2>Drie wensen die botsen</h2>
      <p>Alle RISC-V-instructies zijn <b>32 bits</b> lang. Dat houdt de hardware eenvoudig: de volgende instructie staat altijd 4 bytes verder. Maar <code>addi</code> heeft geen rs2 nodig, en wel een constante. In het vak van rs2 passen maar 5 bits, dus getallen tot 31. Dat is te weinig.</p>
      <p>De ontwerpers kozen daarom voor <b>enkele</b> formaten, die zo veel mogelijk op elkaar lijken:</p>
      ${kader('Drie ontwerpprincipes', '<ol><li><b>Simplicity favors regularity.</b> Regelmaat houdt het eenvoudig: alle instructies zijn even lang, en de registervelden staan op vaste plaatsen.</li><li><b>Smaller is faster.</b> Kleiner is sneller: 32 registers, zodat een nummer in 5 bits past.</li><li><b>Good design demands good compromises.</b> Een goed ontwerp sluit goede compromissen: een paar formaten in plaats van één, zodat er plaats is voor een constante.</li></ol>')}
      <h3>R-type: rekenen met drie registers</h3>${velden('R')}
      <h3>I-type: rekenen met een constante, en loads</h3>${velden('I')}
      <p>rs2 en funct7 maken plaats voor een immediate van <b>12 bits</b>. Nu weet je waarom die van −2048 tot 2047 gaat: het is een signed getal van 12 bits.</p>
      <h3>S-type: stores</h3>${velden('S')}
      <p>Een store heeft twee bronnen (het adres en de data) en geen bestemming. Er is dus geen rd. De immediate is in twee stukken geknipt. Dat ziet er vreemd uit, maar er is een goede reden voor.</p>
      <h2>Waarom die knip?</h2>
      <p>Leg de drie formaten onder elkaar. rs1 staat altijd op dezelfde plaats. rs2 ook, en rd ook. De hardware kan de registers dus al beginnen lezen <b>voor ze weet welke instructie het is</b>. Dat wint tijd bij elke instructie. De twee stukken van de immediate weer samenvoegen kost niets: dat zijn enkel draden die anders lopen. In module 5 bouw je die hardware.</p>`);
    uitgewerkt(root, 'Zet sub x5, x6, x7 om', 'Gebruik: opcode 0110011, funct3 000 en funct7 0100000.', ['Het is een R-type: drie registers.', 'rd = 5 = 00101, rs1 = 6 = 00110, rs2 = 7 = 00111.', `Zet alles in volgorde: ${velden('R', w('sub', { rd: 5, rs1: 6, rs2: 7 }))}`, `In groepen van vier: ${H(w('sub', { rd: 5, rs1: 6, rs2: 7 }))}.`]);
    uitgewerkt(root, 'Zet sw x9, 120(x10) om', 'Gebruik: opcode 0100011 en funct3 010.', ['Het is een S-type. De data zit in x9, dus rs2 = 9 = 01001. Het adres zit in x10, dus rs1 = 10 = 01010.', `120 in 12 bits is <code>${tweeB(120, 12)}</code>.`, `Knip: de hoogste 7 bits zijn <code>${tweeB(120, 12).slice(0, 7)}</code>, de laagste 5 zijn <code>${tweeB(120, 12).slice(7)}</code>.`, `${velden('S', w('sw', { rs1: 10, rs2: 9, imm: 120 }))}`, `Als word: ${H(w('sw', { rs1: 10, rs2: 9, imm: 120 }))}.`]);
    const d = demo(root, 'Zet een instructie om', '<p>Typ een instructie, of kies een voorbeeld.</p><div class="velder"><label class="lang">Instructie<input type="text" value="lw t0, 8(a0)" spellcheck="false" autocapitalize="off" autocomplete="off"></label></div>');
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
    tekst(root, `<h2>De andere richting: van bits naar assembly</h2>
      <p>Begin altijd bij de opcode. Die zegt welk formaat het is, en dus hoe je de rest moet knippen. Je hoeft deze codes niet van buiten te leren.</p>
      ${tabel(['Opcode', 'Formaat', 'Instructies'], [['0110011', 'R', 'add, sub, and, or, xor, sll, srl, sra, slt'], ['0010011', 'I', 'addi, andi, ori, xori, slli, srli, srai, slti'], ['0000011', 'I', 'loads'], ['0100011', 'S', 'stores'], ['1100011', 'B', 'beq, bne, blt, bge'], ['1101111', 'J', 'jal'], ['1100111', 'I', 'jalr'], ['0110111', 'U', 'lui']].map(r => [`<code>${r[0]}</code>`, ...r.slice(1)]))}`);
    uitgewerkt(root, 'Wat betekent 0x00578833?', 'Dit voorbeeld komt uit het boek.', [`Schrijf binair: <code>${perVier(tweeB(0x00578833, 32))}</code>.`, 'De laagste 7 bits zijn de opcode: 0110011. Dat is een R-type.', `Knip volgens dat formaat: ${velden('R', 0x00578833)}`, 'funct7 en funct3 zijn 0, dus het is <code>add</code>.', 'rd = 16, rs1 = 15 en rs2 = 5: <b>add x16, x15, x5</b>.']);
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
    tekst(root, `<p>In één instructie kan het niet: er moeten ook een opcode en een registernummer bij. De oplossing: doe het in twee keer.</p>
      <h2>lui en addi</h2>
      <p><code>lui rd, imm</code> (load upper immediate) zet een getal van 20 bits in de <b>hoogste</b> 20 bits van een word, en maakt de laagste 12 bits 0. Daarna vult <code>addi</code> die laatste 12 bits in. En 20 + 12 = 32. lui heeft een eigen formaat met veel plaats voor de constante:</p>
      <h3>U-type: lui en auipc</h3>${velden('U')}
      ${naast('li t0, 0x12345678', 'lui  t0, 0x12345\naddi t0, t0, 0x678', 'Jij schrijft', 'De assembler maakt')}
      <p>Vijf hexadecimale cijfers zijn 20 bits, en drie cijfers zijn er 12. Je knipt het getal dus na het vijfde cijfer. Een kleine constante zoals 18 past in 12 bits. Dan is <code>li</code> maar één instructie.</p>
      <h2>Een addertje: addi kan ook aftrekken</h2>
      <p>De immediate van addi is signed. Begint het laatste stuk met een bit 1, dan telt addi een <b>negatief</b> getal op. Je komt dan 2¹² = 4096 te laag uit. Tel daarom vooraf 1 op bij het getal van lui, want 1 in lui is 4096 waard.</p>`);
    uitgewerkt(root, 'Laad 0x00ABC9A0', 'Welke twee instructies maakt de assembler?', ['Knip: 0x00ABC en 0x9A0.', '9 is 1001: de hoogste bit van het laatste stuk is 1. addi leest 0x9A0 dus als negatief.', `Welk getal? 0x9A0 = ${0x9A0}, en ${0x9A0} − 4096 = −${4096 - 0x9A0}.`, 'Verhoog het eerste stuk met 1: 0x00ABD.', code(`lui  t0, 0xABD\naddi t0, t0, -${4096 - 0x9A0}`), `Controle: 0xABD000 − ${4096 - 0x9A0} = 0x${(0xABD000 - (4096 - 0x9A0)).toString(16).toUpperCase()}. Klopt.`]);
    const P = Riscv.assembleer('lus:\n  slli t1, t0, 2\n  add  t1, a0, t1\n  lw   t1, 0(t1)\n  bne  t1, a1, klaar\n  addi t0, t0, 1\n  j    lus\nklaar:\n  mv   a0, t0');
    tekst(root, `<h2>Hoe ver is het label?</h2>
      <p>Een branch heeft een opcode, een funct3 en twee registers nodig. Er blijven 12 bits over voor het doel. Een volledig adres past daar niet in. Maar hoe ver spring je meestal? Bij een if of een lus zijn dat een paar instructies. Dus bewaart de instructie niet het adres van het doel, maar de <b>afstand</b>:</p>
      <p class="formule">doel = PC + afstand</p>
      ${kader('PC-relative addressing', '<p>Het adres is de som van de PC en een constante in de instructie. Staat het hele programma op een andere plaats in het geheugen, dan blijven de afstanden dezelfde.</p>')}
      <p>Dit is de lus “zoek het eerste verschil”. De afstanden zijn door de assembler berekend:</p>
      ${tabel(['Adres', 'Instructie', 'Afstand', 'Doel'], P.instr.map(i => [`<code>${Riscv.hex(i.adres, 5)}</code>`, `<code>${i.tekst}</code>`, i.doel ? `${i.imm > 0 ? '+' : '−'}${Math.abs(i.imm)}` : '', i.doel ? `<code>${Riscv.hex(i.adres + i.imm, 5)}</code>` : '']), { rij: k => P.instr[k].doel ? 'hier' : '' })}
      <p>Vooruit springen is een positieve afstand, terug is een negatieve. Tel je op vanaf de sprong zelf: drie instructies verder is 3 · 4 = 12 bytes.</p>
      <h2>Dubbel zo ver met dezelfde bits</h2>
      <p>Instructies staan altijd op een <b>even</b> adres. De laatste bit van de afstand is dus altijd 0. Die bewaar je niet. Zo stellen 12 bits een afstand van 13 bits voor.</p>
      <h3>B-type: branches</h3>${velden('B')}
      <h3>J-type: jal</h3>${velden('J')}
      ${tabel(['Instructie', 'Bits voor de afstand', 'Bereik vanaf de PC'], [['branch (<code>beq</code>, …)', '12, dus 13 met de vaste 0', `−4096 tot +4094 bytes: ongeveer 4 KiB ver`], ['<code>jal</code>', '20, dus 21 met de vaste 0', 'ongeveer 1 MiB ver'], ['<code>auipc</code> + <code>jalr</code>', '20 + 12', 'elk adres binnen ongeveer 2 GiB']])}
      <p>De bits van de immediate staan bij B en J door elkaar. Dat is weer om de hardware eenvoudig te houden. Het boek noemt deze formaten SB en UJ. Module 5 toont waarom ze zo zijn.</p>
      <p><code>auipc rd, imm</code> (add upper immediate to PC) doet hetzelfde als lui, maar telt er de PC bij op. Zo bereken je elke afstand vanaf de PC, ook als het programma op een andere plaats in het geheugen staat.</p>`);
    uitgewerkt(root, 'Een branch die te ver is', '<code>beq t0, zero, L</code>, maar L ligt 20 KiB verder.', ['Een branch komt maar 4 KiB ver. <code>jal</code> komt 1 MiB ver, maar heeft geen voorwaarde.', 'Keer de voorwaarde om, en spring met de branch <b>over</b> de jal:', code('  bne t0, zero, verder\n  jal zero, L\nverder:'), 'De assembler doet dit vanzelf.']);
    tekst(root, `<h2>Pseudo-instructions</h2>
      <p><b>Core instructions</b> kan je rechtstreeks in 32 bits schrijven. <b>Pseudo-instructions</b> niet. De assembler vervangt ze door één of twee core instructions. Zo blijft de hardware klein, en je code leesbaar.</p>
      ${tabel(['Pseudo-instruction', 'Wordt', 'Betekenis'], [['<code>nop</code>', '<code>addi zero, zero, 0</code>', 'doe niets'], ['<code>li rd, 5</code>', '<code>addi rd, zero, 5</code>', 'kleine constante'], ['<code>li rd, 0x12345678</code>', '<code>lui</code> + <code>addi</code>', 'grote constante'], ['<code>la rd, naam</code>', 'twee instructies', 'adres van een label'], ['<code>mv rd, rs</code>', '<code>addi rd, rs, 0</code>', 'kopieer'], ['<code>beqz rs, L</code>', '<code>beq rs, zero, L</code>', 'spring als 0'], ['<code>bnez rs, L</code>', '<code>bne rs, zero, L</code>', 'spring als niet 0'], ['<code>blez rs, L</code>', '<code>bge zero, rs, L</code>', 'spring als ≤ 0'], ['<code>j L</code>', '<code>jal zero, L</code>', 'spring altijd'], ['<code>jr rs</code>', '<code>jalr zero, 0(rs)</code>', 'spring naar het adres in rs'], ['<code>call f</code>', 'een of twee instructies', 'roep f op'], ['<code>ret</code>', '<code>jalr zero, 0(ra)</code>', 'keer terug']])}
      <p>Zie je in een debugger meer instructies dan je schreef, dan komt het hierdoor.</p>
      <h2>Overzicht: vier manieren om iets aan te duiden</h2>
      <p>Een instructie moet zeggen waar haar operand zit. Zo’n manier heet een <b>addressing mode</b>. RISC-V heeft er vier, en je kent ze nu allemaal:</p>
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
    tekst(root, `<h2>Een leugen rechtzetten</h2>
      <p>Tot nu toe deden we alsof het programma ergens apart stond, naast registers en geheugen. Dat klopt niet. Je weet nu dat een instructie een word van 32 bits is. En een word kan je bewaren in het <b>geheugen</b>, zoals elk ander getal. Dat is precies wat er gebeurt.</p>
      ${kader('Stored-program computer', '<ol><li>Instructies worden voorgesteld als getallen.</li><li>Programma’s staan in het geheugen en kunnen gelezen en geschreven worden, net als data.</li></ol>')}
      <p>In hetzelfde geheugen staan dus door elkaar: een tekstverwerker, de brief die je schrijft, een compiler, en de code die hij maakt. Wil je iets anders doen, dan laad je een ander programma en laat je de PC ernaar wijzen. Aan de hardware verandert niets.</p>
      <h2>Wat volgt daaruit?</h2>
      <ul><li><b>Programma’s zijn data voor andere programma’s.</b> Een compiler schrijft instructies zoals een tekstverwerker letters schrijft. Je browser doet dat zelfs terwijl een webpagina draait: hij zet JavaScript om in machine code en springt ernaartoe.</li>
      <li><b>Je kan een programma verspreiden als een bestand</b> met getallen. Het werkt op elke computer met dezelfde ISA. Dat heet <b>binary compatibility</b>.</li>
      <li><b>Eén geheugen volstaat</b> voor programma en data. Dat houdt de hardware eenvoudig.</li></ul>
      <h2>Drie stappen, steeds opnieuw</h2>
      <p>Wat moet de processor nu eigenlijk doen? Verrassend weinig:</p>
      ${kader('Fetch, decode, execute', '<ol><li><b>Fetch</b>: haal het word op dat op het adres in de PC staat.</li><li><b>Decode</b>: lees dat word als instructie. Welke is het, en met welke registers?</li><li><b>Execute</b>: voer ze uit. Pas registers, geheugen en PC aan.</li></ol>')}`);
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
      <p>Zo wordt het grote probleem kleiner. Een schakeling bouwen die Python uitvoert, lijkt onbegonnen werk. Een schakeling die een word ophaalt, een paar formaten herkent en ongeveer 50 eenvoudige instructies uitvoert, is haalbaar. Die bouw je in module 4 en 5. En hoe je van C naar deze instructies komt, is het onderwerp van module 3.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Hoe weet de processor of een word een getal of een instructie is?', juist: 1, uitleg: 'De betekenis volgt uit het gebruik. Dat is hetzelfde idee als in het eerste deel van deze module.', opties: [['Dat staat in een extra bit'], ['Dat weet hij niet: wat hij via de PC ophaalt, behandelt hij als instructie'], ['Instructies staan altijd op een even adres', 'Dat geldt ook voor veel data.']] },
      { v: 'Door een fout wijst de PC naar een array met getallen. Wat gebeurt er?', juist: 1, uitleg: 'De processor leest de getallen als instructies. Meestal komt hij snel iets ongeldigs tegen.', opties: [['De processor slaat de array over'], ['Hij probeert de getallen uit te voeren als instructies'], ['De array wordt gewist']] },
      { v: 'Een programma voor RISC-V werkt niet op een laptop met x86. Waarom?', juist: 0, uitleg: 'Dezelfde bits betekenen op x86 iets anders, of niets.', opties: [['De ISA verschilt'], ['Het geheugen is te klein'], ['De klok is anders']] },
    ]);
    kern(root, ['<b>Stored program</b>: instructies zijn getallen, en ze staan in hetzelfde geheugen als data.', 'Een ander programma laden maakt van dezelfde machine een ander toestel.', 'De processor herhaalt <b>fetch, decode, execute</b>. De PC zegt welke instructie aan de beurt is.', 'Een sprong is niets anders dan een nieuwe waarde in de PC.']);
    return stop;
  },
});
