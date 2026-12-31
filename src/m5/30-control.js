/* Module 5 · control hazards en exceptions */
const fase = (van, stages, k = '') => stages.map((s, i) => [van + i, s, k]), ALLES = ['IF', 'ID', 'EX', 'MEM', 'WB'], weg = (van, n) => fase(van, Array(n).fill('–'), 'leeg');

deel(5, 'branches', 'Wat komt er na een branch?', {
  lead: 'De processor haalt elke cyclus een nieuwe instructie op. Vlak na een branch weet hij nog niet welke dat moet zijn, want hij weet nog niet of de branch springt.',
  bron: 'Opname 05 Les 2, 45:15–50:36, 1:55:49–2:03:05 en 2:04:51–2:07:34 · slides 5, p. 41–42, 76–78 en 80–81 · boek §4.6 en §4.9',
  bouw(root) {
    const na = ['and x12, x2, x5', 'or x13, x6, x2', 'add x14, x2, x2'], b = ['beq x1, x3, doel', fase(1, ALLES)], doel = v => ['lw x4, 50(x7)', fase(v, ALLES)];
    tekst(root, `<p>Daarom gokt hij, en ruimt hij op als hij verkeerd gokte. Een <code>beq</code> wordt opgehaald in cyclus 1, en in cyclus 2 moet IF al verder. Maar de registers zijn dan nog niet vergeleken. Dat is een <b>control hazard</b>.</p>
      ${code('      beq x1, x3, doel\n      and x12, x2, x5\n      or  x13, x6, x2\n      add x14, x2, x2\n      ...\ndoel: lw  x4, 50(x7)')}
      <p>Wachten kan ook. Dan stal je na elke branch tot de beslissing er is. Maar branches zitten in elke <code>if</code> en elke lus. Is 1 op 10 instructies een branch, en kost elke branch één cyclus, dan stijgt de CPI van 1 naar 1 + 0,1 × 1 = 1,1. De CPI is het aantal klokcycli per instructie uit module 1.</p>
      <h2>Gewoon verder doen</h2>
      <p>De eenvoudigste gok is dat de branch niet springt. IF haalt dan de volgende instructie op, zoals altijd. Klopt dat, dan is er niets verloren.</p>
      <p>Springt de branch toch, dan zitten er verkeerde instructies in de pipeline. In onze pipeline vergelijkt de ALU de registers in EX, en past de branch de PC pas aan in MEM. Dat is cyclus 4. Intussen zijn er al drie instructies opgehaald.</p>
      ${rooster([b, [na[0], [...fase(2, ['IF', 'ID', 'EX']), ...weg(5, 2)]], [na[1], [...fase(3, ['IF', 'ID']), ...weg(5, 3)]], [na[2], [...fase(4, ['IF']), ...weg(5, 4)]], doel(5)], 9, 'De beslissing valt in cyclus 4. Drie instructies worden weggegooid, en het doel wordt opgehaald in cyclus 5.')}
      <p>Die drie mogen niets veranderen. Gelukkig heeft nog geen enkele iets geschreven, want dat gebeurt pas in MEM en WB. De processor zet hun stuursignalen op 0, zoals bij een stall. Ze worden bubbles, in de figuur de streepjes. Dat heet een <b>flush</b>. Hier kost hij drie cycli.</p>
      <h2>Vroeger beslissen</h2>
      <p>Hoe vroeger de beslissing valt, hoe minder er weg moet. Daarom verhuist men ze naar ID. Het doel uitrekenen kan daar gemakkelijk, want de PC en de immediate staan al in IF/ID. Om de registers te vergelijken is er een extra circuitje nodig, met een XOR per bit, en een OR die kijkt of er ergens een verschil is.</p>
      ${rooster([b, [na[0], [...fase(2, ['IF']), ...weg(3, 4)]], doel(3)], 9, 'De beslissing valt in cyclus 2. Eén instructie wordt weggegooid, en het doel wordt opgehaald in cyclus 3.')}
      <p>Enkel de <code>and</code> zat al in de pipeline, en wel in IF. De hardware maakt van de instructie in IF/ID een <code>nop</code>. Het signaal daarvoor heet <code>IF.Flush</code>. Zo gaat er nog maar één cyclus verloren. Vanaf hier nemen we aan dat onze pipeline zo werkt.</p>
      <h2>De prijs</h2>
      <p>De branch heeft zijn registers nu een stage vroeger nodig. Berekent de instructie vlak ervoor zo’n register, dan komt zelfs forwarding te laat.</p>
      ${pijpfiguur('doel: add x1, x5, x6\nbeq x1, x3, doel', true, 'De beq wacht één cyclus op x1.', { n: 8, pijlen: false })}
      <p>De <code>add</code> kent x1 pas op het einde van cyclus 3, en de <code>beq</code> vergelijkt daarom pas in cyclus 4. Is de instructie ervoor een load, dan zijn het twee cycli. Een load heeft zijn waarde immers pas op het einde van MEM, in cyclus 4, en dan kan de <code>beq</code> pas in cyclus 5 vergelijken. Toch is het de moeite, want de meeste branches worden er sneller door.</p>
      <p>Er moet dus ook elders iets veranderen. Forwarding moet waarden nu ook naar ID kunnen brengen, waar de vergelijking gebeurt. En de hazard detection unit moet een branch herkennen die nog op een register wacht.</p>`);
    kern(root, ['Een <b>control hazard</b>: na een branch is nog niet bekend welke instructie volgt.', 'Voorspel ‘springt niet’ en ga door. Was dat fout, dan maakt een <b>flush</b> bubbles van de verkeerde instructies.', 'Een beslissing in MEM kost drie cycli, een beslissing in ID maar één.', 'Een branch in ID moet wel wachten op een register dat net ervoor berekend wordt.']);
  },
});

deel(5, 'voorspellen', 'Beter gokken', {
  lead: 'Een branch onderaan een lus springt bijna altijd terug naar het begin. Een processor die dat onthoudt, gokt veel vaker juist.',
  bron: 'Opname 05 Les 2, 2:03:05–2:04:51 · slides 5, p. 79 · boek §4.9',
  bouw(root) {
    /* Een lus van 5 rondes, twee keer na elkaar. De voorspellers starten in de toestand na een vorige uitvoering. */
    const echt = [1, 1, 1, 1, 0, 1, 1, 1, 1, 0], L = v => v ? 'T' : 'N', loop = soort => { let s = soort === 1 ? 0 : 2; return echt.map(e => { const vooraf = s, gok = soort === 1 ? s : +(s > 1); s = soort === 1 ? e : Math.max(0, Math.min(3, s + (e ? 1 : -1))); return { vooraf, gok }; }); };
    const rij = (n, p) => [n, ...p.map((v, i) => v === echt[i] ? L(v) : `<b class="nee">${L(v)}</b>`)], N = p => p.filter((v, i) => v !== echt[i]).length, een = loop(1).map(q => q.gok), stand = loop(2), twee = stand.map(q => q.gok), kop = ['', ...echt.map((_, i) => i + 1)];
    tekst(root, `<p>De processor kijkt dan naar wat de branch vroeger deed. Dat heet <b>dynamic branch prediction</b>. Altijd ‘springt niet’ zeggen is ook een voorspelling, maar onderaan een lus is ze bijna altijd fout.</p>
      <p>De eenvoudigste voorspeller die iets onthoudt, is de <b>1-bit predictor</b>. Een andere telt hoe vaak de branch al sprong en hoe vaak niet, en kiest wat het vaakst voorkwam.</p>
      ${extra(`<p>Het geheugen daarvoor heet de <b>branch prediction buffer</b>. Je zoekt erin op met de laatste bits van het adres van de branch. Twee branches kunnen zo op dezelfde plaats uitkomen en elkaar in de war brengen. Dat geeft een slechtere gok, maar nooit een fout resultaat, want na een foute gok volgt een flush.</p>
      <h2>Eén bit</h2>
      <p>Een 1-bit predictor bewaart één bit per branch. Je voorspelt dan wat hij de vorige keer deed. We schrijven T als een branch springt (taken) en N als hij dat niet doet (not taken).</p>
      <p>Neem een lus van vijf rondes, met onderaan een branch. Die springt vier keer terug en de vijfde keer niet. Het programma loopt twee keer door de lus, en deed dat vroeger ook al eens. De kolommen zijn de tien keer dat de branch uitgevoerd wordt. De rij ‘Gok’ is wat de voorspeller vooraf dacht, en ‘Echt’ wat de branch deed. Een rode letter is een foute voorspelling.</p>
      ${tabel(kop, [rij('Gok', een), ['Echt', ...echt.map(L)]], { cls: 'waarheid smal' })}
      <p>Elke gok is gewoon wat er één kolom eerder echt gebeurde.</p>
      <p>Met één bit gaat het twee keer per lus mis. De laatste ronde is onvermijdelijk, want alles wees erop dat hij weer zou springen. Maar daarna onthoudt de bit N, en gaat ook de eerste ronde van de volgende keer mis.</p>
      <h2>Twee bits</h2>
      <p>Eén uitzondering mag het geheugen niet meteen omgooien. Met twee bits zijn er vier toestanden, en elke uitkomst schuift er één op. Aan de uiteinden kan het niet verder, en blijft de toestand gelijk. De linkse bit is de voorspelling, en de rechtse zegt hoe zeker ze is.</p>
      ${voorspelfiguur()}
      <p>Hier is dezelfde lus opnieuw, nu met de toestand voor elke uitvoering. De rij begint bij 10, want de vorige keer eindigde de lus met een N.</p>
      ${tabel(kop, [['Bits', ...stand.map(q => bit5(q.vooraf, 2))], rij('Gok', twee), ['Echt', ...echt.map(L)]], { cls: 'waarheid smal' })}
      <p>Volg de bits van links naar rechts. De eerste T maakt van 10 een 11, en daar blijft het bij. In kolom 5 springt de branch niet, en dat is een foute gok. De bits zakken maar tot 10, ‘misschien T’. De gok in kolom 6 is dus nog altijd T, en die is juist. De voorspeller met één bit ging daar de mist in.</p>
      <p>Enkel de laatste ronde van elke lus blijft fout. Dat is ${N(twee)} fout op ${echt.length}, tegenover ${N(een)} met één bit.</p>`, 'uit het boek; de slides noemen enkel de naam 1-bit predictor')}
      <h2>Nog beter</h2>
      <p>Tot nu toe keken we naar één branch apart. Dat is een <b>lokale</b> predictor. Een <b>globale</b> predictor kijkt naar alle branches van het programma samen. Dat helpt, want soms hangt een branch af van wat een andere net deed.</p>
      <p>Een <b>correlating predictor</b> combineert beide. Een <b>tournament predictor</b> heeft er meerdere, en volgt per branch degene die tot nu toe het vaakst juist was. Zo halen processoren vandaag meer dan 90% juist.</p>
      <p>Wat levert dat op? Stel dat 20% van de instructies een branch is, dat 10% daarvan fout voorspeld wordt, en dat een fout één cyclus kost.</p>
      <p class="formule">CPI = 1 + 0,20 × 0,10 × 1 = ${komma(1 + .2 * .1, 2)}</p>
      <p>Branches kosten dan nog bijna niets. In een lange pipeline kost een fout veel meer cycli, en telt elk procent.</p>`);
    kern(root, ['<b>Dynamic branch prediction</b> voorspelt op basis van wat een branch vroeger deed.', `1 bit gaat bij een lus twee keer fout: bij de laatste ronde en bij de eerste van de volgende keer. ${NIET}`, `Met 2 bits gooit één uitzondering een zekere voorspelling niet om. ${NIET}`, 'Een <b>lokale</b> predictor kijkt naar één branch, een <b>globale</b> naar alle branches samen.', 'Een foute voorspelling kost tijd, maar geeft nooit een fout resultaat.']);
  },
});

deel(5, 'exceptions', 'Als er iets misgaat', {
  lead: 'Soms kan een programma niet gewoon verder, bijvoorbeeld omdat de 32 bits die de processor ophaalt geen instructie zijn. Dan moet de processor zelf ingrijpen.',
  bron: 'Opname 05 Les 2, 2:07:34–2:29:06 · slides 5, p. 83–88 · boek §4.10',
  bouw(root) {
    tekst(root, `<p>Hij onderbreekt het programma en springt naar code van het besturingssysteem. Je kent iets gelijkaardigs uit Python. Een fout zoals delen door nul geeft een exception, en die springt naar een <code>except</code>-blok als er een is. Hier gebeurt dat in hardware.</p>
      <p>Een <b>exception</b> is een onverwachte gebeurtenis die de gewone volgorde doorbreekt. RISC-V kent twee soorten.</p>
      <ul><li>Een <b>synchronous exception</b> komt door één bepaalde instructie. Ze bestaat niet, of ze leest een adres waar geen geheugen is. Ook <code>ecall</code> uit module 2 werkt zo.</li><li>Een <b>interrupt</b> komt van buitenaf. Je drukt een toets in, of een timer loopt af. Geen enkele instructie is daar de oorzaak van.</li></ul>
      <h2>Een onverwachte functieoproep</h2>
      <p>De processor springt naar de <b>exception handler</b>, een stuk code van het besturingssysteem. Dat lijkt op een functieoproep. Alleen heeft het programma niets voorbereid. Het heeft geen argumenten klaargezet en geen registers bewaard, want het wist van niets.</p>
      <p>De hardware bewaart daarom zelf wat nodig is, in twee aparte registers waar een gewoon programma niet aan kan.</p>
      ${tabel(['Register', 'Bevat', 'Lijkt op'], [['<b>SEPC</b>', 'adres van de instructie', 'het return address in ra'], ['<b>SCAUSE</b>', 'de oorzaak, als getal', 'een argument']])}
      <p>SEPC staat voor supervisor exception program counter, en SCAUSE voor supervisor exception cause. Met supervisor bedoelt men hier het besturingssysteem. Daarna wordt de PC het adres van de handler. Het boek neemt daarvoor een vast adres, <code>1C090000</code> in hexadecimaal. In echte processoren staat dat adres in een register dat het besturingssysteem invult.</p>
      <p>Het kan ook anders. Bij <b>vectored interrupts</b> heeft elke oorzaak een eigen adres. De handler moet dan niet meer opzoeken wat er gebeurd is.</p>
      <p>De handler beslist wat er volgt. Bij een onbestaande instructie stopt hij meestal het programma. Na een toetsaanslag keert hij terug via het adres in SEPC. Het programma mag dan niets gemerkt hebben.</p>
      <h2>In een pipeline</h2>
      <p>Dit is ook een control hazard, want de volgende instructie is een andere dan verwacht. Stel dat de <code>add</code> hieronder in EX een exception geeft, in cyclus 5.</p>
      ${rooster([['and x12, x2, x5', fase(1, ALLES)], ['or x13, x2, x6', fase(2, ALLES)], ['add x1, x2, x1', [...fase(3, ['IF', 'ID']), [5, 'EX', 'geel'], ...weg(6, 2)]], ['sub x15, x6, x7', [...fase(4, ['IF', 'ID']), ...weg(6, 3)]], ['lw x16, 100(x7)', [...fase(5, ['IF']), ...weg(6, 4)]], ['handler', fase(6, ALLES)]], 10, 'De add geeft in cyclus 5 een exception. Hij en de twee jongere instructies worden weggegooid. In cyclus 6 begint de handler.', [], { L: 112 })}
      <p>De <code>and</code> en de <code>or</code> zijn ouder, en werken gewoon af. De <code>sub</code> en de <code>lw</code> zijn jonger, en worden geflusht. Dat ken je van een branch. Nieuw is dat ook de <code>add</code> zelf weg moet. Hij zou anders x1 overschrijven, terwijl het besturingssysteem de oude waarde nog wil kunnen zien.</p>
      <p>In hardware vraagt dat weinig nieuws. Naast <code>IF.Flush</code> komen er twee signalen bij. <code>ID.Flush</code> maakt een bubble van de instructie in ID, hier de <code>sub</code>. <code>EX.Flush</code> doet dat met de instructie in EX, de <code>add</code> zelf. En de mux voor de PC krijgt een derde ingang met het adres van de handler. In het <a href="#m5-flushspeler">volgende deel</a> zie je dat cyclus per cyclus.</p>
      <h2>Precies weten wie het was</h2>
      <p>In cyclus 5 zitten er vijf instructies in de processor. Toch moet in SEPC exact het adres van de <code>add</code> komen. Alles ervoor is dan uitgevoerd, en van de rest is er niets te merken. Zo’n exception heet <b>precise</b>, en RISC-V eist dat voor synchronous exceptions.</p>
      ${extra(`<p>Geven twee instructies in dezelfde cyclus een exception, dan gaat de oudste voor. Zonder pipeline zou die ook de eerste geweest zijn.</p>`)}
      <p>Een exception kost dus enkele cycli. Dat is niet erg, want ze komt zelden voor. Een branch heb je om de paar instructies.</p>`);
    kern(root, ['Een <b>synchronous exception</b> hoort bij één instructie. Een <b>interrupt</b> komt van buitenaf.', 'De hardware zet het adres in <b>SEPC</b> en de oorzaak in <b>SCAUSE</b>, en springt naar de <b>exception handler</b>.', 'In de pipeline werken oudere instructies af. De schuldige en alle jongere worden geflusht.', 'Een exception is <b>precise</b> als SEPC exact de schuldige instructie aanwijst.']);
  },
});
