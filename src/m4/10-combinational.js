/* Module 4 · digitale circuits en combinational logic */
const tabelBits = (kop, rijen, hier = -1) => `<div class="schuif"><table class="regs waarheid" style="width:auto"><tr>${kop.map(k => `<th scope="col">${k}</th>`).join('')}</tr>${rijen.map((r, i) => `<tr class="${i === hier ? 'nieuw' : ''}">${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`;
const doos = (x, y, b, h, t) => `<rect class="doos" x="${x}" y="${y}" width="${b}" height="${h}" rx="4"/><text x="${x + b / 2}" y="${y + h / 2}">${t}</text>`;

deel(4, 'poorten', 'Digitale circuits en poorten', {
  lead: 'Alle hardware in deze cursus bestaat uit <b>logic gates</b>: kleine schakelingen die met 0 en 1 rekenen.',
  bron: 'Slides 4 · les 4.1 · boek §A.1–A.2',
  bouw(root) {
    tekst(root, `<p>Een elektronische schakeling bestaat uit onderdelen die verbonden zijn met draden. Zet je op zo’n draad een spanning, dan gaat er stroom lopen. In een <b>digitaal circuit</b> spreekt men af dat op elke draad maar twee spanningen mogen voorkomen, bijvoorbeeld 0 volt en 5 volt. De lage noemen we 0, de hoge 1. Een draad draagt dan gewoon een bit.</p>
      <p>Door die afspraak kan een circuit veel storing verdragen. Meet een onderdeel 4,5 volt, dan weet het dat er 5 volt bedoeld was en geeft het weer netjes 5 volt door. Daarom kan je miljarden onderdelen aan elkaar hangen zonder dat de fouten zich opstapelen. Een versterker voor muziek is niet digitaal. Daar telt elke tussenliggende spanning mee, en storing wordt mee versterkt.</p>
      <p>Het verbazende is dat je voor een hele processor maar twee soorten onderdelen nodig hebt, twee soorten <b>CMOS-transistoren</b>. Een transistor is voor ons een schakelaar die je niet met je vinger bedient maar met een spanning. Een <b>nMOS</b> sluit (laat stroom door) als zijn stuurdraad 1 is. Een <b>pMOS</b> doet het omgekeerde en sluit als zijn stuurdraad 0 is. Zet van elk één onder elkaar, tussen de hoge en de lage spanning, en stuur ze met dezelfde draad A. Klik op A.</p>`);
    const t = demo(root, 'Twee schakelaars maken een NOT');
    const sluit = (y, toe) => `<circle class="knoopje" cx="200" cy="${y}" r="3"/><circle class="knoopje" cx="200" cy="${y + 40}" r="3"/>${draad(toe ? `M200 ${y}V${y + 40}` : `M200 ${y + 40}L222 ${y + 6}`, toe)}`;
    schakeling(t, { A: 0 }, 360, 240, s => {
      const y = 1 - s.A;
      return `${draad('M64 120H130M130 70V170M130 70H188M130 170H188', s.A)}${draad('M200 26V50', 1)}${draad('M200 90V150', y)}${draad('M200 190V214', 0)}${draad('M200 120H292', y)}${sluit(50, y)}${sluit(150, s.A)}<circle class="knoopje" cx="130" cy="120" r="4"/><circle class="knoopje" cx="200" cy="120" r="4"/>
        <text class="as" x="200" y="14">hoog (1)</text><text class="as" x="200" y="230">laag (0)</text><text class="as" x="258" y="70">pMOS</text><text class="as" x="258" y="170">nMOS</text>${ingang('A', 50, 120, s.A)}${uitgang(306, 120, y, 'Y')}`;
    }, s => `<p style="margin-top:8px">${s.A ? 'A = 1: de nMOS is gesloten en verbindt Y met laag. De pMOS is open. Dus Y = 0.' : 'A = 0: de pMOS is gesloten en verbindt Y met hoog. De nMOS is open. Dus Y = 1.'}</p>`);
    tekst(root, `<p>Y is dus altijd het omgekeerde van A. Zo’n klein circuit dat een vaste logische bewerking uitvoert, heet een <b>logic gate</b> of poort, en deze is de NOT-poort. Met vier transistoren maak je op dezelfde manier een NAND-poort, die eenvoudiger te bouwen is dan een gewone AND. Vanaf hier vergeten we de transistoren en de voedingsspanning. Ze zijn er nog wel, maar ze zitten verstopt achter een symbool. Kies hieronder een poort en probeer haar uit.</p>`);
    const d = demo(root, 'Probeer elke poort'), k = add(d, '<div style="margin-bottom:12px"></div>'), v = add(d, '<div class="twee"></div>'), st = { A: 1, B: 0 };
    const R = { AND: 'Y is 1 als A én B 1 zijn.', OR: 'Y is 1 als A of B 1 is, of allebei.', NOT: 'Y is het omgekeerde van A.', XOR: 'Y is 1 als precies één ingang 1 is.', NAND: 'AND, en dan omgekeerd.', NOR: 'OR, en dan omgekeerd.' };
    keuze(k, 'Poort', Object.keys(R).map(x => [x, x]), 'AND', p => {
      v.innerHTML = ''; const een = p === 'NOT', f = POORT[p], T = een ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]], tw = add(v, '<div></div>');
      const vers = s => { tw.innerHTML = `<p>${R[p]}</p>${tabelBits([...(een ? ['A'] : ['A', 'B']), 'Y'], T.map(r => [...r, f(...r)]), een ? s.A : s.A * 2 + s.B)}`; };
      const l = document.createElement('div'); v.prepend(l);
      schakeling(l, st, 280, een ? 100 : 130, s => { const y = f(s.A, s.B); vers(s); return een ? `${draad('M64 50H120', s.A)}${poort(p, 120, 50, y)}${ingang('A', 50, 50, s.A)}${uitgang(186, 50, y, 'Y')}` : `${draad('M64 35H90V56H124', s.A)}${draad('M64 95H90V74H124', s.B)}${poort(p, 122, 65, y)}${ingang('A', 50, 35, s.A)}${ingang('B', 50, 95, s.B)}${uitgang(188, 65, y, 'Y')}`; });
    });
    tekst(root, `<p>De tabel die bij elke combinatie van ingangen de uitgang geeft, heet een <b>truth table</b>. Kort schrijf je AND als A·B, OR als A + B en NOT als een streep boven de letter. Een poort mag ook meer dan twee ingangen hebben: een AND met vier ingangen geeft enkel 1 als ze alle vier 1 zijn.</p>
      <p>Naar een circuit kan je op twee manieren kijken. Van buiten is het een doos met ingangen en uitgangen. Vaak wil je alleen weten hoe de uitgangen van de ingangen afhangen: de <b>functional specification</b>, ook <b>behavior</b> genoemd. Van binnen is het een aantal kleinere circuits die met draden verbonden zijn: de <b>structure</b>. Hieronder zie je de binnenkant van een XOR die uit vier NAND-poorten is opgebouwd. De draden tussenin heten w1, w2 en w3.</p>`);
    const x = demo(root, 'XOR uit vier NAND-poorten', '<p>Klik op de ingangen en volg de draden. Een blauwe draad is 1.</p>');
    schakeling(x, { A: 1, B: 0 }, 480, 220, s => {
      const n = POORT.NAND, w1 = n(s.A, s.B), w2 = n(s.A, w1), w3 = n(w1, s.B), o = n(w2, w3);
      return `${draad('M64 60H90V101H124M90 60V41H234', s.A)}${draad('M64 160H90V119H124M90 160V179H234', s.B)}${draad('M176 110H204V59H234M204 110V161H234', w1)}${draad('M286 50H318V101H354', w2)}${draad('M286 170H318V119H354', w3)}
        <circle class="knoopje" cx="90" cy="60" r="4"/><circle class="knoopje" cx="90" cy="160" r="4"/><circle class="knoopje" cx="204" cy="110" r="4"/>
        ${poort('NAND', 124, 110, w1)}${poort('NAND', 234, 50, w2)}${poort('NAND', 234, 170, w3)}${poort('NAND', 354, 110, o)}${ingang('A', 50, 60, s.A)}${ingang('B', 50, 160, s.B)}${uitgang(420, 110, o, 'Y')}<text class="as" x="194" y="98">w1</text><text class="as" x="304" y="40">w2</text><text class="as" x="304" y="184">w3</text>`;
    });
    tekst(root, `<p>Je kan nagaan dat dit circuit echt een XOR is. Neem A = 1 en B = 0. Dan is w1 = NAND(1, 0) = 1. Daarna is w2 = NAND(1, 1) = 0 en w3 = NAND(1, 0) = 1. De uitgang is Y = NAND(0, 1) = <b>1</b>, en dat klopt, want precies één ingang is 1. De drie andere gevallen reken je op dezelfde manier na.</p>`);
    check(root, 'Hoe maak je een NOT met één NAND-poort?', [['Verbind beide ingangen met A', ''], ['Zet één ingang vast op 0', 'Dan is de uitgang altijd 1.'], ['Dat kan niet', '']], 0, 'NAND(A, A) is het omgekeerde van A·A, en dat is het omgekeerde van A.');
  },
});

deel(4, 'combinational', 'Combinational logic', {
  lead: 'Een <b>combinational</b> circuit heeft geen geheugen: de uitgang hangt enkel af van de ingangen van nu.',
  bron: 'Slides 4 · les 4.1 · boek §A.2–A.3',
  bouw(root) {
    tekst(root, `<p>Leg je twee keer dezelfde ingangen aan, dan komt er twee keer hetzelfde uit, wat er ook tussendoor gebeurd is. Een optelling is zo, en al de poorten van daarnet ook. Daarom kan je zo’n circuit altijd volledig beschrijven met een truth table of met een formule. De vraag is nu de omgekeerde: je weet welke tabel je wil, hoe kom je aan een circuit?</p>
      <p>Dat kan altijd met een vast recept. Kijk in de tabel naar de rijen waar de uitgang 1 moet zijn. Schrijf voor elke zo’n rij een AND die <b>precies</b> in die ene rij 1 geeft, en keer daarvoor elke ingang om die daar 0 is. Zo’n AND heet een <b>minterm</b>. Verbind daarna alle minterms met een OR. Maak hieronder je eigen tabel en kijk welke formule eruit volgt. Een accent betekent NOT, dus A′ is ‘niet A’.</p>`);
    const d = demo(root, 'Van truth table naar formule', '<p>Klik op de waarden van Y.</p>'), v = add(d, '<div class="twee"><div data-t></div><div data-f style="min-height:9em"></div></div>'), Y = [1, 0, 0, 0, 1, 1, 0, 0];
    const vers = () => {
      $('[data-t]', v).innerHTML = `<table class="regs waarheid" style="width:auto"><tr><th scope="col">A</th><th scope="col">B</th><th scope="col">C</th><th scope="col">Y</th></tr>${Y.map((y, i) => `<tr class="${y ? 'nieuw' : ''}"><td>${i >> 2 & 1}</td><td>${i >> 1 & 1}</td><td>${i & 1}</td><td><button type="button" data-i="${i}" style="height:28px" aria-label="Y in rij ${i + 1}">${y}</button></td></tr>`).join('')}</table>`;
      const m = Y.flatMap((y, i) => y ? [['A', 'B', 'C'].map((n, k) => i >> 2 - k & 1 ? n : `${n}′`).join('·')] : []);
      $('[data-f]', v).innerHTML = `<p><b>Y = ${m.length ? m.join(' + ') : '0'}</b></p><p>${m.length ? `${aantal(m.length, 'minterm', 'minterms')}, dus ${aantal(m.length, 'AND-poort', 'AND-poorten')} met 3 ingangen${m.length > 1 ? ` en één OR-poort met ${m.length} ingangen` : ''}.` : 'Geen enkele rij geeft 1.'}</p>`;
    };
    d.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { Y[b.dataset.i] ^= 1; vers(); $(`[data-i="${b.dataset.i}"]`, d).focus(); } }); vers();
    tekst(root, `<p>Omdat dit met elke tabel lukt, volstaan AND, OR en NOT om eender welk combinational circuit te bouwen. Zo’n verzameling poorten heet <b>universal</b>. Ook NAND alleen is universal. Geef je beide ingangen dezelfde draad, dan heb je een NOT. Een NAND met een NOT erachter is een AND. En A OR B is hetzelfde als NAND(A′, B′), een van de wetten van De Morgan. AND alleen is niet universal. Zijn alle ingangen 1, dan blijft elke uitgang 1, en dus kan je nooit een NOT maken.</p>
      <p>Universal betekent niet zuinig. Een optelling van twee getallen van 32 bits heeft 64 ingangen. Haar truth table heeft dan 2⁶⁴ rijen, ongeveer 4 miljard keer 4 miljard. Niemand kan daar minterms van bouwen. Met een slimmere opbouw lukt het met een paar honderd poorten, zoals je op de volgende pagina ziet. Zulke slimme omzettingen gebeuren tegenwoordig automatisch. Een programma maakt van een beschrijving een circuit, en dat heet <b>logic synthesis</b>. Voor combinational logic volstaat het daarom dat je kan zeggen wat het circuit moet doen.</p>
      <p>Een formule kan je ook zelf korter maken, met de rekenregels van de <b>Boolean algebra</b>. Een paar ken je van gewone getallen, zoals A·(B + C) = A·B + A·C. Andere zijn eigen aan bits: A + 1 = 1, A·0 = 0, A + A′ = 1 en A·A′ = 0. Zo wordt A·B + A·B′ gelijk aan A·(B + B′) = A·1 = A, en zijn twee AND-poorten en een OR overbodig. De wetten van De Morgan zeggen hoe je een NOT door haakjes duwt: (A + B)′ = A′·B′ en (A·B)′ = A′ + B′. In tekeningen zie je een NOT vaak als een klein bolletje aan de ingang of uitgang van een andere poort. Met zulke poorten bouw je een paar blokken die je overal terugziet.</p>`);
    check(root, 'Welke minterm hoort bij de rij A = 0, B = 1, C = 0?', [['A′·B·C′', ''], ['A·B′·C', 'Die is 1 in de rij 1, 0, 1.'], ['A′ + B + C′', 'Een minterm is een AND, geen OR.']], 0, 'A en C zijn 0 en worden dus omgekeerd, B niet.');
  },
});

deel(4, 'bouwstenen', 'Mux, decoder, adder en ALU', {
  lead: 'Met een paar vaste bouwstenen maak je de <b>rekeneenheid</b> van een processor.',
  bron: 'Slides 4 · les 4.1 · boek §3.2, §A.3 en §A.5',
  bouw(root) {
    tekst(root, `<p>Een processor moet voortdurend kiezen. Komt de tweede operand uit een register of uit de instructie zelf? En schrijven we de som weg of iets uit het geheugen? Dat kiezen doet een <b>multiplexer</b>, kort mux. Hij laat precies één van zijn ingangen door. De stuuringang <code>sel</code> bepaalt welke: bij 0 komt i0 door, bij 1 komt i1 door.</p>`);
    const d = demo(root, 'Binnenin een mux', '<p>Verander i0, i1 en sel. Enkel de gekozen ingang bereikt de uitgang.</p>');
    schakeling(d, { i0: 1, i1: 0, sel: 0 }, 450, 220, s => {
      const n = 1 - s.sel, a = s.i0 & n, b = s.i1 & s.sel, o = a | b;
      return `${draad('M64 41H214', s.i0)}${draad('M64 111H214', s.i1)}${draad('M64 185H104M84 185V129H214', s.sel)}${draad('M156 185H190V59H214', n)}${draad('M266 50H290V81H326', a)}${draad('M266 120H290V99H326', b)}<circle class="knoopje" cx="84" cy="185" r="4"/>
        ${poort('NOT', 104, 185, n)}${poort('AND', 214, 50, a)}${poort('AND', 214, 120, b)}${poort('OR', 322, 90, o)}${ingang('i0', 50, 41, s.i0)}${ingang('i1', 50, 111, s.i1)}${ingang('sel', 50, 185, s.sel)}${uitgang(388, 90, o, 'o')}`;
    });
    tekst(root, `<p>De twee AND-poorten werken als een slot. Door <code>sel</code> staat er altijd één open en één dicht. Met twee sel-bits kies je uit vier ingangen, met drie uit acht. Een grote mux is dan ook niets anders dan een decoder, die de juiste lijn kiest, met per ingang een AND en daarachter één OR. De ingangen mogen breder zijn dan 1 bit, bijvoorbeeld vier getallen van 32 bits waarvan er één doorkomt.</p>
      <p>Een <b>decoder</b> doet iets verwants. Hij krijgt een nummer binnen en zet precies de uitgang met dat nummer op 1. Met 3 ingangen zijn er 2³ = 8 uitgangen. Zo wijs je in een processor één register aan om in te schrijven.</p>`);
    const dc = demo(root, 'Een decoder met 3 ingangen', '<p>Klik op de ingangen. i2 is de bit met het meeste gewicht.</p>');
    schakeling(dc, { i2: 1, i1: 0, i0: 1 }, 400, 290, s => {
      const n = s.i2 * 4 + s.i1 * 2 + s.i0;
      return `${['i2', 'i1', 'i0'].map((k, i) => draad(`M64 ${95 + i * 50}H130`, s[k]) + ingang(k, 50, 95 + i * 50, s[k])).join('')}${doos(130, 10, 90, 270, 'decoder')}${[...Array(8)].map((_, i) => draad(`M220 ${26 + i * 34}H286`, +(i === n)) + uitgang(300, 26 + i * 34, +(i === n), `o${i}`)).join('')}`;
    }, s => `<p style="margin-top:8px">De ingangen vormen ${s.i2}${s.i1}${s.i0}, dat is ${s.i2 * 4 + s.i1 * 2 + s.i0}. Enkel uitgang o${s.i2 * 4 + s.i1 * 2 + s.i0} is 1.</p>`);
    tekst(root, `<p>Nu het rekenen. Een optelling maak je zoals je ze in de lagere school leerde: kolom per kolom van rechts naar links, met een overdracht naar de volgende kolom. Voor bits moet één kolom drie bits optellen, namelijk a, b en de overdracht die binnenkomt (<b>CarryIn</b>). Het resultaat is 0, 1, 2 of 3 en past in twee bits: de som voor deze kolom (<b>Sum</b>) en de overdracht voor de volgende (<b>CarryOut</b>). Zo’n circuit heet een <b>1-bit adder</b>, en met zijn drie ingangen heeft zijn truth table maar 8 rijen.</p>
      <p class="formule">Sum = a ⊕ b ⊕ CarryIn &nbsp;&nbsp;&nbsp; CarryOut = a·b + a·CarryIn + b·CarryIn</p>
      <p>Het teken ⊕ is XOR: Sum is 1 bij een oneven aantal enen, en CarryOut is 1 bij minstens twee enen. Zet nu meerdere van die adders naast elkaar en verbind elke CarryOut met de CarryIn links ervan.</p>`);
    const e = demo(root, 'Een adder van 4 bits', '<p>Klik op de bits van a en b en volg de overdracht van rechts naar links.</p>');
    schakeling(e, { a3: 0, a2: 1, a1: 1, a0: 0, b3: 0, b2: 0, b1: 1, b0: 1 }, 500, 230, s => {
      let c = 0, t = draad('M462 115H434', 0) + '<text class="as" x="474" y="115">0</text>';
      for (let i = 0; i < 4; i++) { const x = 384 - i * 104, a = s[`a${i}`], b = s[`b${i}`], q = a ^ b ^ c, u = a & b | a & c | b & c; t += `${draad(`M${x - 5} 46V90`, a)}${draad(`M${x + 35} 46V90`, b)}${draad(`M${x + 15} 140V170`, q)}${draad(i < 3 ? `M${x - 20} 115H${x - 54}` : `M${x - 20} 115H${x - 34}`, u)}<rect class="doos" x="${x - 20}" y="90" width="70" height="50" rx="4"/><text x="${x + 15}" y="115">+</text>${ingang(`a${i}`, x - 5, 32, a, '').replace('aria-label=" is', `aria-label="a${i} is`)}${ingang(`b${i}`, x + 35, 32, b, '').replace('aria-label=" is', `aria-label="b${i} is`)}<text class="as" x="${x - 5}" y="9">a${i}</text><text class="as" x="${x + 35}" y="9">b${i}</text>${uitgang(x + 15, 184, q)}<text class="as" x="${x + 15}" y="210">s${i}</text>`; c = u; }
      return `${t}<text class="as" x="22" y="115">${c}</text><text class="as" x="22" y="98">carry</text>`;
    }, s => { const g = k => [3, 2, 1, 0].reduce((q, i) => q * 2 + s[k + i], 0), a = g('a'), b = g('b'); return `<p style="margin-top:8px;min-height:3.4em">${a} + ${b} = ${a + b > 15 ? `${a + b - 16}, met een overdracht van 16. Het echte resultaat ${a + b} past niet in 4 bits.` : a + b}</p>`; });
    tekst(root, `<p>De eerste CarryIn is 0, want rechts van bit 0 is er niets. De laatste CarryOut gooit men weg, en daarom merkt RISC-V niets van overflow. Met 32 adders tel je zo getallen van 32 bits op, met een paar honderd poorten in plaats van een tabel met 2⁶⁴ rijen.</p>
      <p>Overflow moet de software dus zelf opsporen. Bij signed getallen kijk je naar de tekens. Twee positieve getallen met een negatieve som, of omgekeerd, is fout. Bij aftrekken gebeurt dat als een positief min een negatief getal negatief uitkomt, of omgekeerd. Bij unsigned getallen volstaat één branch, want een optelling is overgelopen als de som kleiner is dan een van de twee termen.</p>
      <p>RISC-V moet niet alleen optellen. Het circuit dat een van meerdere bewerkingen uitvoert, heet de <b>arithmetic logic unit</b> of <b>ALU</b>. Een ALU van 1 bit berekent <b>altijd alle</b> resultaten tegelijk, en een mux laat er daarna één door. De andere worden weggegooid. Dat lijkt verspilling, maar in hardware werkt alles toch al tegelijk, en iets niet uitvoeren zou extra poorten kosten.</p>`);
    const al = demo(root, 'Een ALU van 1 bit', '<p>Kies de bewerking en klik op de ingangen.</p>'), kk = add(al, '<div style="margin-bottom:12px"></div>'), st = { a: 1, b: 1, CarryIn: 0 }; let op = 2;
    const sch = schakeling(al, st, 440, 262, s => {
      const r = [s.a & s.b, s.a | s.b, s.a ^ s.b ^ s.CarryIn], u = s.a & s.b | s.a & s.CarryIn | s.b & s.CarryIn;
      return `${draad('M89 40H180M125 40V90H180M125 90V150H180', s.a)}${draad('M89 100H180M145 100V55H180M145 100V170H180', s.b)}${draad('M89 190H180', s.CarryIn)}<circle class="knoopje" cx="125" cy="40" r="4"/><circle class="knoopje" cx="125" cy="90" r="4"/><circle class="knoopje" cx="145" cy="100" r="4"/>
        ${doos(180, 25, 60, 45, 'AND')}${doos(180, 80, 60, 40, 'OR')}${doos(180, 135, 60, 65, '+')}${[47, 100, 167].map((y, i) => draad(`M240 ${y}H300`, r[i])).join('')}${doos(300, 25, 34, 165, 'mux')}${draad('M334 108H370', r[op])}${draad('M210 200V216', u)}
        ${ingang('a', 75, 40, s.a)}${ingang('b', 75, 100, s.b)}${ingang('CarryIn', 75, 190, s.CarryIn)}${uitgang(384, 108, r[op])}<text class="as" x="412" y="108">uit</text>${uitgang(210, 232, u)}<text class="as" x="262" y="232">CarryOut</text><text class="as" x="317" y="210">op = ${['00', '01', '10'][op]}</text>`;
    });
    keuze(kk, 'Bewerking', [['0', 'AND'], ['1', 'OR'], ['2', 'optellen']], '2', v => { op = +v; sch.vers(); });
    tekst(root, `<p>Voor 32 bits zet je 32 van die cellen naast elkaar en geef je ze allemaal hetzelfde stuursignaal. AND en OR werken bit per bit en zijn dan meteen juist, en voor de optelling verbind je de carries zoals hierboven. In tekeningen krijgt de hele ALU één symbool, met twee ingangen van 32 bits en een uitgang van 32 bits. Een stuursignaal van 2 bits, <b>ALUControl</b>, kiest de bewerking: 0 voor AND, 1 voor OR en 2 voor optellen. De echte ALU van RISC-V kan meer, waaronder aftrekken. Dat gaat met dezelfde adder, want a − b = a + (b met alle bits omgekeerd) + 1: keer b om en zet de eerste CarryIn op 1. Zulke blokken teken je niet allemaal uit, je beschrijft ze in tekst.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Hoeveel sel-bits heeft een mux met 8 ingangen nodig?', juist: 1, uitleg: '2³ = 8.', opties: [['1'], ['3'], ['8']] },
      { v: 'a = 1, b = 1 en CarryIn = 1. Wat zijn Sum en CarryOut?', juist: 2, uitleg: '1 + 1 + 1 = 3, en dat is binair 11.', opties: [['0 en 1', 'Dat is samen 2.'], ['1 en 0', 'Dat is samen 1.'], ['1 en 1']] },
    ]);
  },
});

deel(4, 'sv', 'Circuits beschrijven in SystemVerilog', {
  lead: 'Een <b>hardware description language</b> beschrijft een circuit als tekst. Het is geen programma dat regel per regel loopt.',
  bron: 'Slides 4 · les 4.2 · gids over SystemVerilog',
  bouw(root) {
    tekst(root, `<p>Een tekening is duidelijk voor vier poorten, maar niet voor een processor. Daarom beschrijft men hardware in tekst, in een <b>hardware description language</b> (HDL). Tekst kan je simuleren, bewaren in versiebeheer en automatisch omzetten in poorten. Het boek blijft bij tekeningen, de lessen gebruiken daarnaast de HDL <b>SystemVerilog</b>. Je leert er maar een klein deel van.</p>
      <p>De bouwsteen is de <b>module</b>: een circuit met in- en uitgangen, die <b>ports</b> heten. Hier is de mux van daarnet. De eerste regels zijn de buitenkant, de rest is de binnenkant.</p>
      ${code('module mux(input  logic i0, i1, sel,\n           output logic o);\n  logic not_sel, f1, f2;     // interne draden\n  not g4(not_sel, sel);      // de uitgang staat eerst\n  and g1(f1, i0, not_sel);\n  and g2(f2, i1, sel);\n  or  g3(o, f1, f2);\nendmodule')}
      <p>Lees dit niet als een programma. Elke regel plaatst een onderdeel op de chip, en al die onderdelen werken voortdurend en tegelijk. Daarom maakt de volgorde van de regels niets uit: <code>not g4</code> mag gerust voor <code>and g1</code> staan of erna. Deze beschrijving zegt uit welke onderdelen de mux bestaat en heet <b>structural</b>. Je kan ook alleen zeggen wat hij moet doen, en het bouwen aan de tools overlaten. Dat heet <b>behavioral</b>. Hieronder geeft <code>assign</code> de uitgang voortdurend een waarde: <code>sel ? i1 : i0</code> is i1 als sel 1 is, en anders i0:</p>
      ${code('module mux(input logic i0, i1, sel, output logic o);\n  assign o = sel ? i1 : i0;\nendmodule')}
      <p>Met beide kan je twee dingen doen. <b>Simuleren</b> is de computer laten uitrekenen hoe het circuit zich zou gedragen. <b>Synthetiseren</b> is er een circuit van poorten uit afleiden, dat je ook echt zou kunnen bouwen.</p>
      <p>Het enige soort signaal dat we gebruiken is <code>logic</code>, een draad. Er kan 0 of 1 op staan, maar in een simulatie ook <b>X</b> (onbekend, bijvoorbeeld nooit een beginwaarde gekregen) of <b>Z</b> (nergens mee verbonden). Zie je een X of een Z, dan zit er bijna altijd een fout in je ontwerp. Meerdere draden bundel je tot een <b>vector</b>, en meerdere vectoren tot een <b>array</b>.</p>
      ${tabel(['Schrijfwijze', 'Betekenis'], [['<code>logic x;</code>', 'één draad'], ['<code>logic [31:0] d;</code>', 'een vector van 32 draden, bit 0 rechts'], ['<code>logic [31:0] M[0:255];</code>', '256 vectoren van 32 bits, bijvoorbeeld een geheugen'], ['<code>d[7]</code>, <code>d[15:8]</code>', 'één bit, of een stuk van de vector'], ['<code>2\'b10</code>, <code>8\'h0F</code>', 'een getal met zijn breedte: 2 bits binair, 8 bits hexadecimaal'], ['<code>{a, b}</code>', 'aan elkaar plakken (concatenation)'], ['<code>{4{a}}</code>', 'vier keer herhalen (replication)']])}
      <p>Let op de breedtes. Ken je iets toe dat te breed of te smal is, dan knipt SystemVerilog stil bits weg of vult het aan met nullen. De operatoren ken je grotendeels uit C. Nieuw zijn de <b>reduction operators</b>, die alle bits van één vector combineren: <code>&amp;a</code> is 1 als alle bits 1 zijn, <code>|a</code> als er minstens één 1 is, en <code>~|a</code> als alles 0 is. Bits kiezen, plakken en over een vast aantal plaatsen schuiven kost geen poorten, want dat zijn enkel draden. Optellen, aftrekken en vermenigvuldigen kosten wel hardware.</p>
      <p>Voor een keuze uit meerdere gevallen gebruik je een <code>always_comb</code>-blok. Daarbinnen mag je <code>if</code>, <code>case</code> en <code>for</code> schrijven, en ken je toe met <code>=</code>. De enige eis is dat elke uitgang in <b>elk</b> geval een waarde krijgt. Vergeet je een geval, dan zou het circuit zijn oude waarde moeten onthouden, en is het niet meer combinational. Een <code>default</code> voorkomt dat. In de variant <code>casez</code> betekent <code>?</code> dat een bit er niet toe doet, en wint de eerste regel die past.</p>
      ${naast("always_comb\n  case (op)\n    2'b00: o = i0;\n    2'b01: o = i1;\n    2'b10: o = i2;\n    default: o = 0;\n  endcase", "always_comb\n  casez (inp)\n    3'b1??: y = 2'd3;\n    3'b01?: y = 2'd2;\n    3'b001: y = 2'd1;\n    default: y = 2'd0;\n  endcase", 'Mux met 4 standen', 'De hoogste 1 zoeken')}
      <p>Een lus in zo’n blok is geen herhaling in de tijd, want hardware kent geen lussen. De tool rolt de lus uit: voor elke ronde komt er een apart onderdeel. Kijk naar twee beschrijvingen van een <b>population count</b>, een circuit dat telt hoeveel van 8 bits op 1 staan.</p>
      ${naast("always_comb begin\n  count = 4'b0;\n  for (int i = 0; i < 8; i++)\n    count += x[i];\nend", 'assign p0 = x[0] + x[1];\nassign p1 = x[2] + x[3];\nassign p2 = x[4] + x[5];\nassign p3 = x[6] + x[7];\nassign q0 = p0 + p1;\nassign q1 = p2 + p3;\nassign count = q0 + q1;', 'Met een lus', 'Als een boom')}
      <p>Beide geven hetzelfde antwoord. De lus levert acht adders na elkaar, zodat het signaal door alle acht moet voor het resultaat klaar is. De boom gebruikt er zeven, waarvan er telkens meerdere tegelijk rekenen: na drie adders na elkaar staat de uitkomst er. Wie hardware schrijft, denkt dus na over welk circuit er uit de tekst komt.</p>
      <p>Wil je buiten een <code>always</code>-blok veel gelijke onderdelen plaatsen, dan gebruik je <code>generate</code>. Dit circuit vergelijkt twee getallen van 8 bits met acht XNOR-poorten, die elk 1 geven als twee bits gelijk zijn:</p>
      ${code('generate\n  genvar i;\n  for (i = 0; i < 8; i = i + 1)\n    xnor g(same[i], a[i], b[i]);\nendgenerate\nassign eq = &same;          // alle acht gelijk?')}`);
    quiz(root, 'Even controleren', [
      { v: "x = 4'b1010. Wat is {2'b01, x[3:2]}?", juist: 0, uitleg: 'x[3:2] is 10. Zet er 01 voor.', opties: [["4'b0110"], ["4'b1001"], ["4'b0101"]] },
      { v: 'Je wisselt twee assign-regels van plaats. Wat verandert er?', juist: 1, uitleg: 'Ze beschrijven onderdelen die tegelijk bestaan.', opties: [['De tweede ziet de oude waarde'], ['Niets'], ['Je krijgt X']] },
    ]);
  },
});
