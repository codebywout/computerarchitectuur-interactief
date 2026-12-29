/* Module 4 · digitale circuits en combinational logic */
const tabelBits = (kop, rijen, hier = -1) => `<div class="schuif"><table class="regs waarheid" style="width:auto"><tr>${kop.map(k => `<th scope="col">${k}</th>`).join('')}</tr>${rijen.map((r, i) => `<tr class="${i === hier ? 'nieuw' : ''}">${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`;

deel(4, 'poorten', 'Digitale circuits en poorten', {
  lead: 'Alle hardware in deze cursus bestaat uit <b>logic gates</b>: kleine schakelingen die met 0 en 1 rekenen.',
  bron: 'Slides 4 · boek §A.1–A.2',
  bouw(root) {
    tekst(root, `${kader('Digital circuit', '<p>Een elektronische schakeling waarin spanningen maar een klein aantal waarden aannemen, meestal twee. We noemen ze 0 (laag) en 1 (hoog).</p>')}
      <p>Een beetje storing op een draad verandert een 0 niet in een 1. Daarom zijn digitale circuits betrouwbaarder en eenvoudiger te ontwerpen dan analoge.</p>
      <h2>Poorten</h2>`);
    const d = demo(root, 'Probeer elke poort', '<p>Klik op de ingangen A en B.</p>'), k = add(d, '<div style="margin-bottom:12px"></div>'), v = add(d, '<div class="twee"></div>'), st = { A: 1, B: 0 };
    const R = { AND: 'Y is 1 als A én B 1 zijn.', OR: 'Y is 1 als A of B 1 is, of allebei.', NOT: 'Y is het omgekeerde van A.', XOR: 'Y is 1 als precies één ingang 1 is.', NAND: 'AND, en dan omgekeerd.', NOR: 'OR, en dan omgekeerd.' };
    keuze(k, 'Poort', Object.keys(R).map(x => [x, x]), 'AND', p => {
      v.innerHTML = ''; const een = p === 'NOT', f = POORT[p], T = een ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]], tw = add(v, '<div></div>');
      const vers = s => { tw.innerHTML = `<p>${R[p]}</p>${tabelBits([...(een ? ['A'] : ['A', 'B']), 'Y'], T.map(r => [...r, f(...r)]), een ? s.A : s.A * 2 + s.B)}`; };
      const l = document.createElement('div'); v.prepend(l);
      schakeling(l, st, 280, een ? 100 : 130, s => { const y = f(s.A, s.B); vers(s); return een ? `${draad('M64 50H120', s.A)}${poort(p, 120, 50, y)}${ingang('A', 50, 50, s.A)}${uitgang(186, 50, y, 'Y')}` : `${draad('M64 35H90V56H124', s.A)}${draad('M64 95H90V74H124', s.B)}${poort(p, 122, 65, y)}${ingang('A', 50, 35, s.A)}${ingang('B', 50, 95, s.B)}${uitgang(188, 65, y, 'Y')}`; });
    });
    tekst(root, `<p>De tabel met alle combinaties heet een <b>truth table</b>. Je kan een poort ook met een formule beschrijven: AND is A·B, OR is A + B, en NOT is een streep boven de letter. Een poort kan ook meer dan twee ingangen hebben. Een AND met 4 ingangen geeft enkel 1 als ze alle vier 1 zijn.</p>
      <h2>Van transistor naar poort</h2>
      <p>Poorten bouwt men met <b>CMOS-transistoren</b>. Zo’n transistor is een schakelaar die je met een spanning bedient. Een nMOS geleidt als zijn ingang 1 is, een pMOS als zijn ingang 0 is. In een NOT-poort verbindt de pMOS de uitgang met hoog als A = 0, en de nMOS verbindt hem met laag als A = 1.</p>
      <h2>Circuits combineren</h2>
      <p>Een circuit is een doos met ingangen, uitgangen en een <b>functional specification</b>: hoe hangen de uitgangen af van de ingangen? Uit kleine circuits bouw je grotere, verbonden met draden. Hier maken vier NAND-poorten samen een XOR:</p>`);
    const x = demo(root, 'XOR uit vier NAND-poorten', '<p>Klik op de ingangen en volg de draden. Een blauwe draad is 1.</p>');
    schakeling(x, { A: 1, B: 0 }, 480, 220, s => {
      const n = POORT.NAND, w1 = n(s.A, s.B), w2 = n(s.A, w1), w3 = n(w1, s.B), o = n(w2, w3);
      return `${draad('M64 60H90V101H124M90 60V41H234', s.A)}${draad('M64 160H90V119H124M90 160V179H234', s.B)}${draad('M176 110H204V59H234M204 110V161H234', w1)}${draad('M286 50H318V101H354', w2)}${draad('M286 170H318V119H354', w3)}
        <circle class="knoopje" cx="90" cy="60" r="4"/><circle class="knoopje" cx="90" cy="160" r="4"/><circle class="knoopje" cx="204" cy="110" r="4"/>
        ${poort('NAND', 124, 110, w1)}${poort('NAND', 234, 50, w2)}${poort('NAND', 234, 170, w3)}${poort('NAND', 354, 110, o)}${ingang('A', 50, 60, s.A)}${ingang('B', 50, 160, s.B)}${uitgang(420, 110, o, 'Y')}<text class="as" x="194" y="98">w1</text><text class="as" x="304" y="40">w2</text><text class="as" x="304" y="184">w3</text>`;
    });
    check(root, 'Hoe maak je een NOT met één NAND-poort?', [['Verbind beide ingangen met A', ''], ['Zet één ingang vast op 0', 'Dan is de uitgang altijd 1.'], ['Dat kan niet', '']], 0, 'NAND(A, A) is het omgekeerde van A·A, en dat is het omgekeerde van A.');
  },
});

deel(4, 'combinational', 'Combinational logic', {
  lead: 'Een <b>combinational</b> circuit heeft geen geheugen: de uitgang hangt enkel af van de ingangen van nu.',
  bron: 'Slides 4 · boek §A.2–A.3',
  bouw(root) {
    tekst(root, `<p>Zo’n circuit beschrijf je volledig met een truth table of met een formule. Beide kan je altijd omzetten in poorten.</p>
      <h2>Van truth table naar formule</h2>
      <p>Neem elke rij waar Y = 1. Schrijf er één AND voor die precies bij die rij 1 geeft: een <b>minterm</b>. Een ingang die 0 moet zijn, keer je om. Verbind daarna alle minterms met OR.</p>`);
    const d = demo(root, 'Maak je eigen functie', '<p>Klik op de waarden van Y. De formule volgt vanzelf. Een accent betekent NOT: A′ is “niet A”.</p>'), v = add(d, '<div class="twee"><div data-t></div><div data-f></div></div>'), Y = [1, 0, 0, 0, 1, 1, 0, 0];
    const vers = () => {
      $('[data-t]', v).innerHTML = `<table class="regs waarheid" style="width:auto"><tr><th scope="col">A</th><th scope="col">B</th><th scope="col">C</th><th scope="col">Y</th></tr>${Y.map((y, i) => `<tr class="${y ? 'nieuw' : ''}"><td>${i >> 2 & 1}</td><td>${i >> 1 & 1}</td><td>${i & 1}</td><td><button type="button" data-i="${i}" style="height:28px" aria-label="Y in rij ${i + 1}">${y}</button></td></tr>`).join('')}</table>`;
      const m = Y.flatMap((y, i) => y ? [['A', 'B', 'C'].map((n, k) => i >> 2 - k & 1 ? n : `${n}′`).join('·')] : []);
      $('[data-f]', v).innerHTML = `<p><b>Y = ${m.length ? m.join(' + ') : '0'}</b></p><p>${m.length ? `${aantal(m.length, 'minterm', 'minterms')}, dus ${aantal(m.length, 'AND-poort', 'AND-poorten')} met 3 ingangen${m.length > 1 ? ` en één OR-poort met ${m.length} ingangen` : ''}.` : 'Geen enkele rij geeft 1.'}</p><p class="zacht">Dit werkt altijd, maar het is vaak niet het kleinste circuit.</p>`;
    };
    d.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { Y[b.dataset.i] ^= 1; vers(); $(`[data-i="${b.dataset.i}"]`, d).focus(); } }); vers();
    tekst(root, `${kader('Universal', '<p>Een verzameling poorten is universal als je er elk combinational circuit mee kan bouwen.</p>')}
      <ul><li>{AND, OR, NOT} is universal. De methode met minterms bewijst dat.</li><li>{NAND} is universal, want met NAND kan je NOT, AND en OR maken.</li><li>{AND} is niet universal: zijn alle ingangen 1, dan is elke uitgang 1. Je kan dus nooit NOT maken.</li></ul>
      <p>Het omzetten van een specificatie naar poorten kan volledig automatisch. Dat heet <b>logic synthesis</b>. In de rest van de cursus schrijven we enkel de specificatie.</p>`);
    check(root, 'Welke minterm hoort bij de rij A = 0, B = 1, C = 0?', [['A′·B·C′', ''], ['A·B′·C', 'Die is 1 in de rij 1, 0, 1.'], ['A′ + B + C′', 'Een minterm is een AND, geen OR.']], 0);
  },
});

deel(4, 'bouwstenen', 'Mux, decoder, adder en ALU', {
  lead: 'Met een paar vaste bouwstenen maak je de <b>rekeneenheid</b> van een processor.',
  bron: 'Slides 4 · boek §A.3 en §A.5',
  bouw(root) {
    tekst(root, `<h2>Multiplexer: kiezen</h2>
      <p>Een <b>multiplexer</b> (mux) laat één van zijn ingangen door. De ingang <code>sel</code> kiest welke: bij 0 komt i0 door, bij 1 komt i1 door.</p>`);
    const d = demo(root, 'Binnenin een mux', '<p>Verander i0, i1 en sel. Enkel de gekozen ingang bereikt de uitgang.</p>');
    schakeling(d, { i0: 1, i1: 0, sel: 0 }, 450, 220, s => {
      const n = 1 - s.sel, a = s.i0 & n, b = s.i1 & s.sel, o = a | b;
      return `${draad('M64 41H214', s.i0)}${draad('M64 111H214', s.i1)}${draad('M64 185H104M84 185V129H214', s.sel)}${draad('M156 185H190V59H214', n)}${draad('M266 50H290V81H326', a)}${draad('M266 120H290V99H326', b)}<circle class="knoopje" cx="84" cy="185" r="4"/>
        ${poort('NOT', 104, 185, n)}${poort('AND', 214, 50, a)}${poort('AND', 214, 120, b)}${poort('OR', 322, 90, o)}${ingang('i0', 50, 41, s.i0)}${ingang('i1', 50, 111, s.i1)}${ingang('sel', 50, 185, s.sel)}${uitgang(388, 90, o, 'o')}`;
    });
    tekst(root, `<h2>Decoder: één lijn kiezen</h2>
      <p>Een <b>decoder</b> met n ingangen heeft 2ⁿ uitgangen. Precies één uitgang is 1: die met het nummer dat op de ingangen staat. Bij 3 ingangen en 101 is dat uitgang 5. Zo kies je bijvoorbeeld één register uit 32.</p>
      <h2>1-bit adder</h2>
      <p>Tel je met de hand op, dan tel je per kolom twee cijfers en een overdracht. Een <b>1-bit adder</b> doet dat voor bits. Hij heeft drie ingangen (a, b en CarryIn) en twee uitgangen:</p>
      <p class="formule">Sum = a ⊕ b ⊕ CarryIn &nbsp;&nbsp;&nbsp; CarryOut = a·b + a·CarryIn + b·CarryIn</p>
      <p>⊕ is XOR. Sum is 1 bij een oneven aantal enen. CarryOut is 1 als er minstens twee enen zijn. Zet je er n na elkaar, dan kan je getallen van n bits optellen. Elke CarryOut gaat naar de volgende CarryIn.</p>`);
    const e = demo(root, 'Een adder van 4 bits', '<p>Klik op de bits van a en b en volg de overdracht van rechts naar links.</p>');
    schakeling(e, { a3: 0, a2: 1, a1: 1, a0: 0, b3: 0, b2: 0, b1: 1, b0: 1 }, 500, 230, s => {
      let c = 0, t = draad('M462 115H434', 0) + '<text class="as" x="474" y="115">0</text>';
      for (let i = 0; i < 4; i++) { const x = 384 - i * 104, a = s[`a${i}`], b = s[`b${i}`], q = a ^ b ^ c, u = a & b | a & c | b & c; t += `${draad(`M${x - 5} 46V90`, a)}${draad(`M${x + 35} 46V90`, b)}${draad(`M${x + 15} 140V170`, q)}${draad(i < 3 ? `M${x - 20} 115H${x - 54}` : `M${x - 20} 115H${x - 34}`, u)}<rect class="doos" x="${x - 20}" y="90" width="70" height="50" rx="4"/><text x="${x + 15}" y="115">+</text>${ingang(`a${i}`, x - 5, 32, a, '').replace('aria-label=" is', `aria-label="a${i} is`)}${ingang(`b${i}`, x + 35, 32, b, '').replace('aria-label=" is', `aria-label="b${i} is`)}<text class="as" x="${x - 5}" y="9">a${i}</text><text class="as" x="${x + 35}" y="9">b${i}</text>${uitgang(x + 15, 184, q)}<text class="as" x="${x + 15}" y="210">s${i}</text>`; c = u; }
      return `${t}<text class="as" x="22" y="115">${c}</text><text class="as" x="22" y="98">carry</text>`;
    }, s => { const g = k => [3, 2, 1, 0].reduce((q, i) => q * 2 + s[k + i], 0), a = g('a'), b = g('b'); return `<p style="margin-top:8px">${a} + ${b} = ${a + b > 15 ? `${a + b - 16}, met een overdracht van 16. Het echte resultaat ${a + b} past niet in 4 bits.` : a + b}</p>`; });
    tekst(root, `<h2>ALU: kiezen wat je berekent</h2>
      ${kader('ALU (arithmetic logic unit)', '<p>Een combinational circuit dat verschillende bewerkingen kan uitvoeren op twee getallen. Een stuursignaal (Operation of ALUControl) kiest welke.</p>')}
      <p>Een ALU van 1 bit berekent <b>alle</b> resultaten tegelijk: a AND b, a OR b en a + b. Een mux kiest er daarna één. Een ALU van 32 bits bestaat uit 32 zulke cellen, met de overdracht doorverbonden.</p>
      <p>Aftrekken gebruikt dezelfde adder. a − b = a + (omgekeerde bits van b) + 1. Keer dus b om en zet de eerste CarryIn op 1. Dat is precies two’s complement.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Hoeveel sel-bits heeft een mux met 8 ingangen nodig?', juist: 1, uitleg: '2³ = 8.', opties: [['1'], ['3'], ['8']] },
      { v: 'a = 1, b = 1 en CarryIn = 1. Wat zijn Sum en CarryOut?', juist: 2, uitleg: '1 + 1 + 1 = 3 = binair 11.', opties: [['0 en 1', 'Dat is 2.'], ['1 en 0'], ['1 en 1']] },
    ]);
  },
});

deel(4, 'sv', 'Circuits beschrijven in SystemVerilog', {
  lead: 'Een <b>hardware description language</b> beschrijft een circuit als tekst. Het is geen programma dat regel per regel loopt.',
  bron: 'Slides 4 · gids over SystemVerilog',
  bouw(root) {
    tekst(root, `<h2>Een module</h2>
      ${code('module mux(input  logic i0, i1, sel,\n           output logic o);\n  logic not_sel, f1, f2;     // interne draden\n  not g4(not_sel, sel);      // de uitgang staat eerst\n  and g1(f1, i0, not_sel);\n  and g2(f2, i1, sel);\n  or  g3(o, f1, f2);\nendmodule')}
      <p>Een <b>module</b> is een circuit met in- en uitgangen (<b>ports</b>). Binnenin staan <b>concurrent statements</b>: ze gelden allemaal tegelijk. Hun volgorde maakt dus niets uit. Er zijn drie soorten: instanties van andere modules, <code>assign</code> en <code>always</code>-blokken.</p>
      ${kader('Structural en behavioral', '<p><b>Structural</b>: je zegt uit welke onderdelen het circuit bestaat, zoals hierboven. <b>Behavioral</b>: je zegt wat het circuit doet, en laat het bouwen over aan de tools.</p>')}
      ${code('module mux(input logic i0, i1, sel, output logic o);\n  assign o = sel ? i1 : i0;     // behavioral\nendmodule')}
      <p>Met zo’n beschrijving kan je twee dingen doen: <b>simuleren</b> (nagaan of het werkt, met een testbench) en <b>synthetiseren</b> (er echte hardware van maken).</p>
      <h2>Signalen en breedtes</h2>
      ${tabel(['Schrijfwijze', 'Betekenis'], [['<code>logic x;</code>', 'een draad van 1 bit'], ['<code>logic [31:0] d;</code>', 'een bundel van 32 draden (vector)'], ['<code>logic [31:0] M[0:255];</code>', '256 vectoren van 32 bits, bijvoorbeeld een geheugen'], ['<code>d[7]</code>, <code>d[15:8]</code>', 'één bit, of een stuk'], ['<code>4\'b0110</code>, <code>8\'h3A</code>', 'getal met breedte: 4 bits binair, 8 bits hexadecimaal'], ['<code>{a, b}</code>', 'aan elkaar plakken (concatenation)'], ['<code>{4{a}}</code>', 'vier keer herhalen (replication)']])}
      <p>Een signaal kan behalve 0 en 1 ook <b>X</b> (onbekend) of <b>Z</b> (niet verbonden) zijn. Zie je die in een simulatie, dan zit er meestal een fout in je ontwerp. X is bijvoorbeeld een register dat nooit een beginwaarde kreeg. Let ook op breedtes: SystemVerilog vult stil aan met nullen of knipt bits weg.</p>
      <h2>Operatoren</h2>
      <p>De meeste ken je uit C. Nieuw zijn de <b>reduction operators</b>: die werken op alle bits van één vector. <code>&amp;a</code> is 1 als alle bits 1 zijn, <code>|a</code> als er minstens één 1 is, en <code>~|a</code> als alles 0 is.</p>
      <p>Bits kiezen, plakken, herhalen en schuiven over een vast aantal plaatsen kost geen poorten: het zijn enkel draden. <code>+</code>, <code>-</code> en <code>*</code> kosten wel hardware.</p>
      <h2>always_comb</h2>
      <p>Voor een grotere keuze gebruik je een <code>always_comb</code>-blok met <code>=</code>:</p>
      ${code("always_comb\n  case (op)\n    2'b00: o = i0;\n    2'b01: o = i1;\n    2'b10: o = i2;\n    default: o = 0;      // dek elk geval\n  endcase")}
      ${kader('Geef elke uitgang altijd een waarde', '<p>Vergeet je een geval, dan moet het circuit de oude waarde onthouden. Dan heeft het geheugen en is het niet meer combinational. Schrijf dus een <code>default</code>.</p>', 'let')}
      <p>In <code>casez</code> betekent <code>?</code> “maakt niet uit”. De eerste regel die past, wint.</p>
      <h2>Een lus is geen herhaling in de tijd</h2>
      ${naast('always_comb begin\n  count = 4\'b0;\n  for (int i = 0; i < 8; i++)\n    count += x[i];\nend', "generate\n  genvar i;\n  for (i = 0; i < 8; i = i + 1)\n    xnor g(same[i], a[i], b[i]);\nendgenerate\nassign eq = &same;", 'Tel de enen in x', 'Zijn a en b gelijk?')}
      <p>De tools rollen de lus uit. Links krijg je 8 adders na elkaar, rechts 8 XNOR-poorten naast elkaar. Alles rekent tegelijk.</p>`);
    quiz(root, 'Even controleren', [
      { v: "x = 4'b1010. Wat is {2'b01, x[3:2]}?", juist: 0, uitleg: 'x[3:2] is 10. Plak 01 ervoor.', opties: [["4'b0110"], ["4'b1001"], ["4'b0101"]] },
      { v: 'Je wisselt twee assign-regels van plaats. Wat verandert er?', juist: 1, uitleg: 'Ze beschrijven draden die tegelijk bestaan.', opties: [['De tweede ziet de oude waarde'], ['Niets'], ['Je krijgt X']] },
    ]);
  },
});
