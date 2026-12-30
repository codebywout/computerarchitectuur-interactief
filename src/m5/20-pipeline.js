/* Module 5 · pipelining en data hazards */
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
      <h2>Hoeveel wint dat?</h2>
      <p>In de pipeline is de eerste instructie na 5 cycli klaar. Daarna komt er elke cyclus een bij. Voor n instructies zijn dat 5 cycli voor de eerste en één voor elk van de n − 1 andere, samen n + 4.</p>
      <p class="formule">tijd = (n + 4) × 200&nbsp;ps</p>
      ${tabel(['Instructies', 'Single-cycle', 'Pipeline', 'Sneller'], [3, 100, 1000000].map(n => [n < 1e6 ? n : '1 miljoen', `${n < 1e6 ? psT(een(n)) + ' ps' : `${een(n) / 1e6} µs`}`, `${n < 1e6 ? psT(pijp(n)) + ' ps' : `${pijp(n) / 1e6 | 0} µs`}`, `${komma(een(n) / pijp(n), 1)} keer`]))}
      <p>In de laatste rij staan microseconden (µs), en dat zijn miljoensten van een seconde. Met veel instructies wordt het 4 keer. Je zou 5 verwachten, want er zijn vijf stages. Maar ID en WB hebben maar 100 ps nodig en krijgen toch een cyclus van 200 ps. Enkel met stages die precies even lang duren, is de winst gelijk aan hun aantal.</p>
      <p>Eén losse <code>lw</code> wordt zelfs trager, want 5 × 200 = 1000 ps in plaats van 800. Pipelining verbetert dus niet de tijd per instructie, maar de <b>throughput</b>. Dat is het aantal instructies dat per seconde klaarkomt, een begrip uit module 1.</p>
      <h2>RISC-V is hiervoor ontworpen</h2>
      <p>Alle instructies zijn even lang, dus ophalen lukt altijd in één stage. De registernummers staan altijd op dezelfde plaats, dus kan ID meteen lezen. Enkel loads en stores gebruiken het data memory, dus volstaat één stage daarvoor.</p>
      <p>Bij x86 is dat anders. Een instructie telt daar 1 tot 15 bytes, en een optelling mag haar getallen uit het geheugen halen. Die processors vertalen elke instructie eerst naar eenvoudigere, en sturen die door een pipeline.</p>`);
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
      <p>Let op de richting. Van links naar rechts staan de instructies van jong naar oud. De oudste, <code>lw x10</code>, is het verst en zit dus rechts. Dit soort figuur gebruik je om te zien wat er op de draden staat.</p>
      <h2>Tellen</h2>
      <p>Vijf instructies kosten hier ${pijpcycli(VIJF, true)} cycli. Met de formule van daarnet: 5 + 4 = 9. Twintig instructies kosten er 24.</p>
      <p>In cyclus 5 schrijft de <code>lw x10</code> een register terwijl de <code>lw x13</code> er een leest. Dat is geen conflict, want de register file heeft aparte ingangen om te schrijven.</p>
      <p>Stel nu dat ze hetzelfde register gebruiken. Voor de pipeline spreken we af dat de register file in de eerste helft van de cyclus schrijft, en in de tweede helft leest. Wie in dezelfde cyclus leest, krijgt dus al de nieuwe waarde. Dat is anders dan in de single-cycle processor. Daar komt de nieuwe waarde er pas op het einde van de cyclus in, en lees je nog de oude.</p>
      <p>Het diagram klopt enkel als geen enkele instructie op een andere moet wachten. In een echt programma is dat zelden zo.</p>`);
    kern(root, ['In een <b>multiple-clock-cycle</b> diagram is een rij een instructie en een kolom een cyclus.', 'Met onderdelen lees je IM, Reg, ALU, DM, Reg als IF, ID, EX, MEM, WB. Rechts gekleurd is lezen, links gekleurd is schrijven.', 'Een <b>single-clock-cycle</b> diagram toont één kolom in detail.', 'Een register dat in WB geschreven wordt, kan in dezelfde cyclus al in ID gelezen worden.']);
  },
});

deel(5, 'hazards', 'Als instructies van elkaar afhangen', {
  lead: 'In een pipeline begint een instructie al voor de vorige klaar is. Heeft ze het resultaat van die vorige nodig, dan is dat er soms nog niet.',
  bron: 'Opname 05 Les 2, 21:39–31:53, 43:10–45:15 en 1:20:50–1:27:32 · slides 5, p. 37 en 66–67 · boek §4.6 en §4.8',
  bouw(root) {
    const nop = 'sub x2, x1, x3\nnop\nnop\nand x12, x2, x5';
    tekst(root, `<p>Ze leest dan de oude waarde, en rekent daar gewoon mee verder. Neem deze twee instructies, en stel dat x2 vooraf 10 is en na de <code>sub</code> −20 moet zijn.</p>
      ${code('sub x2, x1, x3\nand x12, x2, x5')}
      <p>De <code>sub</code> schrijft x2 in WB, in cyclus 5. De <code>and</code> leest x2 in ID, in cyclus 3. Ze krijgt dus nog 10. Op de single-cycle processor klopte dit programma, en op deze pipeline niet meer. Dat mag nooit.</p>
      <h2>Drie soorten problemen</h2>
      <p>Kan de volgende instructie niet zomaar in de volgende cyclus verder, dan spreekt men van een <b>hazard</b>. Er zijn er drie.</p>
      <p>Bij een <b>structural hazard</b> hebben twee instructies in dezelfde cyclus hetzelfde onderdeel nodig. Met één geheugen voor instructies en data zou dat gebeuren, want IF haalt een instructie op terwijl MEM data leest. Daarom hebben wij er twee.</p>
      <p>Bij een <b>data hazard</b> is een waarde nog niet klaar, zoals hierboven. Bij een <b>control hazard</b> weet de processor na een branch nog niet welke instructie volgt. Hoe hij dat oplost, lees je in ‘<a href="#m5-branches">Wat komt er na een branch?</a>’. Hier bekijken we eerst de data hazards.</p>
      <h2>Hoe ver reikt een data hazard?</h2>
      <p>We zetten er nog drie instructies bij die allemaal x2 lezen. In elke rij telt enkel de cyclus van ID.</p>
      ${pijpfiguur(KETEN, true, 'Vijf instructies zonder maatregelen. De eerste schrijft x2 in cyclus 5, de andere lezen x2 in cyclus 3, 4, 5 en 6.', { pijlen: false })}
      ${tabel(['Instructie', 'Leest x2 in cyclus', 'Krijgt'], [['<code>and</code>', 3, '10, fout'], ['<code>or</code>', 4, '10, fout'], ['<code>add</code>', 5, '−20, juist'], ['<code>sw</code>', 6, '−20, juist']])}
      <p>De <code>add</code> is net op tijd. In cyclus 5 schrijft de register file in het begin en leest ze daarna. Enkel de twee instructies vlak na de <code>sub</code> hebben dus een probleem.</p>
      <h2>Afstand houden</h2>
      <p>De compiler kan dat oplossen door er twee instructies tussen te zetten. Vindt hij geen nuttige, dan neemt hij <code>nop</code>, voor no operation. Die instructie doet niets. De assembler maakt er <code>addi x0, x0, 0</code> van, en x0 kan je toch niet veranderen.</p>
      ${pijpfiguur(nop, false, 'Met twee nops ertussen leest de and x2 pas in cyclus 5.', { pijlen: false })}
      <p>Dat is correct, maar traag. Er gaan ${pijpcycli(nop, false) - 6} cycli verloren, en zulke afhankelijkheden komen voortdurend voor. Een programma zou ook enkel nog juist werken op de pipeline waarvoor het vertaald is. Daarom lossen processors dit vandaag zelf op.</p>`);
    kern(root, ['Een <b>hazard</b> is een situatie waarin de volgende instructie niet gewoon verder kan.', '<b>Structural</b>: hetzelfde onderdeel nodig. <b>Data</b>: een waarde nog niet klaar. <b>Control</b>: de volgende instructie nog niet bekend.', 'Zonder maatregelen lezen de twee instructies na een schrijver nog de oude waarde.', 'Een <code>nop</code> doet niets en houdt enkel een plaats bezet.']);
  },
});

deel(5, 'forwarding', 'Forwarding', {
  lead: 'Een resultaat komt pas in het register als de instructie bijna klaar is, maar het is al vroeger berekend. Geef je het rechtstreeks door, dan hoeft de volgende instructie er niet op te wachten.',
  bron: 'Opname 05 Les 2, 32:19–35:30 en 1:27:32–1:45:15 · slides 5, p. 38 en 68–71 · boek §4.6 en §4.8',
  bouw(root) {
    tekst(root, `<p>In het vorige deel schreef de <code>sub</code> zijn −20 pas in cyclus 5. Maar de ALU berekende die waarde al in cyclus 3. Vanaf dan staat ze in het register EX/MEM. En de <code>and</code> heeft ze pas nodig als zijn eigen EX begint, in cyclus 4.</p>
      <p>We kunnen de waarde daar dus rechtstreeks weghalen. Dat heet <b>forwarding</b>, of ook <b>bypassing</b>. In het diagram is elke pijl zo’n doorgegeven waarde.</p>
      ${pijpfiguur(KETEN, true, 'De and krijgt x2 van de sub uit EX/MEM, de or krijgt x2 uit MEM/WB.')}
      <p>De <code>and</code> neemt x2 uit EX/MEM. Een cyclus later is de <code>sub</code> een stage opgeschoven, en neemt de <code>or</code> de waarde uit MEM/WB. De <code>add</code> en de <code>sw</code> lezen gewoon de register file. Niemand hoeft te wachten. In een diagram met onderdelen vertrekt zo’n pijl aan de balk van het pipeline register, en komt ze aan bij de ALU.</p>
      <h2>Een mux voor de ALU</h2>
      <p>In hardware zijn dat extra draden, en een mux voor elke ingang van de ALU. Hier is die voor de eerste ingang, in cyclus 4. De <code>and</code> zit in EX en de <code>sub</code> in MEM.</p>
      ${forwardfiguur('10')}
      <p>Normaal kiest de mux ingang 00, de waarde die in ID gelezen werd. Dat is nu de foute 10. Met 10 op het stuursignaal kiest hij de waarde van één instructie ouder. Met 01 kiest hij die van twee instructies ouder.</p>
      <h2>Wanneer kiest de mux wat?</h2>
      <p>Een klein circuit, de <b>forwarding unit</b>, beslist dat. Zet jezelf in de plaats van de instructie in EX. Wanneer moet je de waarde van de instructie vlak voor jou nemen? Als drie dingen waar zijn:</p>
      <ul><li>ze schrijft een register,</li><li>dat register is niet x0,</li><li>het is het register dat jij leest.</li></ul>
      <p>In de code staat <code>EX_MEM.rd</code> voor de rd die in het register EX/MEM zit. De andere namen lees je op dezelfde manier.</p>
      ${code("if (EX_MEM.RegWrite && EX_MEM.rd != 0\n    && EX_MEM.rd == ID_EX.rs1)\n  ForwardA = 2'b10;\nelse if (MEM_WB.RegWrite && MEM_WB.rd != 0\n         && MEM_WB.rd == ID_EX.rs1)\n  ForwardA = 2'b01;\nelse\n  ForwardA = 2'b00;")}
      <p>Elke voorwaarde heeft haar reden. Een <code>sw</code> of <code>beq</code> heeft geen rd, en op die plaats staan bits van de immediate. Zonder <code>RegWrite</code> zou je daarop reageren. En x0 moet 0 blijven, ook als een instructie er iets naartoe schrijft.</p>
      <p>Voor de tweede ingang geldt hetzelfde met rs2, en die mux heet <code>ForwardB</code>. Daarom reizen ook de nummers rs1 en rs2 mee tot in ID/EX. Bij een <code>sw</code> is rs2 het register dat bewaard moet worden. Ook die waarde komt uit deze mux, zodat het geheugen de nieuwste krijgt.</p>
      <h2>Twee kandidaten</h2>
      <p>Wat als de twee vorige instructies allebei het register schrijven dat jij leest?</p>
      ${code('add x1, x1, x2\nadd x1, x1, x3\nadd x1, x1, x4')}
      <p>De derde <code>add</code> vindt x1 in EX/MEM én in MEM/WB. Hij heeft de laatste waarde nodig, die van de tweede <code>add</code>. Daarom kijkt de code eerst naar EX/MEM, en pas in de <code>else</code> naar MEM/WB.</p>
      <p>Forwarding lost zo bijna elke data hazard op zonder tijd te verliezen. Eén geval blijft over.</p>`);
    kern(root, ['<b>Forwarding</b> haalt een waarde rechtstreeks uit EX/MEM of MEM/WB, voor ze in de register file staat.', 'De <b>forwarding unit</b> vergelijkt rd van de oudere instructies met rs1 en rs2 van die in EX.', 'Voorwaarden: <code>RegWrite</code> is 1, rd is niet x0, en rd is het register dat je leest.', 'Schrijven beide vorige instructies hetzelfde register, dan telt de jongste.']);
  },
});

deel(5, 'loaduse', 'Wachten op een load', {
  lead: 'Forwarding geeft een waarde vroeger door, maar dan moet die waarde al bestaan. Vlak na een load is dat niet zo, en dan moet de processor toch wachten.',
  bron: 'Opname 05 Les 2, 35:30–43:10 en 1:45:15–1:55:49 · slides 5, p. 39–40 en 72–74 · boek §4.6 en §4.8',
  bouw(root) {
    const I = 'lw x2, 20(x1)\nand x4, x2, x5\nor x8, x2, x6\nadd x9, x4, x2', A = 'lw  x1, 0(x31)\nlw  x2, 4(x31)\nadd x3, x1, x2\nsw  x3, 12(x31)\nlw  x4, 8(x31)\nadd x5, x1, x4\nsw  x5, 16(x31)', B = 'lw  x1, 0(x31)\nlw  x2, 4(x31)\nlw  x4, 8(x31)\nadd x3, x1, x2\nsw  x3, 12(x31)\nadd x5, x1, x4\nsw  x5, 16(x31)';
    tekst(root, `<p>Neem deze vier instructies, waarvan de drie laatste x2 of x4 nodig hebben.</p>
      ${code(I)}
      <p>Bij de <code>lw</code> berekent de ALU enkel het adres. De waarde zelf komt pas op het einde van MEM uit het geheugen, in cyclus 4.</p>
      <p>De <code>and</code> vlak erachter wil in het begin van cyclus 4 al met x2 rekenen. Dat is te vroeg, en geen enkele draad brengt een waarde terug in de tijd. Dit heet een <b>load-use hazard</b>. Er zit niets anders op dan één cyclus te wachten.</p>
      ${pijpfiguur(I, true, 'De and wacht één cyclus in ID, en de or daarachter in IF. Tussen de lw en de and loopt een bubble door EX, MEM en WB.', { bubbles: true })}
      <p>In cyclus 3 blijft de <code>and</code> in ID, en doet ze die stage in cyclus 4 gewoon opnieuw. De gele vakjes zijn dat verloren werk. De <code>or</code> kan er niet voorbij, en wacht mee in IF. In cyclus 5 staat de waarde in MEM/WB, en brengt forwarding ze naar de ALU.</p>
      <p>Zo’n verloren cyclus heet een <b>stall</b>. In EX valt er in cyclus 4 een gat, want daar komt niemand aan. Dat gat noemt men een <b>bubble</b>, en in de figuur zijn dat de wolkjes. Het gat schuift in de volgende cycli mee door MEM en WB, alsof er een instructie loopt die niets doet.</p>
      <h2>Herkennen</h2>
      <p>De <b>hazard detection unit</b> kijkt in ID of het nodig is. Zit er een load in EX, en schrijft die een register dat ik lees?</p>
      ${code('stall = ID_EX.MemRead\n  && (ID_EX.rd == IF_ID.rs1 ||\n      ID_EX.rd == IF_ID.rs2);')}
      <p>Hier dient dus het signaal <code>MemRead</code>, want het is 1 bij een load.</p>
      <h2>Tegenhouden en opvullen</h2>
      <p>Dan moeten er twee dingen gebeuren. De instructies in IF en ID mogen niet verder. Daarvoor volstaat het dat de PC en IF/ID op de flank hun oude waarde houden. Beide stages doen dan de volgende cyclus hetzelfde nog eens.</p>
      <p>Ook het gat in EX moet onschuldig zijn. Wat een instructie verandert, gebeurt altijd via een stuursignaal, namelijk <code>RegWrite</code>, <code>MemWrite</code> of <code>Branch</code>. Zet je die in ID/EX allemaal op 0, dan verandert ze niets meer. Zo maakt de hardware zelf een <code>nop</code>. De load en de instructies ervoor lopen ondertussen gewoon door.</p>
      <h2>De compiler kan helpen</h2>
      <p>De processor geeft altijd het juiste resultaat. Maar een andere volgorde kan sneller zijn. Neem deze twee regels C.</p>
      ${code('a = b + e;\nc = b + f;')}
      <p>De eerste vertaling hieronder volgt gewoon de regels C, de tweede is slimmer. x31 wijst naar het geheugen, met b, e en f op 0, 4 en 8, en a en c op 12 en 16.</p>
      ${naast(A, B, `Eerste versie: ${pijpcycli(A, true)} cycli`, `Herschikt: ${pijpcycli(B, true)} cycli`)}
      <p>In de eerste versie gebruikt elke <code>add</code> een waarde van de load er vlak voor, namelijk x2 en x4. Dat zijn twee stalls. Zeven instructies duren zonder wachten 7 + 4 = 11 cycli, en zo worden het er 13. In de tweede versie is de derde load naar boven verhuisd. Nu staat er telkens minstens één instructie tussen, en zijn beide stalls weg.</p>
      <p>Dat mag enkel als de uitkomst dezelfde blijft. Hier kan het. De load heeft niets nodig van de <code>add</code> en de <code>sw</code> waar hij voorbij gaat, en leest een ander adres dan de <code>sw</code> schrijft. Op de single-cycle processor maakte zo’n volgorde niets uit. Hoe ingewikkelder de processor, hoe meer een goede compiler telt.</p>`);
    kern(root, ['Een <b>load-use hazard</b> kost één cyclus, ook met forwarding.', 'De <b>hazard detection unit</b> herkent hem in ID.', 'Een <b>stall</b> houdt de PC en IF/ID vast, en zet de stuursignalen in ID/EX op 0.', 'Een <b>bubble</b> is de lege plaats die zo door de pipeline schuift.', 'De compiler vermijdt stalls door een andere instructie na de load te zetten.']);
  },
});
