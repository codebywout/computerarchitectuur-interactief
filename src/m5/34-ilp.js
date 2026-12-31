/* Module 5 · meerdere instructies per cyclus */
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
    tekst(root, `<p>Dat heet <b>dynamic multiple issue</b>, en een processor die het doet is <b>superscalar</b>. De processoren in je laptop en je telefoon werken zo. In elke cyclus kijkt de hardware hoeveel instructies er samen kunnen starten.</p>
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
      <p>Was de gok fout, dan staat het resultaat nog in de reorder buffer, en gooit de processor het weg. Zo speculeren processoren vandaag soms honderd instructies ver.</p>
      <p>Helemaal zonder sporen is dat niet. Een aanvaller kan soms meten wat het weggegooide werk deed. In 2018 bleek dat zo geheime data kunnen lekken. Die aanval kreeg de naam <b>Spectre</b>.</p>
      <h2>Blijft de compiler nuttig?</h2>
      <p>Ja. De processor geeft altijd het juiste resultaat, ook als de compiler niets van de pipeline weet. Maar een compiler die de processor kent, zet de instructies zo dat er minder gewacht moet worden. Zo krijg je de meeste snelheid uit dezelfde hardware.</p>`);
    kern(root, ['Bij <b>dynamic multiple issue</b> beslist de processor zelf wat er samen start. Hij is <b>superscalar</b>.', '<b>Out-of-order</b> execution: een instructie die alles heeft, steekt een wachtende voorbij.', 'Een <b>reservation station</b> laat wachten op waarden. De <b>commit unit</b> schrijft weg in de volgorde van het programma.', '<b>Data en control dependencies</b> beperken hoeveel er tegelijk kan.', '<b>Speculation</b> is verder rekenen op basis van een gok, die je ongedaan kan maken.']);
  },
});
