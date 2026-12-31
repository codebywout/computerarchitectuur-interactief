/* Module 5 · control hazards, exceptions en meer parallellisme */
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
      <p>Eén uitzondering mag het geheugen niet meteen omgooien. Met twee bits zijn er vier toestanden, en elke uitkomst schuift er één op. De linkse bit is de voorspelling, en de rechtse zegt hoe zeker ze is.</p>
      ${voorspelfiguur()}
      <p>Hier is dezelfde lus opnieuw, nu met de toestand voor elke uitvoering. De rij begint bij 10, want de vorige keer eindigde de lus met een N.</p>
      ${tabel(kop, [['Bits', ...stand.map(q => bit5(q.vooraf, 2))], rij('Gok', twee), ['Echt', ...echt.map(L)]], { cls: 'waarheid smal' })}
      <p>Volg de bits van links naar rechts. De eerste T maakt van 10 een 11, en daar blijft het bij. In kolom 5 springt de branch niet, en dat is een foute gok. De bits zakken maar tot 10, ‘misschien T’. De gok in kolom 6 is dus nog altijd T, en die is juist. De voorspeller met één bit ging daar de mist in.</p>
      <p>Enkel de laatste ronde van elke lus blijft fout. Dat is ${N(twee)} fout op ${echt.length}, tegenover ${N(een)} met één bit.</p>`, 'uit het boek; de slides noemen enkel de naam 1-bit predictor')}
      <h2>Nog beter</h2>
      <p>Tot nu toe keken we naar één branch apart. Dat is een <b>lokale</b> predictor. Een <b>globale</b> predictor kijkt naar alle branches van het programma samen. Dat helpt, want soms hangt een branch af van wat een andere net deed.</p>
      <p>Een <b>correlating predictor</b> combineert beide. Een <b>tournament predictor</b> heeft er meerdere, en volgt per branch degene die tot nu toe het vaakst juist was. Zo halen processors vandaag meer dan 90% juist.</p>
      <p>Wat levert dat op? Stel dat 20% van de instructies een branch is, dat 10% daarvan fout voorspeld wordt, en dat een fout één cyclus kost.</p>
      <p class="formule">CPI = 1 + 0,20 × 0,10 × 1 = ${komma(1 + .2 * .1, 2)}</p>
      <p>Branches kosten dan nog bijna niets. In een lange pipeline kost een fout veel meer cycli, en telt elke procent.</p>`);
    kern(root, ['<b>Dynamic branch prediction</b> voorspelt op basis van wat een branch vroeger deed.', `1 bit gaat bij een lus twee keer fout: bij de laatste ronde en bij de eerste van de volgende keer. ${NIET}`, `Met 2 bits moet de voorspelling twee keer na elkaar fout zijn voor ze omslaat. ${NIET}`, 'Een <b>lokale</b> predictor kijkt naar één branch, een <b>globale</b> naar alle branches samen.', 'Een foute voorspelling kost tijd, maar geeft nooit een fout resultaat.']);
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
      <p>SEPC staat voor supervisor exception program counter, en SCAUSE voor supervisor exception cause. Met supervisor bedoelt men hier het besturingssysteem. Daarna wordt de PC het adres van de handler. Het boek neemt daarvoor een vast adres, <code>1C090000</code> in hexadecimaal. In echte processors staat dat adres in een register dat het besturingssysteem invult.</p>
      <p>Het kan ook anders. Bij <b>vectored interrupts</b> heeft elke oorzaak een eigen adres. De handler moet dan niet meer opzoeken wat er gebeurd is.</p>
      <p>De handler beslist wat er volgt. Bij een onbestaande instructie stopt hij meestal het programma. Na een toetsaanslag keert hij terug via het adres in SEPC. Het programma mag dan niets gemerkt hebben.</p>
      <h2>In een pipeline</h2>
      <p>Dit is ook een control hazard, want de volgende instructie is een andere dan verwacht. Stel dat de <code>add</code> hieronder in EX een exception geeft, in cyclus 5.</p>
      ${rooster([['and x12, x2, x5', fase(1, ALLES)], ['or x13, x2, x6', fase(2, ALLES)], ['add x1, x2, x1', [...fase(3, ['IF', 'ID']), [5, 'EX', 'geel'], ...weg(6, 2)]], ['sub x15, x6, x7', [...fase(4, ['IF', 'ID']), ...weg(6, 3)]], ['lw x16, 100(x7)', [...fase(5, ['IF']), ...weg(6, 4)]], ['handler', fase(6, ALLES)]], 10, 'De add geeft in cyclus 5 een exception. Hij en de twee jongere instructies worden weggegooid. In cyclus 6 begint de handler.', [], { L: 70 })}
      <p>De <code>and</code> en de <code>or</code> zijn ouder, en werken gewoon af. De <code>sub</code> en de <code>lw</code> zijn jonger, en worden geflusht. Dat ken je van een branch. Nieuw is dat ook de <code>add</code> zelf weg moet. Hij zou anders x1 overschrijven, terwijl het besturingssysteem de oude waarde nog wil kunnen zien.</p>
      <p>In hardware vraagt dat weinig nieuws. Naast <code>IF.Flush</code> komen er twee signalen bij. <code>ID.Flush</code> maakt een bubble van de instructie in ID, hier de <code>sub</code>. <code>EX.Flush</code> doet dat met de instructie in EX, de <code>add</code> zelf. En de mux voor de PC krijgt een derde ingang met het adres van de handler.</p>
      <h2>Precies weten wie het was</h2>
      <p>In cyclus 5 zitten er vijf instructies in de processor. Toch moet in SEPC exact het adres van de <code>add</code> komen. Alles ervoor is dan uitgevoerd, en van de rest is er niets te merken. Zo’n exception heet <b>precise</b>, en RISC-V eist dat voor synchronous exceptions.</p>
      ${extra(`<p>Geven twee instructies in dezelfde cyclus een exception, dan gaat de oudste voor. Zonder pipeline zou die ook de eerste geweest zijn.</p>`)}
      <p>Een exception kost dus enkele cycli. Dat is niet erg, want ze komt zelden voor. Een branch heb je om de paar instructies.</p>`);
    kern(root, ['Een <b>synchronous exception</b> hoort bij één instructie. Een <b>interrupt</b> komt van buitenaf.', 'De hardware zet het adres in <b>SEPC</b> en de oorzaak in <b>SCAUSE</b>, en springt naar de <b>exception handler</b>.', 'In de pipeline werken oudere instructies af. De schuldige en alle jongere worden geflusht.', 'Een exception is <b>precise</b> als SEPC exact de schuldige instructie aanwijst.']);
  },
});

deel(5, 'ilp', 'Meer dan één instructie per cyclus', {
  lead: 'Een pipeline start hoogstens één instructie per cyclus. Met extra hardware kunnen het er meer zijn, zolang de instructies niet op elkaar moeten wachten.',
  bron: 'Opname 05 Les 2, 2:29:06–2:39:39 · slides 5, p. 90–93 · boek §4.11',
  bouw(root) {
    const S1 = [['–', 'lw t0, 0(a0)'], ['addi a0, a0, -4', '–'], ['add t0, t0, a2', '–'], ['blt a1, a0, lus', 'sw t0, 4(a0)']], S4 = [['addi a0, a0, -16', 'lw t0, 0(a0)'], ['–', 'lw t1, 12(a0)'], ['add t0, t0, a2', 'lw t2, 8(a0)'], ['add t1, t1, a2', 'lw t3, 4(a0)'], ['add t2, t2, a2', 'sw t0, 16(a0)'], ['add t3, t3, a2', 'sw t1, 12(a0)'], ['–', 'sw t2, 8(a0)'], ['blt a1, a0, lus', 'sw t3, 4(a0)']];
    /* Vier rondes onder elkaar, met het register dat reg kiest voor ronde k */
    const uitgerold = reg => 'lus: ' + [0, 1, 2, 3].map(k => `lw   ${reg(k)}, ${-4 * k}(a0)\n     add  ${reg(k)}, ${reg(k)}, a2\n     sw   ${reg(k)}, ${-4 * k}(a0)`).join('\n\n     ') + '\n\n     addi a0, a0, -16\n     blt  a1, a0, lus';
    const aantalI = S => S.flat().filter(t => t !== '–').length, schema = S => tabel(['', 'Rekenen of branch', 'Load of store'], S.map((r, i) => [i + 1, ...r.map(t => t === '–' ? '–' : `<code>${t}</code>`)]), { cls: 'smal' }), cpi = S => komma(S.length / aantalI(S), 2);
    tekst(root, `<p>Vandaag doet bijna elke processor dat. Dat instructies van één programma deels tegelijk kunnen, heet <b>instruction-level parallelism</b>, kortweg ILP. Pipelining is er de eerste vorm van. Als programmeur hoef je er niets voor te doen.</p>
      <p>Wil je er meer uithalen, dan zijn er twee wegen. De eerste is een <b>diepere pipeline</b>, met meer en kortere stages. Dat heeft een grens. Het wordt steeds moeilijker om het werk in even lange stukken te knippen, en een foute voorspelling kost meer cycli.</p>
      <p>De tweede is <b>multiple issue</b>, waarbij je in elke cyclus meerdere instructies start. De CPI kan dan onder 1 zakken. Vaak draait men het getal om, en spreekt men van <b>IPC</b>, instructies per cyclus.</p>
      <h2>De compiler maakt paren</h2>
      <p>Bij <b>static multiple issue</b> kiest de compiler vooraf welke instructies samen starten. Zo’n groep heet een <b>issue packet</b>. Je kan het zien als één lange instructie die meerdere dingen doet. Daarom heet dit ook <b>VLIW</b>, voor very long instruction word.</p>
      <p>Niet elke combinatie mag. Neem een processor die telkens één rekeninstructie of branch start, samen met één load of store. Er zijn dan twee instructies per cyclus op te halen, en er komen extra poorten bij op de register file. Er is ook een tweede Imm Gen nodig, en een tweede optelling voor het adres. Maar het data memory krijgt nog altijd maar één adres. Hoe meer je toelaat, hoe meer hardware je moet verdubbelen.</p>
      <p>In een diagram staan er dan twee instructies onder elkaar die samen door de stages gaan.</p>
      ${rooster([['rekenen', fase(1, ALLES)], ['load of store', fase(1, ALLES)], ['rekenen', fase(2, ALLES)], ['load of store', fase(2, ALLES)], ['rekenen', fase(3, ALLES)], ['load of store', fase(3, ALLES)]], 7, 'Drie issue packets van twee instructies. Beide instructies van een packet zitten in elke cyclus in dezelfde stage.')}
      <p>Er komen zo elke cyclus twee instructies klaar, en de CPI is in het beste geval 0,5.</p>
      <p>Vindt de compiler geen partner, dan vult hij de lege plaats met een <code>nop</code>.</p>
      <h2>Een lus op twee rijstroken</h2>
      <p>Deze lus telt a2 op bij elk element van een array, van achter naar voor. a0 wijst naar het element.</p>
      ${code('lus: lw   t0, 0(a0)\n     add  t0, t0, a2\n     sw   t0, 0(a0)\n     addi a0, a0, -4\n     blt  a1, a0, lus')}
      <p>De eerste drie instructies hangen van elkaar af, en de <code>blt</code> hangt af van de <code>addi</code>. Er valt dus weinig te combineren. Dit is het beste schema. Een streepje is een <code>nop</code>.</p>
      ${schema(S1)}
      <p>De <code>add</code> moet na de <code>lw</code> een cyclus wachten, zoals bij een load-use hazard. In dat gat past de <code>addi</code>. Daardoor is a0 al 4 kleiner wanneer de <code>sw</code> komt, en wordt zijn offset 4 in plaats van 0.</p>
      <p>Er zijn ${aantalI(S1)} instructies in ${S1.length} cycli, dus is de CPI ${cpi(S1)}. Dat is nog ver van 0,5.</p>
      <h2>De lus uitrollen</h2>
      <p>Eén ronde heeft te weinig werk om de plaatsen te vullen. Met <b>loop unrolling</b> schrijft de compiler daarom vier rondes na elkaar uit. We nemen aan dat het aantal elementen een veelvoud van vier is. Hij doet dat in drie stappen.</p>
      <p>Eerst zet hij de vier rondes onder elkaar. De elementen staan 4 bytes uit elkaar, dus krijgt elke ronde een offset die 4 lager is. De <code>addi</code> en de <code>blt</code> zijn maar één keer nodig, en de <code>addi</code> trekt nu 4 × 4 = 16 af.</p>
      ${code(uitgerold(() => 't0'))}
      <p>Dit werkt, maar valt nog niet te combineren. Alle rondes gebruiken t0. De tweede <code>lw</code> mag dus niet voor de eerste <code>sw</code> komen, want dan is de waarde van de eerste ronde weg. Toch hebben de rondes niets met elkaar te maken.</p>
      <p>In de tweede stap krijgt elke ronde daarom een eigen register, t0 tot t3. Zo andere namen kiezen heet <b>register renaming</b> ${NIET}.</p>
      ${code(uitgerold(k => `t${k}`))}
      <p>Nu mogen instructies van verschillende rondes door elkaar staan. In de derde stap verdeelt de compiler ze over de twee kolommen. Volg t0 in het schema. De <code>lw</code> staat in cyclus 1, de <code>add</code> in cyclus 3 en de <code>sw</code> in cyclus 5. De andere rondes volgen telkens één cyclus later.</p>
      ${schema(S4)}
      <p>De <code>addi</code> staat hier vooraan, in een plaats die anders leeg bleef. Daardoor is a0 vanaf cyclus 2 al 16 lager, en moet elke offset daarna 16 hoger zijn. Zo wordt −4 bij de tweede <code>lw</code> −4 + 16 = 12, en wordt 0 bij de eerste <code>sw</code> 16. Enkel de eerste <code>lw</code> houdt offset 0. Hij start samen met de <code>addi</code>, en gebruikt nog de oude a0.</p>
      <p>Nu zijn het ${aantalI(S4)} instructies in ${S4.length} cycli, een CPI van ${cpi(S4)}. Belangrijker is dat vier elementen ${S4.length} cycli kosten in plaats van ${4 * S1.length}. De prijs is meer registers en langere code.</p>
      <p>Hazards wegen op zo’n processor zwaarder. Eén cyclus wachten betekent hier dat er twee plaatsen leeg kunnen blijven.</p>`);
    kern(root, ['<b>ILP</b>: instructies van één programma voor een deel tegelijk uitvoeren.', '<b>Multiple issue</b> start meerdere instructies per cyclus, zodat de CPI onder 1 kan zakken.', 'Bij <b>static multiple issue</b> stelt de compiler de <b>issue packets</b> samen.', '<b>Loop unrolling</b> schrijft meerdere rondes uit, zodat er meer te combineren valt.', `<b>Register renaming</b> geeft onafhankelijke waarden elk een eigen register. ${NIET}`]);
  },
});

deel(5, 'dynamisch', 'De processor kiest zelf', {
  lead: 'Niet enkel de compiler kan kiezen welke instructies samen starten. Ook de processor zelf kan dat, terwijl het programma loopt.',
  bron: 'Opname 05 Les 2, 2:39:39–2:48:08 · slides 5, p. 94–96 · boek §4.11',
  bouw(root) {
    /* Vier instructies: [tekst, duur, wacht op instructie]. Rekenen zodra het kan, wegschrijven in volgorde met hoogstens twee per cyclus. */
    const volgorde = (() => {
      const I = [['lw t0, 0(a0)', 4], ['add t1, t0, t2', 1, 0], ['sub t3, t3, t4', 1], ['andi t5, t3, 20', 1, 2]], P = [];
      for (const [t, d, op] of I) { const s = op === undefined ? 1 : P[op].e + 1, e = s + d - 1; let c = Math.max(e + 1, P.at(-1)?.c || 0); while (P.filter(p => p.c === c).length > 1) c++; P.push({ t, s, e, c }); }
      const n = Math.max(...P.map(p => p.c));
      return { n, aria: P.map(p => `${p.t} rekent tot cyclus ${p.e} en wordt weggeschreven in cyclus ${p.c}`).join('. ') + '.', rijen: P.map(p => [p.t.split(',')[0], Array.from({ length: p.c }, (_, k) => k + 1).map(c => c < p.s ? [c, 'wacht', 'geel'] : c <= p.e ? [c, 'rekent', 'blauw'] : c < p.c ? [c, 'klaar'] : [c, 'commit', 'groen'])]) };
    })();
    tekst(root, `<p>Dat heet <b>dynamic multiple issue</b>, en een processor die het doet is <b>superscalar</b>. De processors in je laptop en je telefoon werken zo. In elke cyclus kijkt de hardware hoeveel instructies er samen kunnen starten.</p>
      <p>In de eenvoudigste vorm blijft de volgorde van het programma behouden. Er starten dan nul, één of meer instructies per cyclus. Moet de oudste wachten, dan wacht alles erachter mee. De compiler blijft hier erg belangrijk, want hij moet zorgen dat instructies die na elkaar staan, ook samen kunnen.</p>
      <h2>Voorbijsteken</h2>
      <p>Vaak gaat men een stap verder. Neem deze vier instructies.</p>
      ${code('lw   t0, 0(a0)\nadd  t1, t0, t2\nsub  t3, t3, t4\nandi t5, t3, 20')}
      <p>De <code>add</code> wacht op de <code>lw</code>. Is het geheugen traag, dan kan dat lang duren. In onze pipeline wacht de <code>sub</code> gewoon mee, hoewel hij niets van de <code>lw</code> nodig heeft. Een processor met <b>dynamic pipeline scheduling</b> laat de <code>sub</code> en de <code>andi</code> al rekenen. Instructies worden dan <b>out-of-order</b> uitgevoerd, in een andere volgorde dan in het programma.</p>
      <h2>In volgorde binnen en buiten</h2>
      <p>Het programma mag daar niets van merken. Daarom gebeurt enkel het rekenen door elkaar.</p>
      ${dynamischfiguur()}
      <p>Ophalen gebeurt in volgorde. Daarna gaat elke instructie naar een <b>reservation station</b>, een wachtplaats. Daar blijft ze tot al haar waarden er zijn. Dan rekent een <b>functional unit</b> ze uit, bijvoorbeeld een ALU of een eenheid voor kommagetallen.</p>
      <p>De uitkomst gaat nog niet naar de registers. Ze wacht in de <b>commit unit</b>, in een lijst die de <b>reorder buffer</b> heet. Pas als alle oudere instructies klaar zijn, wordt ze echt weggeschreven. Dat heet <b>in-order commit</b>.</p>
      <h2>De vier instructies cyclus per cyclus</h2>
      <p>Stel dat de vier instructies al in een reservation station zitten. De <code>lw</code> heeft 4 cycli nodig, en een rekeninstructie 1. De commit unit schrijft hoogstens twee instructies per cyclus weg, ten vroegste de cyclus nadat ze uitgerekend zijn.</p>
      ${rooster(volgorde.rijen, volgorde.n, volgorde.aria, [], { L: 70 })}
      ${tabel(null, [['<b>wacht</b>', 'in een reservation station, tot de waarden er zijn'], ['<b>rekent</b>', 'in een functional unit'], ['<b>klaar</b>', 'in de reorder buffer, tot alle oudere klaar zijn'], ['<b>commit</b>', 'de uitkomst wordt weggeschreven']])}
      <p>De <code>add</code> heeft t0 nodig en wacht vier cycli op de <code>lw</code>. De <code>sub</code> heeft alles en rekent al in cyclus 1. De <code>andi</code> wacht enkel op t3, en is na cyclus 2 ook klaar.</p>
      <p>Kijk nu naar de groene vakjes. Die lopen van boven naar onder, in de volgorde van het programma. De <code>sub</code> is al na cyclus 1 uitgerekend, maar t3 komt pas in cyclus 6 in de register file, na t0. De blauwe vakjes staan wel door elkaar.</p>
      <p>Stel dat de <code>lw</code> in cyclus 4 een exception geeft. De <code>sub</code> en de <code>andi</code> zijn dan uitgerekend, maar er is nog niets weggeschreven. De processor gooit hun uitkomst gewoon weg. De exception blijft dus precise.</p>
      <h2>Verder kijken dan je weet</h2>
      <p>Twee dingen beperken hoeveel instructies er samen kunnen. Bij een <b>data dependency</b> heeft een instructie het resultaat van een andere nodig. Bij een <b>control dependency</b> hangt het van een branch af of ze wel uitgevoerd moet worden. Voor beide kan een gok helpen.</p>
      <p>Om genoeg instructies te vinden, moet de processor ook voorbij een branch kijken. Hij voorspelt de uitkomst en rekent al verder. Werken op basis van een gok heet <b>speculation</b>. Hij kan ook gokken dat een load een ander adres leest dan de store ervoor.</p>
      <p>Was de gok fout, dan staat het resultaat nog in de reorder buffer, en gooit de processor het weg. Zo speculeren processors vandaag soms honderd instructies ver.</p>
      <p>Helemaal zonder sporen is dat niet. Een aanvaller kan soms meten wat het weggegooide werk deed. In 2018 bleek dat zo geheime data kunnen lekken. Die aanval kreeg de naam <b>Spectre</b>.</p>
      <h2>Blijft de compiler nuttig?</h2>
      <p>Ja. De processor geeft altijd het juiste resultaat, ook als de compiler niets van de pipeline weet. Maar een compiler die de processor kent, zet de instructies zo dat er minder gewacht moet worden. Zo krijg je de meeste snelheid uit dezelfde hardware.</p>`);
    kern(root, ['Bij <b>dynamic multiple issue</b> beslist de processor zelf wat er samen start. Hij is <b>superscalar</b>.', '<b>Out-of-order</b> execution: een instructie die alles heeft, steekt een wachtende voorbij.', 'Een <b>reservation station</b> laat wachten op waarden. De <b>commit unit</b> schrijft weg in de volgorde van het programma.', '<b>Data en control dependencies</b> beperken hoeveel er tegelijk kan.', '<b>Speculation</b> is verder rekenen op basis van een gok, die je ongedaan kan maken.']);
  },
});
