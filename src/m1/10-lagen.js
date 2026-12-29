/* Module 1 · abstractielagen, ISA tegenover microarchitecture, evolutie */
const bin4 = v => v.toString(2).padStart(4, '0');
/* Optellen van 5 en 3, kolom per kolom, zoals een ripple carry adder het doet */
const kolommen = (a, b) => { let c = 0; return [0, 1, 2, 3].map(i => { const p = a >> i & 1, q = b >> i & 1, t = p + q + c, r = [c, p, q, t & 1]; c = t >> 1; return r; }); };
const REIS = () => {
  const w = Riscv.codeer({ naam: 'add', rd: 10, rs1: 10, rs2: 11 }), b = w.toString(2).padStart(32, '0'), v = [[0, 7], [7, 12], [12, 17], [17, 20], [20, 25], [25, 32]].map(([p, q]) => b.slice(p, q));
  return [
    { vraag: 'Hoe zeg je wat er moet gebeuren, zonder aan de hardware te denken?', doet: 'Een programmeertaal geeft je variabelen, uitdrukkingen en functies. Je schrijft <b>wat</b> je wil berekenen.', in: 'jouw idee', uit: 'broncode in C',
      vb: code('int som(int a, int b) {\n    return a + b;\n}'), open: 'Een processor begrijpt geen C. Wie vertaalt dit?', meer: ['m3-types', 'module 3'] },
    { vraag: 'Hoe wordt C iets wat de processor kan uitvoeren?', doet: 'De compiler kiest instructies en registers die samen hetzelfde doen als jouw code.', in: 'broncode in C', uit: 'instructies van de ISA',
      vb: `${code('som:\n    add a0, a0, a1\n    ret')}<p>a en b staan bij de start in de registers <code>a0</code> en <code>a1</code>. Het resultaat moet in <code>a0</code> komen.</p>`, open: 'Welke instructies mag de compiler gebruiken, en wat doen ze precies?', meer: ['m3-toolchain', 'module 3'] },
    { vraag: 'Wat mag software van een processor verwachten?', doet: 'De Instruction Set Architecture (ISA) is een <b>afspraak</b>. Ze legt vast welke registers en instructies er zijn, wat elke instructie doet, en met welke bits je ze schrijft.', in: 'instructies van de compiler', uit: 'een rij bits met een vaste betekenis',
      vb: `${tabel(['funct7', 'rs2', 'rs1', 'funct3', 'rd', 'opcode'], [v.map(x => `<code>${x}</code>`), ['', 'a1', 'a0', '', 'a0', '']])}<p><code>add a0, a0, a1</code> wordt ${Riscv.hex(w, 8)}. Afspraak: tel a0 en a1 op en zet de som in a0.</p>`, open: 'Een afspraak voert zelf niets uit. Welke machine houdt zich eraan?', meer: ['m2-toestand', 'module 2'] },
    { vraag: 'Hoe voert een machine zo’n instructie uit?', doet: 'De processor haalt de instructie op, leest de registers, laat de ALU rekenen en schrijft het resultaat terug.', in: 'de bits van de instructie', uit: 'een taak voor elk onderdeel, zoals “ALU, tel op”',
      vb: `${keten([['Fetch', 'haal add op'], ['Decode', 'a0 = 5, a1 = 3'], ['ALU', '5 + 3'], ['Schrijf', 'a0 = 8']])}<p>We roepen hier <code>som(5, 3)</code> op.</p>`, open: 'De ALU moet kunnen optellen. Hoe bouw je dat?', meer: ['m5-onderdelen', 'module 5'] },
    { vraag: 'Hoe beschrijf je een onderdeel dat kan optellen?', doet: 'In een hardware description language beschrijf je de schakeling. Een tool zet die beschrijving om in poorten.', in: 'wat het onderdeel moet doen', uit: 'poorten en hun verbindingen',
      vb: `${code('assign Sum      = a ^ b ^ CarryIn;\nassign CarryOut = a & b | a & CarryIn | b & CarryIn;')}${tabel(['Bit', 3, 2, 1, 0], ['CarryIn', 'a = 5', 'b = 3', '<b>Sum = 8</b>'].map((n, r) => [n, ...kolommen(5, 3).reverse().map(k => r === 3 ? `<b>${k[r]}</b>` : k[r])]), { cls: 'regs' })}<p>Elke kolom is één kleine adder. Zijn CarryOut is de CarryIn van de kolom links ervan.</p>`, open: 'Waarvan maak je een poort?', meer: ['m4-bouwstenen', 'module 4'] },
    { vraag: 'Hoe wordt een 0 of een 1 iets echts?', doet: 'Een poort bestaat uit transistoren. Een transistor is een schakelaar die je met elektriciteit aan- en uitzet.', in: 'poorten en verbindingen', uit: 'hoge en lage spanning op draden',
      vb: `${tabel(['Draad', 'Sum 3', 'Sum 2', 'Sum 1', 'Sum 0'], [['Spanning', ...bin4(8).split('').map(x => x === '1' ? '<b>hoog</b>' : 'laag')], ['Bit', ...bin4(8)]])}<p>Samen lees je ${bin4(8)}. Dat is 8.</p>`, open: '', meer: ['m1-computer', 'chips maken'] },
  ];
};
/* Klikbare lagen met de stappenbalk: elke laag eindigt met de vraag die de volgende laag beantwoordt */
function laagreis(root) {
  const R = REIS(), el = demo(root, 'Volg a + b naar beneden', '<p>Klik op een laag, of ga stap voor stap. Elke laag eindigt met een vraag voor de laag eronder.</p>');
  const balk = add(el, '<div></div>'), v = add(el, `<div class="laagreis"><div class="trap" role="group" aria-label="Lagen">${LAGEN.map(([n, s, t], i) => `<button type="button" class="${t ? 'tussen' : ''}" data-l="${i}">${n}${s ? `<small>${s}</small>` : ''}</button>`).join('')}</div><div class="laag" aria-live="polite"></div></div>`);
  const stop = speler(balk, R.length, i => {
    const s = R[i]; v.querySelectorAll('[data-l]').forEach((b, k) => { b.setAttribute('aria-pressed', k === i); b.classList.toggle('af', k < i); });
    $('.laag', v).innerHTML = `<h3>${s.vraag}</h3><p>${s.doet}</p><dl><dt>Krijgt</dt><dd>${s.in}</dd><dt>Geeft door</dt><dd>${s.uit}</dd></dl><div class="vb">${s.vb}</div><p>${s.open ? `<b>Nog open:</b> ${s.open}` : '<b>Klaar.</b> De som staat nu in a0. Voor de programmeur is het gewoon <code>som(5, 3) == 8</code>.'} <a href="#${s.meer[0]}">Meer in ${s.meer[1]}</a></p>`;
  }, 5000);
  v.addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b) stop.naar(+b.dataset.l); });
  return stop;
}

deel(1, 'lagen', 'Abstractielagen', {
  lead: 'Je schrijft <b>a + b</b>. Hoe wordt dat een elektrisch signaal in een chip?',
  bron: 'Slides 1 · boek §1.3–1.5 en §2.5',
  bouw(root) {
    tekst(root, `<p>Een chip kent geen a, geen b en geen plusteken. Er zijn enkel draden met een hoge of een lage spanning. De afstand tussen jouw code en die draden is te groot voor één stap.</p>
      <p>Daarom zitten er lagen tussen. Elke laag lost <b>één probleem</b> op en steunt op de laag eronder.</p>`);
    const stop = laagreis(root);
    tekst(root, `<h2>Waarom werkt men met lagen?</h2>
      <ul><li><b>Je hoeft niet alles te kennen.</b> Je schreef a + b zonder één transistor te kennen.</li>
      <li><b>Je kan een laag vervangen.</b> Een nieuwe processor voert oude programma’s uit, zolang hij dezelfde ISA heeft.</li>
      <li><b>Je kan een laag hergebruiken.</b> Eén compiler dient voor alle C-programma’s, één adder voor elke optelling.</li></ul>
      <p>In de figuur zijn de volle blokken talen of afspraken. De gestreepte blokken zijn de vertaling naar de laag eronder: een compiler of een processor.</p>
      ${kader('Abstractie', '<p>Je laat details weg en houdt enkel de eigenschappen over die je voor een bepaald doel nodig hebt.</p>')}
      ${kader('Abstract machine', '<p>Een computer zoals je hem op één laag ziet. Voor een programmeur is het een machine die C uitvoert. Voor wie een compiler schrijft, is het een machine die RISC-V-instructies uitvoert. Voor wie een processor bouwt, is het een digitale schakeling.</p>')}
      <p>Elke abstract machine wordt gebouwd met de abstract machine eronder.</p>`);
    sorteer(root, 'Op welke laag hoort dit thuis?', ['Programmeertaal', 'ISA', 'Processor', 'Digitale schakeling'], [
      ['Een variabele van het type int', 0, 'Variabelen en types bestaan in C. De ISA kent enkel registers en geheugen.'],
      ['De instructie add', 1, 'De ISA legt vast dat add bestaat en wat hij doet.'],
      ['De ALU', 2, 'De ALU is een onderdeel van de processor. De ISA zegt niet dat er een ALU moet zijn.'],
      ['Het register a0', 1, 'Software gebruikt a0 bij naam, dus hoort het bij de afspraak. Hoe de processor registers bouwt, staat niet in de ISA.'],
      ['Een AND-poort', 3, 'Met poorten bouw je onderdelen zoals een ALU.'],
      ['Een for-lus', 0, 'De compiler maakt er instructies met sprongen van.'],
      ['Een pipeline', 2, 'Een pipeline is een manier om instructies sneller uit te voeren. Software merkt enkel de tijd.'],
      ['Een transistor', 3, 'Een poort bestaat uit transistoren.'],
    ]);
    kern(root, ['Een computersysteem is opgebouwd uit <b>abstractielagen</b>. Elke laag verbergt de details van de laag eronder.', 'De drie lagen van deze cursus zijn een programmeertaal (<b>C</b>), een ISA (<b>RISC-V</b>) en een hardware description language (<b>SystemVerilog</b>).', 'De <b>compiler</b> vertaalt van C naar de ISA. De <b>processor</b> is de schakeling die de ISA uitvoert.', 'De <b>ISA</b> is de grens tussen software en hardware.']);
    return stop;
  },
});

deel(1, 'isa', 'ISA en microarchitecture', {
  lead: 'De ISA zegt <b>wat</b> een instructie doet. De microarchitecture zegt <b>hoe</b> een processor dat klaarspeelt.',
  bron: 'Slides 1 · boek §1.4, §4.6 en §4.11',
  bouw(root) {
    tekst(root, `<p>Denk aan een klok. Elke klok toont de tijd en laat je een alarm zetten. Binnenin zit bij de ene een slinger en bij de andere een kwartskristal. Wie de klok kan lezen, kan ze allebei gebruiken.</p>
      <p>Bij processoren is dat ook zo. Hieronder staan twee processoren met <b>dezelfde ISA</b>. Ze voeren hetzelfde programma uit en geven hetzelfde resultaat. Binnenin werken ze anders.</p>`);
    const d = demo(root, 'Eén programma, twee processoren', '<p>Het programma bestaat uit instructies die niet op elkaar moeten wachten. Voorspel eerst: is B altijd sneller?</p>');
    regelaars(d, [['n', 'Aantal instructies', 1, 6, 1, 4]], ({ n }) => {
      let u = $('[data-u]', d); u ??= add(d, '<div data-u style="margin-top:12px"></div>');
      const L = 34, S = 600 / 4800, tA = n * 800, tB = (n + 4) * 200, H = 17;
      const rij = (y, i, t, delen, duur) => `<text class="as" x="${L - 12}" y="${y + 7}">${i + 1}</text>` + Array.from({ length: delen }, (_, k) => `<rect x="${L + (t + k * duur) * S}" y="${y}" width="${duur * S - 1.5}" height="14" rx="2"/>`).join('');
      const blok = (y, naam, t, f) => `<text class="kop" x="0" y="${y}">${naam}</text>${Array.from({ length: n }, (_, i) => f(y + 14 + i * H, i)).join('')}<path class="eind" d="M${L + t * S} ${y + 10}V${y + 16 + 6 * H}"/><text class="as" x="${L + t * S + 6}" y="${y + 9 + 6 * H}" style="text-anchor:start">${duizend(`${t}`)} ps</text>`;
      u.innerHTML = `<div class="schuif"><svg class="beeld tijdlijn" style="max-width:760px;--min:520px" viewBox="0 0 700 290" role="img" aria-label="Processor A heeft ${tA} ps nodig, processor B ${tB} ps">${blok(10, 'Processor A: één instructie per lange cyclus van 800 ps', tA, (y, i) => rij(y, i, i * 800, 1, 800))}${blok(160, 'Processor B: pipeline met vijf stappen van 200 ps', tB, (y, i) => rij(y, i, i * 200, 5, 200))}</svg></div>
        <p style="margin-top:8px">Resultaat: bij beide hetzelfde. Tijd: A ${duizend(`${tA}`)} ps, B ${duizend(`${tB}`)} ps. <b>${tA < tB ? 'A is hier sneller: één instructie duurt in B langer.' : `B is ${komma(tA / tB, 2)} keer sneller, want de instructies overlappen.`}</b></p>`;
    }, 0);
    tekst(root, `<p>De tijden komen uit het voorbeeld van het boek. Module 5 bouwt beide processoren.</p>
      ${kader('Microarchitecture', '<p>De organisatie van een processor: de belangrijkste onderdelen, hoe ze verbonden zijn en hoe ze gestuurd worden. De slides spreken van de <b>implementation</b> van een ISA.</p>')}
      <h2>Het verschil</h2>
      ${tabel(['', 'ISA', 'Microarchitecture'], [
        ['<b>Vraag</b>', 'Wat doet een instructie?', 'Hoe voert deze processor ze uit?'],
        ['<b>Soort</b>', 'een afspraak', 'een ontwerp dat de afspraak volgt'],
        ['<b>Voorbeelden</b>', 'registers x0–x31, <code>add</code>, <code>lw</code>, de codering in bits', 'pipeline, forwarding, caches, branch prediction'],
        ['<b>Zichtbaar voor een programma?</b>', 'ja', 'enkel in de tijd die het duurt'],
        ['<b>In de formule voor CPU time</b>', 'beïnvloedt alle drie de factoren', 'beïnvloedt CPI en clock cycle time']])}
      <p>Eén ISA kan dus veel microarchitectures hebben: een kleine en zuinige, en een grote en snelle.</p>`);
    quiz(root, 'Voorspel wat er gebeurt', [
      { v: 'Je vervangt processor A door processor B, met dezelfde ISA. Moet je je programma opnieuw compileren?', juist: 1, uitleg: 'De instructies en hun gedrag blijven gelijk. Enkel de tijd verandert.', opties: [['Ja', 'De compiler vertaalt naar de ISA, en die is niet veranderd.'], ['Nee']] },
      { v: 'Je wil een C-programma van een RISC-V- naar een x86-processor verhuizen. Wat heb je nodig?', juist: 0, uitleg: 'De ISA is anders, dus de instructies moeten anders zijn. De broncode kan meestal blijven.', opties: [['Een compiler voor x86'], ['Niets, de machine code werkt overal', 'Een x86-processor geeft die bits een andere betekenis.'], ['Een andere programmeertaal', 'C hangt niet vast aan één ISA.']] },
      { v: 'Een nieuwe processor krijgt een grotere cache. Wat merkt een bestaand programma?', juist: 2, uitleg: 'Er zijn minder misses, dus de CPI kan dalen. Het resultaat blijft gelijk.', opties: [['Er zijn meer registers', 'Registers horen bij de ISA.'], ['Het geeft een ander resultaat', 'De ISA legt het resultaat vast.'], ['Het duurt mogelijk minder lang']] },
      { v: 'De ISA krijgt er een instructie bij. Wat gebeurt er met oude programma’s?', juist: 0, uitleg: 'De oude instructies doen nog altijd hetzelfde. De nieuwe gebruik je pas als de compiler ze kent en de processor ze uitvoert.', opties: [['Ze werken nog'], ['Ze werken niet meer', 'Er verdwijnt niets uit de afspraak.'], ['Ze worden vanzelf sneller', 'Ze gebruiken de nieuwe instructie niet.']] },
    ]);
    kern(root, ['<b>ISA</b>: welke registers en instructies er zijn, en wat ze doen. Het is de afspraak tussen software en hardware.', '<b>Microarchitecture</b>: hoe één concrete processor de ISA uitvoert.', 'Processoren met dezelfde ISA voeren <b>dezelfde programma’s</b> uit. Ze verschillen in snelheid, kost en verbruik.']);
  },
});

deel(1, 'evolutie', 'Wat blijft en wat verandert', {
  lead: 'De technologie verandert snel. De <b>ideeën</b> achter een computer blijven al meer dan een halve eeuw dezelfde.',
  bron: 'Slides 1 · boek §1.1, §1.5 en §1.7–1.8',
  bouw(root) {
    tekst(root, `<h2>Drie ideeën achter de informatierevolutie</h2>
      <ul><li><b>Universele digitale voorstelling</b>: getallen, tekst, geluid, beeld en ook programma’s stel je op één manier voor, met bits.</li>
      <li><b>Universele digitale computer</b>: één machine kan in principe elke soort verwerking uitvoeren.</li>
      <li><b>Universele digitale communicatie</b>: één netwerk verbindt al die computers.</li></ul>
      <p>Deze cursus gaat over het tweede idee. Daarvoor heb je ook een stuk van het eerste nodig.</p>
      <h2>Wat blijft</h2>
      ${tabel(['Laag', 'Al tientallen jaren hetzelfde'], [
        ['<b>Programmeertaal</b>', 'De meeste talen lijken op C.'],
        ['<b>ISA</b>', 'Het geheugen is één lange rij bytes. Er zijn instructies om te rekenen, te laden, te bewaren en te springen.'],
        ['<b>Hardware description language</b>', 'Schakelingen beschrijf je in een taal als Verilog.']])}
      <h2>Wat verandert</h2>
      <p>De <b>technologie</b>: hoeveel transistoren op een chip passen, hoeveel een geheugenchip kan bewaren, hoe snel de klok tikt. Die cijfers verouderen. In de cursus dienen ze enkel als voorbeeld.</p>
      <h2>Waarom tikt de klok niet sneller meer?</h2>
      ${keten([['Snellere klok', 'meer vermogen'], ['Meer warmte', 'niet af te voeren'], ['Klok stagneert', 'rond 2004'], ['Meer cores', 'op één chip']])}
      ${kader('Power wall', '<p>De grens waarbij een chip niet meer warmte kwijt kan. De clock rate stijgt sindsdien nog nauwelijks. Fabrikanten zetten in plaats daarvan meerdere processoren (cores) op één chip: <b>multi-core</b>.</p>')}`);
    check(root, 'Een programma gebruikt maar één core. Je koopt een computer met dubbel zoveel gelijke cores. Hoeveel sneller loopt het programma?', [['Twee keer', 'De extra cores hebben niets te doen voor dit programma.'], ['Niet of nauwelijks sneller', ''], ['Vier keer', '']], 1, 'Multi-core verhoogt de throughput. Eén programma wordt pas sneller als het zijn werk over cores verdeelt.');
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
