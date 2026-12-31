/* Module 2 · floating point */
deel(2, 'kommagetallen', 'Kommagetallen', {
  lead: 'Met 32 bits kan je tot ruim 4 miljard tellen, maar 0,5 kan je er niet mee schrijven. Voor zulke getallen, en ook voor heel grote, heb je een andere voorstelling nodig.',
  bron: 'Opname 02 Les 4, 4:12–13:27 · slides 2, p. 50–52 · boek §3.5',
  bouw(root) {
    tekst(root, `<p>Gehele getallen hebben twee beperkingen. Tussen 0 en 1 is er niets, en het bereik houdt ergens op. Je kan dat in software oplossen, bijvoorbeeld door een breuk als teller en noemer te bewaren. Dat is wel traag, en de getallen worden al snel heel lang. Daarom heeft hardware een eigen voorstelling. We bouwen ze op met twee ideeën die je van op school kent.</p>
      <h2>Cijfers na de komma</h2>
      <p>In 2,37 staat de 3 voor drie tienden en de 7 voor zeven honderdsten. Elke plaats is tien keer minder waard dan de vorige. Binair is elke plaats twee keer minder waard, dus na de komma komen ½, ¼, ⅛ enzovoort.</p>
      ${plaatswaarde([...'101,11'], [4, 2, 1, '', '½', '¼'], 'De bits 101,11 met hun waarden 4, 2, 1, een half en een kwart')}
      <p class="formule">101,11 = 4 + 1 + ½ + ¼ = 5,75</p>
      <p>Omgekeerd vermenigvuldig je het deel na de komma telkens met 2. Het cijfer dat voor de komma verschijnt, is de volgende bit. Voor 0,625 gaat dat zo.</p>
      ${tabel(['Berekening', 'Bit', 'Rest'], (() => { const r = []; let x = .625; while (x) { r.push([`${komma(x)} · 2 = ${komma(2 * x)}`, `<b>${2 * x >= 1 ? 1 : 0}</b>`, komma(2 * x % 1)]); x = 2 * x % 1; } return r; })())}
      <p>De rest is 0, dus je bent klaar. Het getal 0,625 is binair 0,101. Dat klopt, want ½ + ⅛ = 0,625.</p>
      ${extra(`<p>Probeer nu 0,1. Je krijgt 0,2, dan 0,4, 0,8, 1,6, 1,2 en opnieuw 0,4. Vanaf daar herhaalt alles zich. Binair heeft <b>0,1 oneindig veel cijfers</b>, zoals ⅓ decimaal. Een computer moet het dus afronden.</p>`)}
      <p>Zet je de komma altijd op dezelfde plaats, bijvoorbeeld in het midden van 32 bits, dan heet dat <b>fixed point</b>. Wat je achter de komma wint, verlies je ervoor. Met 16 bits voor de komma stopt het al bij 65 536, en heel kleine getallen kan je nog altijd niet schrijven.</p>
      <h2>Een komma die verschuift</h2>
      <p>Wetenschappers kennen dat probleem. De afstand tot de zon schrijven ze niet als 150 000 000 000 000 mm, maar als 1,5 · 10¹⁴ mm. Je noteert de belangrijke cijfers, en apart hoe ver de komma opschuift. Binair doe je hetzelfde met een macht van 2.</p>
      <p class="formule">waarde = (−1)<sup>s</sup> · M · 2<sup>E</sup></p>
      <p>Hierin geeft <b>s</b> het teken, met 0 voor positief en 1 voor negatief. <b>M</b> is de <b>significand</b>, de cijfers van het getal. <b>E</b> is de <b>exponent</b>, die zegt hoeveel plaatsen de komma opschuift. Omdat de komma niet vastligt, heten zulke getallen <b>floating point</b>.</p>
      <p>Zo kan je hetzelfde getal wel op meerdere manieren schrijven, want 1,5 · 10¹⁴ is ook 15 · 10¹³. Men spreekt daarom af dat er precies één cijfer voor de komma staat, en dat dat geen 0 is. Zo’n getal heet <b>normalized</b>. Binair is dat cijfer dan altijd een 1.</p>
      <p>Neem 13,25. Binair is 13 gelijk aan 1101 en 0,25 aan 0,01, samen 1101,01. Schuif de komma drie plaatsen naar links, en je krijgt</p>
      <p class="formule">13,25 = 1101,01 = 1,10101 · 2³</p>
      <p>Bij een klein getal schuift de komma naar rechts en is de exponent negatief. Zo is 0,0011 gelijk aan 1,1 · 2⁻³.</p>
      <p>Het aantal bits ligt vast, dus moet je ze verdelen. Meer bits voor M geven meer juiste cijfers, de <b>precisie</b>. Meer bits voor E laten grotere en kleinere getallen toe, het <b>bereik</b>. Welke verdeling heeft men gekozen?</p>`);
    kern(root, ['Na de binaire komma zijn de plaatsen ½, ¼, ⅛, … waard.', `Sommige getallen, zoals 0,1, hebben binair oneindig veel cijfers en worden afgerond. ${NIET}`, '<b>Floating point</b>: (−1)<sup>s</sup> · M · 2<sup>E</sup>, met teken, significand en exponent.', '<b>Normalized</b>: precies één 1 voor de komma.']);
  },
});

/* Getallenlijn met alle positieve waarden van het formaat 1-4-3 tot max */
function floatlijn(max, t) {
  const A = []; for (let v = 0; v < 120; v++) { const e = v >> 3, f = v & 7, w = e ? (1 + f / 8) * 2 ** (e - 7) : f / 8 * 2 ** -6; if (w <= max) A.push([w, e]); }
  const X = w => 12 + w / max * 404;
  return `<svg class="beeld floatlijn" style="max-width:516px" viewBox="0 0 430 74" role="img" aria-label="Alle voorstelbare getallen van 0 tot ${komma(max)}"><path class="aslijn" d="M12 44H418"/>${A.map(([w, e]) => `<path class="${e ? 'n' : 'd'}" d="M${X(w).toFixed(1)} 20V44"/>`).join('')}${t.map(([w, l]) => `<text class="as" x="${X(w)}" y="60">${l}</text>`).join('')}</svg>`;
}

deel(2, 'floats', 'Floating point in bits', {
  lead: 'Een computer bewaart het getal π als de bits <code>0x40490FDB</code>, die een waarde heel dicht bij π voorstellen. Na dit deel kan je zulke bits zelf lezen.',
  bron: 'Opname 02 Les 4, 13:27–39:21 · slides 2, p. 52–57 · boek §3.5',
  bouw(root) {
    const b = tweeB(0x40490FDB, 32);
    tekst(root, `<p>Teken, exponent en significand krijgen elk een vaste plaats in die bits. Bijna alle computers doen dat sinds 1980 volgens dezelfde standaard, <b>IEEE 754</b>. Een getal bestaat daarin uit drie velden: <b>s</b>, <b>exp</b> en <b>frac</b>.</p>
      ${tabel(['Formaat', 's', 'exp', 'frac', 'Totaal'], [['<b>single precision</b> (<code>float</code> in C)', 1, 8, 23, 32], ['<b>double precision</b> (<code>double</code> in C)', 1, 11, 52, 64], ['<b>oefenformaat</b> uit de les', 1, 4, 3, 8]])}
      <p>We werken met het oefenformaat, omdat je dat met de hand kan uitrekenen. De regels zijn overal dezelfde.</p>
      <h2>Gewone getallen</h2>
      <p>Het veld s is gewoon het teken. Bij de exponent ligt het moeilijker, want die kan negatief zijn. Men gebruikt geen two’s complement, maar telt bij E een vast getal op, de <b>bias</b>, zodat er nooit iets negatiefs in exp staat. Met k bits voor exp geldt:</p>
      <p class="formule">E = exp − bias &nbsp;&nbsp;met&nbsp;&nbsp; bias = 2<sup>k−1</sup> − 1</p>
      <p>De bias is dus 7 voor het oefenformaat, 127 voor single en 1023 voor double. Zo hoort een grotere exponent altijd bij een groter patroon. Omdat exp vóór frac staat, kan je positieve floats daardoor vergelijken alsof het gehele getallen zijn.</p>
      <p>Bij de significand kan je een bit uitsparen. Een normalized getal begint altijd met ‘1,’, dus die 1 hoef je niet te bewaren. In frac staat enkel wat na de komma komt, en M is 1,frac.</p>
      <p>Lees zo de bits 0 1001 010. De tekenbit is 0, dus het getal is positief. In exp staat 1001, of 9, en dus is E = 9 − 7 = 2. In frac staat 010, zodat M = 1,010 = 1,25. De waarde is 1,25 · 2² = <b>5</b>.</p>
      <h2>Nul en getallen dicht bij nul</h2>
      <p>Als elk getal met ‘1,’ begint, kan je 0 niet schrijven. Daarom hebben de patronen met enkel nullen in exp een eigen regel. Ze heten <b>denormalized</b>, en daarvoor geldt M = 0,frac en E = 1 − bias. Staan alle bits op nul, dan is het getal 0.</p>
      <p>Dat E hier 1 − bias is en niet 0 − bias, lijkt vreemd. Kijk daarom naar de overgang tussen de twee soorten.</p>
      ${tabel(['Bits', 'Soort', 'Berekening', 'Waarde'], [6, 7, 8, 9].map(v => { const e = v >> 3, f = v & 7; return [`<code>0 ${tweeB(e, 4)} ${tweeB(f, 3)}</code>`, e ? 'normalized' : 'denormalized', `${e ? 1 : 0},${tweeB(f, 3)} · 2${hoog('−6')}`, `${v}/512`]; }))}
      <p>De waarden lopen netjes door, want het zijn 6, 7, 8 en 9 gedeeld door 512. Dat kan enkel omdat beide soorten hier dezelfde exponent −6 gebruiken.</p>
      <h2>Oneindig en NaN</h2>
      <p>Ook exp met enkel enen is apart. Is frac dan 0, dan betekent het <b>oneindig</b>, bijvoorbeeld na 1/0. In alle andere gevallen is het <b>NaN</b>, ‘not a number’, zoals na 0/0. Alles samen zijn er dus drie gevallen.</p>
      ${tabel(['exp', 'Soort', 'E', 'M'], [['enkel nullen', 'denormalized', '1 − bias', '0,frac'], ['iets anders', 'normalized', 'exp − bias', '1,frac'], ['enkel enen', '∞ als frac 0 is, anders NaN', '', '']])}
      <h2>Welke getallen kan je schrijven?</h2>
      <p>De grootste gewone exponent in het oefenformaat is 1110, of 14, en dus E = 7. Het grootste getal is daarom 1,111 · 2⁷ = 240. Het kleinste boven nul is 0,001 · 2⁻⁶ = 1/512. Daartussen liggen de getallen niet gelijk verdeeld. Op deze lijn van 0 tot 8 is elk streepje een getal dat precies past.</p>
      ${floatlijn(8, [0, 1, 2, 4, 8].map(q => [q, q]))}
      <p>Bij elke macht van 2 wordt de afstand tussen twee buren dubbel zo groot. Een groot getal wordt dus ruwer afgerond dan een klein. Vlak bij nul ziet de lijn er zo uit, met in het groen de denormalized getallen. Ze vullen het gat tussen 0 en 1/64 met gelijke stapjes.</p>
      ${floatlijn(1 / 16, [[0, '0'], [1 / 64, '1/64'], [1 / 32, '1/32'], [1 / 16, '1/16']])}
      <h2>Terug naar π</h2>
      <p>Nu kan je <code>0x40490FDB</code> lezen. Verdeel de 32 bits in stukken van 1, 8 en 23.</p>
      <p class="formule"><code>${b[0]} ${b.slice(1, 9)} ${b.slice(9)}</code></p>
      <p>In exp staat 128, dus E = 128 − 127 = 1. Tel je de bits van 1,frac op, dan is M ongeveer ${komma(Math.fround(Math.PI) / 2, 7)}. De waarde is 2 · M, of ongeveer ${komma(Math.fround(Math.PI), 7)}. De echte π is 3,14159265…, dus vanaf het zevende cijfer na de komma klopt het niet meer.</p>`);
    kern(root, ['Drie velden: <b>s</b>, <b>exp</b> en <b>frac</b>. Single is 1 + 8 + 23 bits, double 1 + 11 + 52.', '<b>Normalized</b>: E = exp − bias en M = 1,frac. De bias is 2<sup>k−1</sup> − 1, dus 127 bij single en 1023 bij double.', '<b>Denormalized</b> (exp is 0): E = 1 − bias en M = 0,frac.', 'exp met enkel enen: ∞ als frac 0 is, anders NaN.', 'De afstand tussen twee floats verdubbelt bij elke macht van 2.']);
  },
});

deel(2, 'floatriscv', 'Rekenen met floats', {
  lead: 'Tel je in Python 0,1 en 0,2 op, dan krijg je 0,30000000000000004. Dat is geen fout in Python, maar een gevolg van de manier waarop een computer kommagetallen bewaart.',
  bron: 'Opname 02 Les 4, 39:21–49:54 · slides 2, p. 58–61 · boek §3.5',
  bouw(root) {
    const F = v => { const q = new DataView(new ArrayBuffer(4)); q.setFloat32(0, v); return q.getUint32(0); }, B = v => { const b = tweeB(F(v), 32); return `${b[0]} ${b.slice(1, 9)} ${b.slice(9)}`; }, X = q => `${+q.toPrecision(12)}`.replace('.', ',');
    tekst(root, `<p>Waar die 4 vandaan komt, zie je als je zelf getallen omzet. Neem −6,5 in single precision. Het getal is negatief, dus s = 1. Verder werk je met 6,5, binair 110,1. Normaliseren geeft 1,101 · 2², dus E = 2, en in exp komt 2 + 127 = 129, of 1000 0001. In frac komt wat na de komma staat, 101, aangevuld met nullen.</p>
      <p class="formule"><code>${B(-6.5)}</code> = <code>${Riscv.hex(F(-6.5)).toUpperCase().replace('X', 'x')}</code></p>
      <p>Terug gaat het in de omgekeerde volgorde. <code>0x41480000</code> is <code>${B(12.5)}</code>. De tekenbit is 0 en in exp staat 130, dus E = 3. De significand is 1,1001 = 1,5625, en de waarde is 1,5625 · 8 = <b>12,5</b>.</p>
      <h2>Waar het misgaat</h2>
      ${extra(`<p>Die twee getallen pasten precies. Voor 0,1 lukt dat niet, want binair heeft het oneindig veel cijfers. In single precision bewaart de computer het dichtstbijzijnde getal, en dat is ongeveer ${X(Math.fround(.1))}. Zulke kleine <b>afrondingsfouten</b> zie je terug in 0,1 + 0,2. Test daarom nooit zomaar of twee floats gelijk zijn.</p>
      <p>Ook grote gehele getallen kunnen afgerond worden. De significand van single telt 24 bits, met de verborgen 1 erbij. Het getal 2²⁴ + 1 = 16 777 217 heeft er 25 nodig en wordt dus 16 777 216. Een float kan met andere woorden niet elk geheel getal van 32 bits voorstellen.</p>`)}
      ${tabel(['', 'Single', 'Double'], [['Kleinste normalized getal', '≈ 1,2 · 10⁻³⁸', '≈ 2,2 · 10⁻³⁰⁸'], ['Grootste getal', '≈ 3,4 · 10³⁸', '≈ 1,8 · 10³⁰⁸'], ['Juiste decimale cijfers', 'ongeveer 7', 'ongeveer 16']])}
      <p>Buiten dat bereik gebeurt er iets anders. Is een resultaat te groot, dan spreekt men van <b>overflow</b> en krijg je oneindig. Is het te klein om van 0 te onderscheiden, dan is dat <b>underflow</b> en krijg je 0. In de les wordt het kleinste getal van single, ongeveer 1,4 · 10⁻⁴⁵, door 2 gedeeld, en het antwoord is 0.</p>
      <p>RISC-V stopt het programma in geen van deze gevallen. Het noteert enkel in een statusregister, <code>fcsr</code>, wat er gebeurd is. Programma’s schrijven die daar goed mee omgaan, is een vak apart.</p>
      <h2>De instructies</h2>
      <p>De uitbreidingen F en D voegen 32 aparte registers toe, <code>f0</code> tot <code>f31</code>. De debugger toont er daarom meer dan de 32 die je al kende. De v-registers die je daar ook ziet, horen bij nog een andere uitbreiding, die we niet gebruiken. Een instructie op <code>.s</code> werkt met single precision, dezelfde instructie op <code>.d</code> met double.</p>
      ${tabel(['Soort', 'Single', 'Double'], [['Rekenen', '<code>fadd.s</code>, <code>fsub.s</code>, <code>fmul.s</code>, <code>fdiv.s</code>, <code>fsqrt.s</code>', '<code>fadd.d</code>, <code>fsub.d</code>, <code>fmul.d</code>, <code>fdiv.d</code>, <code>fsqrt.d</code>'], ['Vergelijken', '<code>feq.s</code>, <code>flt.s</code>, <code>fle.s</code>', '<code>feq.d</code>, <code>flt.d</code>, <code>fle.d</code>'], ['Load en store', '<code>flw</code>, <code>fsw</code>', '<code>fld</code>, <code>fsd</code>']])}
      <p>Niet alles staat in f-registers. Het adres bij een load of store is een geheel getal en komt uit een gewoon register. Ook een vergelijking geeft 0 of 1 in een gewoon register, zodat je er daarna met <code>beq</code> of <code>bne</code> op kan springen. Zo tel je twee floats uit het geheugen op, met in a0 het adres van de eerste.</p>
      ${code('flw    f0, 0(a0)      # eerste getal\nflw    f1, 4(a0)      # tweede getal, 4 bytes verder\nfadd.s f2, f0, f1     # f2 = f0 + f1\nfsw    f2, 8(a0)      # bewaar de som\nflt.s  t0, f0, f1     # t0 = 1 als f0 < f1')}
      <p>Stel dat 1,5 en 2,25 in het geheugen staan. In f2 komt dan 3,75, en de <code>fsw</code> bewaart dat vlak na het tweede getal. Omdat 1,5 kleiner is dan 2,25, wordt t0 gelijk aan 1.</p>
      <p>De simulator op deze site kent geen floating point, de ontwikkelomgeving van het vak wel. Hoe de hardware floats optelt en vermenigvuldigt, hoort niet bij de leerstof.</p>
      <p>Je weet nu hoe elke soort data in bits staat. Alleen over de instructies zelf hebben we het nog niet gehad.</p>`);
    kern(root, ['Getal naar bits: teken, binair schrijven, normaliseren, exp = E + bias, frac.', 'Bits naar getal: verdeel in 1, 8 en 23, trek 127 af en zet ‘1,’ voor frac.', 'Floats geven <b>afrondingsfouten</b>, <b>overflow</b> (∞) en <b>underflow</b> (0), zonder dat het programma stopt.', 'F en D voegen de registers f0 tot f31 toe. <code>.s</code> is single, <code>.d</code> is double.']);
  },
});
