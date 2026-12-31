/* Module 1 · performance */
/* Tien aanvragen op server A (één processor, 1 ms) en server B (tien processoren, 2 ms) */
const serverfiguur = () => { const X = 74, U = 32; return tekening(420, 228, 'Server A werkt tien aanvragen na elkaar af in 10 milliseconden. Server B werkt er tien tegelijk af in 2 milliseconden.',
  Array.from({ length: 11 }, (_, i) => `<path class="stip" d="M${X + i * U} 4V200"/>${i % 2 ? '' : label(X + i * U, 214, i, 'as grijs')}`).join('') + label(X + 10 * U + 14, 214, 'ms', 'as grijs')
  + label(4, 21, 'Server A', 'links') + Array.from({ length: 10 }, (_, i) => doos(X + i * U, 8, U, 26, i + 1, 'blauw', '', 'as')).join('')
  + label(4, 122, 'Server B', 'links') + Array.from({ length: 10 }, (_, i) => doos(X, 48 + i * 15, 2 * U, 15, i + 1, 'groen', '', 'as')).join('')); };
/* Twee vertalingen van dezelfde regel, op dezelfde klok */
function klokfiguur() {
  const X = 66, U = 34, C = { X: [1, 'blauw'], Y: [2, 'groen'], Z: [3, 'geel'] }; let g = `M${X} 30`; for (let i = 0; i < 10; i++) g += `V12H${X + (i + .5) * U}V30H${X + (i + 1) * U}`;
  const rij = (n, y, s) => { let x = X; return label(4, y + 15, n, 'links') + [...s].map(k => { const r = doos(x, y, C[k][0] * U, 30, k, C[k][1]); x += C[k][0] * U; return r; }).join(''); };
  return tekening(420, 134, 'Versie 1 duurt tien klokcycli voor vijf instructies, versie 2 negen cycli voor zes instructies', Array.from({ length: 11 }, (_, i) => `<path class="stip" d="M${X + i * U} 8V116"/>`).join('') + label(4, 21, 'Klok', 'links') + `<path d="${g}"/>` + rij('Versie 1', 44, 'XXYZZ') + rij('Versie 2', 84, 'XXXXYZ') + Array.from({ length: 10 }, (_, i) => label(X + (i + .5) * U, 126, i + 1, 'as grijs')).join(''));
}
/* Tijd van een programma als enkel het vermenigvuldigen sneller wordt */
const amdahlfiguur = () => { const X = 92, U = 3.2; return tekening(420, 178, 'De tijd voor vermenigvuldigen krimpt van 80 naar 0,8 seconden, de andere 20 seconden blijven altijd staan',
  [1, 2, 4, 10, 100].map((n, i) => { const y = 4 + i * 30, w = 80 / n * U; return label(84, y + 12, n === 1 ? 'nu' : `${n} keer`, 'rechts') + doos(X, y, 20 * U, 24, '20', 'geel', '', 'as') + doos(X + 20 * U, y, w, 24, n < 10 ? komma(80 / n) : '', 'blauw', '', 'as') + (n < 10 ? '' : label(X + 20 * U + w + 6, y + 12, komma(80 / n, n > 10 ? 1 : 0), 'links as')); }).join('')
  + doos(X, 160, 12, 12, '', 'geel') + label(X + 18, 166, 'de rest', 'links as') + doos(X + 90, 160, 12, 12, '', 'blauw') + label(X + 108, 166, 'vermenigvuldigen', 'links as')); };

deel(1, 'performance', 'Wat is snel?', {
  lead: 'Het ene vliegtuig haalt de hoogste snelheid, het andere vervoert de meeste mensen per uur. Welk van de twee het snelst is, hangt dus af van wat je bedoelt, en bij computers is dat net zo.',
  bron: 'Opname 01 Les 1, 55:14–1:00:20 · slides 1, p. 25 en 26 · boek §1.6',
  bouw(root) {
    const AFSTAND = 3650, vlucht = (naam, p, v) => { const n = Math.ceil(10000 / p); return [naam, `${n}`, `${2 * n - 1} × ${komma(AFSTAND / v, 1)} uur`, `<b>${komma((2 * n - 1) * AFSTAND / v, 0)} uur</b>`]; };
    const B = n => Math.ceil(n / 10) * 2;
    tekst(root, `<p>Kijk naar vier vliegtuigen uit het boek. De Concorde vloog het snelst, de Airbus neemt de meeste mensen mee en de Boeing 777 vliegt het verst.</p>
      ${tabel(['Vliegtuig', 'Passagiers', 'Bereik (mijl)', 'Snelheid (mijl per uur)', 'Passagiers × snelheid'], [['Boeing 737', 240, 3000, 564], ['Concorde', 132, 4000, 1350], ['Boeing 777-200LR', 301, 9395, 554], ['Airbus A380-800', 853, 8477, 587]].map(([n, p, b, s]) => [n, p, b, s, duizend(`${p * s}`)]))}
      <p>Wil je zelf zo vlug mogelijk van Brussel naar New York, ongeveer ${AFSTAND} mijl, dan neem je de Concorde. Maar stel dat er 10 000 mensen naartoe moeten met één toestel dat heen en weer vliegt. We rekenen enkel de vliegtijd.</p>
      ${tabel(['', 'Keer vol naar New York', 'Vluchten heen en terug', 'Totaal'], [vlucht('Concorde', 132, 1350), vlucht('Airbus A380', 853, 587)])}
      <p>Nu wint de Airbus ruim, hoewel hij half zo snel vliegt. Welk toestel het best is, hangt dus af van je doel.</p>
      <h2>Twee maten voor een computer</h2>
      <p>Bij computers is het net zo. De <b>execution time</b> is de totale tijd tussen de start en het einde van één taak. Alles telt mee, ook het wachten op een schijf. Dat is de Concorde. De <b>throughput</b> of <b>bandwidth</b> is het aantal taken dat per tijdseenheid klaar raakt. Dat is de Airbus.</p>
      <p>Sorteer je een lijst op je laptop, dan telt de execution time. Een webserver krijgt duizenden kleine aanvragen, en of één ervan 1 of 2 milliseconden duurt, merkt niemand. Daar telt de throughput. Neem twee servers. Server A heeft één snelle processor, die 1 ms per aanvraag nodig heeft. Server B heeft tien tragere processoren, die elk 2 ms nodig hebben. Voor tien aanvragen ziet dat er zo uit.</p>
      ${serverfiguur()}
      <p>De eerste aanvraag is bij A sneller klaar, de tiende bij B.</p>
      ${tabel(['Aanvragen', 'A is klaar na', 'B is klaar na', 'Wie wint?'], [1, 10, 100].map(n => [n, `${n} ms`, `${B(n)} ms`, n < B(n) ? 'A' : 'B']))}
      <p>A heeft de beste execution time, B de beste throughput. Met een snellere processor verbeter je allebei. Zet je er processoren bij, dan verbetert enkel de throughput, tenzij taken op elkaar stonden te wachten. Dan daalt ook hun wachttijd.</p>
      ${extra(`<p>In het boek heet de execution time ook response time, elapsed time of wall clock time. Wees voorzichtig met response time, want in besturingssystemen betekent dat soms iets anders.</p>`)}
      <h2>Hoeveel sneller?</h2>
      <p>Minder tijd betekent betere performance. Daarom definieert men performance als het omgekeerde van de tijd:</p>
      <p class="formule">performance = 1 / execution time</p>
      <p>Is A n keer zo snel als B, dan doet B er n keer zo lang over. Je deelt dus de tijd van B door die van A. Duurt een programma 10 s op A en 15 s op B, dan is A 15 / 10 = 1,5 keer zo snel.</p>
      <h2>De tijd van de processor zelf</h2>
      <p>In de execution time zit ook tijd waarin de processor niets voor jou doet. Hij wacht op de schijf of het netwerk, of hij werkt aan een ander programma. Wil je enkel de processor beoordelen, dan neem je de <b>CPU time</b> (CPU execution time), de tijd dat hij echt aan jouw taak rekent.</p>
      ${extra(`<p>Die bestaat uit twee delen. De <b>user CPU time</b> gaat naar het programma zelf, de <b>system CPU time</b> naar het operating system dat iets voor je programma doet. Een programma van 10 s kan er zo uitzien.</p>
      <div class="tijdstrook" role="img" aria-label="6 seconden user CPU time, 1 seconde system CPU time, 3 seconden wachten"><span class="u" style="flex:6">6 s user</span><span class="s" style="flex:1">1 s</span><span class="w" style="flex:3">3 s wachten</span></div>
      <p>De execution time is 10 s, de CPU time 6 + 1 = 7 s. Het boek noemt een vergelijking op basis van de user CPU time <b>CPU performance</b>. Neem je de totale tijd op een computer die verder niets doet, dan spreekt het van <b>system performance</b>.</p>
      <p>Dat onderscheid is nuttig als je iets wil versnellen. Je zoekt dan eerst wat het meest vertraagt, de <b>bottleneck</b>. Wacht een app op je telefoon vooral op het netwerk, dan helpt een snellere processor weinig. Ligt het wel aan de processor, dan wil je weten waar zijn tijd naartoe gaat.</p>`)}`);
    kern(root, ['<b>Execution time</b>: hoe lang duurt één taak? <b>Throughput</b>: hoeveel taken per tijdseenheid?', '<b>CPU time</b>: enkel de tijd dat de processor voor jouw taak rekent, zonder wachten.', 'A is n keer zo snel als B als tijd<sub>B</sub> / tijd<sub>A</sub> = n.']);
  },
});

deel(1, 'cputime', 'Waar komt CPU time vandaan?', {
  lead: 'Een processor van 4 GHz kan een programma trager uitvoeren dan een van 2 GHz, want de kloksnelheid is maar één van de drie dingen die tellen. Hier leer je hoe je uit die drie de uitvoeringstijd berekent.',
  bron: 'Opname 01 Les 1, 59:26–1:02:26 · slides 1, p. 27 en 28 · boek §1.6',
  bouw(root) {
    tekst(root, `<p>De clock rate zegt hoe snel de klok tikt, maar niet hoeveel tikken je programma nodig heeft. De tijd tussen twee tikken heet een <b>clock cycle</b>. Een programma in machine language is een lijst instructies, en elke instructie kost een of meer cycli. Om de CPU time te kennen stel je dus drie vragen: hoeveel instructies zijn er, hoeveel cycli kost er gemiddeld één, en hoe lang duurt een cyclus?</p>
      <p class="formule"><b>CPU time = instruction count × CPI × clock cycle time</b></p>
      <p>De <b>instruction count</b> is het aantal instructies dat uitgevoerd wordt. Een instructie in een lus die 100 keer loopt, telt dus 100 keer. De <b>CPI</b> (clock cycles per instruction) is het gemiddelde aantal cycli per instructie. De <b>clock cycle time</b> is de duur van één cyclus, en dat is het omgekeerde van de clock rate. Bij 2 GHz duurt een cyclus 1 / (2 · 10⁹) s = 0,5 ns. Je kan de formule daarom ook zo schrijven:</p>
      <p class="formule">CPU time = instruction count × CPI / clock rate</p>
      <h2>De formule gebruiken</h2>
      <p>Neem een programma van 1 miljard instructies en twee computers met dezelfde ISA. Computer A tikt op 4 GHz en heeft gemiddeld 2 cycli per instructie nodig. Computer B tikt op 2 GHz, maar heeft genoeg aan 0,8.</p>
      ${tabel(['', 'Cycli', 'Clock rate', 'CPU time'], [['A', 2, 4], ['B', .8, 2]].map(([n, c, f]) => [n, `1 miljard × ${komma(c)} = ${komma(c)} miljard`, `${f} GHz`, `<b>${komma(c / f, 2)} s</b>`]))}
      <p>B wint, hoewel zijn klok half zo snel tikt. Een hogere kloksnelheid volstaat dus niet. Een CPI onder 1 lijkt vreemd, maar kan als een processor meerdere instructies tegelijk uitvoert. Men gebruikt dan vaak het omgekeerde, <b>IPC</b> (instructions per clock cycle). ${NIET}</p>
      <p>Een ontwerper gebruikt de formule andersom. Stel dat een programma 10 s duurt op een computer van 2 GHz. Een nieuwe computer moet het in 6 s doen, maar heeft door zijn ontwerp 1,2 keer zoveel cycli nodig. Nu kost het programma 10 × 2 · 10⁹ = 20 · 10⁹ cycli, straks 24 · 10⁹. De clock rate moet dan 24 · 10⁹ / 6 = 4 · 10⁹ worden, of 4 GHz. De klok moet dus dubbel zo snel tikken, voor een programma dat maar ${komma(10 / 6, 2)} keer zo snel wordt.</p>
      ${extra(`<p>De clock rate ligt trouwens niet altijd vast. Een moderne processor kan tijdelijk sneller tikken, tot hij te warm wordt. Intel noemt dat <b>Turbo mode</b>, en dan reken je met de gemiddelde clock rate.</p>`)}
      <h2>CPI is een gemiddelde</h2>
      <p>Een deling kost meer cycli dan een optelling. De CPI hangt dus af van de <b>instruction mix</b>, dus van hoe vaak elke soort voorkomt. Stel dat soort X 1 cyclus kost, soort Y 2 en soort Z 3. Een compiler kan dezelfde regel C op twee manieren vertalen.</p>
      ${tabel(['', 'X', 'Y', 'Z', 'Instructies', 'Cycli', 'CPI'], [['Versie 1', 2, 1, 2], ['Versie 2', 4, 1, 1]].map(([n, x, y, z]) => { const i = x + y + z, c = x + 2 * y + 3 * z; return [n, x, y, z, i, `${x} · 1 + ${y} · 2 + ${z} · 3 = <b>${c}</b>`, `${c} / ${i} = ${komma(c / i, 2)}`]; }))}
      <p>Hieronder staan de twee versies op dezelfde klok. Elke instructie is zo breed als het aantal cycli dat ze kost.</p>
      ${klokfiguur()}
      <p>Versie 2 heeft meer instructies en is toch sneller klaar. Enkel instructies tellen is dus gevaarlijk.</p>
      <h2>De factoren hangen samen</h2>
      <p>Een processor sneller maken lijkt nu eenvoudig, want je verlaagt gewoon één van de drie factoren. Vaak stijgt er dan een andere. Met krachtigere instructies heb je er minder nodig, maar elke instructie kost dan misschien meer cycli of maakt de cyclus langer. In het slechtste geval win je niets. Deze tabel toont welke keuze welke factor beïnvloedt.</p>
      ${tabel(['Keuze', 'Beïnvloedt', 'Waarom?'], [
        ['Algoritme', 'instruction count, CPI', 'Het bepaalt hoeveel stappen er zijn. Gebruikt het veel delingen, dan stijgt de CPI.'],
        ['Programmeertaal', 'instruction count, CPI', 'Elke regel wordt vertaald naar instructies. Sommige talen, zoals Java, hebben daarvoor tragere instructies nodig.'],
        ['Compiler', 'instruction count, CPI', 'Hij kiest welke instructies er komen.'],
        ['ISA', 'instruction count, CPI, clock rate', 'Ze bepaalt welke instructies er zijn, wat ze kosten en hoe snel de klok kan tikken.']])}
      <p>Zelfs een beter algoritme met minder instructies is dus niet zeker sneller. Performance is geen getal dat je op een processor kan plakken.</p>
      ${extra(`<h2>Hoe meet je ze?</h2>
      <p>De CPU time meet je door het programma uit te voeren, en de clock rate staat in de documentatie. De instruction count krijg je van een <b>profiler</b>, een programma dat andere programma’s opmeet, of van een simulator. De meeste processoren hebben ook eigen tellers, de <b>hardware counters</b>. Het aantal instructies hangt af van de ISA, maar niet van de implementatie. De CPI bereken je dan uit de andere drie. Die verschilt wel per processor en per programma.</p>`)}
      <p>Stel nu dat je één stuk van een programma veel sneller maakt. Hoeveel win je dan in totaal?</p>`);
    kern(root, ['<b>CPU time = instruction count × CPI × clock cycle time</b>, of gedeeld door de clock rate.', '<b>CPI</b> is een gemiddelde en hangt af van het programma én van de processor.', 'Verbeter je één factor, dan verslechtert er vaak een andere. Enkel de <b>tijd</b> is een betrouwbare maat.']);
  },
});

deel(1, 'amdahl', 'De wet van Amdahl en valkuilen', {
  lead: 'Als je één deel van een programma 100 keer zo snel maakt, wordt het hele programma soms niet eens dubbel zo snel. De wet van Amdahl zegt hoeveel je wel wint.',
  bron: 'Aanvulling uit het boek §1.11',
  nietles: 'Dit onderdeel staat enkel in het boek.',
  bouw(root) {
    tekst(root, `<p>Stel dat je een uur met de trein reist en daarna een uur te voet gaat. Rijdt de trein honderd keer zo snel, dan win je bijna een uur. Toch ben je nog altijd meer dan een uur onderweg, want je wandelt even lang als vroeger. Bij programma’s is het net zo. Enkel het deel dat je verbetert, wordt korter. Dat is de <b>wet van Amdahl</b>:</p>
      <p class="formule">nieuwe tijd = tijd van het verbeterde deel / verbetering + tijd van de rest</p>
      <p>Neem een programma van 100 s, waarvan 80 s naar vermenigvuldigen gaat. Wat gebeurt er als je het vermenigvuldigen altijd sneller maakt?</p>
      ${tabel(['Vermenigvuldigen', 'Nieuwe tijd', 'Programma'], [2, 4, 10, 100].map(n => [`${n} keer zo snel`, `80 / ${n} + 20 = ${komma(80 / n + 20, 1)} s`, `${komma(100 / (80 / n + 20), 2)} keer zo snel`]))}
      <p>Teken je de seconden als balken, dan zie je waar de grens zit.</p>
      ${amdahlfiguur()}
      <p>Vijf keer zo snel lukt nooit. Dan zou het programma nog 20 s mogen duren, en die 20 s gaan al naar de rest. Je ziet ook dat elke extra inspanning minder oplevert. Dat heet de wet van de afnemende meeropbrengst.</p>
      <p>Meet dus eerst waar de tijd naartoe gaat, en verbeter wat het meest kost. Dat principe heet <b>make the common case fast</b>. De wet verklaart ook waarom acht cores een programma geen acht keer zo snel maken.</p>
      <h2>Valkuil: MIPS</h2>
      <p>Verkopers gebruiken graag één getal, en <b>MIPS</b> is zo’n getal. Het is het aantal miljoen instructies per seconde.</p>
      <p class="formule">MIPS = instruction count / (execution time × 10⁶) = clock rate / (CPI × 10⁶)</p>
      <p>In de tweede vorm is de instruction count verdwenen. MIPS gebruikt dus maar twee van de drie factoren. Waarom dat fout loopt, zie je bij hetzelfde programma op twee computers van 4 GHz.</p>
      ${tabel(['', 'Instructies', 'CPI', 'Tijd', 'MIPS'], [['A', 10, 1], ['B', 8, 1.1]].map(([n, i, c]) => [n, `${i} miljard`, komma(c, 1), `${komma(i * c / 4, 2)} s`, komma(4000 / c, 0)]))}
      <p>A heeft de meeste MIPS, maar B is eerder klaar. MIPS heeft drie problemen. Het zegt niet hoeveel werk één instructie doet, zodat je computers met een andere ISA er niet mee kan vergelijken. Het verschilt per programma, zelfs op één computer. En het kan stijgen terwijl je programma trager wordt.</p>
      <h2>Valkuilen over energie</h2>
      <p>Je zou denken dat een computer die weinig doet ook weinig verbruikt. Dat klopt niet. De zuinigste server in een test van 2020 verbruikte bij 10% werk nog 33% van zijn maximale vermogen. Dat weegt door, want de servers van Google zijn meestal maar voor 10 tot 50% bezet. Het ideaal is <b>energy-proportional computing</b>, waarbij 10% werk ook maar 10% van het vermogen vraagt.</p>
      <p>Denk ook niet dat snel en zuinig niets met elkaar te maken hebben. Zolang een programma loopt, verbruikt de hele computer energie. Is het vlugger klaar, dan bespaar je dus vaak energie, zelfs als het stuk dat je versnelde zelf iets meer verbruikt.</p>
      <p><i>Make the common case fast</i> is een van de grote ideeën achter elke computer. Welke zijn de andere?</p>`);
    kern(root, ['<b>Wet van Amdahl</b>: nieuwe tijd = verbeterd deel / n + de rest. De rest begrenst je winst.', '<b>Make the common case fast</b>: verbeter wat het meeste tijd kost.', '<b>MIPS</b> is geen goede maat. Gebruik de tijd.']);
  },
});

deel(1, 'ideeen', 'Grote ideeën en wat er volgt', {
  lead: 'Deze module eindigt met een vooruitblik. Je ziet met welke ideeën men een computer snel en betrouwbaar maakt, en waar in de cursus je ze terugvindt.',
  bron: 'Opname 01 Les 1, 1:02:26–1:03:55 · slides 1, p. 30 en 31 · boek §1.2 en §1.12',
  bouw(root) {
    tekst(root, `${extra(`<p>Computerontwerpers gebruiken al zestig jaar dezelfde handvol ideeën. Het boek noemt er zeven. Drie ervan ken je al: <i>abstraction</i> uit de lagen, <i>make the common case fast</i> van de wet van Amdahl, en <i>parallelism</i> van multi-core. Bij elk idee hoort een voorbeeld uit het dagelijkse leven.</p>
      ${tabel(['Idee', 'Wat betekent het?', 'Vergelijk'], [
        ['<b>Abstraction</b>', 'Verberg details, zodat een ontwerp te begrijpen blijft.', 'een metroplan'],
        ['<b>Make the common case fast</b>', 'Versnel wat vaak gebeurt.', 'zout vooraan in de kast'],
        ['<b>Parallelism</b>', 'Doe meerdere dingen tegelijk.', 'vier kassa’s in een winkel'],
        ['<b>Pipelining</b>', 'Begin aan het volgende werk terwijl het vorige nog bezig is.', 'een lopende band'],
        ['<b>Prediction</b>', 'Gok wat er komt en werk alvast verder.', 'een paraplu meenemen bij wolken'],
        ['<b>Hierarchy of memories</b>', 'Houd wat je nu gebruikt in een klein en snel geheugen, de rest in een groot en goedkoop.', 'boeken op je bureau, de rest in de bibliotheek'],
        ['<b>Dependability via redundancy</b>', 'Voorzie een extra onderdeel dat kan overnemen.', 'een reservewiel']])}
      <p>Gokken loont enkel als je meestal juist zit en een foute gok makkelijk te herstellen is. De hierarchy of memories lost het probleem op dat geheugen niet tegelijk snel, groot en goedkoop kan zijn. Van de cache, DRAM en flash heb je dat al gezien.</p>
      <p>Vroeger stond ook de wet van Moore in het lijstje. Omdat die vertraagt, is ze eruit verdwenen.</p>`)}
      <h2>Wat er nog komt</h2>
      <p>Je kent nu de drie lagen van de cursus: C, RISC-V en SystemVerilog. De volgende modules vullen ze in, tonen hoe je van de ene laag naar de andere gaat en maken die overgangen daarna sneller.</p>
      ${tabel(['Module', 'Vraag', 'Ideeën'], [
        ['<a href="#m2-bits">2 · Instruction Set Architectures</a>', 'Hoe stel je data voor in bits, en hoe programmeer je in RISC-V?', 'abstraction'],
        ['<a href="#m3-toolchain">3 · System software</a>', 'Hoe wordt C een lopend programma?', 'abstraction'],
        ['<a href="#m4-poorten">4 · Synchronous digital hardware</a>', 'Hoe bouw je iets dat rekent en onthoudt?', 'abstraction'],
        ['<a href="#m5-onderdelen">5 · Processor implementation</a>', 'Hoe voert een schakeling instructies uit, en hoe gaat dat sneller?', 'pipelining, parallelism, prediction'],
        ['<a href="#m6-locality">6 · The memory hierarchy</a>', 'Hoe vermijd je dat de processor op het geheugen wacht?', 'hierarchy of memories, common case']])}
      <p>Latere vakken bouwen hierop verder met besturingssystemen en netwerken. We beginnen in het midden van de stapel, bij de taal die de processor zelf begrijpt.</p>`);
    kern(root, ['<b>Abstraction</b> houdt een ontwerp begrijpelijk.', '<b>Make the common case fast</b>, <b>parallelism</b>, <b>pipelining</b> en <b>prediction</b> maken een computer sneller.', '<b>Hierarchy of memories</b>: klein en snel voor wat je nu gebruikt, groot en goedkoop voor de rest.', `<b>Dependability via redundancy</b>: een extra onderdeel neemt over als er iets stukgaat. ${NIET}`]);
  },
});
