/* Module 5 · pipelining */
const psT = v => duizend(String(v));

deel(5, 'pipelining', 'Instructies overlappen', {
  lead: 'Onze processor doet er 800 ps over om één instructie af te werken, en begint pas daarna aan de volgende. Laat je de instructies overlappen, dan werkt hij tot vier keer zo snel.',
  bron: 'Opname 05 Les 2, 2:49–21:10 · slides 5, p. 32–36 · boek §4.6',
  bouw(root) {
    const T = [['<code>lw</code>', 200, 100, 200, 200, 100], ['<code>sw</code>', 200, 100, 200, 200, ''], ['R-type', 200, 100, 200, '', 100], ['<code>beq</code>', 200, 100, 200, '', '']].map(r => [...r, `<b>${r.slice(1).reduce((a, b) => a + +b, 0)}</b>`]), een = n => 800 * n, pijp = n => 200 * (n + 4);
    tekst(root, `<p>De processor begint dan aan een instructie voor de vorige klaar is. Dat idee ken je van thuis.</p>
      <h2>De was</h2>
      <p>Je hebt vier manden was. Elke mand moet gewassen, gedroogd, geplooid en weggelegd worden, en elke stap duurt een halfuur. Werk je mand na mand af, dan duurt dat 4 × 2 = 8 uur.</p>
      <p>Maar na een halfuur is de wasmachine weer vrij. Je kan de tweede mand er al in steken terwijl de eerste droogt. Het blauwe vakje is telkens de wasmachine.</p>
      ${wasfiguur()}
      <p>Zo ben je na 3,5 uur klaar. Geen enkele mand is sneller klaar, want elke mand duurt nog altijd 2 uur. Er komt wel elk halfuur een mand uit. Deze manier van werken heet <b>pipelining</b>.</p>
      <p>Het lukt onder twee voorwaarden. De stappen gebruiken elk een ander toestel, en ze duren ongeveer even lang.</p>
      <h2>Een instructie in vijf stappen</h2>
      <p>Ook een instructie bestaat uit stappen die elk een ander onderdeel gebruiken. Zo’n stap heet een <b>stage</b>. Er zijn er vijf.</p>
      ${tabel(['Stage', 'Voluit', 'Wat gebeurt er?'], [['<b>IF</b>', 'instruction fetch', 'instructie ophalen'], ['<b>ID</b>', 'instruction decode', 'velden aflezen en registers lezen'], ['<b>EX</b>', 'execute', 'rekenen met de ALU'], ['<b>MEM</b>', 'memory access', 'data memory lezen of schrijven'], ['<b>WB</b>', 'write back', 'resultaat in een register zetten']])}
      <p>Stel dat een geheugen en de ALU elk 200 ps nodig hebben, en de register file 100 ps. Een picoseconde (ps) is een miljoenste van een miljoenste seconde.</p>
      ${tabel(['', 'IF', 'ID', 'EX', 'MEM', 'WB', 'samen'], T, { cls: 'waarheid smal' })}
      <p>De single-cycle processor moet wachten op de traagste, dus tikt zijn klok om de 800 ps. Met een pipeline tikt de klok om de 200 ps, en doet elke instructie per tik één stage. Hier zijn drie loads na elkaar, op beide manieren.</p>
      ${tijdfiguur()}
      <p>De gestippelde stukken zijn wachttijd. ID en WB zijn na 100 ps klaar, maar de klok tikt maar om de 200 ps.</p>
      <h2>Hoeveel wint dat?</h2>
      <p>In de pipeline is de eerste instructie na 5 cycli klaar. Daarna komt er elke cyclus een bij. Voor n instructies zijn dat 5 cycli voor de eerste en één voor elk van de n − 1 andere, samen n + 4.</p>
      <p class="formule">tijd = (n + 4) × 200&nbsp;ps</p>
      ${tabel(['Instructies', 'Single-cycle', 'Pipeline', 'Sneller'], [3, 100, 1000000].map(n => [n < 1e6 ? n : '1 miljoen', `${n < 1e6 ? psT(een(n)) + ' ps' : `${een(n) / 1e6} µs`}`, `${n < 1e6 ? psT(pijp(n)) + ' ps' : `${pijp(n) / 1e6 | 0} µs`}`, `${komma(een(n) / pijp(n), 1)} keer`]))}
      <p>In de laatste rij staan microseconden (µs), en dat zijn miljoensten van een seconde. Met veel instructies wordt het 4 keer. Je zou 5 verwachten, want er zijn vijf stages. Maar ID en WB gebruiken hun cyclus maar half. Enkel met stages die precies even lang duren, is de winst gelijk aan hun aantal.</p>
      <p>Eén losse <code>lw</code> wordt zelfs trager, want 5 × 200 = 1000 ps in plaats van 800. Pipelining verbetert dus niet de tijd per instructie, maar de <b>throughput</b>. Dat is het aantal instructies dat per seconde klaarkomt, een begrip uit module 1.</p>
      <h2>RISC-V is hiervoor ontworpen</h2>
      <p>Alle instructies zijn even lang, dus ophalen lukt altijd in één stage. De registernummers staan altijd op dezelfde plaats, dus kan ID meteen lezen. Enkel loads en stores gebruiken het data memory, dus volstaat één stage daarvoor.</p>
      <p>Bij x86 is dat anders. Een instructie telt daar 1 tot 15 bytes, en een optelling mag haar getallen uit het geheugen halen. Die processoren vertalen elke instructie eerst naar eenvoudigere, en sturen die door een pipeline.</p>`);
    kern(root, ['<b>Pipelining</b>: begin aan de volgende instructie zodra de eerste stage vrij is.', 'De vijf stages zijn <b>IF</b>, <b>ID</b>, <b>EX</b>, <b>MEM</b> en <b>WB</b>.', 'De traagste stage bepaalt de klokcyclus.', 'n instructies kosten n + 4 cycli, als er niemand moet wachten.', 'De <b>throughput</b> stijgt. Eén instructie wordt niet sneller, eerder trager.']);
  },
});

deel(5, 'registers', 'Registers tussen de stages', {
  lead: 'In een pipeline zitten er vijf instructies tegelijk in de processor. Elke instructie heeft haar eigen gegevens, en die mogen niet door elkaar raken.',
  bron: 'Opname 05 Les 2, 51:07–1:11:04 en 1:17:18–1:20:50 · slides 5, p. 45–57 en 62–64 · boek §4.7',
  bouw(root) {
    tekst(root, `<p>In de single-cycle processor staat een instructie de hele cyclus op de draden. In een pipeline gaat dat niet. Terwijl ID de ene instructie leest, haalt IF al de volgende op, en die zou over dezelfde draden komen.</p>
      <p>Daarom staat er tussen elke twee stages een <b>pipeline register</b>. Op de flank neemt het over wat de stage ervoor berekend heeft. De stage erna werkt daar een cyclus lang mee verder. Een pipeline register krijgt de naam van zijn twee buren.</p>
      ${stagesfiguur()}
      <p>Bijna alles loopt hier van links naar rechts. Er zijn maar twee wegen terug. In WB gaat het resultaat terug naar de register file, die in ID zit. En na een branch gaat het doel terug naar de PC, in IF. Een jongere instructie kan daardoor te vroeg zijn, en dat veroorzaakt de problemen van de volgende delen.</p>
      <h2>Een load volgen</h2>
      <p>Neem <code>lw x10, 40(x1)</code>, en stel dat x1 gelijk is aan 100. Op adres 140 staat 7. Na elke cyclus staat er in het volgende register alles wat de instructie nog nodig heeft.</p>
      ${tabel(['Cyclus', 'Wat gebeurt er?', 'Bewaard in'], [['1, IF', 'instructie ophalen', 'IF/ID: de 32 bits'], ['2, ID', 'x1 lezen, 40 eruit halen', 'ID/EX: 100, 40 en rd = 10'], ['3, EX', '100 + 40 = 140', 'EX/MEM: 140 en rd = 10'], ['4, MEM', 'adres 140 lezen', 'MEM/WB: 7 en rd = 10'], ['5, WB', 'x10 wordt 7', '']])}
      <p>Een <code>sw</code> loopt dezelfde weg. Hij neemt de waarde die bewaard moet worden mee tot in MEM. In WB doet hij niets. Overslaan kan niet, want de volgende instructie zit er vlak achter.</p>
      <h2>Waarom reist rd mee?</h2>
      <p>In de tabel staat rd = 10 in drie registers na elkaar. Dat lijkt overbodig, want rd staat toch in de instructie? Kijk naar cyclus 5, met vier andere instructies achter onze load.</p>
      ${momentfiguur(VIJF, 5)}
      <p>De load schrijft nu in WB. Maar IF/ID bevat de instructie die nu in ID zit, en dat is <code>lw x13</code>. Haal je rd daar, dan komt de 7 in x13 terecht, het register van een instructie die drie plaatsen later komt. Daarom neemt elke instructie haar eigen rd mee tot het einde.</p>
      <p>De regel is altijd dezelfde. Wat je in een stage berekent en later nodig hebt, geef je door via elk register daartussen.</p>
      <h2>Ook de stuursignalen reizen mee</h2>
      <p>De control kan pas werken als de instructie bekend is, dus staat ze in ID. De meeste signalen zijn pas later nodig. Ze gaan daarom mee door de pipeline registers, en elke stage gebruikt de zijne.</p>
      ${tabel(['Stage', 'Gebruikt'], [['EX', '<code>ALUOp</code>, <code>ALUSrc</code>'], ['MEM', '<code>Branch</code>, <code>MemWrite</code>, <code>MemRead</code>'], ['WB', '<code>memToReg</code>, <code>RegWrite</code>']])}
      <p>De ALU control staat naast de ALU, in EX. Ze kiest de bewerking uit <code>ALUOp</code>, bit 30 en funct3. Ook die vier bits van de instructie moeten dus mee in ID/EX.</p>
      <p><code>MemRead</code> zegt of een instructie een load is. In de single-cycle processor hadden we dat signaal niet nodig, hier straks wel.</p>
      <p>Bij een <code>beq</code> berekent EX het doel van de sprong en <code>isZero</code>. Ook die twee gaan via EX/MEM mee naar MEM. Pas daar beslist <code>Branch</code> samen met <code>isZero</code> of de PC het doel krijgt.</p>
      <p>Deze pipeline werken we niet uit in SystemVerilog. Je moet ze wel zo goed begrijpen dat je weet wat ervoor nodig is.</p>`);
    kern(root, ['Tussen twee stages staat een <b>pipeline register</b>: IF/ID, ID/EX, EX/MEM en MEM/WB.', 'Het bewaart alles wat een instructie later nog nodig heeft, ook <b>rd</b> en de <b>stuursignalen</b>.', 'Elke instructie doorloopt alle vijf de stages, ook als ze in een stage niets doet.']);
  },
});

deel(5, 'diagrammen', 'Een pipeline tekenen', {
  lead: 'Met vijf instructies tegelijk in de processor raak je snel het overzicht kwijt. Een diagram toont per klokcyclus waar elke instructie zit.',
  bron: 'Opname 05 Les 2, 1:11:04–1:17:18 · slides 5, p. 58–61 · boek §4.7',
  bouw(root) {
    tekst(root, `<p>Een rij is een instructie, een kolom is een klokcyclus. Bovenaan staat de oudste instructie. We nemen er vijf die niets van elkaar nodig hebben.</p>
      ${pijpfiguur(VIJF, true, 'Vijf instructies in een pipeline, elk één cyclus later dan de vorige.', { pijlen: false })}
      <p>Dit heet een <b>multiple-clock-cycle</b> diagram, want je ziet meerdere cycli. Je kan het op twee manieren lezen.</p>
      <p>Lees een rij van links naar rechts, en je volgt één instructie. De <code>sub</code> wordt opgehaald in cyclus 2 en schrijft x11 in cyclus 6. Lees een kolom van boven naar onder, en je ziet wat er op één moment gebeurt. In cyclus 5 zijn alle vijf de stages bezig. Boven staat WB, onderaan IF.</p>
      <h2>Met onderdelen in plaats van namen</h2>
      <p>De slides en het boek tekenen hetzelfde diagram vaak met de onderdelen die een instructie gebruikt. Je moet beide vormen kunnen lezen.</p>
      ${onderdelenfiguur([['lw x10, 40(x1)', 'lees', 1], ['sub x11, x2, x3', '', 1], ['sw x12, 48(x1)', 'schrijf', 0]])}
      <p>IM is het instruction memory, Reg de register file en DM het data memory. Van links naar rechts zijn dat dus IF, ID, EX, MEM en WB. De smalle balken ertussen zijn de pipeline registers.</p>
      <p>De kleur toont wat een instructie echt gebruikt. Is de rechterhelft gekleurd, dan leest ze, en bij de linkerhelft schrijft ze. De <code>lw</code> leest dus DM, en de <code>sw</code> schrijft erin. De <code>sub</code> doet er niets mee, dus blijft DM daar wit. De laatste Reg is wit bij de <code>sw</code>, want die schrijft geen register.</p>
      <h2>Eén cyclus van dichtbij</h2>
      <p>Een <b>single-clock-cycle</b> diagram toont één zo’n kolom, maar met meer detail. Dit is cyclus 5.</p>
      ${momentfiguur(VIJF, 5)}
      <p>Let op de richting. Van links naar rechts staan de instructies van jong naar oud. De oudste, <code>lw x10</code>, is het verst en zit dus rechts. Dit soort figuur gebruik je om te zien wat er op de draden staat. Het <a href="#m5-pijpspeler">volgende deel</a> toont zo elke cyclus, met alle onderdelen erbij.</p>
      <h2>Tellen</h2>
      <p>Vijf instructies kosten hier ${pijpcycli(VIJF, true)} cycli. Met de formule van daarnet: 5 + 4 = 9. Twintig instructies kosten er 24.</p>
      <p>In cyclus 5 schrijft de <code>lw x10</code> een register terwijl de <code>lw x13</code> er een leest. Dat is geen conflict, want de register file heeft aparte ingangen om te schrijven.</p>
      <p>Stel nu dat ze hetzelfde register gebruiken. Voor de pipeline spreken we af dat de register file in de eerste helft van de cyclus schrijft, en in de tweede helft leest. Wie in dezelfde cyclus leest, krijgt dus al de nieuwe waarde. Dat is anders dan in de single-cycle processor. Daar komt de nieuwe waarde er pas op het einde van de cyclus in, en lees je nog de oude.</p>
      <p>Het diagram klopt enkel als geen enkele instructie op een andere moet wachten. In een echt programma is dat zelden zo.</p>`);
    kern(root, ['In een <b>multiple-clock-cycle</b> diagram is een rij een instructie en een kolom een cyclus.', 'Met onderdelen lees je IM, Reg, ALU, DM, Reg als IF, ID, EX, MEM, WB. Rechts gekleurd is lezen, links gekleurd is schrijven.', 'Een <b>single-clock-cycle</b> diagram toont één kolom in detail.', 'Een register dat in WB geschreven wordt, kan in dezelfde cyclus al in ID gelezen worden.']);
  },
});
