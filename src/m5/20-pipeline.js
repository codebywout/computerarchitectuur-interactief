/* Module 5 · pipelining en hazards */
const instr5 = t => Riscv.assembleer(t).instr;
const psTekst = v => duizend(komma(v, 0));

deel(5, 'pipelining', 'Het idee van pipelining', {
  lead: 'Begin aan de volgende instructie <b>voor</b> de vorige klaar is.',
  bron: 'Slides 5 · les 5.2 · boek §4.6',
  bouw(root) {
    tekst(root, `<p>De processor die je nu kent, werkt maar is traag. De klokcyclus moet lang genoeg zijn voor de traagste instructie, en dat is <code>lw</code>, die alle onderdelen na elkaar gebruikt. Stel dat een geheugen en de ALU elk 200 ps nodig hebben en de register file 100 ps:</p>
      ${tabel(['Instructie', 'Instr. mem.', 'Reg. lezen', 'ALU', 'Data mem.', 'Reg. schrijven', 'Totaal'], [['lw', 200, 100, 200, 200, 100, '<b>800 ps</b>'], ['sw', 200, 100, 200, 200, '', '700 ps'], ['R-type', 200, 100, 200, '', 100, '600 ps'], ['beq', 200, 100, 200, '', '', '500 ps']])}
      <p>Elke cyclus duurt dus 800 ps, ook voor een <code>beq</code> die na 500 ps klaar is. Terwijl de ALU rekent, staat het instruction memory niets te doen.</p>
      <h2>De was</h2>
      <p>Stel dat je vier manden was hebt, en dat elke mand gewassen, gedroogd, geplooid en weggelegd moet worden, telkens een halfuur. Mand na mand kost dat 4 · 2 = 8 uur. Maar na een halfuur is de wasmachine vrij. Steek je er dan meteen de tweede mand in, terwijl de eerste droogt, en ga je zo door, dan ben je na 3,5 uur klaar. Geen enkele mand is sneller klaar dan eerst, want ze doet er nog altijd 2 uur over. Er komt wel elk halfuur een mand klaar. Dat is <b>pipelining</b>.</p>
      <p>Het kan als een taak uit deeltaken bestaat die elk een ander toestel gebruiken en ongeveer even lang duren. Bij een instructie is dat zo. Men verdeelt haar in vijf <b>stages</b>:</p>
      ${tabel(['Stage', 'Naam', 'Wat er gebeurt'], [['<b>IF</b>', 'instruction fetch', 'instructie ophalen'], ['<b>ID</b>', 'instruction decode', 'instructie ontleden en registers lezen'], ['<b>EX</b>', 'execute', 'rekenen, of een adres berekenen'], ['<b>MEM</b>', 'memory access', 'data memory lezen of schrijven'], ['<b>WB</b>', 'write back', 'resultaat in een register zetten']])}
      <p>De klok moet nu nog maar zo lang duren als de traagste stage, 200 ps. In elke cyclus start er een nieuwe instructie, en de vorige schuiven een stage op.</p>`);
    const d = demo(root, 'Hoeveel sneller?', '<p>Zonder pipeline duurt elke instructie 800 ps. Met pipeline duurt een cyclus 200 ps.</p>');
    regelaars(d, [['n', 'Aantal instructies', 1, 100, 1, 3]], v => {
      const a = 800 * v.n, b = 200 * (v.n + 4); let u = $('[data-u]', d); u ??= add(d, '<div data-u style="margin-top:12px"></div>');
      u.innerHTML = `${kansbalken([['Single-cycle', a / Math.max(a, b), `${psTekst(a)} ps`], ['Pipeline', b / Math.max(a, b), `${psTekst(b)} ps`]])}<p style="margin-top:12px">De pipeline heeft 5 cycli nodig voor de eerste instructie en telkens 1 erbij: ${v.n + 4} cycli. Dat is <b>${komma(a / b, 2)}</b> keer sneller.</p>`;
    }, 0);
    tekst(root, `<p>Bij drie instructies is de winst klein, bij honderd nadert ze 4. Dat het geen 5 wordt, komt doordat de stages niet even lang zijn. Registers lezen duurt maar 100 ps, maar krijgt toch een hele cyclus. Eén instructie alleen wordt daardoor zelfs trager, namelijk 5 · 200 = 1000 ps. Pipelining verhoogt dus de <b>throughput</b>, het aantal instructies per seconde, en niet de snelheid van één instructie. Bij even lange stages en heel veel instructies is de winst hoogstens het aantal stages.</p>
      <p>RISC-V is ontworpen om dit gemakkelijk te maken. Alle instructies zijn even lang, dus ophalen lukt altijd in één stage. Er zijn weinig formaten en de registernummers staan altijd op dezelfde plaats, dus kan ID al registers lezen terwijl de instructie nog ontleed wordt. Enkel loads en stores gebruiken het data memory, dus kan EX het adres berekenen en MEM daarna het geheugen aanspreken. En elke instructie schrijft hoogstens één resultaat, in de laatste stage. Bij x86, met instructies van 1 tot 15 bytes, is dit veel lastiger. Die processors vertalen de instructies eerst naar eenvoudigere, en passen daarop pipelining toe. Om dat in hardware te doen, moet je bijhouden welke gegevens bij welke instructie horen.</p>`);
    check(root, 'De stages duren 200, 100, 200, 200 en 100 ps. Je versnelt ID naar 50 ps. Wat verandert er aan de klok?', [['De cyclus wordt 50 ps korter', 'De klok volgt de traagste stage, niet de som.'], ['Niets', ''], ['De cyclus wordt 150 ps', 'Er zijn nog drie stages van 200 ps.']], 1, 'De traagste stage bepaalt de cyclus, en die is nog altijd 200 ps.');
  },
});

deel(5, 'registers', 'Pipeline registers', {
  lead: 'Tussen twee stages staat een <b>pipeline register</b>. Het bewaart alles wat een instructie later nog nodig heeft.',
  bron: 'Slides 5 · les 5.2 · boek §4.7',
  bouw(root) {
    tekst(root, `<p>In de single-cycle processor komt de instructie uit het instruction memory en blijft ze daar de hele cyclus op de draden staan. In een pipeline kan dat niet. Zodra een instructie van IF naar ID gaat, haalt IF al de volgende op, en staan er andere bits op die draden. Alles wat een instructie later nog nodig heeft, moet daarom aan het einde van elke cyclus bewaard worden, in registers tussen de stages:</p>
      ${keten([['IF'], ['IF/ID', '', 'prog'], ['ID'], ['ID/EX', '', 'prog'], ['EX'], ['EX/MEM', '', 'prog'], ['MEM'], ['MEM/WB', '', 'prog'], ['WB']])}
      <p>Volg een <code>lw</code>. In IF gaat de instructie naar IF/ID. In ID worden rs1 gelezen en de immediate gemaakt, en die gaan naar ID/EX. In EX telt de ALU ze op, en het adres gaat naar EX/MEM. In MEM komt de waarde uit het geheugen in MEM/WB, en in WB gaat ze naar rd. Een <code>sw</code> loopt dezelfde weg, maar moet de te bewaren waarde meenemen tot MEM, en in WB doet ze niets. Ze kan die stage niet overslaan, want de instructie achter haar zit er al vlak op. De PC is zelf ook zo’n register, het eerste van de rij.</p>
      <h2>Ook rd reist mee</h2>
      <p>Het datapath simpelweg in vijf snijden geeft een fout die je gemakkelijk maakt. In WB schrijft de <code>lw</code> haar waarde, maar welk registernummer staat er dan aan de schrijfingang? Kies hieronder.</p>`);
    const d = demo(root, 'Welk register krijgt de waarde?'), k = add(d, '<div style="margin-bottom:12px"></div>'), v = add(d, '<div></div>');
    keuze(k, 'Waar komt rd vandaan?', [['fout', 'Uit IF/ID (fout)'], ['goed', 'Meegereisd tot MEM/WB']], 'fout', s => {
      const goed = s === 'goed';
      v.innerHTML = `${tabel(['Stage', 'IF', 'ID', 'EX', 'MEM', 'WB'], [['Instructie', '<code>add x14, …</code>', '<code>lw x13, …</code>', '<code>add x12, …</code>', '<code>sub x11, …</code>', '<code>lw x10, …</code>']])}<p style="margin-top:12px;min-height:3.2em">${goed ? 'Het nummer 10 is door ID/EX, EX/MEM en MEM/WB meegegaan. De waarde komt in <b>x10</b>, zoals het hoort.' : 'IF/ID bevat nu de instructie in ID. De waarde van de eerste <code>lw</code> komt in <b>x13</b> terecht: het register van een instructie die drie plaatsen later komt.'}</p>`;
    });
    tekst(root, `<p>De algemene regel is dus: wat je in een stage berekent en later nodig hebt, geef je door via elk pipeline register daartussen.</p>
      <h2>De control reist mee</h2>
      <p>Hetzelfde geldt voor de control. Ze kan haar signalen pas berekenen in ID, als de instructie bekend is, maar de meeste worden later gebruikt. Daarom gaan ze mee met de instructie en tapt elke stage de hare af:</p>
      ${tabel(['Stage', 'Signalen die daar gebruikt worden'], [['IF en ID', 'geen: die stages doen voor elke instructie hetzelfde'], ['EX', 'ALUOp, ALUSrc'], ['MEM', 'Branch, MemRead, MemWrite'], ['WB', 'memToReg, RegWrite']])}
      <p>Daarmee is de eenvoudige pipeline af. Ze is niet in SystemVerilog uitgewerkt in deze cursus, maar je moet ze zo goed begrijpen dat je dat zou kunnen.</p>
      <h2>Twee soorten diagrammen</h2>
      <p>Om te zien wat er gebeurt, gebruikt men twee tekeningen. Een <b>multiple-clock-cycle</b> diagram heeft een rij per instructie en een kolom per cyclus: je leest een rij van links naar rechts om één instructie te volgen. Een <b>single-clock-cycle</b> diagram toont één kolom daarvan in detail: welke instructie zit op dit moment in welke stage.</p>`);
    const pl = Pijp.plan(instr5('lw x10, 40(x1)\nsub x11, x2, x3\nadd x12, x3, x4\nlw x13, 48(x1)\nadd x14, x5, x6'), true), n = Pijp.cycli(pl);
    const el = demo(root, 'Vijf instructies'), balk = add(el, '<div></div>'), w = add(el, '<div class="toestand" style="margin-top:12px"><div data-p></div><div data-e></div></div>');
    const stop = speler(balk, n, i => {
      $('[data-p]', w).innerHTML = Pijp.tabelVan(pl, { tot: i + 1, markeer: false });
      $('[data-e]', w).innerHTML = `<p class="codetitel">Cyclus ${i + 1}: wat zit in welke stage?</p>${tabel(Pijp.FASEN, [Pijp.FASEN.map(f => { const o = pl.find(q => q[f] === i + 1); return o ? `<code>${o.i.naam} x${o.i.rd}</code>` : '–'; })], { cls: 'smal vast5' })}`;
    }, 1800);
    tekst(root, '<p>In cyclus 5 is de pipeline vol: alle vijf de stages zijn bezig. Vanaf dan komt er elke cyclus een instructie klaar. Dat de register file in dezelfde cyclus gelezen (in ID) en geschreven (in WB) wordt, is geen probleem, want ze heeft daarvoor aparte poorten.</p>');
    check(root, 'Hoeveel cycli kosten 20 instructies in 5 stages, als geen enkele moet wachten?', [['20', 'De eerste heeft al 5 cycli nodig.'], ['24', ''], ['100', 'Dat is zonder overlap.']], 1, '5 + 19 = 24.');
    return stop;
  },
});

deel(5, 'hazards', 'Data hazards en forwarding', {
  lead: 'Soms heeft een instructie een waarde nodig die nog <b>onderweg</b> is in de pipeline.',
  bron: 'Slides 5 · les 5.2 · boek §4.6 en §4.8',
  bouw(root) {
    tekst(root, `<p>Tot nu deden we alsof instructies niets van elkaar nodig hebben. In een echt programma is dat zelden zo. Een situatie waarin de volgende instructie niet in de volgende cyclus verder kan, heet een <b>hazard</b>, en er zijn drie soorten. Bij een <b>structural hazard</b> hebben twee instructies tegelijk hetzelfde onderdeel nodig, bijvoorbeeld één geheugen voor instructies en data, dat door IF en MEM samen gevraagd wordt. RISC-V is zo ontworpen dat je dat gemakkelijk vermijdt. Bij een <b>data hazard</b> is een resultaat nog niet klaar, en bij een <b>control hazard</b> weet je nog niet welke instructie volgt. De laatste twee moet je wel oplossen.</p>
      <p>Neem <code>sub x2, x1, x3</code> gevolgd door <code>and x12, x2, x5</code>. Stel dat x2 eerst 10 is en na de <code>sub</code> −20 moet zijn. De <code>sub</code> schrijft x2 pas in WB, in cyclus 5. De <code>and</code> leest x2 al in ID, in cyclus 3, en krijgt dus 10. Dat is gewoon fout.</p>
      <p>Twee instructies verder is er niets aan de hand. Stel dat een instructie in ID leest in dezelfde cyclus waarin de <code>sub</code> in WB zit. Dan krijgt ze toch de nieuwe waarde, omdat de register file in de eerste helft van een cyclus schrijft en in de tweede helft leest.</p>
      <p>De compiler zou dit kunnen oplossen door instructies te verplaatsen of <code>nop</code>-instructies (no operation) tussen te voegen die niets doen. Dat kost tijd, en zulke afhankelijkheden komen veel te vaak voor. Daarom lost de hardware het op.</p>`);
    const I = instr5('sub x2, x1, x3\nand x12, x2, x5\nor x13, x6, x2\nadd x14, x2, x2\nsw x15, 100(x2)');
    const d = demo(root, 'Met en zonder forwarding', '<p>Een rood vakje is een stall, een cyclus wachten. Een blauwe rand rond EX betekent: deze waarde komt via forwarding.</p>'), k = add(d, '<div style="margin-bottom:12px"></div>'), v = add(d, '<div></div>');
    keuze(k, 'Forwarding', [['nee', 'Zonder forwarding'], ['ja', 'Met forwarding']], 'nee', x => { const p = Pijp.plan(I, x === 'ja'); v.innerHTML = `${Pijp.tabelVan(p, { minst: 11 })}<p style="margin-top:12px"><b>${Pijp.cycli(p)} cycli.</b></p><ul>${Pijp.uitlegVan(p).map(t => `<li>${t}</li>`).join('')}</ul>`; });
    tekst(root, `<h2>Forwarding</h2>
      <p>Kijk wanneer de −20 echt bestaat. De ALU berekent ze in EX, in cyclus 3. Ze staat dan in EX/MEM, alleen nog niet in x2. En de <code>and</code> heeft ze pas nodig als haar eigen EX begint, in cyclus 4. We kunnen de waarde dus rechtstreeks uit het pipeline register halen. Dat heet <b>forwarding</b> of <b>bypassing</b>: extra draden en muxen voor de ingangen van de ALU.</p>
      <p>Voor elke ingang van de ALU kiest een mux waar de waarde vandaan komt. De <b>forwarding unit</b> stelt die mux in:</p>
      ${tabel(['ForwardA', 'De eerste operand komt uit', 'Wanneer?'], [['<code>00</code>', 'ID/EX, dus uit de register file', 'normaal'], ['<code>10</code>', 'EX/MEM', 'de vorige instructie berekende ze'], ['<code>01</code>', 'MEM/WB', 'de instructie daarvoor berekende ze']])}
      <p>Waarden van de vorige instructie zijn nodig als die instructie een register schrijft, dat register niet x0 is, en het hetzelfde is als wat ik lees:</p>
      ${code("if (EX_MEM.RegWrite && EX_MEM.rd != 0\n    && EX_MEM.rd == ID_EX.rs1)\n  ForwardA = 2'b10;\nelse if (MEM_WB.RegWrite && MEM_WB.rd != 0\n    && MEM_WB.rd == ID_EX.rs1)\n  ForwardA = 2'b01;\nelse\n  ForwardA = 2'b00;")}
      <p>Elk deel van de voorwaarde is nodig. Een <code>sw</code> of <code>beq</code> schrijft niets. Een resultaat voor x0 mag je nooit doorgeven, want x0 blijft 0. En de volgorde van de twee gevallen telt: schrijven beide vorige instructies hetzelfde register, dan is de jongste de juiste. Voor de tweede operand schrijf je hetzelfde met rs2 en <code>ForwardB</code>. Om dit te kunnen vergelijken, moeten ook de nummers rs1 en rs2 meereizen tot in ID/EX. Eén geval lost forwarding niet op.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'add x1, x1, x2 · add x1, x1, x3 · add x1, x1, x4. Waar haalt de derde add zijn x1?', juist: 0, uitleg: 'Beide vorige instructies schrijven x1. De recentste zit in EX/MEM.', opties: [['EX/MEM'], ['MEM/WB', 'Dat is het oudere resultaat.'], ['Register file', 'Daar staat nog een oudere waarde.']] },
      { v: 'Hoeveel instructies moeten er zonder forwarding tussen de schrijver en de lezer staan opdat er geen stall is?', juist: 1, uitleg: 'Dan valt ID van de lezer samen met WB van de schrijver.', opties: [['1'], ['2'], ['3']] },
    ]);
  },
});

deel(5, 'loaduse', 'Load-use hazards en stalls', {
  lead: 'Forwarding lost veel op, maar niet bij een instructie vlak <b>na een load</b>.',
  bron: 'Slides 5 · les 5.2 · boek §4.6 en §4.8',
  bouw(root) {
    const I = instr5('lw x2, 20(x1)\nand x4, x2, x5\nor x8, x2, x6\nadd x9, x4, x2'), p = Pijp.plan(I, true);
    tekst(root, `<p>Een <code>lw</code> berekent in EX enkel het adres. De waarde zelf komt pas op het einde van MEM uit het geheugen, in cyclus 4. Een <code>and</code> vlak erachter wil ze aan het begin van cyclus 4 gebruiken. Daar helpt geen enkele draad, want een waarde kan niet terug in de tijd. De <code>and</code> moet één cyclus wachten. Daarna staat de waarde in MEM/WB en kan ze gewoon geforward worden.</p>`);
    add(root, `<section class="vak">${Pijp.tabelVan(p)}<ul style="margin-top:10px">${Pijp.uitlegVan(p).map(t => `<li>${t}</li>`).join('')}</ul></section>`);
    tekst(root, `<h2>Hoe stopt de hardware de pipeline?</h2>
      <p>De <b>hazard detection unit</b> kijkt in ID of de instructie in EX een load is die een register schrijft dat de instructie in ID leest:</p>
      ${code('stall = ID_EX.MemRead\n  && (ID_EX.rd == IF_ID.rs1 || ID_EX.rd == IF_ID.rs2);')}
      <p>Is dat zo, dan doet ze twee dingen. Ten eerste houdt ze de jonge instructies tegen. De PC en IF/ID worden niet geschreven, zodat IF en ID de volgende cyclus hetzelfde nog eens doen. Ten tweede vult ze het gat dat daardoor ontstaat. In ID/EX zet ze alle stuursignalen op 0. Een instructie die niets schrijft en niet springt, heeft geen effect, en is dus een <code>nop</code>. Zo’n lege plaats heet een <b>bubble</b>, en de hele ingreep een <b>stall</b>. De oudere instructies, waaronder de load, lopen gewoon door.</p>
      <h2>De compiler kan helpen</h2>
      <p>Een stall is correct maar verloren tijd, en de compiler kan hem vaak vermijden door de volgorde te veranderen. Neem <code>a = b + e; c = b + f;</code>. De eerste vertaling hieronder heeft twee load-use hazards. Haal je de derde load naar voren, dan verdwijnen ze allebei.</p>`);
    const A = 'lw x1, 0(x31)\nlw x2, 4(x31)\nadd x3, x1, x2\nsw x3, 12(x31)\nlw x4, 8(x31)\nadd x5, x1, x4\nsw x5, 16(x31)', B = 'lw x1, 0(x31)\nlw x2, 4(x31)\nlw x4, 8(x31)\nadd x3, x1, x2\nsw x3, 12(x31)\nadd x5, x1, x4\nsw x5, 16(x31)';
    const d = demo(root, 'Herschikken'), k = add(d, '<div style="margin-bottom:12px"></div>'), v = add(d, '<div></div>');
    keuze(k, 'Volgorde', [['a', 'Oorspronkelijk'], ['b', 'Herschikt']], 'a', x => { const q = Pijp.plan(instr5(x === 'a' ? A : B), true); v.innerHTML = `${Pijp.tabelVan(q, { minst: 13, markeer: false })}<p style="margin-top:12px"><b>${Pijp.cycli(q)} cycli</b>, met ${aantal(q.reduce((s, o) => s + o.stalls, 0), 'stall', 'stalls')}.</p>`; });
    tekst(root, '<p>De compiler mag enkel verplaatsen als het resultaat hetzelfde blijft. Hier kan het, omdat de load niets nodig heeft van de instructies waar ze voorbij gaat, en op een ander adres leest dan er geschreven wordt. Op de single-cycle processor maakt de volgorde niets uit. Hoe ingewikkelder de processor, hoe meer de snelheid van een programma van de compiler afhangt. Een pipeline kan ook op iets anders moeten wachten: op de volgende instructie zelf.</p>');
    check(root, 'lw x5, 0(x1) gevolgd door sw x6, 0(x5). Stall?', [['Ja', ''], ['Nee, want sw schrijft geen register', 'Maar sw leest x5 wel, voor het adres.']], 0, 'sw heeft x5 nodig in EX om het adres te berekenen.');
  },
});
