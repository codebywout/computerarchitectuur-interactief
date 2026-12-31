/* Module 5 · data hazards, forwarding en stalls */
deel(5, 'hazards', 'Als instructies van elkaar afhangen', {
  lead: 'In een pipeline begint een instructie al voor de vorige klaar is. Heeft ze het resultaat van die vorige nodig, dan is dat er soms nog niet.',
  bron: 'Opname 05 Les 2, 21:39–31:53, 43:10–45:15 en 1:20:50–1:27:32 · slides 5, p. 37 en 66–67 · boek §4.6 en §4.8',
  bouw(root) {
    const nop = 'sub x2, x1, x3\nnop\nnop\nand x12, x2, x5';
    tekst(root, `<p>Ze leest dan de oude waarde, en rekent daar gewoon mee verder. Neem deze twee instructies, en stel dat x2 vooraf 10 is en na de <code>sub</code> −20 moet zijn.</p>
      ${code('sub x2, x1, x3\nand x12, x2, x5')}
      <p>De <code>sub</code> schrijft x2 in WB, in cyclus 5. De <code>and</code> leest x2 in ID, in cyclus 3. Hij krijgt dus nog 10. Op de single-cycle processor klopte dit programma, en op deze pipeline niet meer. Dat mag nooit.</p>
      <h2>Drie soorten problemen</h2>
      <p>Kan de volgende instructie niet zomaar in de volgende cyclus verder, dan spreekt men van een <b>hazard</b>. Er zijn er drie.</p>
      <p>Bij een <b>structural hazard</b> hebben twee instructies in dezelfde cyclus hetzelfde onderdeel nodig. Met één geheugen voor instructies en data zou dat gebeuren, want IF haalt een instructie op terwijl MEM data leest. Daarom hebben wij er twee.</p>
      <p>Bij een <b>data hazard</b> is een waarde nog niet klaar, zoals hierboven. Bij een <b>control hazard</b> weet de processor na een branch nog niet welke instructie volgt. Hoe hij dat oplost, lees je in ‘<a href="#m5-branches">Wat komt er na een branch?</a>’. Hier bekijken we eerst de data hazards.</p>
      <h2>Hoe ver reikt een data hazard?</h2>
      <p>We zetten er nog drie instructies bij die allemaal x2 lezen. In elke rij telt enkel de cyclus van ID. Rood leest te vroeg, groen op tijd.</p>
      ${pijpfiguur(KETEN, true, 'Vijf instructies zonder maatregelen. De eerste schrijft x2 in cyclus 5, de andere lezen x2 in cyclus 3, 4, 5 en 6.', { pijlen: false, kleur: { '0 WB': 'blauw', '1 ID': 'rood', '2 ID': 'rood', '3 ID': 'groen', '4 ID': 'groen' } })}
      ${tabel(['Instructie', 'Leest x2 in cyclus', 'Krijgt'], [['<code>and</code>', 3, '10, fout'], ['<code>or</code>', 4, '10, fout'], ['<code>add</code>', 5, '−20, juist'], ['<code>sw</code>', 6, '−20, juist']])}
      <p>De <code>add</code> is net op tijd. In cyclus 5 schrijft de register file in het begin en leest ze daarna. Enkel de twee instructies vlak na de <code>sub</code> hebben dus een probleem.</p>
      <h2>Afstand houden</h2>
      <p>De compiler kan dat oplossen door er twee instructies tussen te zetten. Vindt hij geen nuttige, dan neemt hij <code>nop</code>, voor no operation. Die instructie doet niets. De assembler maakt er <code>addi x0, x0, 0</code> van, en x0 kan je toch niet veranderen.</p>
      ${pijpfiguur(nop, false, 'Met twee nops ertussen leest de and x2 pas in cyclus 5.', { pijlen: false })}
      <p>Dat is correct, maar traag. Er gaan ${pijpcycli(nop, false) - 6} cycli verloren, en zulke afhankelijkheden komen voortdurend voor. Een programma zou ook enkel nog juist werken op de pipeline waarvoor het vertaald is. Daarom lossen processoren dit vandaag zelf op.</p>`);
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
      <p>In cyclus 3 blijft de <code>and</code> in ID, en doet hij die stage in cyclus 4 gewoon opnieuw. De gele vakjes zijn dat verloren werk. De <code>or</code> kan er niet voorbij, en wacht mee in IF. In cyclus 5 staat de waarde in MEM/WB, en brengt forwarding ze naar de ALU.</p>
      <p>Zo’n verloren cyclus heet een <b>stall</b>. In EX valt er in cyclus 4 een gat, want daar komt niemand aan. Dat gat noemt men een <b>bubble</b>, en in de figuur zijn dat de wolkjes. Het gat schuift in de volgende cycli mee door MEM en WB, alsof er een instructie loopt die niets doet.</p>
      <h2>Herkennen</h2>
      <p>De <b>hazard detection unit</b> kijkt in ID of het nodig is. Zit er een load in EX, en schrijft die een register dat ik lees?</p>
      ${code('stall = ID_EX.MemRead\n  && (ID_EX.rd == IF_ID.rs1 ||\n      ID_EX.rd == IF_ID.rs2);')}
      <p>Hier dient dus het signaal <code>MemRead</code>, want het is 1 bij een load.</p>
      <h2>Tegenhouden en opvullen</h2>
      <p>Dan moeten er twee dingen gebeuren. De instructies in IF en ID mogen niet verder. Daarvoor volstaat het dat de PC en IF/ID op de flank hun oude waarde houden. Beide stages doen dan de volgende cyclus hetzelfde nog eens.</p>
      <p>Ook het gat in EX moet onschuldig zijn. Wat een instructie verandert, gebeurt altijd via een stuursignaal, namelijk <code>RegWrite</code>, <code>MemWrite</code> of <code>Branch</code>. Zet je die in ID/EX allemaal op 0, dan verandert ze niets meer. Zo maakt de hardware zelf een <code>nop</code>. De load en de instructies ervoor lopen ondertussen gewoon door. In het <a href="#m5-hazardspeler">volgende deel</a> zie je dat stap voor stap.</p>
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
