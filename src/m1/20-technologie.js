/* Module 1 · evolutie, chips en de power wall */
/* Grafiek met een lineaire of logaritmische as. punten: [[jaar, waarde, label]] */
function tijdlijnSvg(punten, log, aria) {
  const j = punten.map(p => p[0]), w = punten.map(p => p[1]), a = Math.floor(Math.min(...j) / 5) * 5, b = Math.ceil(Math.max(...j) / 5) * 5, lo = Math.floor(Math.log10(Math.min(...w))), hi = Math.ceil(Math.log10(Math.max(...w))), top = Math.max(...w);
  const X = t => 78 + (t - a) / (b - a) * 540, Y = v => 230 - (log ? (Math.log10(v) - lo) / (hi - lo) : v / top) * 205, macht = n => `10<tspan dy="-5" font-size="9">${n}</tspan>`, st = Math.ceil((hi - lo) / 6);
  const y = log ? Array.from({ length: Math.floor((hi - lo) / st) + 1 }, (_, k) => [10 ** (lo + k * st), macht(lo + k * st)]) : [0, .25, .5, .75, 1].map(f => [f * top, f ? `${f * 100} %` : '0']);
  return `<div class="schuif"><svg class="beeld grafiek" style="max-width:720px;--min:560px" viewBox="0 0 640 270" role="img" aria-label="${aria}">${y.map(([v, t]) => `<path class="hulp" d="M78 ${log || v ? Y(v || 1) : 230}H618"/><text class="as" x="70" y="${v ? Y(v) : 230}" style="text-anchor:end">${t}</text>`).join('')}<path class="aslijn" d="M78 20V230H618"/>${Array.from({ length: (b - a) / 10 + 1 }, (_, k) => a + k * 10).map(t => `<text class="as" x="${X(t)}" y="248">${t}</text>`).join('')}<path class="curve" d="M${punten.map(p => `${X(p[0])} ${Y(p[1])}`).join('L')}"/>${punten.map(p => `<circle class="punt" cx="${X(p[0])}" cy="${Y(p[1])}" r="4"/>`).join('')}</svg></div>`;
}
const REEKS = {
  dram: [[1977, 16], [1980, 64], [1983, 256], [1986, 1024], [1989, 4096], [1992, 16384], [1996, 65536], [1998, 131072], [2000, 262144], [2004, 524288], [2007, 2 ** 20], [2010, 2 ** 21], [2013, 2 ** 22], [2016, 2 ** 23], [2019, 2 ** 24]],
  prijs: [[1951, 1], [1964, 319], [1965, 13367], [1976, 47127], [1981, 134208], [1991, 16241889], [1996, 247021234], [2003, 11451750000], [2007, 95884051042]],
};

deel(1, 'evolutie', 'Wat blijft en wat verandert', {
  lead: 'Computers worden zo snel beter. Is wat je nu leert dan <b>nog iets waard</b> als je afstudeert?',
  bron: 'Les 1 · slides 1 · boek §1.1, §1.2 en §1.5',
  bouw(root) {
    tekst(root, `<p>Eerst het slechte nieuws: de vooruitgang is echt enorm. Voor de prijs van één optelling per seconde in 1951 kreeg je in 2007 bijna 100 miljard optellingen per seconde, inflatie meegerekend.</p>
      <h2>Exponentiële groei zien</h2>
      <p>Zulke groei teken je best op een <b>logaritmische schaal</b>. Op een gewone schaal is elke stap op de as even veel <b>erbij</b>. Op een logaritmische schaal is elke stap even veel <b>keer</b> meer, bijvoorbeeld telkens 10 keer.</p>`);
    const d = demo(root, 'Zelfde cijfers, twee schalen', '<p>Kies gegevens en wissel van schaal. Op welke schaal zie je wat er in de eerste jaren gebeurde?</p>'); let r = 'dram', s = 'lin', u;
    const toon = () => { if (!u) return; u.innerHTML = `${tijdlijnSvg(REEKS[r], s === 'log', r === 'dram' ? 'Capaciteit van een DRAM-chip van 1977 tot 2019' : 'Rekenkracht per dollar van 1951 tot 2007')}<p style="margin-top:8px">${r === 'dram' ? 'Capaciteit van één DRAM-chip, in kibibit (1024 bits).' : 'Rekenkracht per dollar, vergeleken met de eerste computer (die is 1).'} ${s === 'log' ? 'De punten liggen ongeveer op een <b>rechte</b>. Een rechte op een logaritmische schaal betekent <b>exponentiële groei</b>: in gelijke tijd komt er telkens dezelfde factor bij.' : 'De eerste tientallen jaren lijken 0. Toch groeide het ook toen: de laatste waarden zijn gewoon zoveel groter.'}</p>`; };
    keuze(d, 'Gegevens', [['dram', 'Geheugen per chip'], ['prijs', 'Rekenkracht per dollar']], 'dram', v => { r = v; toon(); }); keuze(d, 'Schaal', [['lin', 'Gewone schaal'], ['log', 'Logaritmisch']], 'lin', v => { s = v; toon(); }); u = add(d, '<div style="margin-top:12px"></div>'); toon();
    tekst(root, `<p class="zacht">Cijfers uit het boek. Bij het geheugen zijn de jaren afgelezen van de grafiek.</p>
      ${kader('Moore’s Law', '<p>De voorspelling van Gordon Moore dat het aantal transistoren op een chip elke twee jaar verdubbelt. Dat klopte ongeveer 50 jaar. Vandaag gaat het trager, dus de wet geldt niet meer precies.</p>')}
      <p>In 1965 voorspelde Moore nog een verdubbeling <b>elk</b> jaar. Tien jaar later maakte hij er twee jaar van. Chips worden nog altijd beter, maar trager. Ook wordt een transistor niet meer vanzelf goedkoper, omdat de fabrieken zo duur zijn. Bij DRAM zie je hetzelfde: de capaciteit werd lang elke 3 jaar 4 keer zo groot. Nu duurt dat ongeveer 6 jaar.</p>`);
    uitgewerkt(root, 'Verdubbelen gaat snel', 'Een chip heeft nu 1 miljoen transistoren. Het aantal verdubbelt elke twee jaar. Hoeveel zijn er na 20 jaar?', ['In 20 jaar passen 20 / 2 = 10 verdubbelingen.', `Tien keer verdubbelen is 2¹⁰ = ${2 ** 10} keer meer.`, 'Dus ongeveer 1 miljard transistoren.']);
    tekst(root, `<h2>Het goede nieuws: de ideeën blijven</h2>
      <p>De computer van 1951 en je laptop hebben dezelfde grote structuur: een processor, primary memory, secondary memory, en toestellen voor input en output. Ook de abstractielagen zijn al minstens veertig jaar stabiel:</p>
      ${tabel(['Laag', 'Wat al tientallen jaren hetzelfde is'], [
        ['<b>Programmeertaal</b>', 'C komt uit de jaren 1970. De meeste talen van vandaag lijken erop.'],
        ['<b>ISA</b>', 'Het geheugen is één lange rij bytes. Er zijn instructies om te rekenen, te laden, te bewaren en te springen.'],
        ['<b>Hardware description language</b>', 'Schakelingen beschrijf je in een taal als Verilog, uit de jaren 1980.']])}
      <h2>Hoe kan dat allebei waar zijn?</h2>
      <p>De winst zit vooral <b>onder</b> de lagen die je bestudeert. Een schakeling is gemaakt van schakelaars. Of zo’n schakelaar een grote lamp is of een minuscule transistor, verandert niets aan de beschrijving van de schakeling. Hij is wel kleiner, sneller en goedkoper.</p>
      ${tabel(['Jaar', 'Technologie voor de schakelaar', 'Prestatie per kost'], [[1951, 'vacuum tube (lamp)', '1'], [1965, 'transistor', '35'], [1975, 'integrated circuit: veel transistoren op één chip', '900'], [1995, 'very large-scale integrated circuit', '2 400 000'], [2020, 'ultra large-scale integrated circuit', '500 000 000 000']])}
      <p>Ook input en output werden veel mooier, van een typemachine tot een 4K-scherm. Voor de computer is het hetzelfde gebleven: een <b>stroom bits</b> van of naar de gebruiker. Er zijn er alleen veel meer.</p>`);
    check(root, 'Iemand vervangt alle transistoren in een processor door kleinere, snellere transistoren. Het ontwerp van de schakeling blijft gelijk. Wat verandert er voor een programmeur?', [['Hij moet nieuwe instructies leren', 'De ISA verandert niet.'], ['Zijn programma’s lopen sneller, verder niets', ''], ['Hij moet zijn programma’s herschrijven', 'Alle lagen boven de transistor blijven gelijk.']], 1, 'Enkel de onderste laag verandert. De lagen erboven merken enkel de snelheid.');
    kern(root, ['De <b>technologie</b> verandert snel: transistoren worden kleiner en goedkoper. Cijfers erover verouderen.', 'De <b>structuur</b> van een computer en de <b>abstractielagen</b> zijn al tientallen jaren stabiel.', 'Een rechte op een logaritmische schaal betekent <b>exponentiële groei</b>.']);
  },
});

deel(1, 'chips', 'Hoe maakt men een chip?', {
  lead: 'Waarom kost een grote chip <b>meer dan dubbel</b> zoveel als een chip van half die grootte?',
  bron: 'Aanvulling uit het boek §1.5',
  bouw(root) {
    tekst(root, `${kader('Transistor', '<p>Een schakelaar die je met elektriciteit aan- en uitzet.</p>')}
      ${kader('Integrated circuit (chip)', '<p>Eén stukje silicium met heel veel transistoren en hun verbindingen erop.</p>')}
      <h2>Van zand tot chip</h2>
      <p>Silicium zit in zand. Het is een <b>semiconductor</b>: het geleidt stroom niet goed. Door er stoffen aan toe te voegen, maak je er drie dingen van:</p>
      <ul><li><b>geleiders</b>: piepkleine draden</li><li><b>isolatoren</b>: ze houden stroom tegen</li><li><b>schakelaars</b>: ze geleiden soms wel en soms niet. Dat zijn de transistoren.</li></ul>
      <p>Miljarden van die drie dingen samen in één package heet een <b>very large-scale integrated (VLSI) circuit</b>. De transistoren liggen in één laag. Daarboven liggen twee tot acht lagen metaaldraden, met isolatie ertussen.</p>
      ${keten([['Silicium', 'een lange cilinder'], ['Wafer', 'dunne ronde schijf'], ['Patronen', '20 tot 40 stappen'], ['Testen en snijden', 'tot losse dies'], ['Package', 'klaar voor gebruik']])}
      <p>Een <b>wafer</b> is een schijf waarop je veel gelijke chips tegelijk maakt. Daarna snijd je hem in rechthoekjes. Zo’n rechthoekje heet een <b>die</b>.</p>
      <h2>Eén stofje is genoeg</h2>
      <p>Een perfecte wafer lukt bijna nooit. Een microscopisch foutje, een <b>defect</b>, maakt de die op die plaats onbruikbaar. De andere dies blijven goed. Het deel dat goed is, heet de <b>yield</b>.</p>`);
    const F = (() => { let z = 7; const g = () => (z = z * 16807 % 2147483647) / 2147483647, l = []; while (l.length < 60) { const x = g() * 2 - 1, y = g() * 2 - 1; if (x * x + y * y < .94) l.push([x, y]); } return l; })();
    const d = demo(root, 'Maak zelf een wafer', '<p>De punten zijn defects. Rode dies zijn stuk. Maak de dies groter en kijk wat er met de yield en de kost gebeurt.</p>');
    regelaars(d, [['z', 'Zijde van een die (mm)', 10, 50, 5, 20], ['f', 'Aantal defects', 0, 60, 5, 20]], ({ z, f }) => {
      const w = $('[data-u]', d) || add(d, '<div data-u class="waferplek"></div>'), R = 150, dies = [], fout = F.slice(0, f).map(([x, y]) => [x * R, y * R]), n = Math.ceil(R / z);
      for (let i = -n; i < n; i++) for (let j = -n; j < n; j++) { const x = i * z, y = j * z; if ([[x, y], [x + z, y], [x, y + z], [x + z, y + z]].every(([p, q]) => p * p + q * q <= R * R)) dies.push([x, y, fout.some(([p, q]) => p >= x && p < x + z && q >= y && q < y + z)]); }
      const t = dies.length, g = dies.filter(q => !q[2]).length;
      w.innerHTML = `<svg class="beeld wafer" style="max-width:320px" viewBox="-156 -156 312 312" role="img" aria-label="Wafer met ${t} dies, waarvan ${g} goed"><circle class="schijf" r="152"/>${dies.map(([x, y, s]) => `<rect class="${s ? 'stuk' : ''}" x="${x + .8}" y="${y + .8}" width="${z - 1.6}" height="${z - 1.6}"/>`).join('')}${fout.map(([x, y]) => `<circle class="defect" cx="${x}" cy="${y}" r="2.500"/>`).join('')}</svg><div>${tabel(null, [['Dies op de wafer', `<b>${t}</b>`], ['Goede dies', `<b>${g}</b>`], ['Yield', `${g} / ${t} = <b>${komma(g / t * 100, 0)} %</b>`], ['Oppervlakte per die', `${z * z} mm²`], ['Kost per goede die', g ? `€ 5000 / ${g} = <b>€ ${komma(5000 / g, 0)}</b>` : 'geen enkele goede die']])}<p class="zacht">Voorbeeld: een wafer van 300 mm kost hier € 5000.</p></div>`;
    }, 0);
    tekst(root, `<p>Een grotere die kost om <b>twee redenen</b> meer. Er passen er minder op een wafer. En elke die heeft meer kans op een defect, dus de yield daalt.</p>
      <p class="formule">kost per goede die = kost per wafer / (dies per wafer × yield)</p>
      <p>Daarom maakt men transistoren zo graag kleiner. Dezelfde schakeling past dan op een kleinere die. In 2020 was het kleinste detail ongeveer 7 nanometer.</p>`);
    uitgewerkt(root, 'Wat kost één chip?', 'Een wafer kost € 1000. Er passen 100 dies op en de yield is 50 %. Wat kost één goede die? En wat als de die dubbel zo groot is, met 50 dies en een yield van 25 %?', ['Eerste geval: 100 × 0,5 = 50 goede dies. Dat is 1000 / 50 = € 20 per die.', `Tweede geval: 50 × 0,25 = 12,5 goede dies. Dat is 1000 / 12,5 = € ${1000 / 12.5} per die.`, 'De die is 2 keer zo groot, maar kost 4 keer zoveel.']);
    tekst(root, `<h2>De formules uit het boek</h2>
      <p class="formule">dies per wafer ≈ oppervlakte wafer / oppervlakte die</p>
      <p class="formule">yield = 1 / (1 + defects per oppervlakte × oppervlakte die)<sup>N</sup></p>
      <p>De eerste is een schatting: aan de ronde rand passen geen volledige dies. De tweede komt uit metingen in fabrieken. <b>N</b> hangt af van het aantal kritieke stappen in de productie.</p>`);
    uitgewerkt(root, 'Reken een yield uit', 'Er zijn 0,1 defects per cm² en N = 2. Wat is de yield voor een die van 1 cm²? En voor een die van 4 cm²?', [`1 cm²: 1 / (1 + 0,1 × 1)² = 1 / 1,1² ≈ ${komma(100 / 1.21, 0)} %.`, `4 cm²: 1 / (1 + 0,1 × 4)² = 1 / 1,4² ≈ ${komma(100 / 1.96, 0)} %.`, 'De kost stijgt dus veel sneller dan de oppervlakte.']);
    tekst(root, `<h2>Kost is niet hetzelfde als prijs</h2>
      <p>De <b>kost</b> is wat het maken kost. De <b>prijs</b> is wat de klant betaalt. Daarin zitten ook onderzoek, verkoop, belastingen en winst. Een processor die maar één bedrijf maakt, kan een hogere winst dragen dan DRAM, dat veel bedrijven maken.</p>`);
    vragen(root, 'Denk na', [['Waarom is een chip goedkoper als je er heel veel van maakt?', '<p>Er zijn drie redenen. Je kan het productieproces beter afstellen, dus de yield stijgt. De dure maskers waarmee je de patronen maakt, verdeel je over meer chips. En ook de ontwikkelingskosten verdeel je over meer chips.</p>'], ['Is een chip voor grote aantallen dan makkelijker te ontwerpen?', '<p>Nee. Het ontwerp kost evenveel werk. Je verdeelt dat werk enkel over meer chips.</p>']]);
    kern(root, ['<b>Wafer</b>: schijf silicium met veel chips. <b>Die</b>: één uitgesneden chip. <b>Yield</b>: het deel van de dies dat goed is.', 'Een grotere die kost meer omdat er <b>minder op een wafer passen</b> en omdat de <b>yield daalt</b>.']);
  },
});

const INTEL = [['80286', 1982, 12.5, 3.3], ['80386', 1985, 16, 4.1], ['80486', 1989, 25, 4.9], ['Pentium', 1993, 66, 10.1], ['Pentium Pro', 1997, 200, 29.1], ['Pentium 4', 2001, 2000, 75.3], ['Pentium 4', 2004, 3600, 103], ['Core 2', 2007, 2667, 95], ['Core i5', 2010, 3300, 87], ['Core i5', 2013, 3500, 84], ['Core i5', 2016, 3500, 91], ['Core i5', 2018, 3600, 95]];
deel(1, 'powerwall', 'De power wall en multi-core', {
  lead: 'Een snellere klok maakt alles sneller. Waarom laat men hem dan niet <b>steeds sneller</b> tikken?',
  bron: 'Les 1 · slides 1 · boek §1.7–1.8',
  bouw(root) {
    tekst(root, `<p>Een processor doet bij elke tik van de klok één stap. Tikt de klok dubbel zo snel, dan zet hij dubbel zoveel stappen per seconde. Tot ongeveer 2004 was dat het recept: bij elke nieuwe processor ging de clock rate omhoog.</p>
      <p><b>Clock rate</b> meet je in hertz: 1 GHz is een miljard tikken per seconde.</p>`);
    const rij = (y, k, top, naam) => `<text class="kop" x="0" y="${y - 118}">${naam}</text><path class="aslijn" d="M10 ${y}H630"/>${INTEL.map((p, i) => { const h = Math.max(1.5, p[k] / top * 88); return `<rect class="${i > 5 ? 'na' : ''}" x="${16 + i * 51.5}" y="${y - h}" width="36" height="${h}"/><text class="as" x="${34 + i * 51.5}" y="${y - h - 9}">${komma(p[k], 1)}</text>`; }).join('')}`;
    demo(root, 'Twaalf Intel-processoren', `<div class="schuif"><svg class="beeld staven" style="max-width:760px;--min:640px" viewBox="0 0 640 300" role="img" aria-label="Clock rate en vermogen van Intel-processoren van 1982 tot 2018">${rij(128, 2, 3600, 'Clock rate (MHz)')}${rij(268, 3, 103, 'Vermogen (watt)')}${INTEL.map((p, i) => `<text class="as" x="${34 + i * 51.5}" y="284">${p[1]}</text>`).join('')}</svg></div><p style="margin-top:8px">Clock rate en vermogen stegen samen, en stopten samen. Vanaf 2004 (groene staven) blijft alles ongeveer vlak.</p>`);
    tekst(root, `<h2>Vermogen wordt warmte</h2>
      <p>Een transistor verbruikt energie telkens als hij omschakelt. Schakelt hij vaker om, dan verbruikt hij meer. Al die energie wordt <b>warmte</b>. Kan je die niet afvoeren, dan gaat de chip stuk.</p>
      <p>Chips zijn gemaakt in een technologie die <b>CMOS</b> heet. Daar komt het grootste deel van het verbruik van dat omschakelen, tussen 0 en 1. Dat heet <b>dynamic energy</b>:</p>
      <p class="formule">energie per omschakeling ∝ ½ × capacitive load × spanning²</p>
      <p>Hoe vaker per seconde je omschakelt, hoe meer <b>vermogen</b> je nodig hebt. Dat aantal keer per seconde is de frequentie.</p>
      ${kader('Power wall', '<p>De grens waarbij een chip niet meer warmte kwijt kan met gewone koeling. Daardoor kan de clock rate nauwelijks nog stijgen.</p>')}
      <p class="formule">vermogen ∝ ½ × capacitive load × spanning² × frequentie</p>
      <p>Het teken ∝ betekent “is evenredig met”. De <b>capacitive load</b> hangt af van het aantal transistoren en draden die moeten omschakelen. De spanning staat in het <b>kwadraat</b>. Halveer je ze, dan daalt het vermogen tot een kwart.</p>`);
    const d = demo(root, 'Bouw een nieuwe processor', '<p>De oude processor staat op 100 %. Verander de nieuwe. Welke schuif helpt het meest?</p>');
    regelaars(d, [['c', 'Capacitive load (%)', 50, 150, 5, 100], ['v', 'Spanning (%)', 50, 120, 5, 100], ['f', 'Frequentie (%)', 50, 200, 5, 150]], ({ c, v, f }) => { const p = c * v * v * f / 1e8, w = $('[data-u]', d) || add(d, '<div data-u style="margin-top:12px"></div>'); w.innerHTML = `${kansbalken([['Oud', 1 / 4.4, '100 %'], ['Nieuw', p / 4.4, `${komma(p * 100, 0)} %`, p <= 1 ? 'goed' : '']])}<p style="margin-top:12px">${komma(c / 100, 2)} × ${komma(v / 100, 2)}² × ${komma(f / 100, 2)} = <b>${komma(p, 2)}</b> keer het vermogen van de oude.</p>`; }, 0);
    uitgewerkt(root, 'Half zoveel vermogen', 'Een nieuwe processor heeft 85 % van de capacitive load. Ook spanning en frequentie dalen tot 85 %. Hoeveel vermogen verbruikt hij?', ['Verhouding = 0,85 × 0,85² × 0,85.', `Dat is 0,85⁴ ≈ ${komma(.85 ** 4, 2)}.`, 'Hij verbruikt dus ongeveer half zoveel.']);
    tekst(root, `<p>Zo ging het jarenlang: elke generatie kreeg een lagere spanning, van 5 V naar 1 V. Daarom steeg het vermogen veel minder dan de clock rate. Nu kan de spanning nauwelijks nog lager. De transistoren gaan dan <b>lekken</b>, zoals een kraan die niet meer goed sluit.</p>
      <p>Lekken kost <b>static energy</b>: energie die verloren gaat, ook als de transistor uit staat. In servers is dat ongeveer 40 % van het verbruik. Meer transistoren betekent dus altijd meer verbruik, zelfs als ze niets doen.</p>
      <p>Kan je niet gewoon beter koelen? Dat bestaat, maar het is te duur voor een PC en onmogelijk in een smartphone. Ontwerpers zetten ook delen van de chip uit die even niets doen.</p>
      <h2>Vermogen of energie?</h2>
      <p><b>Vermogen</b> (watt) is hoeveel energie je per seconde gebruikt. <b>Energie</b> (joule) is het totaal. Voor de koeling telt het vermogen. Voor je batterij en je elektriciteitsrekening telt de energie.</p>`);
    uitgewerkt(root, 'Welke chip is zuiniger?', 'Chip A gebruikt 20 W en is klaar na 10 s. Chip B gebruikt 30 W en is klaar na 5 s. Welke gebruikt het minste energie?', ['A: 20 W × 10 s = 200 joule.', 'B: 30 W × 5 s = 150 joule.', 'B heeft meer vermogen nodig, maar gebruikt minder energie voor dezelfde taak.']);
    tekst(root, `
      <h2>De oplossing: meer processoren</h2>
      <p>Eén processor sneller maken lukt nauwelijks nog. Dus zet men er meer op één chip. Elke processor heet dan een <b>core</b>, en de chip een <b>multicore microprocessor</b>. Een quadcore heeft er vier. Sinds 2006 verkopen alle fabrikanten van desktops en servers zulke chips. Ook supercomputers worden zo sneller: de snelste van 2024 had ongeveer een miljoen processoren.</p>
      <p>Hoe sterk is de groei van één processor vertraagd? Reken uit hoelang je moet wachten tot hij dubbel zo snel is:</p>
      ${tabel(['Periode', 'Groei per jaar', 'Dubbel zo snel na'], [['tot het midden van de jaren 1980', 25], ['daarna, tot ongeveer 2002', 52], ['daarna', 23], ['daarna', 12], ['de laatste jaren', 3.5]].map(([p, g]) => [p, `${komma(g, 1)} %`, `<b>${komma(Math.log(2) / Math.log(1 + g / 100), 1)} jaar</b>`]))}
      <p>De groei van 52 % kwam door betere technologie én door slimme ideeën in de bouw van processoren.</p>
      <h2>Waarom is parallel programmeren moeilijk?</h2>
      <p>Vroeger werd je programma vanzelf sneller op een nieuwe computer. Nu moet de programmeur het werk zelf <b>verdelen</b> over de cores. Denk aan acht journalisten die samen één artikel schrijven. Dat gaat niet vanzelf acht keer sneller:</p>
      ${tabel(['Bij de journalisten', 'Bij cores', 'Naam'], [['Wie schrijft wat, en wanneer?', 'taken verdelen', '<b>scheduling</b>'], ['Eén journalist heeft veel meer werk dan de rest', 'de andere cores staan te wachten', '<b>load balancing</b>'], ['Het slot kan pas als de rest af is', 'cores moeten op elkaar wachten', '<b>synchronization</b>'], ['Ze overleggen de hele tijd', 'cores wisselen data uit', '<b>communication overhead</b>']])}
      <p>Bovendien moet het programma niet enkel juist zijn, maar ook snel. Anders had je het evengoed voor één core kunnen schrijven.</p>
      <p>Er bestaat ook parallelism die je niet ziet: <b>instruction-level parallelism</b>. De hardware voert dan zelf instructies tegelijk uit, zoals met een pipeline. De programmeur merkt daar niets van.</p>`);
    const e = demo(root, 'Verdeel het werk', '<p>Een programma duurt 100 s op één core. 20 s daarvan kan je niet verdelen (oranje). De rest wel (blauw).</p>');
    regelaars(e, [['n', 'Aantal cores', 1, 8, 1, 2]], ({ n }) => { const w = $('[data-u]', e) || add(e, '<div data-u style="margin-top:12px"></div>'), t = 80 / n, X = v => 70 + v * 5; w.innerHTML = `<svg class="beeld cores" style="max-width:680px" viewBox="0 0 620 200" role="img" aria-label="${n} cores, ${komma(20 + t, 1)} seconden">${Array.from({ length: n }, (_, i) => `<text class="as" x="60" y="${15 + i * 22}" style="text-anchor:end">core ${i + 1}</text>${i ? '' : `<rect class="vast" x="${X(0)}" y="5" width="${20 * 5 - 1}" height="18"/>`}<rect x="${X(20)}" y="${5 + i * 22}" width="${t * 5 - 1}" height="18"/>`).join('')}<path class="eind" d="M${X(20 + t)} 2V182"/><text class="as" x="${X(20 + t) - 5}" y="192" style="text-anchor:end">${komma(20 + t, 1)} s</text></svg><p style="margin-top:8px">20 + 80 / ${n} = <b>${komma(20 + t, 1)} s</b>. Dat is ${komma(100 / (20 + t), 2)} keer sneller met ${n} core${n > 1 ? 's' : ''}.</p>`; }, 0);
    tekst(root, '<p>Met 8 cores ben je dus geen 8 keer sneller. Het deel dat je niet kan verdelen, houdt je tegen. In het deel over de wet van Amdahl komt dit terug.</p>');
    check(root, 'Een programma gebruikt maar één core. Je koopt een computer met dubbel zoveel gelijke cores. Hoeveel sneller loopt het programma?', [['Twee keer', 'De extra cores hebben niets te doen voor dit programma.'], ['Niet of nauwelijks sneller', ''], ['Vier keer', '']], 1, 'Multi-core laat je meer taken tegelijk doen. Eén programma wordt pas sneller als het zijn werk verdeelt.');
    kern(root, ['<b>Power wall</b>: een snellere klok geeft meer warmte dan je kan afvoeren. Sinds ongeveer 2004 stijgt de clock rate nauwelijks nog.', 'Vermogen ∝ ½ × capacitive load × <b>spanning²</b> × frequentie.', 'Het antwoord is <b>multi-core</b>: meer processoren op één chip. Een programma moet daarvoor zijn werk verdelen.']);
  },
});
