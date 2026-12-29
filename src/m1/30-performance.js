/* Module 1 · performance */
deel(1, 'performance', 'Wat is snel?', {
  lead: 'Welk vliegtuig is het <b>snelst</b>: de Concorde of de Airbus A380? Het hangt ervan af wat je wil.',
  bron: 'Les 1 · slides 1 · boek §1.6',
  bouw(root) {
    tekst(root, `${tabel(['Vliegtuig', 'Passagiers', 'Snelheid (mijl per uur)', 'Passagiers × snelheid'], [['Concorde', 132, 1350, 132 * 1350], ['Airbus A380', 853, 587, 853 * 587]].map(r => [`<b>${r[0]}</b>`, r[1], r[2], duizend(`${r[3]}`)]))}
      <p>De Concorde vliegt meer dan twee keer zo snel. De Airbus neemt meer dan zes keer zoveel mensen mee.</p>`);
    const d = demo(root, 'Brussel – New York', '<p>Je hebt één vliegtuig dat heen en weer vliegt tot iedereen er is. Voorspel eerst: vanaf hoeveel passagiers wint de Airbus?</p>');
    wissel(d, 'Aantal passagiers', [1, 100, 300, 1000, 10000].map(n => [n, duizend(`${n}`)]), 1, (u, n) => {
      const T = (cap, v) => { const r = Math.ceil(n / cap); return [r, (2 * r - 1) * 3700 / v]; }, c = T(132, 1350), a = T(853, 587), m = Math.max(c[1], a[1]);
      u.innerHTML = `${kansbalken([['Concorde', c[1] / m, `${komma(c[1], 1)} uur`, c[1] < a[1] ? 'goed' : ''], ['Airbus', a[1] / m, `${komma(a[1], 1)} uur`, a[1] < c[1] ? 'goed' : '']])}<p style="margin-top:12px">Concorde: ${aantal(c[0], 'keer', 'keer')} heen. Airbus: ${aantal(a[0], 'keer', 'keer')} heen. <b>${c[1] < a[1] ? 'De Concorde wint.' : 'De Airbus wint.'}</b></p>`;
    });
    tekst(root, `<p class="zacht">Vereenvoudigd: 3700 mijl per vlucht, zonder tijd om in en uit te stappen.</p>
      <h2>Twee maten voor computers</h2>
      <p>Bij computers is het net zo. Er bestaat niet één getal voor “snel”.</p>
      ${kader('Execution time (response time, elapsed time, wall clock time)', '<p>De totale tijd tussen de start en het einde van één taak. Alles telt mee: rekenen, wachten op input en output, en het werk van het operating system.</p>')}
      ${kader('Throughput (bandwidth)', '<p>Het aantal taken dat klaar is per tijdseenheid.</p>')}
      <p>Sorteer je één lijst op je laptop, dan telt de execution time. Een webserver krijgt duizenden kleine aanvragen per seconde. Of één aanvraag 1 of 2 milliseconden duurt, merkt niemand. Daar telt de throughput.</p>`);
    const e = demo(root, 'Twee webservers', '<p>Server A heeft één snelle processor: 1 ms per aanvraag. Server B heeft tien tragere processoren: 2 ms per aanvraag, maar tien tegelijk.</p>');
    regelaars(e, [['n', 'Aantal aanvragen', 1, 30, 1, 20]], ({ n }) => {
      const w = $('[data-u]', e) || add(e, '<div data-u style="margin-top:12px"></div>'), X = t => 60 + t * 18, B = Math.ceil(n / 10) * 2, blok = (t, l, y, i, k) => `<rect x="${X(t)}" y="${y}" width="${l * 18 - 1.5}" height="12" class="${k}"/>`;
      w.innerHTML = `<div class="schuif"><svg class="beeld cores" style="max-width:680px;--min:600px" viewBox="0 0 640 205" role="img" aria-label="A is klaar na ${n} ms, B na ${B} ms"><text class="kop" x="0" y="20">A</text>${Array.from({ length: n }, (_, i) => blok(i, 1, 14, i, '')).join('')}<text class="as" x="${X(n) + 5}" y="21" style="text-anchor:start">${n} ms</text><text class="kop" x="0" y="117">B</text>${Array.from({ length: 10 }, (_, p) => `<path class="hulp" d="M60 ${50 + p * 15}H610"/>`).join('')}${Array.from({ length: n }, (_, i) => blok(Math.floor(i / 10) * 2, 2, 44 + (i % 10) * 15, i, 'b')).join('')}<text class="as" x="${X(B) + 5}" y="51" style="text-anchor:start">${B} ms</text></svg></div>${tabel(['', 'Execution time van één aanvraag', `Alle ${n} klaar na`, 'Hoogste throughput'], [['<b>A</b>', '1 ms', `${n} ms`, '1 per ms'], ['<b>B</b>', '2 ms', `${B} ms`, '10 per 2 ms = 5 per ms']])}`;
    }, 0);
    tekst(root, `<p>A heeft de kortste execution time. B heeft de hoogste throughput. Bij één aanvraag wint A, bij veel aanvragen wint B.</p>
      <h2>Hoeveel sneller?</h2>
      <p>Performance is het omgekeerde van tijd: minder tijd betekent meer performance.</p>
      <p class="formule">performance = 1 / execution time</p>
      <p>“A is n keer zo snel als B” betekent: B heeft n keer zoveel tijd nodig. Je deelt dus de <b>langste</b> tijd door de <b>kortste</b>.</p>`);
    uitgewerkt(root, 'Vergelijk twee computers', 'Computer A doet over een programma 10 s, computer B 15 s. Hoeveel keer zo snel is A?', ['A heeft minder tijd nodig, dus A is de snelste.', 'Deel de tijd van B door de tijd van A: 15 / 10 = 1,5.', 'A is 1,5 keer zo snel als B.']);
    tekst(root, `<h2>Welke tijd is van de processor?</h2>
      <p>In de execution time zit ook wachten. Wil je enkel de processor beoordelen, dan neem je de <b>CPU time</b>. Voorbeeld van een programma dat 10 s duurt:</p>
      <div class="tijdstrook" role="img" aria-label="6 seconden user CPU time, 1 seconde system CPU time, 3 seconden wachten"><span class="u" style="flex:6">6 s</span><span class="s" style="flex:1">1 s</span><span class="w" style="flex:3">3 s</span></div>
      <ul class="sleutels"><li class="u"><b>User CPU time</b>: de processor rekent aan het programma zelf.</li><li class="s"><b>System CPU time</b>: het operating system werkt voor dit programma.</li><li class="w"><b>Wachten</b>: op een schijf, het netwerk, of een ander programma.</li></ul>
      ${kader('CPU execution time (CPU time)', '<p>De tijd die de processor echt aan een taak rekent: user CPU time plus system CPU time. Wachten telt niet mee.</p>')}
      <p>Hier is de execution time 10 s en de CPU time 7 s. In dit hoofdstuk betekent <b>CPU performance</b> de user CPU time. Het boek noemt de totale tijd op een computer die verder niets doet <b>system performance</b>.</p>
      <h2>Waar zit de bottleneck?</h2>
      <p>De <b>bottleneck</b> is het deel dat je programma het meest vertraagt. Meet eerst, en zoek dan op de juiste plaats:</p>
      ${tabel(['Onderdeel', 'Bepaalt'], [['<b>Algoritme</b>', 'hoeveel stappen en hoeveel input en output er nodig zijn'], ['<b>Programmeertaal, compiler en ISA</b>', 'hoeveel instructies elke stap wordt'], ['<b>Processor en geheugen</b>', 'hoe snel die instructies uitgevoerd worden'], ['<b>I/O-systeem en operating system</b>', 'hoe snel input en output verlopen']])}`);
    vragen(root, 'Denk na', [['Een app op je telefoon wordt vooral vertraagd door het netwerk naar de cloud. Je voegt een tweede netwerkkanaal toe. Wat verbetert er?', '<p>Throughput én response time. Er kan meer tegelijk door, en je moet minder lang wachten tot een kanaal vrij is.</p>'], ['Je steekt extra geheugen in de computer van die app. Wat verbetert er?', '<p>Geen van beide. Het netwerk is de bottleneck, niet het geheugen.</p>'], ['Computer C is 4 keer zo snel als B. B doet er 28 s over. Hoelang doet C erover?', '<p>28 / 4 = 7 s.</p>']]);
    quiz(root, 'Even controleren', [
      { v: 'Je vervangt de processor door een snellere. Wat verbetert er?', juist: 2, uitleg: 'Elke taak is sneller klaar, dus er raken ook meer taken klaar per seconde.', opties: [['Enkel de execution time', 'Er raken ook meer taken klaar.'], ['Enkel de throughput', 'Elke taak wordt ook zelf sneller.'], ['Allebei']] },
      { v: 'Je vervangt één processor door vier gelijke processoren, die elk een andere taak uitvoeren. Wat verbetert er zeker?', juist: 1, uitleg: 'Er raken meer taken klaar per seconde. Eén taak loopt nog altijd op één processor. Stonden taken in een rij te wachten, dan daalt ook hun wachttijd.', opties: [['De CPU time van één taak', 'Eén taak loopt nog altijd op één processor.'], ['De throughput'], ['De clock rate', 'De processoren zijn gelijk.']] },
    ]);
    kern(root, ['<b>Execution time</b>: hoelang duurt één taak? <b>Throughput</b>: hoeveel taken per tijdseenheid?', '<b>CPU time</b>: enkel de tijd dat de processor rekent, zonder wachten.', 'A is n keer zo snel als B als tijd<sub>B</sub> / tijd<sub>A</sub> = n.']);
  },
});

deel(1, 'cputime', 'Waar komt CPU time vandaan?', {
  lead: 'Een processor van 4 GHz kan trager zijn dan een van 2 GHz. <b>Hoe kan dat?</b>',
  bron: 'Les 1 · slides 1 · boek §1.6',
  bouw(root) {
    tekst(root, `<p>Een programma is een lijst instructies. De processor voert ze uit op het ritme van een <b>klok</b>. De tijd tussen twee tikken heet een <b>clock cycle</b>. Je ziet ook de namen tick, cycle en clock period. Je stelt dus drie vragen:</p>
      <ol><li>Hoeveel instructies voer je uit?</li><li>Hoeveel clock cycles kost een instructie?</li><li>Hoelang duurt één clock cycle?</li></ol>`);
    const d = demo(root, 'Bouw de tijd op', '<p>Elk blokje is één clock cycle. Elke kleur is één instructie. Verander telkens één schuif.</p>');
    regelaars(d, [['i', 'Instructies', 1, 8, 1, 4], ['c', 'Cycli per instructie', 1, 4, 1, 2], ['t', 'Duur van een cyclus (ns)', 1, 4, 1, 2]], ({ i, c, t }) => { const w = $('[data-u]', d) || add(d, '<div data-u style="margin-top:12px"></div>'), S = 620 / 128; w.innerHTML = `<svg class="beeld cores" style="max-width:720px" viewBox="0 0 640 62" role="img" aria-label="${i * c * t} nanoseconden">${Array.from({ length: i * c }, (_, k) => `<rect class="${Math.floor(k / c) % 2 ? 'b' : ''}" x="${5 + k * t * S}" y="6" width="${t * S - 2}" height="26"/>`).join('')}<path class="eind" d="M${5 + i * c * t * S} 2V40"/><text class="as" x="${Math.min(610, Math.max(20, 5 + i * c * t * S))}" y="52">${i * c * t} ns</text></svg><p style="margin-top:4px">${aantal(i, 'instructie', 'instructies')} × ${c} cycli × ${t} ns = <b>${i * c * t} ns</b></p>`; }, 0);
    tekst(root, `<p>Dat is meteen de belangrijkste formule van deze module:</p>
      <p class="formule"><b>CPU time = instruction count × CPI × clock cycle time</b></p>
      ${tabel(['Factor', 'Betekenis', 'Eenheid'], [['<b>Instruction count</b>', 'Hoeveel instructies worden <b>uitgevoerd</b>. Een instructie in een lus die 100 keer loopt, telt 100 keer.', 'instructies per programma'], ['<b>CPI</b>', 'Clock cycles per instruction: het <b>gemiddelde</b> aantal cycli per instructie.', 'cycli per instructie'], ['<b>Clock cycle time</b>', 'Hoelang één cyclus duurt.', 'seconden per cyclus']])}
      <p>Controleer met de eenheden: instructies en cycli vallen weg, en je houdt seconden per programma over.</p>
      <h2>Cycle time of clock rate?</h2>
      <p>Op een doos staat niet de cycle time maar de <b>clock rate</b>: het aantal cycli per seconde. Dat is het omgekeerde. Bij 2 GHz duurt een cyclus 1 / (2·10⁹) s = 0,5 ns. Delen door de clock rate is dus hetzelfde als vermenigvuldigen met de cycle time:</p>
      <p class="formule">CPU time = instruction count × CPI / clock rate</p>`);
    uitgewerkt(root, 'Een eerste berekening', 'Een programma voert 1000 instructies uit met CPI 2 op 2 GHz. Wat is de CPU time?', ['Aantal cycli: 1000 × 2 = 2000.', 'Duur van een cyclus: 1 / 2 GHz = 0,5 ns.', 'CPU time: 2000 × 0,5 ns = 1000 ns.']);
    uitgewerkt(root, 'Een ontwerper kiest een clock rate', 'Een programma duurt 10 s op computer A van 2 GHz. Computer B moet het in 6 s doen. Door het nieuwe ontwerp heeft B wel 1,2 keer zoveel cycli nodig. Welke clock rate heeft B nodig?', ['Cycli op A: 10 s × 2·10⁹ per seconde = 20·10⁹.', 'Cycli op B: 1,2 × 20·10⁹ = 24·10⁹.', 'Clock rate van B: 24·10⁹ / 6 s = 4·10⁹ per seconde = 4 GHz.', 'De klok moet dus 2 keer zo snel, voor een programma dat maar 1,67 keer sneller is.']);
    const e = demo(root, 'Vergelijk twee computers', '<p>Beide computers voeren hetzelfde programma van 1 miljard instructies uit. Computer A blijft vast op CPI 2 en 4 GHz. Probeer B van 2 GHz sneller te maken dan A.</p>');
    regelaars(e, [['cpi', 'CPI van B', .5, 4, .1, 1.2], ['ghz', 'Clock rate van B (GHz)', 1, 5, .1, 2]], v => { const A = 2 / 4, B = v.cpi / v.ghz, m = Math.max(A, B, 1), w = $('[data-u]', e) || add(e, '<div data-u style="margin-top:12px"></div>');
      w.innerHTML = `${kansbalken([['A', A / m, `${komma(A, 2)} s`], ['B', B / m, `${komma(B, 2)} s`]])}<p style="margin-top:12px">B: 10⁹ × ${komma(v.cpi, 1)} / (${komma(v.ghz, 1)}·10⁹) = ${komma(B, 2)} s. ${Math.abs(A - B) < .005 ? '<b>Even snel.</b>' : `<b>${A < B ? 'A' : 'B'} is ${komma(Math.max(A, B) / Math.min(A, B), 2)} keer zo snel.</b>`}</p>`; }, 1);
    tekst(root, `<p>Hier is het antwoord op de vraag bovenaan. Met een CPI onder 1 wint B van A, hoewel zijn klok half zo snel tikt. Een CPI onder 1 kan als een processor meerdere instructies tegelijk uitvoert. Men gebruikt dan vaak het omgekeerde: <b>IPC</b>, instructions per clock cycle. Een IPC van 2 is een CPI van 0,5.</p>
      <p>De clock rate ligt vandaag niet helemaal vast. Een processor kan even sneller tikken tot hij te warm wordt. Intel noemt dat <b>Turbo mode</b>. Reken dan met de gemiddelde clock rate.</p>
      <h2>CPI is een gemiddelde</h2>
      <p>Niet elke soort instructie duurt even lang. Een deling kost bijvoorbeeld meer cycli dan een optelling. De CPI hangt dus af van de <b>instruction mix</b>: hoe vaak elke soort instructie voorkomt.</p>
      <p class="formule">aantal cycli = som over alle soorten van (CPI van de soort × aantal van de soort)</p>
      <p>Stel: soort X kost 1 cyclus, Y kost 2 en Z kost 3. Een compiler kan voor dezelfde C-regel kiezen uit twee versies:</p>
      ${tabel(['', 'X', 'Y', 'Z', 'Instructies', 'Cycli', 'CPI'], [['<b>Versie 1</b>', 2, 1, 2], ['<b>Versie 2</b>', 4, 1, 1]].map(([n, x, y, z]) => { const i = x + y + z, c = x + 2 * y + 3 * z; return [n, x, y, z, i, `${x}·1 + ${y}·2 + ${z}·3 = <b>${c}</b>`, `${c} / ${i} = ${komma(c / i, 2)}`]; }))}
      <p>Versie 2 voert <b>meer</b> instructies uit en is toch <b>sneller</b>: 9 cycli tegen 10. Enkel het aantal instructies vergelijken is dus gevaarlijk.</p>
      <h2>Hoe meet je de factoren?</h2>
      ${tabel(['Factor', 'Hoe kom je eraan?'], [['<b>CPU time</b>', 'Voer het programma uit en meet de tijd.'], ['<b>Clock cycle time</b>', 'Staat in de documentatie van de processor.'], ['<b>Instruction count</b>', 'Gebruik een profiler, een simulator, of de <b>hardware counters</b>: tellers in de processor zelf. Dit aantal hangt af van de ISA, niet van de microarchitecture.'], ['<b>CPI</b>', 'Reken ze uit als je de andere drie kent. Ze hangt af van de processor, het geheugen en de instruction mix.']])}
      <h2>Wie beïnvloedt welke factor?</h2>
      ${tabel(['Keuze', 'Instruction count', 'CPI', 'Clock rate', 'Waarom?'], [
        ['<b>Algoritme</b>', 'ja', 'soms', '–', 'Een beter algoritme doet minder stappen. Gebruikt het veel delingen, dan stijgt de CPI.'],
        ['<b>Programmeertaal</b>', 'ja', 'ja', '–', 'Elke regel wordt vertaald naar instructies. Sommige talen hebben daarvoor tragere instructies nodig.'],
        ['<b>Compiler</b>', 'ja', 'ja', '–', 'Hij kiest welke instructies er komen.'],
        ['<b>ISA</b>', 'ja', 'ja', 'ja', 'Ze bepaalt welke instructies er zijn, en hoe eenvoudig de hardware kan zijn.']])}
      <p>De factoren trekken vaak aan elkaar. Krachtige instructies verlagen de instruction count, maar kosten meer cycli of een langere cyclus. Dan win je misschien niets.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Een compiler maakt een programma met half zoveel instructies, maar de CPI stijgt van 1 naar 1,5. De klok blijft gelijk. Wat gebeurt er met de CPU time?', juist: 1, uitleg: '0,5 × 1,5 = 0,75. De CPU time daalt met een kwart.', opties: [['Ze wordt 1,5 keer groter', 'Je vergat dat er minder instructies zijn.'], ['Ze wordt 0,75 keer zo groot'], ['Ze halveert', 'Je vergat de hogere CPI.']] },
      { v: 'Een programma duurt 15 s. Een nieuwe compiler heeft maar 0,6 keer zoveel instructies nodig, maar de CPI wordt 1,1 keer zo groot. Hoelang duurt het nu?', juist: 1, uitleg: '15 × 0,6 × 1,1 = 9,9 s.', opties: [['8,2 s', 'Je deelde door 1,1. Een hogere CPI maakt het programma trager.'], ['9,9 s'], ['27,5 s', 'Je deelde door 0,6. Minder instructies maken het programma sneller.']] },
      { v: 'Twee processoren hebben dezelfde ISA en voeren hetzelfde gecompileerde programma uit. Welke factor is zeker gelijk?', juist: 0, uitleg: 'Dezelfde instructies worden uitgevoerd. CPI en clock rate hangen af van de microarchitecture.', opties: [['Instruction count'], ['CPI', 'Die hangt af van hoe de processor gebouwd is.'], ['Clock rate', 'Die verschilt per processor.']] },
    ]);
    kern(root, ['<b>CPU time = instruction count × CPI × clock cycle time</b>, of gedeeld door de clock rate.', '<b>CPI</b> is een gemiddelde en hangt af van het programma én van de processor.', 'Eén factor alleen zegt niets. Enkel <b>tijd</b> is een betrouwbare maat voor performance.']);
  },
});

deel(1, 'amdahl', 'De wet van Amdahl en valkuilen', {
  lead: 'Je maakt één deel van een programma 100 keer sneller. Waarom wordt het geheel dan misschien <b>niet eens dubbel zo snel</b>?',
  bron: 'Aanvulling uit het boek §1.11',
  bouw(root) {
    tekst(root, `<p>Je reist naar zee: 1 uur met de trein en 1 uur te voet. Een trein die 100 keer sneller rijdt, bespaart je bijna een uur. Je bent toch nog altijd meer dan een uur onderweg, want je wandelt even lang.</p>
      <p>Bij programma’s geldt hetzelfde. Enkel het deel dat je verbetert, wordt korter.</p>
      ${kader('Amdahl’s Law', '<p>nieuwe tijd = tijd van het verbeterde deel / verbetering + tijd van de rest</p>')}
      <p>De winst wordt dus begrensd door hoeveel je het verbeterde deel gebruikt. Elke extra verbetering levert minder op. In het dagelijkse leven heet dat de <b>wet van de afnemende meeropbrengst</b>.</p>`);
    const d = demo(root, 'Hoeveel win je?', '<p>Het programma duurt eerst 100 s. Blauw is het deel dat je verbetert, oranje is de rest. Zet de tweede schuif zo ver je kan.</p>');
    regelaars(d, [['f', 'Deel dat verbetert (%)', 0, 100, 5, 80], ['n', 'Hoeveel keer sneller', 1, 100, 1, 4]], v => {
      const t = v.f / v.n + 100 - v.f, w = $('[data-u]', d) || add(d, '<div data-u style="margin-top:12px"></div>'), r = (y, f, rest, naam) => `<text class="as" x="50" y="${y + 13}" style="text-anchor:end">${naam}</text><rect x="60" y="${y}" width="${f * 5}" height="26"/><rect class="vast" x="${60 + f * 5}" y="${y}" width="${rest * 5}" height="26"/>`;
      w.innerHTML = `<svg class="beeld cores" style="max-width:640px" viewBox="0 0 570 76" role="img" aria-label="Van 100 naar ${komma(t, 1)} seconden">${r(4, v.f, 100 - v.f, 'Eerst')}${r(42, v.f / v.n, 100 - v.f, 'Nu')}</svg><p style="margin-top:8px">${v.f} / ${v.n} + ${100 - v.f} = ${komma(t, 1)} s. Het programma is <b>${komma(100 / t, 2)} keer</b> zo snel. ${v.f < 100 ? `Meer dan 100 / ${100 - v.f} = ${komma(100 / (100 - v.f), 2)} keer kan nooit.` : 'Alles verbetert, dus de winst is volledig.'}</p>`;
    }, 0);
    uitgewerkt(root, 'Een onmogelijke vraag', 'Een programma duurt 100 s, waarvan 80 s vermenigvuldigen. Hoeveel sneller moet vermenigvuldigen worden om het hele programma 5 keer zo snel te maken?', ['5 keer zo snel betekent 100 / 5 = 20 s.', 'Volgens Amdahl: 20 = 80 / n + 20.', 'Dan moet 80 / n gelijk zijn aan 0. Dat kan niet, hoe groot n ook is.', 'Het lukt dus nooit met enkel vermenigvuldigen.']);
    tekst(root, `<p>De les: meet eerst waar de tijd naartoe gaat, en verbeter wat het <b>meest</b> kost. Dat heet <b>make the common case fast</b>.</p>
      <h2>Valkuil: MIPS als maat</h2>
      <p><b>MIPS</b> is het aantal miljoen instructies per seconde. Een hoger getal lijkt beter.</p>
      <p class="formule">MIPS = instruction count / (execution time × 10⁶) = clock rate / (CPI × 10⁶)</p>
      <p>In de laatste vorm is de instruction count verdwenen. MIPS gebruikt dus maar twee van de drie factoren. Bekijk hetzelfde programma op twee computers van 4 GHz:</p>
      ${tabel(['', 'Instructies', 'CPI', 'Tijd', 'MIPS'], [['<b>A</b>', 10, 1], ['<b>B</b>', 8, 1.1]].map(([n, i, c]) => { const t = i * c / 4; return [n, `${i} miljard`, komma(c, 1), `${i}·10⁹ × ${komma(c, 1)} / 4·10⁹ = <b>${komma(t, 2)} s</b>`, `<b>${duizend(komma(4000 / c, 0))}</b>`]; }))}
      <p>A heeft meer MIPS, maar B is sneller klaar. Er zijn drie problemen met MIPS:</p>
      <ul><li>Het zegt niet hoeveel werk één instructie doet. Computers met een andere ISA kan je er dus niet mee vergelijken.</li><li>Het verschilt per programma, zelfs op één computer.</li><li>Het kan stijgen terwijl het programma trager wordt.</li></ul>
      <h2>Twee misverstanden over energie</h2>
      <ul><li><b>“Een computer die weinig doet, verbruikt weinig.”</b> Zelfs een heel zuinige server verbruikte in 2020 bij 10 % werk nog 33 % van zijn maximale vermogen. Servers in datacenters van Google zijn meestal maar voor 10 tot 50 % bezet, dus dat telt. Het ideaal is <b>energy-proportional computing</b>: 10 % werk voor 10 % vermogen.</li>
      <li><b>“Snelheid en energie hebben niets met elkaar te maken.”</b> Is een programma vlugger klaar, dan kan de hele computer vlugger rusten. Sneller is dus vaak ook zuiniger.</li></ul>`);
    quiz(root, 'Even controleren', [
      { v: 'De helft van een programma wordt 10 keer sneller. Hoeveel keer zo snel is het geheel?', juist: 0, uitleg: '50 / 10 + 50 = 55 s in plaats van 100 s. 100 / 55 ≈ 1,82.', opties: [['1,82 keer'], ['5 keer', 'De andere helft wordt niet sneller.'], ['10 keer', 'Dat geldt enkel voor het verbeterde deel.']] },
      { v: 'Een programma besteedt 70 % aan deel X en 10 % aan deel Y. Wat levert het meest op?', juist: 0, uitleg: 'X dubbel zo snel: 35 + 30 = 65 s. Y 100 keer zo snel: 0,1 + 90 = 90,1 s.', opties: [['X dubbel zo snel maken'], ['Y 100 keer zo snel maken', 'Y kost maar 10 s, dus je wint nooit meer dan 10 s.'], ['Dat maakt niet uit', 'Reken het na met de wet van Amdahl.']] },
    ]);
    kern(root, ['<b>Amdahl’s Law</b>: nieuwe tijd = verbeterd deel / n + de rest. De rest begrenst je winst.', '<b>Make the common case fast</b>: verbeter wat het meeste tijd kost.', '<b>MIPS</b> is geen goede maat. Gebruik de tijd.']);
  },
});

deel(1, 'ideeen', 'Zeven grote ideeën', {
  lead: 'Welke <b>trucs</b> maken een computer snel en betrouwbaar? Er zijn er zeven, en je ziet ze in elke module terug.',
  bron: 'Aanvulling uit het boek §1.2',
  bouw(root) {
    const I = [['Abstraction', 'een metroplan', 'Laat details weg, zodat een ingewikkeld systeem te begrijpen blijft.', 'alle modules'], ['Make the common case fast', 'zout staat vooraan in de kast', 'Versnel wat vaak gebeurt, niet wat zelden gebeurt.', 'de wet van Amdahl'], ['Parallelism', 'vier kassa’s in plaats van één', 'Doe meerdere dingen tegelijk.', 'multi-core, module 5'], ['Pipelining', 'een lopende band', 'Begin aan het volgende werk terwijl het vorige nog bezig is.', 'module 5'], ['Prediction', 'je pakt al een paraplu, want er zijn wolken', 'Gok en werk alvast verder. Dat loont als je meestal juist gokt en een fout makkelijk herstelt.', 'branch prediction in module 5'], ['Hierarchy of memories', 'boeken op je bureau, de rest in de bibliotheek', 'Houd wat je nu gebruikt in klein en snel geheugen, en de rest in groot en goedkoop geheugen.', 'module 6'], ['Dependability via redundancy', 'een reservewiel', 'Voorzie een extra onderdeel dat overneemt als er iets stukgaat.', 'opslag met meerdere schijven']];
    tekst(root, `<p>Computerontwerpers gebruiken deze ideeën al zestig jaar. Je hoeft ze nog niet in detail te begrijpen. Lees de vergelijking met het dagelijkse leven, en onthoud waar je het idee terugziet.</p>
      ${tabel(['Idee', 'Uit het dagelijkse leven', 'Wat het betekent', 'Waar je het terugziet'], I.map(r => [`<b>${r[0]}</b>`, ...r.slice(1)]))}`);
    sorteer(root, 'Welk idee zit hierachter?', ['Common case fast', 'Parallelism', 'Pipelining', 'Prediction', 'Memory hierarchy', 'Redundancy'], [
      ['Een browser laadt de volgende pagina al, voor je klikt', 3, 'Hij gokt wat je zal doen. Klopt de gok niet, dan is er weinig verloren.'],
      ['Je recentste foto’s staan op je telefoon, de rest in de cloud', 4, 'Klein en dichtbij voor wat je vaak gebruikt, groot en ver voor de rest.'],
      ['Wasmachine, droogkast en strijkijzer werken tegelijk aan drie ladingen', 2, 'Elke lading zit in een andere stap. Dat voorbeeld komt terug in module 5.'],
      ['Een vliegtuig heeft twee motoren en kan op één verder vliegen', 5, 'Het tweede onderdeel neemt over.'],
      ['Een filmbestand wordt verdeeld over acht cores', 1, 'Acht cores werken op hetzelfde moment.'],
      ['Een veelgebruikte knop staat vooraan in het menu', 0, 'Wat vaak gebeurt, gaat het vlotst.'],
    ], 'Kies een idee.');
    kern(root, I.map(r => `<b>${r[0]}</b>: ${r[2][0].toLowerCase()}${r[2].slice(1)}`));
  },
});
