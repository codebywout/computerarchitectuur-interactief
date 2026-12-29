/* Module 1 · performance */
deel(1, 'performance', 'Wat is snel?', {
  lead: 'Welk vliegtuig is het <b>snelst</b>: de Concorde of de Airbus A380? Het hangt ervan af wat je wil.',
  bron: 'Les 1 · slides 1 · boek §1.6',
  bouw(root) {
    tekst(root, `<p>Kijk naar vier vliegtuigen uit het handboek. De Concorde vloog het snelst, de Airbus neemt de meeste mensen mee en de Boeing 777 vliegt het verst.</p>
      ${tabel(['Vliegtuig', 'Passagiers', 'Bereik (mijl)', 'Snelheid (mijl per uur)', 'Passagiers × snelheid'], [['Boeing 737', 240, 3000, 564], ['Concorde', 132, 4000, 1350], ['Boeing 777-200LR', 301, 9395, 554], ['Airbus A380', 853, 8477, 587]].map(([n, p, b, s]) => [n, p, duizend(`${b}`), s, duizend(`${p * s}`)]))}
      <p>Wil je zelf zo snel mogelijk aan de overkant zijn, dan kies je de Concorde. Moet je 10 000 mensen van Brussel naar New York brengen, dan is de Airbus eerder klaar, omdat hij veel minder keer heen en weer hoeft. Bij computers is het net zo, en daarom bestaan er twee maten. De <b>execution time</b>, ook response time of wall clock time genoemd, is de totale tijd tussen de start en het einde van één taak. Alles telt daarin mee, ook het wachten. Let op met de naam response time, want in vakken over besturingssystemen betekent die soms iets anders. De <b>throughput</b> (bandwidth) is het aantal taken dat per tijdseenheid klaar raakt.</p>
      <p>Sorteer je een lijst op je laptop, dan gaat het je om de execution time. Een webserver krijgt daarentegen duizenden kleine aanvragen per seconde, en of één aanvraag 1 of 2 milliseconden duurt, merkt niemand. Daar telt de throughput. Neem een server A met één snelle processor die 1 ms per aanvraag nodig heeft, en een server B met tien tragere processoren van 2 ms per aanvraag. Welke wint, hangt af van hoeveel aanvragen er zijn.</p>`);
    const e = demo(root, 'Twee webservers');
    regelaars(e, [['n', 'Aantal aanvragen', 1, 30, 1, 20]], ({ n }) => {
      const w = $('[data-u]', e) || add(e, '<div data-u style="margin-top:12px"></div>'), X = t => 60 + t * 18, B = Math.ceil(n / 10) * 2, blok = (t, l, y, i, k) => `<rect x="${X(t)}" y="${y}" width="${l * 18 - 1.5}" height="12" class="${k}"/>`;
      w.innerHTML = `<div class="schuif"><svg class="beeld cores" style="max-width:680px;--min:600px" viewBox="0 0 640 205" role="img" aria-label="A is klaar na ${n} ms, B na ${B} ms"><text class="kop" x="0" y="20">A</text>${Array.from({ length: n }, (_, i) => blok(i, 1, 14, i, '')).join('')}<text class="as" x="${X(n) + 5}" y="21" style="text-anchor:start">${n} ms</text><text class="kop" x="0" y="117">B</text>${Array.from({ length: 10 }, (_, p) => `<path class="hulp" d="M60 ${50 + p * 15}H610"/>`).join('')}${Array.from({ length: n }, (_, i) => blok(Math.floor(i / 10) * 2, 2, 44 + (i % 10) * 15, i, 'b')).join('')}<text class="as" x="${X(B) + 5}" y="51" style="text-anchor:start">${B} ms</text></svg></div>`;
    }, 0);
    tekst(root, `<p>Voor één aanvraag is A het snelst: A heeft de kortste execution time. Maar B kan per milliseconde meer aanvragen afwerken, namelijk 5 tegen 1 voor A: B heeft de hoogste throughput.</p>
      <h2>Hoeveel sneller?</h2>
      <p>Omdat minder tijd meer prestatie betekent, definieert men performance als het omgekeerde van de tijd:</p>
      <p class="formule">performance = 1 / execution time</p>
      <p>Zegt men dat A n keer zo snel is als B, dan heeft B n keer zoveel tijd nodig. Je deelt dus de langste tijd door de kortste.</p>`);
    uitgewerkt(root, 'Vergelijk twee computers', 'Computer A doet over een programma 10 s, computer B 15 s. Hoeveel keer zo snel is A?', ['A heeft minder tijd nodig, dus A is de snelste.', 'Deel de tijd van B door de tijd van A: 15 / 10 = 1,5.', 'A is 1,5 keer zo snel als B.']);
    tekst(root, `<h2>Welke tijd is van de processor?</h2>
      <p>In de execution time zit ook wachten op een schijf, het netwerk of een ander programma. Wil je alleen de processor beoordelen, dan neem je de <b>CPU time</b>, de tijd dat de processor echt voor jouw taak aan het rekenen is. Die bestaat uit twee delen: de <b>user CPU time</b>, voor het programma zelf, en de <b>system CPU time</b>, de tijd dat het operating system iets doet voor jouw programma. Een programma dat 10 s duurt, kan er bijvoorbeeld zo uitzien:</p>
      <div class="tijdstrook" role="img" aria-label="6 seconden user CPU time, 1 seconde system CPU time, 3 seconden wachten"><span class="u" style="flex:6">6 s</span><span class="s" style="flex:1">1 s</span><span class="w" style="flex:3">3 s</span></div>
      <ul class="sleutels"><li class="u">user CPU time</li><li class="s">system CPU time</li><li class="w">wachten</li></ul>
      <p>De execution time is hier 10 s en de CPU time 7 s. Als dit hoofdstuk over <b>CPU performance</b> spreekt, bedoelt het de user CPU time. Meet je de totale tijd op een computer die verder niets doet, dan spreekt het boek van <b>system performance</b>.</p>
      <p>Wil je iets versnellen, zoek dan eerst het onderdeel dat het meest vertraagt, de <b>bottleneck</b>. Het algoritme bepaalt hoeveel stappen en hoeveel input en output nodig zijn. De programmeertaal, de compiler en de ISA bepalen hoeveel instructies elke stap wordt. De processor en het geheugen bepalen hoe snel die instructies gaan, en het I/O-systeem en het operating system hoe snel de input en output verlopen. Vertraagt vooral het netwerk een app op je telefoon, dan helpt extra geheugen niets. Voor de processor kan je die tijd nog verder uitsplitsen.</p>`);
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
    tekst(root, `<p>De clock rate zegt alleen hoe snel de klok tikt, niet hoeveel tikken je programma nodig heeft. De tijd tussen twee tikken heet een <b>clock cycle</b> (ook tick of clock period). Een programma is een lijst instructies, en om te weten hoelang de processor ermee bezig is, stel je drie vragen: hoeveel instructies voert hij uit, hoeveel cycli kost een instructie, en hoelang duurt een cyclus? In de figuur is elk blokje een cyclus en elke kleur een instructie.</p>`);
    const d = demo(root, 'Bouw de tijd op');
    regelaars(d, [['i', 'Instructies', 1, 8, 1, 4], ['c', 'Cycli per instructie', 1, 4, 1, 2], ['t', 'Duur van een cyclus (ns)', 1, 4, 1, 2]], ({ i, c, t }) => { const w = $('[data-u]', d) || add(d, '<div data-u style="margin-top:12px"></div>'), S = 620 / 128; w.innerHTML = `<svg class="beeld cores" style="max-width:720px" viewBox="0 0 640 62" role="img" aria-label="${i * c * t} nanoseconden">${Array.from({ length: i * c }, (_, k) => `<rect class="${Math.floor(k / c) % 2 ? 'b' : ''}" x="${5 + k * t * S}" y="6" width="${t * S - 2}" height="26"/>`).join('')}<path class="eind" d="M${5 + i * c * t * S} 2V40"/><text class="as" x="${Math.min(610, Math.max(20, 5 + i * c * t * S))}" y="52">${i * c * t} ns</text></svg><p style="margin-top:4px">${aantal(i, 'instructie', 'instructies')} × ${c} cycli × ${t} ns = <b>${i * c * t} ns</b></p>`; }, 0);
    tekst(root, `<p>Dat is meteen de belangrijkste formule van deze module:</p>
      <p class="formule"><b>CPU time = instruction count × CPI × clock cycle time</b></p>
      <p>De <b>instruction count</b> is het aantal instructies dat uitgevoerd wordt, dus een instructie in een lus die 100 keer loopt, telt 100 keer. De <b>CPI</b> (clock cycles per instruction) is het gemiddelde aantal cycli per instructie. De <b>clock cycle time</b> is de duur van één cyclus. Op een doos staat meestal het omgekeerde daarvan, de clock rate. Bij 2 GHz duurt een cyclus 1 / (2·10⁹) s = 0,5 ns, zodat je de formule ook zo kan schrijven:</p>
      <p class="formule">CPU time = instruction count × CPI / clock rate</p>`);
    uitgewerkt(root, 'Een eerste berekening', 'Een programma voert 1000 instructies uit met CPI 2 op 2 GHz. Wat is de CPU time?', ['Aantal cycli: 1000 × 2 = 2000.', 'Duur van een cyclus: 1 / 2 GHz = 0,5 ns.', 'CPU time: 2000 × 0,5 ns = 1000 ns.']);
    uitgewerkt(root, 'Een ontwerper kiest een clock rate', 'Een programma duurt 10 s op computer A van 2 GHz. Computer B moet het in 6 s doen. Door het nieuwe ontwerp heeft B wel 1,2 keer zoveel cycli nodig. Welke clock rate heeft B nodig?', ['Cycli op A: 10 s × 2·10⁹ per seconde = 20·10⁹.', 'Cycli op B: 1,2 × 20·10⁹ = 24·10⁹.', 'Clock rate van B: 24·10⁹ / 6 s = 4·10⁹ per seconde = 4 GHz.', 'De klok moet dus 2 keer zo snel, voor een programma dat maar 1,67 keer sneller is.']);
    tekst(root, `<p>Nu kan je de vraag van het begin beantwoorden. Een programma van 1 miljard instructies duurt op een computer van 4 GHz met CPI 2 een halve seconde. Op een computer van 2 GHz met CPI 0,8 duurt het 0,4 s: de computer met de tragere klok wint, omdat hij veel minder tikken nodig heeft. Een CPI onder 1 kan als een processor meerdere instructies tegelijk uitvoert, en dan spreekt men vaak van het omgekeerde, <b>IPC</b> (instructions per clock cycle). Een moderne processor kan trouwens tijdelijk sneller tikken, zolang hij niet te warm wordt. Intel noemt dat <b>Turbo mode</b>, en dan reken je met de gemiddelde clock rate.</p>
      <h2>CPI is een gemiddelde</h2>
      <p>Niet elke instructie duurt even lang, een deling kost bijvoorbeeld meer cycli dan een optelling. De CPI hangt daarom af van de <b>instruction mix</b>: hoe vaak elke soort voorkomt. Het totale aantal cycli is de som, over alle soorten, van de CPI van die soort maal het aantal instructies van die soort. Stel dat soort X 1 cyclus kost, Y 2 en Z 3, en dat een compiler voor dezelfde C-regel uit twee versies kan kiezen:</p>
      ${tabel(['', 'X', 'Y', 'Z', 'Instructies', 'Cycli', 'CPI'], [['Versie 1', 2, 1, 2], ['Versie 2', 4, 1, 1]].map(([n, x, y, z]) => { const i = x + y + z, c = x + 2 * y + 3 * z; return [n, x, y, z, i, `${x}·1 + ${y}·2 + ${z}·3 = <b>${c}</b>`, `${c} / ${i} = ${komma(c / i, 2)}`]; }))}
      <p>Versie 2 voert meer instructies uit en is toch sneller, met 9 cycli tegen 10. Alleen instructies tellen is dus gevaarlijk.</p>
      <h2>Wie beïnvloedt wat?</h2>
      <p>De CPU time meet je door het programma uit te voeren, en de clock cycle time staat in de documentatie van de processor. De instruction count krijg je met een profiler, een simulator of de <b>hardware counters</b>, tellers in de processor. Ze hangt af van de ISA en niet van de microarchitecture. De CPI bereken je daarna uit de CPU time, de instruction count en de clock cycle time. Ze hangt af van de processor, het geheugen en de instruction mix. De tabel toont welke keuze welke factor kan veranderen:</p>
      ${tabel(['Keuze', 'Instruction count', 'CPI', 'Clock rate', 'Waarom?'], [
        ['Algoritme', 'ja', 'soms', '–', 'Een beter algoritme doet minder stappen. Gebruikt het veel delingen, dan stijgt de CPI.'],
        ['Programmeertaal', 'ja', 'ja', '–', 'Elke regel wordt vertaald naar instructies. Sommige talen hebben daarvoor tragere instructies nodig.'],
        ['Compiler', 'ja', 'ja', '–', 'Hij kiest welke instructies er komen.'],
        ['ISA', 'ja', 'ja', 'ja', 'Ze bepaalt welke instructies er zijn, en hoe eenvoudig de hardware kan zijn.']])}
      <p>Verbeter je de ene factor, dan wordt een andere vaak slechter. Krachtige instructies verlagen de instruction count, maar kosten meer cycli of een langere cyclus, en dan win je misschien niets. En stel dat je één factor verbetert: hoeveel win je dan in totaal?</p>`);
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
    tekst(root, `<p>Stel dat je naar zee reist: een uur met de trein en daarna een uur te voet. Een trein die honderd keer sneller rijdt, bespaart je bijna een uur, en toch ben je nog altijd meer dan een uur onderweg, omdat je even lang wandelt. Bij programma’s is het net zo: alleen het deel dat je verbetert, wordt korter. Dat is <b>Amdahl’s Law</b>:</p>
      <p class="formule">nieuwe tijd = tijd van het verbeterde deel / verbetering + tijd van de rest</p>
      <p>Neem een programma van 100 s. Blauw is het deel dat je verbetert, oranje de rest. Zet de tweede schuif helemaal naar rechts en kijk hoeveel keer zo snel het programma dan hoogstens wordt.</p>`);
    const d = demo(root, 'Hoeveel win je?');
    regelaars(d, [['f', 'Deel dat verbetert (%)', 0, 100, 5, 80], ['n', 'Hoeveel keer sneller', 1, 100, 1, 4]], v => {
      const t = v.f / v.n + 100 - v.f, w = $('[data-u]', d) || add(d, '<div data-u style="margin-top:12px"></div>'), r = (y, f, rest, naam) => `<text class="as" x="50" y="${y + 13}" style="text-anchor:end">${naam}</text><rect x="60" y="${y}" width="${f * 5}" height="26"/><rect class="vast" x="${60 + f * 5}" y="${y}" width="${rest * 5}" height="26"/>`;
      w.innerHTML = `<svg class="beeld cores" style="max-width:640px" viewBox="0 0 570 76" role="img" aria-label="Van 100 naar ${komma(t, 1)} seconden">${r(4, v.f, 100 - v.f, 'Eerst')}${r(42, v.f / v.n, 100 - v.f, 'Nu')}</svg><p style="margin-top:8px">${v.f} / ${v.n} + ${100 - v.f} = ${komma(t, 1)} s. Het programma is <b>${komma(100 / t, 2)} keer</b> zo snel. ${v.f < 100 ? `Meer dan 100 / ${100 - v.f} = ${komma(100 / (100 - v.f), 2)} keer kan nooit.` : 'Alles verbetert, dus de winst is volledig.'}</p>`;
    }, 0);
    uitgewerkt(root, 'Een onmogelijke vraag', 'Een programma duurt 100 s, waarvan 80 s vermenigvuldigen. Hoeveel sneller moet vermenigvuldigen worden om het hele programma 5 keer zo snel te maken?', ['5 keer zo snel betekent 100 / 5 = 20 s.', 'Volgens Amdahl: 20 = 80 / n + 20.', 'Dan moet 80 / n gelijk zijn aan 0. Dat kan niet, hoe groot n ook is.', 'Het lukt dus nooit met enkel vermenigvuldigen.']);
    tekst(root, `<p>Hoe sneller je hetzelfde deel al gemaakt hebt, hoe minder een volgende verbetering nog oplevert. Dat heet de wet van de afnemende meeropbrengst. Meet daarom eerst waar de tijd naartoe gaat en verbeter wat het meest kost. Dat heet <b>make the common case fast</b>.</p>
      <h2>Een verleidelijke maat: MIPS</h2>
      <p><b>MIPS</b> is het aantal miljoen instructies per seconde, en een hoger getal lijkt beter.</p>
      <p class="formule">MIPS = instruction count / (execution time × 10⁶) = clock rate / (CPI × 10⁶)</p>
      <p>In de tweede vorm is de instruction count verdwenen: MIPS gebruikt maar twee van de drie factoren en houdt geen rekening met het aantal instructies dat nodig is. Kijk naar hetzelfde programma op twee computers van 4 GHz:</p>
      ${tabel(['', 'Instructies', 'CPI', 'Tijd', 'MIPS'], [['A', 10, 1], ['B', 8, 1.1]].map(([n, i, c]) => [n, `${i} miljard`, komma(c, 1), `${komma(i * c / 4, 2)} s`, duizend(komma(4000 / c, 0))]))}
      <p>A heeft meer MIPS, maar B is eerder klaar. MIPS zegt namelijk niet hoeveel werk een instructie doet, zodat je er computers met een andere ISA niet mee kan vergelijken. Het verschilt bovendien per programma, zelfs op één computer, en het kan stijgen terwijl het programma trager wordt.</p>
      <h2>Twee misverstanden over energie</h2>
      <p>Je zou verwachten dat een computer die weinig doet ook weinig verbruikt, maar zelfs een heel zuinige server verbruikte in 2020 bij 10 % werk nog 33 % van zijn maximale vermogen. Dat is belangrijk, want servers in de datacenters van Google zijn meestal maar voor 10 tot 50 % bezet. Het ideaal is <b>energy-proportional computing</b>, waarbij 10 % werk ook 10 % vermogen kost. Ook zijn snelheid en energie niet los van elkaar: is een programma vlugger klaar, dan kan de hele computer vlugger rusten, dus sneller is vaak ook zuiniger. Achter zulke keuzes zit een klein aantal ideeën dat telkens terugkomt.</p>`);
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
    tekst(root, `<p>Computerontwerpers gebruiken al zestig jaar dezelfde handvol ideeën. Twee daarvan ken je al. <b>Abstraction</b> is het weglaten van details zodat een ingewikkeld systeem te begrijpen blijft, zoals een metroplan, en je ziet het in alle modules. <b>Make the common case fast</b> volgt uit de wet van Amdahl: versnel wat vaak gebeurt, zoals je het zout vooraan in de kast zet.</p>
      <p>Drie andere ideeën maken een computer sneller. Met <b>parallelism</b> doe je meerdere dingen tegelijk, zoals een winkel die vier kassa’s opent, en dat zag je bij multi-core. <b>Pipelining</b> is een bijzondere vorm ervan, de lopende band: je begint aan het volgende werk terwijl het vorige nog bezig is. Bij <b>prediction</b> gok je wat er gaat komen en werk je alvast verder, zoals je een paraplu meeneemt omdat er wolken zijn. Dat is de moeite als je meestal juist gokt en een foute gok makkelijk te herstellen is. Pipelining en prediction komen in module 5 uitgebreid aan bod.</p>
      <p>De <b>hierarchy of memories</b> lost het probleem op dat geheugen niet tegelijk snel, groot en goedkoop kan zijn. Je houdt wat je nu gebruikt in een klein en snel geheugen en de rest in een groot en goedkoop geheugen, zoals boeken op je bureau en de rest in de bibliotheek. Dat is het onderwerp van module 6. Ten slotte zorgt <b>dependability via redundancy</b> ervoor dat een systeem blijft werken als er iets stukgaat, door een extra onderdeel te voorzien dat kan overnemen, zoals een reservewiel. Bij opslag gebeurt dat bijvoorbeeld met meerdere schijven. Daarmee eindigt de rondleiding, en in module 2 dalen we af naar de taal die de processor zelf begrijpt.</p>`);
    quiz(root, 'Welk idee zit hierachter?', [
      { v: 'Een browser laadt de volgende pagina al, voor je klikt.', juist: 0, uitleg: 'Hij gokt wat je zal doen. Klopt de gok niet, dan is er weinig verloren.', opties: [['Prediction'], ['Pipelining', 'Hier wordt er gegokt, niet in stappen gewerkt.'], ['Redundancy', 'Er staat niets klaar om iets stuks over te nemen.']] },
      { v: 'Je recentste foto’s staan op je telefoon, de rest in de cloud.', juist: 1, uitleg: 'Klein en dichtbij voor wat je vaak gebruikt, groot en ver voor de rest.', opties: [['Parallelism', 'Er gebeurt niets tegelijk.'], ['Hierarchy of memories'], ['Abstraction', 'Er worden geen details weggelaten.']] },
      { v: 'Een vliegtuig heeft twee motoren en kan op één verder vliegen.', juist: 2, uitleg: 'Het tweede onderdeel neemt over.', opties: [['Make the common case fast', 'Het gaat hier niet om snelheid.'], ['Parallelism', 'Ze werken wel tegelijk, maar het doel is blijven vliegen als er een uitvalt.'], ['Dependability via redundancy']] },
    ]);
    kern(root, ['<b>Abstraction</b> en <b>make the common case fast</b>.', '<b>Parallelism</b>, <b>pipelining</b> en <b>prediction</b> maken een computer sneller.', '<b>Hierarchy of memories</b>: klein en snel voor wat je nu gebruikt, groot en goedkoop voor de rest.', '<b>Dependability via redundancy</b>: een extra onderdeel neemt over als er iets stukgaat.']);
  },
});
