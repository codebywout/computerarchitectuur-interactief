/* Module 5 · control hazards, exceptions en meer parallellisme */
/* Voorspellers: geven per branch [voorspelling, echt] */
const voorspel = (soort, echt) => { let s = soort === '2' ? 3 : 1; return echt.map(e => { const p = soort === 'nooit' ? 0 : soort === '1' ? s : +(s > 1); if (soort === '1') s = e; if (soort === '2') s = Math.max(0, Math.min(3, s + (e ? 1 : -1))); return [p, e]; }); };

deel(5, 'branches', 'Control hazards', {
  lead: 'Na een branch weet de processor nog niet <b>welke</b> instructie hij moet ophalen.',
  bron: 'Slides 5 · boek §4.6 en §4.9',
  bouw(root) {
    const fig = (n, tekstjes) => { const r = [['beq x1, x0, 16', 1, ''], ...tekstjes.slice(0, n).map((t, i) => [t, i + 2, 'weg']), ['doel: lw x4, 100(x7)', n + 2, '']], tot = n + 6; return `<div class="schuif"><table class="pijp"><tr><th scope="col">Instructie</th>${Array.from({ length: tot }, (_, c) => `<th scope="col">${c + 1}</th>`).join('')}</tr>${r.map(([t, s, w]) => `<tr><th scope="row"><code>${t}</code></th>${Array.from({ length: tot }, (_, c) => { const f = Pijp.FASEN[c + 1 - s], weg = w && c + 1 > n + 1; return `<td>${f ? `<span class="fase ${weg ? 'f-weg' : `f-${f}`}">${f}</span>` : ''}</td>`; }).join('')}</tr>`).join('')}</table></div>`; };
    tekst(root, `<h2>Het probleem</h2>
      <p>In de eenvoudige pipeline valt de beslissing over een branch pas in MEM. Intussen zijn er al drie instructies opgehaald. Springt de branch, dan zijn die fout. De processor <b>flusht</b> ze: hij zet hun stuursignalen op 0, zodat ze niets schrijven.</p>`);
    const T = ['and x12, x2, x5', 'or x13, x6, x2', 'add x14, x2, x2'], d = demo(root, 'De branch springt', '<p>Doorstreept: de instructie is geflusht.</p>'), k = add(d, '<div style="margin-bottom:12px"></div>'), v = add(d, '<div></div>');
    keuze(k, 'Beslissing', [['mem', 'Beslissing in MEM'], ['id', 'Beslissing in ID']], 'mem', x => { const n = x === 'mem' ? 3 : 1; v.innerHTML = `${fig(n, T)}<p style="margin-top:12px"><b>${aantal(n, 'cyclus', 'cycli')} verloren.</b></p>`; });
    tekst(root, `<h2>Oplossing 1: vroeger beslissen</h2>
      <p>Verplaats de beslissing naar ID. Daarvoor moet je het doeladres in ID berekenen en daar ook de twee registers vergelijken. Dan is er maar één foute instructie opgehaald.</p>
      <p>De prijs: extra hardware, en extra data hazards. De branch heeft zijn registers nu al in ID nodig. Berekent de vorige instructie zo’n register, dan is er 1 stall nodig, en na een load zelfs 2. Vanaf hier nemen we aan dat de beslissing in ID valt.</p>
      <h2>Oplossing 2: voorspellen</h2>
      <p>Gok wat de branch zal doen en ga meteen verder. Klopt de gok, dan verlies je niets. Klopt hij niet, dan flush je.</p>
      <ul><li><b>Predict not taken</b>: ga ervan uit dat de branch niet springt.</li><li><b>Dynamic branch prediction</b>: onthoud wat deze branch vroeger deed.</li></ul>
      ${kader('1-bit predictor', '<p>Onthoudt enkel de laatste uitkomst en voorspelt die opnieuw.</p>')}
      ${kader('2-bit predictor', '<p>Een teller van 0 tot 3. Bij springen gaat hij omhoog, anders omlaag. Bij 2 of 3 voorspelt hij “taken”. Hij moet dus <b>twee keer na elkaar</b> fout zijn voor een sterke voorspelling verandert.</p>')}
      <p>Een branch onderaan een lus springt bijna altijd, en één keer niet: op het einde. Een 1-bit predictor maakt per keer dat de lus loopt twee fouten: bij het verlaten, en bij de volgende keer dat de lus begint. Een 2-bit predictor maakt er maar één.</p>`);
    const e = demo(root, 'Vergelijk de voorspellers', '<p>Kies hoe de branch zich gedraagt. T is taken, N is not taken. Een rode achtergrond is een foute voorspelling.</p>'), k2 = add(e, '<div style="margin-bottom:12px"></div>'), v2 = add(e, '<div></div>');
    const PAT = { lus: ['Lus van 5', [1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0]], om: ['Om en om', [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1]], zelden: ['Zelden', [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0]] };
    keuze(k2, 'Patroon', Object.entries(PAT).map(([a, b]) => [a, b[0]]), 'lus', x => { const echt = PAT[x][1]; v2.innerHTML = tabelHtml5(echt); });
    function tabelHtml5(echt) { const L = b => b ? 'T' : 'N'; return `<div class="schuif"><table class="regs" style="width:auto"><tr><th scope="row">Echt</th>${echt.map(b => `<td>${L(b)}</td>`).join('')}<th>Fout</th></tr>${[['nooit', 'Not taken'], ['1', '1-bit'], ['2', '2-bit']].map(([s, n]) => { const r = voorspel(s, echt); return `<tr><th scope="row">${n}</th>${r.map(([p, w]) => `<td${p === w ? '' : ' style="background:var(--laat-l);color:var(--laat)"'}>${L(p)}</td>`).join('')}<td><b>${r.filter(([p, w]) => p !== w).length}</b></td></tr>`; }).join('')}</table></div><p class="zacht" style="margin-top:8px">De 1-bit en 2-bit predictor beginnen hier op “taken”.</p>`; }
    tekst(root, '<p>Betere predictors combineren meer informatie. Een <b>correlating predictor</b> gebruikt ook wat andere recente branches deden. Een <b>tournament predictor</b> heeft meerdere predictors en kiest per branch de beste.</p>');
    quiz(root, 'Even controleren', [
      { v: 'Een branch in een lus springt 9 keer en dan 1 keer niet, telkens opnieuw. Hoe vaak is een 1-bit predictor juist?', juist: 1, uitleg: 'Twee fouten per 10. Een 2-bit predictor haalt 90 %.', opties: [['90 %', 'Vergeet de fout bij het opnieuw beginnen niet.'], ['80 %'], ['50 %']] },
      { v: '20 % van de instructies zijn branches, 10 % ervan wordt fout voorspeld, en een fout kost 1 cyclus. Wat is de CPI zonder andere hazards?', juist: 0, uitleg: '1 + 0,2 · 0,1 · 1 = 1,02.', opties: [['1,02'], ['1,2'], ['1,1']] },
    ]);
  },
});

deel(5, 'exceptions', 'Exceptions', {
  lead: 'Een <b>exception</b> onderbreekt het programma en springt naar het besturingssysteem.',
  bron: 'Slides 5 · boek §4.10',
  bouw(root) {
    tekst(root, `${tabel(['', 'Synchronous exception', 'Interrupt'], [['Oorzaak', 'een instructie van het programma', 'iets van buitenaf'], ['Voorbeelden', 'onbekende instructie, ongeldig adres, <code>ecall</code>', 'een I/O-toestel heeft aandacht nodig, een timer loopt af'], ['Moment', 'altijd bij dezelfde instructie', 'onvoorspelbaar']])}
      <h2>Wat doet de hardware?</h2>
      <ol><li>Bewaar de PC in het register <b>SEPC</b>. Zo weet de handler welke instructie bezig was, en kan hij terugkeren.</li><li>Bewaar de oorzaak in het register <b>SCAUSE</b>.</li><li>Spring naar de <b>exception handler</b>, code van het besturingssysteem.</li></ol>
      <p>Het boek gebruikt een vast adres voor de handler. In werkelijkheid staat dat adres in een register dat het besturingssysteem instelt. Een alternatief zijn <b>vectored interrupts</b>: elke oorzaak heeft een eigen adres.</p>
      <h2>In een pipeline</h2>
      <p>Een exception is ook een control hazard. Stel dat <code>add</code> in EX een exception veroorzaakt:</p>
      ${tabel(['Instructie', 'Stage', 'Wat gebeurt er?'], [['<code>and</code> (ouder)', 'WB', 'werkt gewoon af'], ['<code>or</code> (ouder)', 'MEM', 'werkt gewoon af'], ['<b><code>add</code></b>', 'EX', '<span class="nee">flush</span>, haar adres gaat naar SEPC'], ['<code>sub</code> (jonger)', 'ID', '<span class="nee">flush</span>'], ['<code>lw</code> (jonger)', 'IF', '<span class="nee">flush</span>']])}
      <p>De volgende cyclus haalt IF de eerste instructie van de handler op. Het lijkt op een fout voorspelde branch, maar de instructie zelf wordt hier ook geflusht. Ze mag haar register niet schrijven.</p>
      ${kader('Precise exceptions', '<p>SEPC bevat exact het adres van de instructie die de exception veroorzaakte. Alle oudere instructies zijn afgewerkt, en de instructie zelf en alle jongere hebben niets veranderd. RISC-V eist dit voor synchronous exceptions.</p>')}`);
    check(root, 'Een lw geeft in MEM een exception. Tegelijk geeft een jongere instructie in ID een exception (onbekende opcode). Welke behandel je eerst?', [['De jongere, want die is het eenvoudigst', ''], ['De lw', ''], ['Allebei tegelijk', '']], 1, 'De oudste instructie gaat voor. In de volgorde van het programma was de jongere nog niet aan de beurt.');
  },
});

deel(5, 'ilp', 'Meer dan één instructie per cyclus', {
  lead: 'Pipelining laat instructies overlappen. <b>Multiple issue</b> start er meerdere tegelijk.',
  bron: 'Slides 5 · boek §4.11',
  bouw(root) {
    tekst(root, `${kader('Instruction-level parallelism (ILP)', '<p>De mate waarin instructies van één programma tegelijk uitgevoerd kunnen worden. De programmeur hoeft er niets voor te doen.</p>')}
      <p>Er zijn twee manieren om meer ILP te gebruiken:</p>
      <ul><li><b>Diepere pipelines</b>: meer en kortere stages, dus een snellere klok. Maar elke fout voorspelde branch kost dan meer cycli.</li><li><b>Multiple issue</b>: meer hardware, zodat er per cyclus meerdere instructies starten. De CPI kan dan onder 1 zakken.</li></ul>
      <h2>Static multiple issue</h2>
      <p>De <b>compiler</b> verdeelt de instructies in pakketjes die samen starten: <b>issue packets</b>. Zo’n pakket lijkt op één heel lange instructie, vandaar de naam <b>VLIW</b> (Very Long Instruction Word).</p>
      <p>Neem een processor die per cyclus één rekeninstructie of branch én één load of store start. Deze lus telt a2 op bij elk element van een array:</p>
      ${code('lus:\n  lw   t0, 0(a0)\n  add  t0, t0, a2\n  sw   t0, 0(a0)\n  addi a0, a0, -4\n  blt  a1, a0, lus')}
      ${tabel(['Cyclus', 'ALU of branch', 'Load of store'], [[1, '–', '<code>lw t0, 0(a0)</code>'], [2, '<code>addi a0, a0, -4</code>', '–'], [3, '<code>add t0, t0, a2</code>', '–'], [4, '<code>blt a1, a0, lus</code>', '<code>sw t0, 4(a0)</code>']])}
      <p>5 instructies in 4 cycli geeft een CPI van 0,8. Het beste zou 0,5 zijn. De store gebruikt nu offset 4, omdat a0 al met 4 verlaagd is.</p>
      ${kader('Loop unrolling', '<p>De compiler kopieert het lichaam van de lus, bijvoorbeeld vier keer, en past de offsets aan. Er zijn dan minder branches en tellers nodig, en meer onafhankelijke instructies om samen te zetten. Elke kopie krijgt eigen registers (<b>register renaming</b>), zodat de kopieën elkaar niet in de weg zitten.</p>')}
      <h2>Dynamic multiple issue</h2>
      <p>De <b>processor</b> beslist tijdens het uitvoeren welke instructies samen starten. Zo’n processor heet <b>superscalar</b>. Vaak doet hij ook aan <b>out-of-order execution</b>: een instructie die op data wacht, houdt de instructies erna niet tegen.</p>
      ${keten([['Fetch en decode', 'in volgorde'], ['Reservation stations', 'wachten op operanden'], ['Functional units', 'uit volgorde'], ['Commit unit', 'in volgorde']])}
      <ul><li>Een <b>reservation station</b> bewaart een instructie en haar operanden tot alles er is.</li><li>Een <b>functional unit</b> voert ze uit, bijvoorbeeld gehele getallen, floating point of load-store.</li><li>De <b>commit unit</b> maakt de resultaten pas definitief in de volgorde van het programma. Daardoor blijven exceptions precise.</li></ul>
      ${kader('Speculation', '<p>De compiler of de processor gokt op de uitkomst van een instructie, zodat latere instructies al kunnen starten. Voorbeeld: verder uitvoeren na een voorspelde branch. Is de gok fout, dan moet het speculatieve werk weg.</p>')}
      <p>De winst heeft een grens. Hangen instructies van elkaar af, dan moeten ze op elkaar wachten, hoeveel hardware je ook toevoegt.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Wie kiest de issue packets bij static multiple issue?', juist: 0, uitleg: 'Bij dynamic multiple issue doet de processor dat.', opties: [['De compiler'], ['De processor'], ['De linker']] },
      { v: 'Waarom gebeurt commit in volgorde?', juist: 2, uitleg: 'Bij een exception zie je dan precies de toestand na de oudere instructies.', opties: [['Dat is sneller'], ['De registers zijn anders te traag'], ['Zo ziet het programma er altijd uit alsof het in volgorde liep']] },
    ]);
  },
});

deel(5, 'begrip', 'Begrip toetsen', {
  lead: 'Een eenvoudige processor is goed te begrijpen. De jacht op snelheid maakt echte processoren ingewikkeld.',
  bron: 'Module 5 herhaald',
  bouw(root) {
    waarOnwaar(root, [
      ['Pipelining maakt elke afzonderlijke instructie sneller.', 0, 'De throughput stijgt. Eén instructie duurt even lang of langer.'],
      ['Met forwarding zijn er nooit nog stalls door data hazards.', 0, 'Een load-use hazard kost nog 1 cyclus.'],
      ['In de single-cycle processor bepaalt lw de lengte van de klokcyclus.', 1, 'lw gebruikt alle onderdelen na elkaar.'],
      ['Een flush zet de stuursignalen van een instructie op 0.', 1, 'De instructie loopt door, maar schrijft niets.'],
      ['Een structural hazard los je op met forwarding.', 0, 'Daarvoor heb je extra hardware nodig, of een stall.'],
      ['Een interrupt wordt veroorzaakt door de instructie die net bezig is.', 0, 'Een interrupt komt van buitenaf.'],
      ['Een 2-bit predictor kan bij een patroon om en om slechter zijn dan 60 % juist.', 1, 'Bij T, N, T, N blijft hij T voorspellen en is hij in de helft van de gevallen fout.'],
    ]);
    const A = 'lw x5, 0(x10)\nadd x6, x5, x7\nsub x8, x6, x5\nsw x8, 4(x10)', p = Pijp.plan(instr5(A), true), q = Pijp.plan(instr5(A), false);
    vragen(root, 'Teken zelf het pipeline-diagram', [
      [`Met forwarding: hoeveel cycli duurt deze code? ${code(A)}`, `${Pijp.tabelVan(p)}<p style="margin-top:8px">${Pijp.cycli(p)} cycli. ${Pijp.uitlegVan(p).join(' ')}</p>`],
      ['Dezelfde code zonder forwarding?', `${Pijp.tabelVan(q)}<p style="margin-top:8px">${Pijp.cycli(q)} cycli. ${Pijp.uitlegVan(q).join(' ')}</p>`],
    ], 'Meer oefenen kan in de <a href="#sim-pipeline">pipeline-simulator</a>.');
  },
});
