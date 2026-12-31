/* Examen · opbouw, voorbeeldvragen uit de slides en begrippen */
deel(7, 'opbouw', 'Hoe ziet het examen eruit?', {
  lead: 'Het examen is schriftelijk en met gesloten boek. Je krijgt <b>4 vragen</b>, en hier lees je wat je kan verwachten.',
  bron: 'Opname 06 Les 1 · slides 7',
  bouw(root) {
    tekst(root, `<p>Er is geen apart examen op de computer. De vier vragen hebben soms deelvragen, en ze zijn over verschillende delen van de cursus gespreid.</p>
      <p><b>Eén vraag</b> ziet er altijd hetzelfde uit. Je geeft korte definities van begrippen uit de cursus. Voorbeelden zijn calling conventions, throughput, pipelining, doubleword, activation record en object module. Per term krijg je beperkte plaats, volgens de les ongeveer zes regels. Beschrijf het begrip zo volledig als daarin past. Een voorbeeld mag erbij, maar een voorbeeld alleen is geen definitie. Kleiner schrijven om meer kwijt te kunnen, helpt niet.</p>
      <p>De <b>drie andere vragen</b> zijn oefeningen of theorievragen, in een verhouding die niet vastligt. Een theorievraag kan over een heel hoofdstuk of een hele les gaan. Je krijgt er meer plaats voor, en de bedoeling is een volledig en geordend antwoord, niet alles opschrijven wat je weet.</p>
      <h2>Code lezen</h2>
      <p>Oefeningen met C, RISC-V of SystemVerilog testen of je de begrippen snapt, niet of je de syntax vanbuiten kent. Je zal dan ook eerder code moeten lezen dan zelf schrijven. Waar nodig krijg je de cheat sheets van Toledo als bijlage. Voor vragen over de single-cycle processor krijg je de code van die processor mee. Kijk op Toledo hoe die bijlage eruitziet.</p>
      <p>Let op de details, want daar zitten de fouten: gaat het over RV32 of RV64, wordt elke instructie juist gebruikt, worden registers bewaard en teruggezet. Lees ook in welke vorm het antwoord gevraagd wordt, bijvoorbeeld hexadecimaal.</p>
      <p>Het vak is nieuw, want het voegt twee vroegere vakken samen. Oude examenvragen zijn daarom niet zomaar een goed beeld van wat je mag verwachten.</p>
      <h2>Wat vind je hier?</h2>
      <p>Het volgende deel zet samen <a href="#examen-kennen">wat je volgens de lessen wel en niet moet kennen</a>. De delen daarna werken de voorbeeldvragen uit de slides uit. De slides geven <b>geen modeloplossing</b>. De oplossingen op deze site zijn dus eigen uitwerkingen. Voor de cacheoefening kan je met de <a href="#sim-cache">cache-simulator</a> zelf nieuwe opgaven maken, en voor hazards is er de <a href="#sim-pipeline">pipeline-simulator</a>.</p>
      <p>Daarna kan je verder oefenen, met opgaven en oplossingen die voor deze site gemaakt zijn.</p>
      ${tabel(['Soort vraag', 'Waar?'], [
        ['Definities', '<a href="#examen-begrippen">Begrippen oefenen</a>'],
        ['Oefeningen met code', '<a href="#examen-riscv">RISC-V</a>, <a href="#examen-toolchain">C en de toolchain</a>, <a href="#examen-verilog">SystemVerilog</a>'],
        ['Oefeningen over de processor', '<a href="#examen-processor">single-cycle processor</a>, <a href="#examen-pipeline">pipelining</a>, <a href="#examen-caches">caches</a>'],
        ['Rekenen', '<a href="#examen-rekenen">performance en getallen</a>'],
        ['Theorievragen', '<a href="#examen-theorie">Extra theorievragen</a>, met uitgewerkte antwoorden'],
        ['Volledige examens', `proefexamen ${[1, 2, 3, 4, 5].map(n => `<a href="#examen-proef${n}">${n}</a>`).join(', ')}, telkens met vier vragen`]])}
      <p>Maak eerst de reeksen over de onderwerpen waar je nog aan twijfelt. Hou de proefexamens voor het einde, en maak ze zonder deze site ernaast.</p>
      <h2>Welke paragrafen van het boek?</h2>
      ${tabel(['Module', 'Boek (Patterson en Hennessy, RISC-V)', 'Opmerking'], [
        ['1', '§1.1–1.8, §1.11–1.12', 'komt maar ruw overeen met de les'],
        ['2', '§2.1–2.11, §2.20, §2.22–2.23, §3.5', 'zonder de algoritmes voor optellen en vermenigvuldigen van floating point'],
        ['3', '§2.12–2.14', 'de les behandelt ook een eigen toolchain, die niet in het boek staat'],
        ['4', '§3.1–3.4, §A.1–A.3, §A.5, §A.7–A.8', 'SystemVerilog staat in een aparte gids. De hoofdstukken over FPGA-borden en Vivado (8 en 9) horen niet bij de cursus'],
        ['5', '§4.1–4.4, §4.6–4.11', 'de les bouwt de processor ook in SystemVerilog'],
        ['6', '§5.1–5.4, §5.8', '']])}
      <p>Op deze site staat bovenaan elk deel de bron. ‘Aanvulling uit het boek’ of ‘uit de gids’ betekent dat het onderwerp daar staat, maar niet of nauwelijks in de slides.</p>
      <h2>Wat kwam niet in de les?</h2>
      <p>Leerstof die niet in de opnames zit, herken je aan het label ${NIET}. Het staat achter een term, bij een stuk tekst met een streep ernaast, of bovenaan een volledig onderdeel. In het menu zie je het ook.</p>
      <p>De aanduiding is gemaakt met automatische transcripties van de opnames, dus er kan een fout in zitten. Eigen voorbeelden en figuren bij leerstof uit de les krijgen geen label.</p>
      <p>‘Niet in de les’ betekent niet ‘niet op het examen’. Voor de vraag met definities raadt de docent aan om de slides en het boek te overlopen op nieuwe termen (06 Les 1, 1:33:54).</p>
      <p>De blokken <b>Te onthouden</b> vatten de kern samen. Het is een eigen selectie, geen officiële lijst voor het examen.</p>
      ${kader('Tip voor definities', '<p>Een goede definitie zegt wat iets is, waarvoor het dient, en geeft een kort voorbeeld of een contrast. Voorbeeld: ‘Throughput is het aantal taken dat een systeem per tijdseenheid afwerkt. Pipelining verhoogt de throughput, maar niet de execution time van één instructie.’</p>')}`);
  },
});

deel(7, 'kennen', 'Wat moet je wel en niet kennen?', {
  lead: 'Tijdens de lessen zegt de docent geregeld wat je niet hoeft te kennen, en wat net belangrijk is. Dit overzicht zet die uitspraken samen, met de plaats waar je ze terugvindt.',
  bron: 'Alle opnames · slides 1 tot 7',
  bouw(root) {
    const b = t => `<br><small class="zacht">${t}</small>`;
    tekst(root, `<p>De leerstof is alles wat in de <a href="#examen-opbouw">opgegeven paragrafen van het boek</a> staat, plus alles wat in de les kwam. In de eerste les heet dat ‘de unie’ van de twee (01 Les 1, 6:54). Iets wat enkel in het boek staat, kan dus ook gevraagd worden.</p>
      <h2>Niet vanbuiten leren</h2>
      <p>Je hoeft niet alle instructies van RISC-V of de volledige syntax van C en SystemVerilog vanbuiten te kennen. Heb je voor een vraag de cheat sheet nodig, dan zit ze bij het examen (06 Les 1, 1:34:22). Ook de code van de single-cycle processor krijg je mee als er een vraag over komt (06 Les 1, 1:34:58).</p>
      <h2>Dit moet je niet kennen</h2>
      <p>Bij deze onderwerpen zegt de docent of een slide dat ze niet nodig zijn, of dat het vak er niet op ingaat. De laatste kolom zegt wat je er wel van moet weten.</p>
      ${tabel(['Module', 'Niet nodig', 'Wat wel volstaat'], [
        ['1', `Technologie in detail${b('slides 1, p. 16')}`, 'Transistoren werden steeds kleiner en goedkoper.'],
        ['2', `Assembly van Intel, ARM en andere processoren${b('02 Les 1, 18:20–18:56')}`, 'RISC-V'],
        ['2', `De C-extensie, die instructies korter maakt${b('02 Les 2, 1:20:55 · slides 2, p. 66')}`, 'Instructies van 32 bits'],
        ['2', `Hardware die met kommagetallen rekent${b('02 Les 4, 7:00')}`, 'Hoe een kommagetal in bits staat'],
        ['2', `Robuuste numerieke programma’s schrijven${b('slides 2, p. 61')}`, 'Overflow, underflow en afronding bestaan.'],
        ['3', `De precieze regels voor alignment${b('03 Les 1, 51:08')}`, 'Er kan padding staan, en je herkent ze.'],
        ['3', `De registers <code>gp</code> en <code>tp</code>${b('03 Les 2, 46:04–46:28')}`, 'De namen en de rol van alle andere registers'],
        ['4', `Hoe een transistor zich precies gedraagt${b('04 Les 1, 8:52–9:17 · slides 4, p. 6')}`, 'Een transistor is een schakelaar.'],
        ['4', `Zelf een testbench schrijven, en de details van cocotb${b('04 Les 2, 14:59 en 20:36')}`, 'Een testbench kunnen lezen'],
        ['4', `FPGA-borden en Vivado, hoofdstuk 8 en 9 van de gids${b('04 Les 2, 15:24 · slides 4, p. 43')}`, 'De rest van de gids over SystemVerilog'],
        ['4', `Het precieze verschil tussen <code>x</code> en <code>z</code>${b('04 Les 2, 27:11')}`, '<code>x</code> is niet geïnitialiseerd, <code>z</code> is nergens mee verbonden.'],
        ['5', `Hoe je de beslissing van een branch in ID uitwerkt${b('05 Les 2, 1:58:39 en 2:02:13 · slides 5, p. 78')}`, 'De beslissing valt in ID, en dat spaart cycli uit.'],
        ['5', `Vectored interrupts${b('05 Les 2, 2:19:36')}`, 'Eén vast adres voor de exception handler'],
        ['5', `Privilege levels bij <code>ecall</code>${b('05 Les 2, 2:12:22')}`, 'Een <code>ecall</code> werkt zoals een synchronous exception.'],
        ['6', `De hardware van een cache controller bij een miss${b('06 Les 1, 42:21–42:49')}`, 'De stappen die bij een miss gebeuren'],
        ['–', `GPU’s en andere versnellers, multithreading en beveiliging${b('06 Les 1, 1:26:53–1:30:20 · slides 7, p. 6')}`, 'Er was geen tijd voor.']])}
      <h2>Dit moet je in grote lijnen kennen</h2>
      <p>Van technieken om <a href="#m5-ilp">meer dan één instructie per cyclus</a> te starten, moet je weten dat ze bestaan en ongeveer hoe ze werken. Je hoeft ze niet zelf te kunnen uitwerken (05 Les 2, 2:09:13–2:09:37 en 2:29:06). Ook <a href="#m3-echt">echte toolchains</a> bespreekt de les kort. Daar gaat het om het verschil met de toolchain van de cursus (03 Les 3, 1:48:24–1:51:35).</p>
      <h2>Dit moet je zeker kennen</h2>
      <p>De docent benadrukt deze zaken, of ze staan als voorbeeldvraag op de slides.</p>
      ${tabel(['Module', 'Wat je moet kunnen'], [
        ['2, 3', `Een kort programma in RISC-V volledig begrijpen, en er <a href="#examen-conventies">fouten in vinden</a>${b('06 Les 1, 1:38:43 · slides 7, p. 9')}`],
        ['2, 3', `RV32 en RV64 uit elkaar houden, bijvoorbeeld <code>sw</code> of <code>sd</code> om een adres te bewaren${b('06 Les 1, 1:38:08')}`],
        ['3', `De <a href="#m3-calling">calling conventions</a>: wat een functie bij het begin mag verwachten, en op het einde moet herstellen${b('03 Les 2, 44:12–46:28')}`],
        ['3', `De <a href="#m3-didactisch">fasen van de compiler</a>: de lexer maakt tokens, de parser maakt een abstract syntax tree, en de code generator maakt assembly${b('03 Les 3, 35:21–39:02 · slides 3, p. 53 en 57')}`],
        ['3', `Hoe <a href="#m3-didactisch">de compiler, assembler en linker van de cursus</a> werken. De docent raadt aan die code grondig te bestuderen, en er kunnen vragen over komen.${b('03 Les 2, 4:01 · 03 Les 3, 2:36–3:54')}`],
        ['4', `Synchrone schakelingen <a href="#m4-registers">beschrijven in SystemVerilog</a>${b('04 Les 2, 14:59')}`],
        ['4', `Uit een module en haar ingangen <a href="#examen-golfvorm">de waveform van de uitgangen</a> afleiden${b('06 Les 1, 1:39:14–1:39:44 · slides 7, p. 10')}`],
        ['5', `De <a href="#m5-cpu">single-cycle processor</a> volgen in zijn code (oefen met de <a href="#m5-speler">speler</a>)${b('06 Les 1, 1:34:58')}`],
        ['5', `<a href="#m5-pipelining">Pipelining</a> in detail, zodat je ze in principe zelf zou kunnen bouwen${b('05 Les 2, 53:13–53:38')}`],
        ['5', `De <a href="#examen-hazards">soorten hazards</a>, elk met een voorbeeld en een oplossing${b('06 Les 1, 1:41:15 · slides 7, p. 12')}`],
        ['6', `<a href="#examen-cache">De grootte van een cache berekenen</a>, en toegangen volgen met hits en misses${b('06 Les 1, 1:40:44 · slides 7, p. 11')}`]])}
      <p>De processor uit de les kent maar zeven instructies. Gelijkaardige instructies zou je daarna zelf moeten kunnen toevoegen (05 Les 1, 5:05–5:32).</p>
      <h2>Twijfelgevallen</h2>
      <p>Op vier onderwerpen gaat de les niet dieper in, terwijl ze wel in een opgegeven paragraaf van het boek staan. Leer er minstens de definitie van, of vraag het na.</p>
      ${tabel(['Onderwerp', 'Wat de les zegt', 'Boek'], [
        ['<a href="#m2-locks">Synchronisatie</a> en de A-extensie', `Komt aan bod in het vak Besturingssystemen.${b('02 Les 2, 1:21:57–1:22:24')}`, '§2.11'],
        ['Technieken voor <a href="#m3-java">dynamic linking</a>', `Komen aan bod in het vak Besturingssystemen.${b('03 Les 3, 1:51:11–1:51:35')}`, '§2.12'],
        ['Hoe een <a href="#m5-voorspellen">branch predictor</a> werkt', `De les noemt enkele soorten, maar maakt er verder abstractie van.${b('05 Les 2, 2:03:32–2:04:51')}`, '§4.9'],
        ['De compiler die <a href="#m5-hazards">data hazards</a> vermijdt', `Is geen onderdeel van dit vak.${b('05 Les 2, 1:23:32')}`, '§4.6']])}
      <h2>Hoe zeker is dit?</h2>
      <p>Dit is geen officiële lijst. Ze is gemaakt door automatische transcripties te doorzoeken, dus er kan een uitspraak ontbreken. Een onderwerp dat hier niet staat, hoort gewoon bij de leerstof als het in de les of in de opgegeven paragrafen voorkomt. Spreekt het overzicht op Toledo deze pagina tegen, volg dan Toledo.</p>`);
  },
});

deel(7, 'conventies', 'Voorbeeld: calling conventions', {
  lead: 'Je krijgt vier versies van de functie <code>g(a, b) = a + f(b)</code> op RV32I. Voor elke versie ga je na of ze juist is, en of ze de conventies volgt.',
  bron: 'Slides 7 · eigen uitwerking',
  bouw(root) {
    const S = ['g:\n  addi sp, sp, -16\n  sw   ra, 12(sp)\n  sw   s0, 8(sp)\n  mv   s0, a0\n  mv   a0, a1\n  call f\n  add  a0, a0, s0\n  lw   ra, 12(sp)\n  lw   s0, 8(sp)\n  addi sp, sp, 16\n  ret', 'g:\n  addi sp, sp, -32\n  sw   ra, 28(sp)\n  sw   s0, 24(sp)\n  addi s0, sp, 32\n  sw   a0, -20(s0)\n  sw   a1, -24(s0)\n  lw   a0, -24(s0)\n  call f\n  mv   a4, a0\n  lw   a5, -20(s0)\n  add  a5, a4, a5\n  mv   a0, a5\n  lw   ra, 28(sp)\n  lw   s0, 24(sp)\n  addi sp, sp, 32\n  ret', 'g:\n  addi sp, sp, -16\n  sw   ra, 12(sp)\n  sw   s0, 8(sp)\n  mv   t0, a0\n  mv   a0, a1\n  call f\n  add  a0, a0, t0\n  lw   ra, 12(sp)\n  lw   s0, 8(sp)\n  addi sp, sp, 16\n  ret', 'g:\n  addi sp, sp, -16\n  sw   s0, 8(sp)\n  mv   s0, a0\n  mv   a0, a1\n  call f\n  add  a0, a0, s0\n  lw   s0, 8(sp)\n  addi sp, sp, 16\n  ret'];
    const jn = [['Juist'], ['Fout']], V = [[S[0], 0, 'a moet de oproep van f overleven en staat daarom in s0. De oude s0 en ra staan op de stack en worden teruggezet. sp eindigt waar hij begon.', []], [S[1], 0, 'Dit is de stijl van een compiler zonder optimalisatie: a en b staan in het stack frame, op vaste offsets van de frame pointer s0. Na de oproep wordt a opnieuw geladen. Er worden veel onnodige instructies uitgevoerd, maar alles klopt.', []], [S[2], 1, 'a staat in t0, en dat is een non-preserved register. f mag t0 overschrijven. Na de oproep is a dus misschien weg. Dat het toevallig werkt met een bepaalde f, maakt de code niet correct.', [4, 7]], [S[3], 1, 'ra wordt niet bewaard. call f overschrijft ra met het adres van de add. De ret op het einde springt dus terug naar die add, in plaats van naar de oproeper.', [5, 9]]];
    tekst(root, `<h2>Waar let je op?</h2><ol><li>Bewaart g <code>ra</code>? Nodig, want g roept zelf een functie op.</li><li>Overleeft <code>a</code> de oproep van f? Dat kan enkel in een s-register of op de stack.</li><li>Staan alle gebruikte s-registers op het einde terug?</li><li>Krijgt sp zijn oude waarde terug, en blijven alle offsets binnen het frame?</li><li>Zijn het instructies van RV32? Dus <code>sw</code> en <code>lw</code>, geen <code>sd</code> en <code>ld</code>.</li></ol>`);
    V.forEach(([c, juist, uitleg, merk], i) => { const el = quiz(root, `Versie ${i + 1}`, [{ v: 'Is deze versie juist?', juist, uitleg, opties: jn }]); $('.spelkop', el).insertAdjacentHTML('afterend', `<div data-c>${code(c)}</div>`); el.addEventListener('click', e => { if (e.target.closest('[data-j]')) $('[data-c]', el).innerHTML = code(c, { merk }); }); });
    const stop = programma(root, 'Versie 4 loopt vast', { xlen: 32, max: 40, bron: `main:\n  li   a0, 10\n  li   a1, 5\n  call g\n  j    einde\n${S[3]}\nf:\n  addi a0, a0, 1    # f(x) = x + 1\n  ret\neinde:`, regs: ['ra', 'sp', 's0', 'a0'] }, 'Volg <code>ra</code>. De <code>ret</code> van g springt telkens terug naar de <code>add</code>. Intussen stijgt <code>sp</code> elke keer met 16, tot een load buiten de stack leest.');
    return stop;
  },
});

deel(7, 'golfvorm', 'Voorbeeld: golfvorm aanvullen', {
  lead: 'Je krijgt een module in SystemVerilog en het verloop van haar ingangen. Daaruit leid je af wat er op elke <b>stijgende flank</b> in het register komt.',
  bron: 'Slides 7 · eigen uitwerking',
  bouw(root) {
    tekst(root, `${code("module M(input  logic clk, load,\n         input  logic [3:0] b,\n         output logic test);\n  logic [3:0] y;\n  assign test = y[0];\n\n  always_ff @(posedge clk)\n    if (load) y <= b;\n    else      y <= {1'h0, y[3:1]};\nendmodule")}
      <p>b is de hele tijd 5. load is 1 tijdens de eerste stijgende flank en daarna 0. y en test beginnen op 0. Teken y en test.</p>
      <h2>Aanpak</h2><ol><li>y is een register: hij verandert enkel op een stijgende flank.</li><li>test is combinational: hij is altijd gelijk aan bit 0 van y.</li><li>Zonder load schuift y één plaats naar rechts, met een 0 links.</li></ol>`);
    const Y = [0, 5, 2, 1, 0], b4 = v => v.toString(2).padStart(4, '0'), T = ['In de opgave beginnen y en test op 0. Voor de eerste flank verandert er niets.', 'Flank 1: load = 1, dus y neemt b over: 5 = 0101. Bit 0 is 1, dus test = 1.', 'Flank 2: load = 0. Schuif 0101 naar rechts: 0010 = 2. test = 0.', 'Flank 3: 0010 wordt 0001 = 1. test = 1.', 'Flank 4: 0001 wordt 0000 = 0. test = 0. Vanaf nu blijft y op 0.'];
    const el = demo(root, 'Stap voor stap'), balk = add(el, '<div></div>'), v = add(el, '<div class="toestand" style="margin-top:12px"><div class="bericht" aria-live="polite"></div><div data-g></div></div>');
    const stop = speler(balk, 5, i => { $('.bericht', v).innerHTML = `<div>${T[i]}</div>`; $('[data-g]', v).innerHTML = golf([{ naam: 'clk', klok: true }, { naam: 'b', bus: ['5', '5', '5', '5', '5'] }, { naam: 'load', bit: [1, 0, 0, 0, 0] }, { naam: 'y', bus: Y.slice(0, i + 1).map(b4), na: true, cls: 'uit' }, { naam: 'test', bit: Y.slice(0, i + 1).map(x => x & 1), na: true, cls: 'uit' }], { n: 5, B: 60 }); });
    tekst(root, '<p>Dit circuit is een <b>shift register</b>. Het laadt 4 bits tegelijk en geeft ze daarna één voor één door via test, de laagste eerst.</p>');
    const w = v => [v, v >> 1, v >> 2, v >> 3];
    vragen(root, 'Variaties', [['b = 12 (1100). Wat zijn de waarden van y en test na flank 1 tot 4?', `y: ${w(12).join(', ')}. test: ${w(12).map(x => x & 1).join(', ')}.`], ["Vervang de laatste regel door y <= {y[0], y[3:1]}. Wat verandert er?".replace('<', '&lt;'), 'De bit die rechts uitvalt, komt links weer binnen. y roteert en krijgt om de 4 flanken weer dezelfde waarde.']]);
    return stop;
  },
});

deel(7, 'cache', 'Voorbeeld: set-associative cache', {
  lead: 'Deze oefening heeft twee delen. Eerst bereken je de grootte van een cache, en daarna volg je <b>elf toegangen</b> een voor een.',
  bron: 'Slides 7 · eigen uitwerking',
  bouw(root) {
    const b = Cache.bits({ blokken: 8, ways: 2, woorden: 4 }), A = [52, 2, 95, 54, 5, 6, 55, 87, 94, 15, 68], r = Cache.loop({ sets: 4, ways: 2, woorden: 4 }, A);
    tekst(root, `<p><b>Gegeven</b>: byteadressen van 32 bits, 2-way set-associative, blocks van 4 words, en in totaal 32 words data.</p>
      <h2>Deel 1: hoeveel bits?</h2>
      <ol><li>Aantal blocks: 32 / 4 = 8. Aantal sets: 8 / 2 = 4.</li><li>Offset: een block is 16 bytes, dus ${b.off} bits.</li><li>Index: 4 sets, dus ${b.n} bits.</li><li>Tag: 32 − ${b.n} − ${b.off} = ${b.tag} bits.</li><li>Per block: 4 · 32 = 128 databits + ${b.tag} tagbits + 1 valid bit = ${b.perBlok} bits.</li></ol>
      <p class="formule">Totaal: 8 × ${b.perBlok} = <b>${duizend(`${b.tot}`)} bits</b></p>
      <p>De vraag telt enkel data, tag en valid bits. Voor LRU is er in de praktijk nog minstens 1 bit per set nodig.</p>
      <h2>Deel 2: de toegangen</h2>
      <p>Voor elk byteadres: block = adres / 16 (naar beneden afgerond), set = block mod 4, tag = block / 4 (naar beneden afgerond).</p>`);
    const d = demo(root, 'Elf toegangen met LRU', '<p>In de kolom Data staan de byteadressen van het block.</p>');
    const stop = Cache.demoVan(d, { sets: 4, ways: 2, woorden: 4 }, A, { uitleg: s => `Adres ${s.adres}: block ${s.blok}, set ${s.blok} mod 4 = ${s.index}, tag ${s.tag}. ${s.raak ? '<b>Hit.</b>' : `<b>Miss.</b> ${s.verdrongen ? `De set is vol. Vervang het block met tag ${s.verdrongen.tag}: dat is het langst niet gebruikt.` : `Er is nog plaats in set ${s.index}.`}`}` });
    add(root, `<section class="vak"><h2>Overzicht</h2>${tabel(['Adres', 'Block', 'Set', 'Tag', ''], r.map(s => [s.adres, s.blok, s.index, s.tag, s.raak ? '<span class="ja">hit</span>' : '<span class="nee">miss</span>']), { cls: 'smal' })}<p style="margin-top:10px">${Cache.missen(r)} misses en ${r.length - Cache.missen(r)} hits. ${r.some(s => s.verdrongen) ? '' : 'Geen enkele set liep over, dus LRU was hier niet nodig.'}</p></section>`);
    return stop;
  },
});

deel(7, 'hazards', 'Voorbeeld: theorievraag over hazards', {
  lead: 'Bij deze theorievraag leg je uit wat een hazard is en welke soorten er zijn. Bij elke soort geef je een <b>voorbeeld</b> en een <b>oplossing</b>.',
  bron: 'Slides 7 · eigen uitwerking',
  bouw(root) {
    tekst(root, `<h2>Structuur van een goed antwoord</h2>
      ${kader('Definitie', '<p>Een hazard is een situatie in een pipelined processor waarin de volgende instructie niet in de volgende klokcyclus kan worden uitgevoerd. Zonder maatregelen krijg je een fout resultaat. De eenvoudigste maatregel is een stall, maar die verlaagt de throughput.</p>')}
      ${tabel(['Soort', 'Oorzaak', 'Voorbeeld', 'Oplossingen'], [
        ['<b>Structural</b>', 'twee instructies hebben in dezelfde cyclus hetzelfde onderdeel nodig', 'één geheugen: een <code>lw</code> in MEM en een latere instructie in IF', 'het onderdeel ontdubbelen (instructie- en datageheugen apart), of een stall'],
        ['<b>Data</b>', 'een instructie heeft een resultaat nodig dat nog in de pipeline zit', '<code>add x19, x0, x1</code> en dan <code>add x2, x19, x3</code>', 'forwarding; een stall bij load-use; de compiler herschikt instructies'],
        ['<b>Control</b>', 'het is nog niet bekend welke instructie volgt', 'de instructie na <code>beq</code>', 'branch vroeger beslissen (in ID); voorspellen en flushen bij een fout; stall']])}
      <h2>Punten die je kan toevoegen</h2>
      <ul><li><b>Forwarding</b> haalt het resultaat uit EX/MEM of MEM/WB en brengt het naar de ALU. Na een load is er nog altijd één stall nodig, want de waarde is pas na MEM bekend.</li><li>Een <b>stall</b> maak je door de PC en IF/ID niet te laten veranderen en een nop in ID/EX te zetten.</li><li>Een <b>2-bit predictor</b> maakt bij een lus één fout per keer, een 1-bit predictor twee.</li><li><b>Exceptions</b> zijn ook control hazards. Je flusht dan de instructie zelf en alle jongere.</li></ul>`);
    vragen(root, 'Andere mogelijke theorievragen', [
      ['Leg uit wat de assembler en de linker elk doen met een label.', 'De assembler zet elk label met zijn sectie en offset in de symbol table. Een PC-relative verwijzing binnen de module vult hij zelf in. Voor de andere maakt hij een relocation entry. De linker legt de plaats van alle modules vast, berekent zo het definitieve adres van elk symbool, en vult met de relocations de open plaatsen in.'],
      ['Waarom heeft een single-cycle processor CPI 1 en is hij toch traag?', 'De klokcyclus moet lang genoeg zijn voor de traagste instructie (lw). Elke andere instructie wacht dus onnodig. CPU time = instruction count × CPI × clock cycle time, en die laatste factor is groot.'],
      ['Vergelijk write-through en write-back.', 'Write-through schrijft elke store naar cache en geheugen. Dat is eenvoudig, maar vraagt een write buffer om niet te moeten wachten. Write-back schrijft enkel naar de cache, en naar het geheugen als het block vervangen wordt. Dat vraagt minder geheugenverkeer, maar is ingewikkelder: een miss kan eerst een gewijzigd block moeten terugschrijven.'],
      ['Wat is het verschil tussen een synchronous exception en een interrupt?', 'Een synchronous exception wordt veroorzaakt door een instructie van het programma zelf, bijvoorbeeld een onbekende opcode of ecall. Een interrupt komt van buitenaf, bijvoorbeeld van een timer, en staat los van de instructie die bezig is.'],
    ], 'Formuleer eerst zelf een antwoord.');
  },
});
