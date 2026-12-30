/* Module 1 · evolutie, chips en de power wall */
/* Twee grafieken van dezelfde cijfers: links een gewone as, rechts een logaritmische. punten: [[jaar, waarde]] */
function tweeAssen(punten, aria) {
  const a = 1950, b = 2010, top = Math.max(...punten.map(p => p[1])), hi = Math.ceil(Math.log10(top));
  const paneel = (x0, titel, y, lijnen) => { const X = t => x0 + (t - a) / (b - a) * 240; return `<text class="kop" x="${x0}" y="12">${titel}</text>${lijnen.map(([v, t]) => `<path class="hulp" d="M${x0} ${y(v)}H${x0 + 240}"/><text class="as" x="${x0 - 8}" y="${y(v)}" style="text-anchor:end">${t}</text>`).join('')}<path class="aslijn" d="M${x0} 30V210H${x0 + 240}"/>${[1950, 1970, 1990, 2010].map(t => `<text class="as" x="${X(t)}" y="228">${t}</text>`).join('')}<path class="curve" d="M${punten.map(p => `${X(p[0]).toFixed(1)} ${y(p[1]).toFixed(1)}`).join('L')}"/>${punten.map(p => `<circle class="punt" cx="${X(p[0]).toFixed(1)}" cy="${y(p[1]).toFixed(1)}" r="3.500"/>`).join('')}`; };
  return `<div class="schuif"><svg class="beeld grafiek" style="max-width:700px;--min:600px" viewBox="0 0 640 240" role="img" aria-label="${aria}">${paneel(62, 'Gewone as', v => 210 - v / top * 170, [[top / 2, '48 mld.'], [top, '96 mld.']])}${paneel(384, 'Logaritmische as', v => 210 - Math.log10(v) / hi * 180, [3, 6, 9].map(n => [10 ** n, `10<tspan dy="-5" font-size="9">${n}</tspan>`]))}</svg></div>`;
}
/* Rekenkracht per dollar, met de computer van 1951 als 1 en gecorrigeerd voor inflatie (slides 1, p. 12) */
const PRIJS = [[1951, 1], [1964, 319], [1965, 13367], [1976, 47127], [1981, 134208], [1991, 16241889], [1996, 247021234], [2003, 11451750000], [2007, 95884051042]];

deel(1, 'evolutie', 'Wat blijft en wat verandert', {
  lead: 'Computers worden zo snel beter dat je je kan afvragen of deze cursus nog iets waard is als je afstudeert. Daarom kijken we wat er sinds de eerste computers veranderd is, en wat hetzelfde bleef.',
  bron: 'Opname 01 Les 1, 40:06–50:13 · slides 1, p. 12–20 · boek §1.2 en §1.5',
  bouw(root) {
    tekst(root, `<p>De vraag is terecht, want de vooruitgang is enorm. Zet drie computers uit de tabel van slide 12 naast elkaar.</p>
      ${tabel(['Jaar', 'Computer', 'Optellingen per seconde', 'Geheugen', 'Vermogen', 'Prijs'], [
        [1951, 'UNIVAC I', '2000', '48 KB', '125 000 W', '$ 1 000 000'], [1981, 'IBM PC', '240 000', '256 KB', '150 W', '$ 3000'], [2007, 'PC met AMD Barcelona', '20 miljard', '2 GB', '250 W', '$ 800']])}
      <p>Reken je de inflatie mee, dan kreeg je in 2007 bijna 100 miljard keer zoveel rekenkracht voor je geld als in 1951. Zulke groei kan je op een gewone grafiek niet goed tonen. Links hieronder lijkt er veertig jaar niets te gebeuren, enkel omdat de laatste waarden zoveel groter zijn.</p>
      ${tweeAssen(PRIJS, 'Rekenkracht per dollar van 1951 tot 2007, op een gewone en op een logaritmische as')}
      <p>Rechts staan dezelfde cijfers op een <b>logaritmische as</b>. Elk streepje hoger betekent daar niet dat er evenveel bij komt, maar dat het duizend keer meer wordt. De punten liggen nu ongeveer op een rechte. Dat wijst op <b>exponentiële groei</b>, waarbij er in gelijke tijd telkens dezelfde factor bij komt.</p>
      <p>Bij de krachtigste computers ter wereld is het niet anders. Hun snelheid meet men in <b>FLOPS</b>, het aantal berekeningen met kommagetallen (floating-point operations) per seconde. In 1993 haalde de snelste ruim 100 miljard FLOPS, in 2024 meer dan een miljard keer een miljard. Ook dat is op een logaritmische as bijna een rechte.</p>
      <h2>Wat gelijk blijft</h2>
      <p>En toch hebben al die computers dezelfde bouw: een processor, primary memory, secondary memory, en toestellen voor input en output, verbonden door een bus. Die structuur is al meer dan een halve eeuw stabiel. Dat geldt ook voor de drie talen uit deze cursus, al minstens veertig jaar.</p>
      ${tabel(['Laag', 'Waarom ze stabiel is'], [
        ['Programmeertaal', 'C komt uit de jaren 1970 en wordt nog altijd heel veel gebruikt. De meeste populaire talen lijken erop, in grote lijnen zelfs Python.'],
        ['ISA', 'Nieuwe ISA’s zien het geheugen nog altijd als één rij bytes, en ze rekenen, laden, bewaren en springen zoals de oude.'],
        ['Hardware description language', 'Verilog komt uit de jaren 1980 en is nog altijd de meest gebruikte. VHDL lijkt er sterk op.']])}
      <h2>Wat er wel verandert</h2>
      <p>Hoe kan alles een miljard keer sneller worden terwijl die lagen gelijk blijven? De grootste winst zit eronder, in de technologie. Een schakeling bestaat uit schakelaars die je met een spanning aan- en uitzet. In 1951 was zo’n schakelaar een <b>vacuum tube</b>, een soort lamp. Nu is het een transistor. Voor wie de schakeling beschrijft, maakt dat geen verschil. Voor de prijs wel.</p>
      ${tabel(['Jaar', 'Technologie', 'Prestatie per kost'], [[1951, 'vacuum tube', '1'], [1965, 'transistor', '35'], [1975, 'integrated circuit: veel transistoren op één chip', '900'], [1995, 'very large-scale integrated circuit', '2 400 000'], [2020, 'ultra large-scale integrated circuit', '500 000 000 000']])}
      <p>Transistoren werden niet enkel goedkoper, maar ook kleiner. In 1965 voorspelde Gordon Moore dat het aantal op een chip elk jaar zou verdubbelen. Tien jaar later maakte hij daar elke twee jaar van, en dat is de bekende <b>wet van Moore</b>. Wat dat betekent, zie je aan een voorbeeld. Begin met een chip van 1 miljoen transistoren. In 20 jaar passen 10 verdubbelingen, en ${macht(2, 10)} = ${2 ** 10}. Je eindigt dus met ruim 1 miljard transistoren.</p>
      <p>De voorspelling klopte ongeveer vijftig jaar. Tegenwoordig gaat het trager, en een transistor wordt niet meer bij elke generatie goedkoper, omdat de fabrieken zo duur geworden zijn. Chips blijven wel verbeteren, alleen minder snel.</p>
      <p>Bij geheugen gaat het net zo. Een DRAM-chip bewaarde in 1977 ongeveer 16 000 bits en in 2019 ongeveer 16 miljard, een miljoen keer meer. Lang werd de capaciteit elke drie jaar vier keer zo groot, en nu duurt dat ongeveer zes jaar. Ook de prijs daalde exponentieel. Een terabyte primary memory kostte eind jaren 1950 omgerekend meer dan 100 biljoen dollar, en in 2023 nog ongeveer 1000 dollar. Nu wordt geheugen even duurder, door de vraag voor AI en door politieke spanningen, maar naar verwachting is dat tijdelijk.</p>
      <p>Cijfers zoals deze verouderen dus. Je hoeft ze niet vanbuiten te kennen, het zijn voorbeelden. De structuur en de lagen blijven. Om te begrijpen waar de winst vandaan kwam, kijken we wel kort hoe een chip gemaakt wordt.</p>`);
    kern(root, ['De <b>structuur</b> van een computer en de <b>abstractielagen</b> zijn al tientallen jaren stabiel.', 'De <b>technologie</b> eronder verandert snel. Transistoren en geheugen werden exponentieel kleiner en goedkoper.', 'De <b>wet van Moore</b>: het aantal transistoren op een chip verdubbelt elke twee jaar. Dat gaat nu trager.', 'Een rechte op een logaritmische as betekent <b>exponentiële groei</b>.']);
  },
});

/* Een wafer van 300 mm met vierkante dies van z mm en f vaste defects */
function wafer(z, f) {
  let s = 7; const g = () => (s = s * 16807 % 2147483647) / 2147483647, F = []; while (F.length < f) { const x = g() * 2 - 1, y = g() * 2 - 1; if (x * x + y * y < .94) F.push([x * 150, y * 150]); }
  const n = Math.ceil(150 / z), dies = [];
  for (let i = -n; i < n; i++) for (let j = -n; j < n; j++) { const x = i * z, y = j * z; if ([[x, y], [x + z, y], [x, y + z], [x + z, y + z]].every(([p, q]) => p * p + q * q <= 150 * 150)) dies.push([x, y, F.some(([p, q]) => p >= x && p < x + z && q >= y && q < y + z)]); }
  const goed = dies.filter(d => !d[2]).length;
  return { n: dies.length, goed, svg: `<svg class="beeld wafer" viewBox="-156 -156 312 312" role="img" aria-label="Wafer met ${dies.length} dies, waarvan ${goed} goed"><circle class="schijf" r="152"/>${dies.map(([x, y, d]) => `<rect class="${d ? 'stuk' : ''}" x="${x + .8}" y="${y + .8}" width="${z - 1.6}" height="${z - 1.6}"/>`).join('')}${F.map(([x, y]) => `<circle class="defect" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.800"/>`).join('')}</svg>` };
}

deel(1, 'chips', 'Hoe maakt men een chip?', {
  lead: 'Een chip die twee keer zo groot is, kost meer dan twee keer zoveel. Om te begrijpen waarom, bekijken we stap voor stap hoe een chip gemaakt wordt.',
  bron: 'Aanvulling uit het boek §1.5',
  nietles: 'Dit onderdeel staat enkel in het boek.',
  bouw(root) {
    const K = wafer(20, 20), G = wafer(40, 20), rij = (t, w) => [t, w.n, w.goed, `${w.goed} / ${w.n} = ${komma(w.goed / w.n * 100, 0)}%`, `5000 / ${w.goed} = <b>€ ${komma(5000 / w.goed, 0)}</b>`], Y = o => 1 / (1 + .1 * o) ** 2;
    tekst(root, `<p>Een <b>integrated circuit</b>, kortweg chip, is één stukje silicium met heel veel transistoren en hun verbindingen erop. Silicium zit in zand. Het is een <b>semiconductor</b>, een stof die elektriciteit niet goed geleidt. Door er andere stoffen aan toe te voegen kan men heel kleine stukjes ervan laten geleiden, isoleren of schakelen. Dat laatste soort is een transistor. Passen er honderdduizenden of meer op één chip, dan heet dat een <b>very large-scale integrated circuit</b> (VLSI).</p>
      <h2>Van zand tot chip</h2>
      <p>De productie begint met een lange cilinder silicium, die men in dunne ronde schijven snijdt, de <b>wafers</b>. Daarop brengt men in 20 tot 40 stappen de patronen aan, voor veel gelijke chips tegelijk. Dat geeft één laag transistoren, met daarboven twee tot acht lagen metaaldraden. Daarna test men de wafer en snijdt men hem in rechthoekjes. Zo’n rechthoekje is een <b>die</b>. De goede dies krijgen een behuizing (<b>package</b>), worden nog eens getest en gaan naar de klant.</p>
      ${keten([['Silicium', 'lange cilinder'], ['Wafer', 'dunne schijf'], ['Patronen', '20–40 stappen'], ['Testen en snijden', 'losse dies'], ['Package', 'klaar voor gebruik']])}
      <p>Een perfecte wafer lukt bijna nooit. Eén microscopisch foutje, een <b>defect</b>, maakt de die op die plaats onbruikbaar. Het percentage dies dat wel werkt, heet de <b>yield</b>.</p>
      <h2>Kleine en grote dies</h2>
      <p>Hieronder zie je twee keer dezelfde wafer, met dezelfde 20 defects op dezelfde plaatsen. Enkel de grootte van de dies verschilt. De rode dies zijn stuk.</p>
      <div class="naast"><div><p class="codetitel">Dies van 20 bij 20 mm</p>${K.svg}</div><div><p class="codetitel">Dies van 40 bij 40 mm</p>${G.svg}</div></div>
      <p>Stel dat de wafer € 5000 kost. De kapotte dies kan je niet verkopen, dus de goede moeten samen het hele bedrag dragen.</p>
      ${tabel(['Breedte', 'Dies', 'Goed', 'Yield', 'Kost per goede die'], [rij('20 mm', K), rij('40 mm', G)])}
      <p>Een die van 40 mm is vier keer zo groot, maar kost ${komma(K.goed / G.goed, 0)} keer zoveel. Daar zijn twee redenen voor. Er passen minder grote dies op de wafer, dus elke die draagt een groter deel van de prijs. En een grote die heeft meer kans dat er een defect op valt, dus de yield daalt. Die twee nadelen komen boven op elkaar.</p>
      <h2>De formules</h2>
      <p>Wat we net deden, kan je ook als formule schrijven.</p>
      <p class="formule">kost per die = kost per wafer / (dies per wafer × yield)</p>
      <p>Het boek geeft ook twee formules om het aantal dies en de yield vooraf te schatten.</p>
      <p class="formule">dies per wafer ≈ oppervlakte wafer / oppervlakte die</p>
      <p class="formule">yield = 1 / (1 + defects per oppervlakte × oppervlakte die)<sup>N</sup></p>
      <p>De eerste telt iets te veel, want aan de ronde rand passen geen volledige dies. De tweede komt uit metingen in fabrieken. N hangt af van het aantal moeilijke stappen in de productie. Neem 0,1 defects per cm² en N = 2. Een die van 1 cm² heeft dan een yield van 1 / 1,1² ≈ ${komma(Y(1) * 100, 0)}%. Bij 4 cm² is dat nog maar 1 / 1,4² ≈ ${komma(Y(4) * 100, 0)}%.</p>
      <p>Nu begrijp je ook waarom men transistoren zo graag kleiner maakt. Dezelfde schakeling past dan op een kleinere die, en die is veel goedkoper. In 2020 was het kleinste detail op een chip ongeveer 7 nanometer, of 7 miljoenste van een millimeter.</p>
      <h2>Kost en prijs</h2>
      <p>Ook het aantal telt. Maak je een ontwerp miljoenen keren, dan raakt de productie beter afgesteld en stijgt de yield. De dure maskers voor de patronen en het ontwerpwerk verdeel je dan over veel meer chips. Het ontwerpen zelf vraagt wel evenveel werk.</p>
      <p>Wat de klant betaalt, is nog iets anders dan wat de chip kost. In de prijs zitten ook onderzoek, verkoop, belastingen en winst. Op een processor die maar één bedrijf maakt, kan dat meer winst nemen dan op DRAM, dat van veel bedrijven komt.</p>
      <p>Kleinere transistoren maakten chips ook lang sneller. Rond 2004 stopte dat plots.</p>`);
    kern(root, ['<b>Wafer</b>: schijf silicium met veel chips. <b>Die</b>: één uitgesneden chip. <b>Yield</b>: het percentage goede dies.', 'Kost per die = kost per wafer / (dies per wafer × yield).', 'Een grotere die kost veel meer, omdat er <b>minder op een wafer passen</b> en omdat de <b>yield daalt</b>.']);
  },
});

const INTEL = [[1982, 12.5, 3.3], [1985, 16, 4.1], [1989, 25, 4.9], [1993, 66, 10.1], [1997, 200, 29.1], [2001, 2000, 75.3], [2004, 3600, 103], [2007, 2667, 95], [2010, 3300, 87], [2013, 3500, 84], [2016, 3500, 91], [2018, 3600, 95]];
function intelStaven() {
  const rij = (y, k, top, naam) => `<text class="kop" x="0" y="${y - 118}">${naam}</text><path class="aslijn" d="M10 ${y}H630"/>${INTEL.map((p, i) => { const h = Math.max(1.5, p[k] / top * 88); return `<rect class="${i > 5 ? 'na' : ''}" x="${16 + i * 51.5}" y="${y - h}" width="36" height="${h}"/><text class="as" x="${34 + i * 51.5}" y="${y - h - 9}">${komma(p[k], 1)}</text>`; }).join('')}`;
  return `<div class="schuif"><svg class="beeld staven" style="max-width:700px;--min:600px" viewBox="0 0 640 300" role="img" aria-label="Clock rate en vermogen van twaalf Intel-processoren van 1982 tot 2018">${rij(128, 1, 3600, 'Clock rate (MHz)')}${rij(268, 2, 103, 'Vermogen (watt)')}${INTEL.map((p, i) => `<text class="as" x="${34 + i * 51.5}" y="284">${p[0]}</text>`).join('')}</svg></div>`;
}

deel(1, 'powerwall', 'De power wall en multi-core', {
  lead: 'Lange tijd werden processors sneller doordat hun klok steeds sneller tikte. Op een bepaald moment lukte dat niet meer, en sindsdien zet men meerdere processors op één chip.',
  bron: 'Opname 01 Les 1, 50:13–53:17 · slides 1, p. 13, 21 en 22 · boek §1.7 en §1.8',
  bouw(root) {
    const oud = INTEL[0], nu = INTEL.at(-1);
    tekst(root, `<p>Bij elke tik van de klok zet een processor één stap. Tikt de klok dubbel zo snel en blijft de rest gelijk, dan is hij dus dubbel zo vlug klaar. Het aantal tikken per seconde heet de <b>clock rate</b>. Je meet ze in hertz. Een megahertz (MHz) is een miljoen tikken per seconde, een gigahertz (GHz) een miljard. Tientallen jaren lang werd elke processor vooral zo sneller. De figuur toont twaalf processoren van Intel.</p>
      ${intelStaven()}
      <p>Vanaf 2004, bij de groene staven, stijgt de clock rate niet meer. Het <b>vermogen</b>, de energie die de chip per seconde verbruikt, blijft ook hangen. Dat is geen toeval.</p>
      <h2>Snelheid kost warmte</h2>
      <p>Alle energie die een chip verbruikt, wordt warmte. Krijg je die niet weg, dan brandt de chip door.</p>
      ${extra(`<p>De meeste energie gaat naar transistoren die omschakelen tussen 0 en 1, de <b>dynamic energy</b>. Voor <b>CMOS</b>, de technologie waarin bijna alle chips gemaakt worden, geldt deze formule. Het teken ∝ betekent ‘evenredig met’.</p>
      <p class="formule">vermogen ∝ ½ × capacitive load × spanning² × frequentie</p>
      <p>De <b>capacitive load</b> is hoeveel elektrische lading er telkens verplaatst moet worden, en die stijgt met het aantal transistoren en draden. De <b>frequentie</b> is hoe vaak er per seconde omgeschakeld wordt, en die volgt de clock rate. De spanning telt in het kwadraat mee, dus daar valt het meest te winnen.</p>
      <p>Een voorbeeld uit het boek maakt dat duidelijk. Een nieuwe processor heeft 85% van de capacitive load van een oude, en ook de spanning en de frequentie dalen tot 85%. De verhouding is dan</p>
      <p class="formule">0,85 × 0,85² × 0,85 = 0,85⁴ ≈ ${komma(.85 ** 4, 2)}</p>
      <p>De nieuwe processor verbruikt dus ongeveer de helft, terwijl hij maar 15% trager tikt.</p>`)}
      <h2>De power wall</h2>
      ${extra(`<p>Tussen 1982 en 2018 werd de clock rate ${komma(nu[1] / oud[1], 0)} keer hoger, en het vermogen maar ${komma(nu[2] / oud[2], 0)} keer. Dat kon omdat de spanning intussen daalde van 5 V naar 1 V. In het kwadraat scheelt dat een factor 25. Verder dalen lukt nauwelijks, want dan beginnen transistoren te lekken, zoals een kraan die niet goed sluit. Dat lekken kost <b>static energy</b>, ook als een transistor uitstaat. In servers is dat al ongeveer 40% van het verbruik.</p>`)}
      <p>Tikt de klok nu sneller, dan komt er meteen meer warmte bij, en met gewone koeling krijg je die niet meer weg. Die grens heet de <b>power wall</b>. Betere koeling bestaat, maar is te duur voor een PC en onmogelijk in een smartphone. Delen van de chip die even niets doen, zet men wel uit.</p>
      ${extra(`<p>Verwar vermogen niet met energie. Vermogen (watt) bepaalt hoe goed je moet koelen. Energie (joule) is het totaal, en dat telt voor je batterij en je rekening. Een chip die 20 W verbruikt en 10 s werkt, gebruikt 200 J. Een chip van 30 W die na 5 s klaar is, gebruikt er maar 150.</p>`)}
      <h2>Dan maar meer processoren</h2>
      <p>De tabel toont hoe de vooruitgang van één processor hierdoor stilviel.</p>
      ${tabel(['Periode', 'Sneller per jaar', 'Dubbel zo snel na'], [['tot 1986', 25], ['1986 tot 2003', 52], ['2003 tot 2011', 23], ['2011 tot 2015', 12], ['sinds 2015', 3.5]].map(([p, g]) => [p, `${komma(g, 1)}%`, `${komma(Math.log(2) / Math.log(1 + g / 100), 1)} jaar`]))}
      <p>Daarom zet men sinds 2006 meerdere processoren op één chip. Elke processor heet dan een <b>core</b>, en het geheel een <b>multicore microprocessor</b>. Een quadcore heeft er vier. Ook supercomputers blijven zo vooruitgaan. De snelste van 2024, El Capitan, had volgens de les ongeveer een miljoen processoren en tien miljoen grafische processoren (<b>GPU’s</b>).</p>
      ${extra(`<p>Voor programmeurs is dat een grote verandering. Vroeger liep je programma op een nieuwe computer vanzelf sneller. Nu moet je het werk zelf over de cores verdelen. Vergelijk het met acht journalisten die samen één artikel schrijven. Acht keer zo snel gaat het zelden, om vier redenen.</p>
      ${tabel(['Probleem', 'Bij het artikel'], [
        ['<b>scheduling</b>', 'Iemand moet beslissen wie wat doet, en wanneer.'],
        ['<b>load balancing</b>', 'Heeft één journalist veel meer werk, dan wacht de rest.'],
        ['<b>synchronization</b>', 'Het slot kan pas geschreven worden als de andere stukken klaar zijn.'],
        ['<b>communication overhead</b>', 'Overleggen kost zelf ook tijd.']])}
      <p>Met cijfers ziet dat er zo uit. Een programma duurt 100 s op één core, en 20 s daarvan kan je niet verdelen.</p>
      ${tabel(['Cores', 'Tijd', 'Hoeveel keer zo snel?'], [1, 2, 4, 8].map(n => [n, `20 + 80 / ${n} = ${komma(20 + 80 / n, 1)} s`, komma(100 / (20 + 80 / n), 1)]))}`)}
      <p>Er bestaat ook parallelisme waar je als programmeur niets van merkt, <b>instruction-level parallelism</b>. De hardware werkt dan zelf aan meerdere instructies tegelijk. Een <b>pipeline</b> is daar een voorbeeld van, en die bouw je in module 5.</p>
      <p>We zeiden nu al vaak ‘sneller’. Tijd om af te spreken wat dat precies betekent.</p>`);
    kern(root, ['<b>Power wall</b>: een snellere klok geeft meer warmte dan je kan afvoeren. Sinds ongeveer 2004 stijgt de clock rate nauwelijks nog.', `Vermogen ∝ ½ × capacitive load × <b>spanning²</b> × frequentie. ${NIET}`, 'Het antwoord is <b>multi-core</b>: meer processoren op één chip. Een programma moet daarvoor zijn werk verdelen.']);
  },
});
