/* Module 5 · pipelining en hazards */
const instr5 = t => Riscv.assembleer(t).instr;
const psTekst = v => duizend(komma(v, 0));

deel(5, 'pipelining', 'Het idee van pipelining', {
  lead: 'Begin aan de volgende taak <b>voor</b> de vorige klaar is. Elke taak gebruikt dan een ander onderdeel.',
  bron: 'Slides 5 · boek §4.6',
  bouw(root) {
    tekst(root, `<h2>De was</h2>
      <p>Je hebt vier manden was. Elke mand moet door vier stappen van 30 minuten: wassen, drogen, plooien en wegleggen. Werk je mand per mand, dan duurt dat 4 · 2 uur = 8 uur.</p>
      <p>Maar na 30 minuten is de wasmachine vrij. Steek dan meteen de tweede mand erin, terwijl de eerste droogt. Dan ben je na 3,5 uur klaar. Eén mand duurt nog altijd 2 uur. Er komt wel elk half uur een mand klaar.</p>
      <h2>Vijf fasen</h2>
      <p>Een processor kan hetzelfde doen met instructies. We verdelen het werk in vijf <b>stages</b>:</p>
      ${tabel(['Stage', 'Naam', 'Wat er gebeurt'], [['<b>IF</b>', 'instruction fetch', 'instructie ophalen'], ['<b>ID</b>', 'instruction decode', 'instructie lezen en registers lezen'], ['<b>EX</b>', 'execute', 'rekenen, of een adres berekenen'], ['<b>MEM</b>', 'memory access', 'data memory lezen of schrijven'], ['<b>WB</b>', 'write back', 'resultaat in een register zetten']])}
      <p>Een cyclus hoeft nu maar zo lang te duren als de traagste <b>stage</b>: 200 ps in plaats van 800 ps.</p>`);
    const d = demo(root, 'Hoeveel sneller?', '<p>Zonder pipeline duurt elke instructie 800 ps. Met pipeline duurt een cyclus 200 ps.</p>');
    regelaars(d, [['n', 'Aantal instructies', 1, 100, 1, 4]], v => {
      const a = 800 * v.n, b = 200 * (v.n + 4); let u = $('[data-u]', d); u ??= add(d, '<div data-u style="margin-top:12px"></div>');
      u.innerHTML = `${kansbalken([['Single-cycle', a / Math.max(a, b), `${psTekst(a)} ps`], ['Pipeline', b / Math.max(a, b), `${psTekst(b)} ps`]])}<p style="margin-top:12px">Pipeline: 5 cycli voor de eerste instructie en telkens 1 erbij: ${v.n + 4} cycli. Verhouding: <b>${komma(a / b, 2)}</b>.</p>`;
    }, 0);
    tekst(root, `<p>Eén instructie alleen wordt zelfs <b>trager</b>: 5 · 200 = 1000 ps, omdat elke stage even lang moet duren. Bij veel instructies nadert de verhouding 4.</p>
      ${kader('Pipelining', '<p>Een techniek waarbij de uitvoering van opeenvolgende instructies overlapt. Ze verhoogt de <b>throughput</b>, niet de snelheid van één instructie. Met n even lange stages is de winst in het beste geval een factor n.</p>')}
      <h2>RISC-V is ervoor ontworpen</h2>
      <ul><li>Alle instructies zijn even lang, dus ophalen kan altijd in één stage.</li><li>Er zijn weinig formaten en de registers staan altijd op dezelfde plaats. ID kan dus registers lezen terwijl het de instructie nog ontcijfert.</li><li>Enkel loads en stores gebruiken het geheugen. EX kan dus het adres berekenen, en MEM volgt erna.</li></ul>`);
    check(root, 'De stages duren 200, 100, 200, 200 en 100 ps. Je versnelt ID naar 50 ps. Wat verandert er aan de klok?', [['De cyclus wordt 50 ps korter', ''], ['Niets', ''], ['De cyclus wordt 150 ps', '']], 1, 'De traagste stage bepaalt de cyclus, en die is nog altijd 200 ps.');
  },
});

deel(5, 'registers', 'Pipeline registers en diagrammen', {
  lead: 'Tussen twee stages staat een <b>pipeline register</b>. Het bewaart alles wat een instructie later nog nodig heeft.',
  bron: 'Slides 5 · boek §4.7',
  bouw(root) {
    tekst(root, `${keten([['IF'], ['IF/ID', '', 'prog'], ['ID'], ['ID/EX', '', 'prog'], ['EX'], ['EX/MEM', '', 'prog'], ['MEM'], ['MEM/WB', '', 'prog'], ['WB']])}
      <p>In elke cyclus zitten er vijf instructies in de processor, elk in een andere stage. De instructie in EX kan haar bits niet meer uit het instruction memory halen: daar staat intussen al een andere. Daarom reist alles mee van register naar register.</p>
      ${kader('Ook rd reist mee', '<p>In WB schrijft een instructie haar resultaat. Het nummer rd moet dan van <b>die</b> instructie zijn, niet van de instructie die nu in ID zit. rd gaat dus mee door ID/EX, EX/MEM en MEM/WB.</p>', 'let')}
      <h2>Stuursignalen reizen ook mee</h2>
      <p>De control berekent alle signalen in ID. Elk signaal gaat mee tot de stage die het gebruikt:</p>
      ${tabel(['Stage', 'Signalen'], [['EX', 'ALUOp, ALUSrc'], ['MEM', 'Branch, MemRead, MemWrite'], ['WB', 'MemtoReg, RegWrite']])}
      <h2>Twee soorten diagrammen</h2>
      <p>Een <b>multiple-clock-cycle</b> diagram toont meerdere cycli: elke rij is een instructie. Een <b>single-clock-cycle</b> diagram toont één cyclus in detail: het is één kolom van het eerste diagram.</p>`);
    const pl = Pijp.plan(instr5('lw x10, 40(x1)\nsub x11, x2, x3\nadd x12, x3, x4\nlw x13, 48(x1)\nadd x14, x5, x6'), true), n = Pijp.cycli(pl);
    const el = demo(root, 'Vijf instructies'), balk = add(el, '<div></div>'), v = add(el, '<div class="toestand" style="margin-top:12px"><div data-p></div><div data-e></div></div>');
    const stop = speler(balk, n, i => {
      $('[data-p]', v).innerHTML = Pijp.tabelVan(pl, { tot: i + 1, markeer: false });
      $('[data-e]', v).innerHTML = `<p class="codetitel">Cyclus ${i + 1}: wat zit in welke stage?</p>${tabel(Pijp.FASEN, [Pijp.FASEN.map(f => { const o = pl.find(q => q[f] === i + 1); return o ? `<code>${o.i.naam} x${o.i.rd}</code>` : '–'; })], { cls: 'smal vast5' })}`;
    }, 1800);
    tekst(root, '<p>In cyclus 5 is de pipeline vol: elke stage is bezig. Vanaf dan komt er elke cyclus één instructie klaar.</p>');
    check(root, 'Hoeveel cycli kosten 20 instructies zonder hazards in 5 stages?', [['20', 'De eerste heeft al 5 cycli nodig.'], ['24', ''], ['100', 'Dat is zonder overlap.']], 1, '5 + 19 = 24.');
    return stop;
  },
});

deel(5, 'hazards', 'Data hazards en forwarding', {
  lead: 'Soms heeft een instructie een waarde nodig die nog <b>onderweg</b> is in de pipeline.',
  bron: 'Slides 5 · boek §4.6 en §4.8',
  bouw(root) {
    tekst(root, `${kader('Hazard', '<p>Een situatie waarin de volgende instructie niet in de volgende klokcyclus kan worden uitgevoerd.</p>')}
      <ul><li><b>Structural hazard</b>: twee instructies hebben in dezelfde cyclus hetzelfde onderdeel nodig. Voorbeeld: één geheugen voor instructies en data. Dan botsen de IF van de ene en de MEM van de andere. Oplossing: aparte geheugens.</li><li><b>Data hazard</b>: een instructie heeft een resultaat nodig dat nog in de pipeline zit.</li><li><b>Control hazard</b>: het is nog niet bekend welke instructie volgt, door een branch.</li></ul>
      <p>Kan de processor niet verder, dan voegt hij een lege cyclus in: een <b>stall</b>, ook <b>bubble</b> genoemd.</p>
      <h2>Een data hazard</h2>
      <p><code>sub</code> schrijft x2 pas in WB. De volgende instructies lezen x2 al in ID.</p>
      ${kader('Afspraak', '<p>De register file schrijft in de <b>eerste helft</b> van een cyclus en leest in de <b>tweede helft</b>. Vallen WB en ID in dezelfde cyclus, dan is er dus geen probleem.</p>')}`);
    const I = instr5('sub x2, x1, x3\nand x12, x2, x5\nor x13, x6, x2\nadd x14, x2, x2\nsw x15, 100(x2)');
    const d = demo(root, 'Met en zonder forwarding', '<p>Een rood vakje is een stall. Een blauwe rand rond EX betekent: deze waarde komt via forwarding.</p>'), k = add(d, '<div style="margin-bottom:12px"></div>'), v = add(d, '<div></div>');
    keuze(k, 'Forwarding', [['nee', 'Zonder forwarding'], ['ja', 'Met forwarding']], 'nee', x => { const p = Pijp.plan(I, x === 'ja'); v.innerHTML = `${Pijp.tabelVan(p, { minst: 11 })}<p style="margin-top:12px"><b>${Pijp.cycli(p)} cycli.</b></p><ul>${Pijp.uitlegVan(p).map(t => `<li>${t}</li>`).join('')}</ul>`; });
    tekst(root, `<h2>Forwarding</h2>
      <p>Het resultaat van <code>sub</code> bestaat al na EX. Het zit dan in het register EX/MEM. We hoeven niet te wachten tot het in x2 staat.</p>
      ${kader('Forwarding (bypassing)', '<p>Extra draden en muxen brengen een resultaat rechtstreeks van een pipeline register naar de ingang van de ALU.</p>')}
      <p>De <b>forwarding unit</b> vergelijkt registernummers. Voor de eerste operand:</p>
      <ol><li><b>EX hazard</b>: de vorige instructie schrijft het register dat ik lees. Neem de waarde uit EX/MEM.<br><code>EX/MEM.RegWrite en EX/MEM.rd ≠ 0 en EX/MEM.rd = ID/EX.rs1</code></li><li><b>MEM hazard</b>: de instructie daarvoor schrijft het. Neem de waarde uit MEM/WB.<br><code>MEM/WB.RegWrite en MEM/WB.rd ≠ 0 en MEM/WB.rd = ID/EX.rs1</code></li></ol>
      <p>Gelden beide, dan wint EX/MEM, want dat is de recentste waarde. Voor de tweede operand geldt hetzelfde met rs2. De test op 0 is nodig omdat x0 altijd 0 blijft. De test op RegWrite is nodig omdat een store of branch niets schrijft.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'add x1, x1, x2 · add x1, x1, x3 · add x1, x1, x4. Waar haalt de derde add zijn x1?', juist: 0, uitleg: 'Beide vorige instructies schrijven x1. De recentste zit in EX/MEM.', opties: [['EX/MEM'], ['MEM/WB', 'Dat is het oudere resultaat.'], ['Register file']] },
      { v: 'Hoeveel instructies moeten er zonder forwarding tussen staan opdat er geen stall is?', juist: 1, uitleg: 'Dan valt ID van de lezer samen met WB van de schrijver.', opties: [['1'], ['2'], ['3']] },
    ]);
  },
});

deel(5, 'loaduse', 'Load-use hazards en stalls', {
  lead: 'Forwarding lost bijna alles op, behalve een instructie vlak <b>na een load</b>.',
  bron: 'Slides 5 · boek §4.8',
  bouw(root) {
    const I = instr5('lw x2, 20(x1)\nand x4, x2, x5\nor x8, x2, x6\nadd x9, x4, x2'), p = Pijp.plan(I, true);
    tekst(root, `<p>Een load kent zijn waarde pas op het einde van MEM. De volgende instructie heeft ze aan het begin van EX nodig, en dat is in <b>dezelfde</b> cyclus. Een waarde kan je niet terugsturen in de tijd. Er is dus één stall nodig, ook met forwarding.</p>`);
    add(root, `<section class="vak">${Pijp.tabelVan(p)}<ul style="margin-top:10px">${Pijp.uitlegVan(p).map(t => `<li>${t}</li>`).join('')}</ul></section>`);
    tekst(root, `<h2>Hoe stopt de hardware de pipeline?</h2>
      <p>De <b>hazard detection unit</b> kijkt in ID of dit probleem zich voordoet:</p>
      <p class="formule"><code>ID/EX.MemRead en (ID/EX.rd = IF/ID.rs1 of ID/EX.rd = IF/ID.rs2)</code></p>
      <p>In woorden: de instructie in EX is een load, en ze schrijft een register dat de instructie in ID leest. Dan gebeurt er dit:</p>
      <ol><li>De PC en IF/ID behouden hun waarde. De instructies in IF en ID blijven dus een cyclus staan.</li><li>In ID/EX komen alle stuursignalen op 0. Er loopt dan een instructie door die niets schrijft: een <b>nop</b>, de bubble.</li></ol>
      <h2>De compiler kan helpen</h2>
      <p>Neem <code>a = b + e; c = b + f;</code>. De vertaling hieronder heeft twee load-use hazards. Zet je de derde load vroeger, dan verdwijnen ze allebei.</p>`);
    const A = 'lw x1, 0(x31)\nlw x2, 4(x31)\nadd x3, x1, x2\nsw x3, 12(x31)\nlw x4, 8(x31)\nadd x5, x1, x4\nsw x5, 16(x31)', B = 'lw x1, 0(x31)\nlw x2, 4(x31)\nlw x4, 8(x31)\nadd x3, x1, x2\nsw x3, 12(x31)\nadd x5, x1, x4\nsw x5, 16(x31)';
    const d = demo(root, 'Herschikken'), k = add(d, '<div style="margin-bottom:12px"></div>'), v = add(d, '<div></div>');
    keuze(k, 'Volgorde', [['a', 'Oorspronkelijk'], ['b', 'Herschikt']], 'a', x => { const q = Pijp.plan(instr5(x === 'a' ? A : B), true); v.innerHTML = `${Pijp.tabelVan(q, { minst: 13, markeer: false })}<p style="margin-top:12px"><b>${Pijp.cycli(q)} cycli</b>, met ${aantal(q.reduce((s, o) => s + o.stalls, 0), 'stall', 'stalls')}.</p>`; });
    tekst(root, '<p>Herschikken mag enkel als het resultaat gelijk blijft. Hier kan het, want de verplaatste load hangt niet af van de instructies waar hij voorbij springt. Er is dus één voorwaarde: <code>sw x3</code> en <code>lw x4</code> gebruiken een ander adres.</p>');
    check(root, 'lw x5, 0(x1) gevolgd door sw x6, 0(x5). Stall?', [['Ja', ''], ['Nee, want sw schrijft geen register', 'Maar sw leest x5 wel, voor het adres.']], 0, 'sw heeft x5 nodig in EX om het adres te berekenen.');
  },
});
