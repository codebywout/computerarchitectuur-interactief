/* Module 1 · wat een computer is, en waarom je hem in lagen bekijkt */
const inBits = (v, n = 8) => v.toString(2).padStart(n, '0');
const macht = (g, n) => `${g}<sup>${n}</sup>`;
/* Een klein zwart-witbeeld, en één rij ervan als getallen */
function pixelfiguur() {
  const P = ['00111100', '01000010', '10200201', '10000001', '10200201', '10022001', '01000010', '00111100'], G = { 0: 230, 1: 40, 2: 110 }, rij = 2, U = 19;
  return tekening(420, 166, 'Een beeld van acht op acht pixels. De derde rij bestaat uit de getallen ' + [...P[rij]].map(c => G[c]).join(', '),
    P.map((r, y) => [...r].map((c, x) => `<rect class="pixel" style="fill:rgb(${G[c]},${G[c]},${G[c]})" x="${4 + x * U}" y="${4 + y * U}" width="${U}" height="${U}"/>`).join('')).join('')
    + `<rect class="kaal" style="stroke:var(--stam);stroke-width:2.5" x="4" y="${4 + rij * U}" width="${8 * U}" height="${U}"/>` + pijl([[162, 4 + (rij + .5) * U], [184, 4 + (rij + .5) * U]], 'b')
    + [...P[rij]].map((c, x) => doos(190 + x * 28, 36, 28, 32, G[c], c === '0' ? '' : 'blauw', '', 'as')).join('') + label(190, 86, 'één getal per pixel', 'links as grijs'));
}
/* Van taal tot transistor: talen in blauw, wat ze verbindt ertussen */
function lagenfiguur() {
  const L = [['Programmeertaal', 'C', 'module 3', 1], ['compiler of interpreter', '', 'module 3'], ['Instruction Set Architecture', 'RISC-V', 'module 2', 1], ['processor', '', 'module 5'], ['Hardware description language', 'SystemVerilog', 'module 4', 1], ['technologie voor schakelingen', '', 'kort in deze module']];
  let y = 4; return tekening(420, 258, 'Stapel van zes lagen, van programmeertaal bovenaan tot technologie voor schakelingen onderaan', L.map(([t, o, m, taal]) => { const h = taal ? 48 : 30, s = doos(4, y, 260, h, t, taal ? 'blauw' : '', o, taal ? 'vet' : '') + label(276, y + h / 2, m, 'links as grijs'); y += h + 3; return s; }).join(''));
}
/* De ISA als grens tussen software en hardware */
const isafiguur = () => tekening(420, 196, 'Drie programma’s bovenaan gebruiken één ISA. Drie processoren onderaan voeren die ISA uit.',
  ['browser', 'spel', 'tekstverwerker'].map((t, i) => doos(4 + i * 140, 4, 132, 36, t) + pijl([[70 + i * 140, 42], [70 + i * 140, 74]])).join('')
  + doos(4, 76, 412, 44, 'ISA', 'blauw', 'welke instructies er zijn, en wat ze doen', 'vet')
  + ['zuinige processor', 'snelle processor', 'nieuwe processor'].map((t, i) => pijl([[70 + i * 140, 154], [70 + i * 140, 122]]) + doos(4 + i * 140, 156, 132, 36, t, 'groen')).join(''));

deel(1, 'digitaal', 'Eén machine voor alles', {
  lead: 'Met je smartphone bel je, zoek je de weg, neem je foto’s en speel je spelletjes. Dat één toestel dat allemaal kan, komt doordat het elke soort informatie op dezelfde manier bewaart.',
  bron: 'Opname 01 Les 1, 14:16–26:42 · slides 1, p. 3–5 · boek §1.1',
  bouw(root) {
    tekst(root, `<p>Vijftig jaar geleden had je voor elk van die taken een apart toestel nodig. Elke soort informatie werd namelijk op haar eigen manier bewaard. Geluid stond als een groef in een plaat, een foto op lichtgevoelig papier en een tekst in inkt. Een platenspeler kan niets met een foto. Wil je één toestel dat alles kan, dan moet alle informatie dus eerst dezelfde vorm krijgen.</p>
      <h2>Alles wordt bits</h2>
      <p>Die gemeenschappelijke vorm is de <b>bit</b>, een cijfer dat enkel 0 of 1 kan zijn. Met één bit zeg je weinig, maar met een reeks bits kan je tellen. Dat werkt zoals bij gewone getallen, alleen is elke plaats twee keer zoveel waard als de plaats rechts ervan, in plaats van tien keer. Van rechts naar links zijn de plaatsen dus 1, 2, 4, 8, 16, 32, 64 en 128 waard. De bits <code>${inBits(72)}</code> stellen dan 64 + 8 = 72 voor. Acht bits samen heten een <b>byte</b>, en daarmee maak je de getallen van 0 tot 255.</p>
      <p>Zodra je getallen kan opschrijven, kan je bijna al de rest ook opschrijven. Je hoeft enkel af te spreken hoe je van iets een reeks getallen maakt.</p>
      ${tabel(['Informatie', 'Zo wordt het een reeks getallen'], [
        ['Tekst', 'Elk teken krijgt een vast nummer. H is 72, o is 111 en i is 105.'],
        ['Beeld', 'Een foto is een rooster van puntjes, de <b>pixels</b>. In zwart-wit krijgt elke pixel een getal van 0 (zwart) tot 255 (wit).'],
        ['Geluid', 'Geluid is een golf. Je meet duizenden keren per seconde hoe hoog die staat, en elke meting is een getal.'],
        ['Video', 'Een reeks beelden na elkaar.'],
        ['Programma', 'Elke opdracht voor de computer krijgt een eigen nummer.']])}
      <p>Het woord ‘Hoi’ wordt zo 72, 111, 105, en in bits <code>${[...'Hoi'].map(t => inBits(t.charCodeAt(0))).join(' ')}</code>. Een beeld lees je rij per rij. Hieronder zie je een gezichtje van acht op acht pixels, met de getallen van de derde rij.</p>
      ${pixelfiguur()}
      <p>Wil je een beeld of een geluid nauwkeuriger bewaren, dan neem je meer pixels of meer metingen, en dus meer bits. Alles lukt nog niet. Voor geur bestaat er bijvoorbeeld geen goede manier.</p>
      <p>Aan de bits zelf zie je niet wat ze voorstellen. De byte 72 is een getal, de letter H of een donkergrijze pixel, afhankelijk van hoe een programma haar gebruikt.</p>
      <h2>Dan volstaat één machine</h2>
      <p>Als alle informatie uit bits bestaat, heb je maar één soort machine nodig, namelijk een die bits verwerkt. Het <b>programma</b> zegt haar wat ze moet doen. Dat programma bestaat zelf ook uit bits, zodat je het kan opslaan, kopiëren en vervangen. Daarom wijst je smartphone je de weg zodra je een kaartenapp installeert, terwijl er aan het toestel zelf niets verandert.</p>
      <p>Zo’n machine heet een <b>universele digitale computer</b>. Alan Turing, de vader van de computerwetenschappen, beschreef ze eerst op papier als de <b>universele Turingmachine</b>. Universeel betekent niet onbeperkt. Een echte computer heeft maar een eindig geheugen, en van sommige vragen is bewezen dat geen enkele computer ze kan beantwoorden.</p>
      <h2>De informatierevolutie</h2>
      <p>Bits kan je bovendien makkelijk versturen. Daardoor kon men alle computers verbinden in één netwerk, het internet. Dat is het derde idee, naast de digitale voorstelling en de universele computer. Meer heb je niet nodig om de <b>informatierevolutie</b> te verklaren.</p>
      <p>Het boek noemt ze de derde grote revolutie, na die van de landbouw en de industrie. De computer is even belangrijk als de boekdrukkunst of de stoommachine. Via het web, zoekmachines en AI ligt bijna alle menselijke kennis binnen handbereik. Vroeger moest je hopen dat de bibliotheek een boek over je onderwerp had. Ongeveer de helft van de wereldbevolking heeft een smartphone. Dat heeft ook donkere kanten, want wie slechte bedoelingen heeft, vindt die kennis even makkelijk.</p>
      <h2>Wat je in deze cursus leert</h2>
      <p>Deze cursus gaat over de machine zelf, en over de digitale voorstelling die ze nodig heeft. Programmeer je in Python, dan weet je al hoe je een computer iets laat doen. Je weet nog niet hoe je een toestel bouwt dat Python kan uitvoeren. Vier vragen brengen je daar: hoe stelt een computer informatie voor, hoe programmeer je hem, hoe voert hij dat programma uit, en hoe gaat hij met zijn gebruikers om? Telkens kijken we ook wat de <b>hardware</b> doet, het fysieke toestel, en wat je beter in <b>software</b> maakt, dus in programma’s.</p>
      <p>Ook wie nooit zelf een computer bouwt, heeft daar iets aan, omdat bijna alles in de informatica erop steunt. Eerst kijken we waar je overal computers vindt.</p>`);
    kern(root, ['<b>Universele digitale voorstelling</b>: getallen, tekst, beeld, geluid en programma’s schrijf je allemaal als bits.', '<b>Universele digitale computer</b>: één machine kan in principe elke verwerking uitvoeren. Het programma bepaalt welke.', '<b>Universele digitale communicatie</b>: één netwerk verbindt alle computers.']);
  },
});

deel(1, 'soorten', 'Soorten computers', {
  lead: 'Een computer is niet altijd een laptop of een telefoon, want ook je wasmachine, je tv en je auto bevatten er een. Hier zie je welke soorten er zijn en waarin ze verschillen.',
  bron: 'Aanvulling uit het boek §1.1',
  nietles: 'Dit onderdeel staat enkel in het boek.',
  bouw(root) {
    tekst(root, `<p>De meeste computers zitten verstopt in een ander toestel. Ze gebruiken allemaal dezelfde technologie, maar elke soort dient een ander doel. Daarom letten de ontwerpers telkens op iets anders.</p>
      ${tabel(['Soort', 'Waarvoor?', 'Wat telt?'], [
        ['<b>Personal computer</b> (PC)', 'één gebruiker, met programma’s van allerlei makers', 'goede prestaties voor een lage prijs'],
        ['<b>Server</b>', 'veel gebruikers tegelijk, via een netwerk', 'veel werk aankunnen en niet uitvallen (<b>dependability</b>)'],
        ['<b>Supercomputer</b>', 'zwaar rekenwerk, zoals het weer voorspellen', 'de hoogste prestaties, voor tientallen tot honderden miljoenen dollars'],
        ['<b>Embedded computer</b>', 'één vaste taak in een ander toestel, zoals een auto of een tv', 'net snel genoeg, maar goedkoop en zuinig']])}
      <p>Een supercomputer is eigenlijk een heel grote server. Embedded computers zijn veruit de grootste groep. Vaak moeten ze ook heel betrouwbaar zijn. Een muziekspeler die vastloopt is vervelend, maar in een vliegtuig is dat een ramp. Hangen veel van die kleine toestellen draadloos aan het internet, dan spreekt men van het <b>Internet of Things</b> (IoT).</p>
      <h2>Na de PC</h2>
      <p>Veertig jaar geleden verdrong de PC de grote computers, en nu wordt hij zelf verdrongen. Men spreekt van het <b>post-PC-tijdperk</b>. Sinds 2011 maakt men meer smartphones dan PC’s. Een smartphone of tablet is een <b>personal mobile device</b> (PMD). Hij werkt op een batterij, is draadloos verbonden en je installeert er apps op. De gewone server maakt tegelijk plaats voor <b>cloud computing</b>. Bedrijven zoals Amazon en Google zetten daarvoor tot 50 000 servers samen in één datacenter, een <b>Warehouse Scale Computer</b>, en verhuren die via het internet.</p>
      <p>Die twee werken samen. Vraag je in een kaartenapp de weg, dan tekent je telefoon de kaart en rekent de cloud de route uit. Software die je zo via het internet gebruikt, zonder ze volledig zelf te installeren, heet <b>Software as a Service</b> (SaaS). Zoekmachines en sociale netwerken zijn er voorbeelden van.</p>
      <p>Dat kan pas sinds kort, omdat rekenen altijd goedkoper wordt. Telkens als het tien keer goedkoper wordt, komen er toepassingen bij die vroeger sciencefiction waren. Zo kwamen er computers in auto’s, mobiele telefoons, zoekmachines en toestellen die menselijk DNA uitlezen.</p>
      <h2>Hoe groot is een terabyte?</h2>
      <p>Bij al die toestellen lees je hoeveel ze kunnen bewaren, en daar zit een valkuil. Een terabyte (TB) is ${macht(10, 12)} bytes. Computers werken liever met machten van twee, en een <b>tebibyte</b> (TiB) is ${macht(2, 40)} bytes, ongeveer 10% meer. Koop je een schijf van 1 TB, dan toont een programma dat in gibibytes (${macht(2, 30)} bytes) telt maar ${komma(1e12 / 2 ** 30, 0)}, want ${macht(10, 12)} / ${macht(2, 30)} ≈ ${komma(1e12 / 2 ** 30, 0)}. De schijf is niet kapot, enkel de eenheid verschilt. Alle namen staan in <a href="#m2-bits">module 2</a>.</p>
      <p>Hoe verschillend al die computers ook zijn, vanbinnen vind je telkens dezelfde onderdelen.</p>`);
    kern(root, ['Er zijn <b>PC’s, servers</b> (met supercomputers als top) en <b>embedded computers</b>. Die laatste zijn de grootste groep.', 'In het <b>post-PC-tijdperk</b> werken personal mobile devices samen met de <b>cloud</b>.', `1 TB is ${macht(10, 12)} bytes, 1 TiB is ${macht(2, 40)} bytes.`]);
  },
});

/* Schema van een computer: vijf onderdelen aan een bus. Smal genoeg om ook op een telefoon volledig leesbaar te zijn. */
function computerSchema() {
  const D = [[2, 10, 108, 'Input', 'muis, toetsen'], [120, 10, 120, 'Processor', ''], [250, 10, 108, 'Output', 'scherm'], [2, 170, 170, 'Primary memory', 'DRAM'], [188, 170, 170, 'Secondary memory', 'flash, schijf']];
  return `<svg class="beeld schema" style="max-width:460px" viewBox="0 0 360 242" role="img" aria-label="Schema van een computer: input, processor (control en datapath), output, primary memory en secondary memory, verbonden door een bus">${D.map(([x, y, w, n, o]) => { const b = y < 100, m = x + w / 2; return `<path class="lijn" d="M${m} ${b ? 100 : 154}V${b ? 124 : 170}"/><rect x="${x}" y="${y}" width="${w}" height="${b ? 90 : 70}" rx="6"/><text class="vet" x="${m}" y="${o ? y + (b ? 36 : 26) : y + 20}">${n}</text>${o ? `<text class="as" x="${m}" y="${y + (b ? 58 : 48)}">${o}</text>` : ''}`; }).join('')}${[[124, 'Control'], [182, 'Datapath']].map(([x, n]) => `<g class="binnen"><rect x="${x}" y="44" width="54" height="42" rx="4"/><text x="${x + 27}" y="65" style="font-size:11.5px">${n}</text></g>`).join('')}<rect class="bus" x="2" y="124" width="356" height="30" rx="4"/><text x="180" y="139">bus</text></svg>`;
}

deel(1, 'computer', 'Wat zit er in een computer?', {
  lead: 'Een server, een laptop en een smartphone zien er heel anders uit, maar vanbinnen hebben ze dezelfde soorten onderdelen. Hier zie je welke dat zijn en wat elk ervan doet.',
  bron: 'Opname 01 Les 1, 42:51–44:22 · slides 1, p. 14 · boek §1.4',
  bouw(root) {
    tekst(root, `<p>Bedenk wat een computer moet kunnen, en je vindt de onderdelen zelf. Er moeten gegevens binnenkomen, en daarvoor dient de <b>input</b>, zoals een toetsenbord of een microfoon. Jij moet het resultaat krijgen, en dat doet de <b>output</b>, zoals een scherm of een luidspreker. Ondertussen moeten het programma en zijn gegevens ergens staan, in het <b>memory</b>.</p>
      <p>Dan blijft het verwerken zelf over. Een programma bestaat uit <b>instructies</b>, en elke instructie is één kleine opdracht, zoals ‘tel deze twee getallen op’. Het <b>datapath</b> voert de bewerkingen uit. De <b>control</b> leest de instructies en zegt aan de andere onderdelen wat ze moeten doen. Het boek noemt ze de spieren en de hersenen. Samen vormen ze de <b>processor</b> of <b>CPU</b> (central processing unit). Elke computer, vroeger en nu, bestaat uit deze vijf onderdelen: input, output, memory, datapath en control.</p>
      <p>De onderdelen wisselen gegevens uit via een <b>bus</b>, een bundel draden waarop ze allemaal aangesloten zijn.</p>
      ${computerSchema()}
      <h2>Wat gebeurt er als je een foto opent?</h2>
      <p>In de figuur staan twee soorten geheugen. Waarom dat zo is, zie je als je volgt wat er over de bus gaat wanneer je op een foto klikt.</p>
      ${tabel(['', 'Van', 'Naar', 'Wat gaat er over de bus?'], [
        ['1', 'muis', 'primary memory', 'je klik, zodat het programma weet welke foto je wil zien'],
        ['2', 'secondary memory', 'primary memory', 'het programma en de foto'],
        ['3', 'primary memory', 'processor', 'de instructies, een voor een'],
        ['4', 'primary memory', 'processor en terug', 'de getallen van de foto, en de berekende kleur van elke pixel'],
        ['5', 'primary memory', 'scherm', 'de pixels']])}
      <p>Stap 2 lijkt een omweg. Eigenlijk wil je één geheugen dat snel, groot en goedkoop is en dat niets vergeet. Zo’n geheugen bestaat niet, en daarom combineert een computer er twee. <b>Primary memory</b> (ook main memory) is snel maar duur, en het is <b>volatile</b>. Valt de stroom weg, dan is de inhoud verdwenen. Hier staan de programma’s die nu lopen. <b>Secondary memory</b> is trager maar goedkoper, dus ook groter, en het is <b>nonvolatile</b>. Hier staat alles wat je bewaart. Valt de stroom uit voor je een tekst opslaat, dan ben je hem kwijt, omdat hij enkel in primary memory stond.</p>
      ${extra(`<h2>Hoe groot is het verschil?</h2>
      <p>Primary memory bestaat uit <b>DRAM</b> (dynamic random access memory). Random access betekent dat elke plaats even snel bereikbaar is, anders dan bij een band die je eerst moet doorspoelen. Voor secondary memory gebruikt men flash of een magnetische schijf. Een <b>magnetische schijf</b> heeft draaiende platen en is daardoor traag. <b>Flash</b> heeft geen bewegende delen, is stevig en zuinig, en zit dus in elke smartphone. Het verslijt wel, want na 100 000 tot 1 000 000 keer schrijven gaat een bit stuk. Daarom spreidt het systeem het schrijven over het hele geheugen.</p>
      <p>In de tabel is een nanoseconde (ns) een miljardste van een seconde, een microseconde (µs) een miljoenste en een milliseconde (ms) een duizendste. De laatste kolom vergroot alles, alsof DRAM één seconde nodig had.</p>
      ${tabel(['', 'Toegangstijd', 'Prijs per GB', 'Als DRAM 1 s duurde'], [['DRAM', '50 ns', '$ 5–10 (2012)', '1 seconde'], ['Flash', '5–50 µs', '$ 0,06–0,12 (2020)', `${komma(5e-6 / 50e-9 / 60, 1)} tot ${komma(50e-6 / 50e-9 / 60, 0)} minuten`], ['Schijf', '5–20 ms', '$ 0,01–0,02 (2020)', `${komma(5e-3 / 50e-9 / 86400, 1)} tot ${komma(20e-3 / 50e-9 / 86400, 1)} dagen`]])}`, 'uit het boek; module 6 geeft de tijden wel')}
      <p>Zelfs DRAM is voor de processor nog traag. Daarom zit er in de processor een klein en heel snel geheugen, de <b>cache</b>, met een kopie van wat hij vaak nodig heeft. Een cache bestaat uit <b>SRAM</b> (static random access memory), dat sneller is dan DRAM, maar ook duurder. Module 6 gaat daarover.</p>
      ${extra(`<h2>Een echte smartphone</h2>
      <p>Het boek opent een iPhone XS Max. De meeste onderdelen dienen voor input en output: het aanraakscherm, twee camera’s, microfoon, luidsprekers, wifi en bluetooth. Het rekenwerk gebeurt op één klein plaatje elektronica, een <b>chip</b>, met zes processoren erop. Daarbij zitten het DRAM en 64 GiB flash. Alles samen past dat op een printplaat die veel kleiner is dan de batterij.</p>`)}
      <p>De processor en het geheugen vullen de rest van deze cursus. Input en output nemen de meeste plaats in, en die bekijken we daarom eerst kort.</p>`);
    kern(root, ['De vijf onderdelen zijn <b>input, output, memory, datapath en control</b>. Datapath en control vormen samen de <b>processor</b>.', '<b>Primary memory</b> is snel, duur en volatile. <b>Secondary memory</b> is traag, goedkoop en nonvolatile.', 'Een programma moet in primary memory staan voor de processor het uitvoert.']);
  },
});

/* Eén pixel van een LCD, met of zonder stroom op de kristallen */
function lcd(stroom) {
  const o = !stroom, p = (x, t, u, h) => `<rect class="filter" x="${x}" y="30" width="40" height="110"/>${[0, 1, 2].map(k => h ? `<path class="spleet" d="M${x + 6} ${55 + k * 30}H${x + 34}"/>` : `<path class="spleet" d="M${x + 10 + k * 10} 38V132"/>`).join('')}<text class="as" x="${x + 20}" y="154">${t}</text><text class="as" x="${x + 20}" y="170">${u}</text>`;
  return `<svg class="beeld lcd" style="max-width:516px" viewBox="0 20 430 160" role="img" aria-label="${o ? 'Zonder stroom gaat het licht door' : 'Met stroom wordt het licht tegengehouden'}"><path class="licht" d="M40 85H72M112 85H142M264 85H292${o ? 'M332 85H364' : ''}"/><circle class="lamp" cx="24" cy="85" r="18"/><text class="as" x="24" y="154">lamp</text>${p(72, 'filter 1', 'verticaal', 0)}${p(292, 'filter 2', 'horizontaal', 1)}<rect class="kristal" x="142" y="30" width="122" height="110"/>${Array.from({ length: 6 }, (_, k) => { const h = o ? k * 18 * Math.PI / 180 : 0, x = 156 + k * 18.5, s = Math.sin(h) * 9, c = Math.cos(h) * 28; return `<path class="staaf" d="M${x - s} ${85 - c}L${x + s} ${85 + c}"/>`; }).join('')}<text class="as" x="203" y="154">kristallen</text><rect class="pix ${o ? 'aan' : ''}" x="364" y="50" width="56" height="70"/><text class="as" x="392" y="154">pixel</text></svg>`;
}

deel(1, 'scherm', 'Input, output en netwerk', {
  lead: 'Een programma krijgt gegevens van toestellen zoals een toetsenbord, en stuurt zijn resultaat naar een scherm of een netwerk. Die toestellen zijn sterk veranderd, maar de manier waarop een computer ermee omgaat, bleef bijna dezelfde.',
  bron: 'Opname 01 Les 1, 53:17–55:14 · slides 1, p. 23 · boek §1.4',
  bouw(root) {
    const P = 2048 * 1536, kleur = (n, ...k) => [`<span class="tint" style="background:rgb(${k})"></span> ${n}`, ...k, `<code>${k.map(q => inBits(q)).join(' ')}</code>`];
    tekst(root, `<p>In de jaren 1960 typte je op een soort typemachine, en de computer drukte zijn antwoord op papier af. Daarna kwamen schermen die enkel letters toonden, en later schermen met vensters en een muis, die de Macintosh van Apple bekend maakte. Vandaag kijk je naar een 4K-scherm. Toch is er voor de computer weinig veranderd. Er gaan nog altijd bits naar de gebruiker en er komen bits terug, alleen zijn het er veel meer.</p>
      <p>Daarom kan een programma al die toestellen op dezelfde, eenvoudige manier bekijken.</p>
      ${tabel(['In- of uitvoer', 'Zo ziet een programma ze', 'Voorbeeld'], [
        ['Tekst', 'een <b>stream</b>: een reeks tekens na elkaar', '<code>print</code> en <code>input</code> in Python'],
        ['Beeld', 'een <b>tweedimensionale array</b> van pixels: rijen en kolommen, elk met een kleur', 'de pixel op rij 10, kolom 20 wordt rood'],
        ['Muis en toetsen', 'een stroom van <b>events</b>: gebeurtenissen na elkaar', 'er werd geklikt op rij 300, kolom 40']])}
      <h2>Een beeld in bits</h2>
      ${extra(`<p>Neem het beeld. Bij een kleurenscherm krijgt elke pixel drie getallen, voor rood, groen en blauw (<b>RGB</b>). Met 8 bits per getal is dat 24 bits per pixel, genoeg voor ${macht(2, 24)} of ruim 16 miljoen kleuren.</p>
      ${tabel(['Kleur', 'Rood', 'Groen', 'Blauw', 'Bits'], [kleur('rood', 255, 0, 0), kleur('geel', 255, 255, 0), kleur('wit', 255, 255, 255), kleur('donkergrijs', 72, 72, 72)])}
      <p>Het hele beeld staat in een stuk geheugen dat de <b>frame buffer</b> heet, en het scherm leest dat telkens opnieuw uit. Wil een programma iets anders tonen, dan past het de bits in de frame buffer aan. Een tablet met 2048 bij 1536 pixels heeft daarvoor 2048 × 1536 × 3 bytes nodig, ongeveer ${komma(P * 3 / 1e6, 1)} MB per beeld.</p>`)}
      ${extra(`<h2>Van bits naar licht</h2>
      <p>De meeste schermen zijn een <b>liquid crystal display</b> (LCD). Zo’n scherm maakt zelf geen licht. Erachter zit een lamp, en elke pixel laat dat licht door of houdt het tegen. Licht is een golf die in een bepaalde richting trilt. Het eerste filter laat enkel licht door dat verticaal trilt, het tweede enkel licht dat horizontaal trilt. Samen zouden ze dus alles tegenhouden, maar ertussen zitten vloeibare kristallen.</p>
      <p>Zonder stroom vormen de kristallen een spiraal. Die draait het licht een kwartslag, zodat het ook door het tweede filter geraakt. De pixel is licht.</p>
      ${lcd(false)}
      <p>Zet je er stroom op, dan gaan de kristallen recht staan en draaien ze het licht niet meer. Het tweede filter houdt het tegen en de pixel blijft donker.</p>
      ${lcd(true)}
      <p>In een <b>active matrix display</b> heeft elke pixel een eigen schakelaartje dat de stroom precies regelt, en dat geeft een scherper beeld. Bij kleur zijn het er drie, een voor elke kleur.</p>
      <p>Een <b>touchscreen</b> is tegelijk input. Meestal ligt er op het glas een doorzichtige laag die elektriciteit geleidt. Je vinger geleidt ook en verstoort het elektrische veld, en het scherm meet waar dat gebeurt. Omdat dat op meerdere plaatsen tegelijk kan, herkent het ook gebaren.</p>
      <h2>Verbonden met andere computers</h2>
      <p>Ook een netwerk is input en output, want er gaan bits in en uit. Het levert drie voordelen op. Computers wisselen snel gegevens uit (<b>communication</b>) en delen toestellen zoals een printer (<b>resource sharing</b>). Je kan ook een computer gebruiken die ver weg staat (<b>nonlocal access</b>).</p>
      <p>Een <b>local area network</b> (LAN) verbindt computers in één gebouw. Ethernet is het bekendste voorbeeld, met kabels tot een kilometer lang en snelheden tot 100 gigabit per seconde. Een <b>wide area network</b> (WAN) overspant honderden kilometers of een continent, meestal via glasvezel die een telecombedrijf verhuurt. Zulke netwerken zijn de ruggengraat van het internet. Bij een draadloos netwerk delen alle toestellen in de buurt dezelfde radiogolven, en dus ook de snelheid. Doordat de chips ervoor goedkoop werden, konden smartphones doorbreken.</p>
      <p>Let op de eenheid, want netwerken meet je in <b>bits</b> per seconde, bestanden in <b>bytes</b>. Een film van 4 GB telt 32 gigabit. Over het eerste Ethernet, van 10 megabit per seconde, duurt dat minstens ${komma(32e9 / 1e7 / 60, 0)} minuten. Over een netwerk van 1 gigabit per seconde zijn het ${komma(32e9 / 1e9, 0)} seconden.</p>`)}
      <p>Een programma hoeft van kristallen of glasvezel niets te weten. Het ziet pixels, tekens en events. Details zo verbergen is het belangrijkste idee van deze module, en het volgende deel gaat erover.</p>`);
    kern(root, ['Een programma ziet tekst als een <b>stream</b>, een beeld als een <b>array van pixels</b> en de muis als een reeks <b>events</b>.', `Een pixel telt vaak 24 bits. Het hele beeld staat in de <b>frame buffer</b>. ${NIET}`, `Een <b>LCD</b> maakt geen licht, maar laat licht door of houdt het tegen. ${NIET}`, `Een <b>LAN</b> verbindt computers dichtbij, een <b>WAN</b> over grote afstand. ${NIET}`]);
  },
});

deel(1, 'lagen', 'Abstractielagen', {
  lead: 'Een processor telt miljarden onderdelen, en niemand kan die allemaal tegelijk overzien. Daarom verdeelt men een computer in lagen, zodat je er telkens maar één hoeft te begrijpen.',
  bron: 'Opname 01 Les 1, 26:42–36:19 en 1:02:26–1:02:54 · slides 1, p. 5–7 en 30 · boek §1.2',
  bouw(root) {
    const w = Riscv.codeer({ naam: 'add', rd: 10, rs1: 10, rs2: 11 });
    tekst(root, `<p>Een computer tot in elk detail begrijpen lukt niet. In de les wordt geschat dat op een gewone laptop 100 tot 200 miljoen regels programmacode staan. Lees je elke seconde één regel, dag en nacht, dan ben je voor 100 miljoen regels ruim ${komma(1e8 / 86400 / 365, 0)} jaar bezig. De processor van zo’n laptop telt 1 tot 5 miljard <b>transistoren</b>, piepkleine elektrische schakelaars. In de nieuwste chips zijn het er tientallen miljarden.</p>
      <h2>Details weglaten</h2>
      <p>Dat mensen zulke systemen toch bouwen, komt door <b>abstractie</b>. Je laat details weg en houdt enkel over wat je voor een bepaald doel nodig hebt. Je kent dat van een metroplan. Het toont haltes en lijnen, maar geen afstanden of bochten. Voor een reiziger is dat ideaal, voor wie een tunnel moet herstellen is het nutteloos. Beslissen wat je mag weglaten is net het moeilijke, en het hangt af van wat je wil begrijpen.</p>
      <p>Van een computer kan je daarom verschillende beelden maken. Elk beeld heet een <b>abstract machine</b>.</p>
      ${tabel(['Je wil begrijpen', 'Dan is een computer', 'Wat laat je weg?'], [
        ['hoe een app werkt', 'een machine die Python of C uitvoert', 'alles wat met de hardware te maken heeft'],
        ['hoe een processor werkt', 'een machine die eenvoudige instructies uitvoert', 'waarvan ze gemaakt is'],
        ['hoe je een processor bouwt', 'een elektronische schakeling', 'hoe één schakelaar precies werkt']])}
      <p>Het eerste beeld ken je al. De volledige beschrijving van Python telt zo’n 200 bladzijden, en dat kan één mens wel begrijpen. Over de hardware leer je er niets uit.</p>
      <h2>Lagen op elkaar</h2>
      <p>Die beelden staan niet los van elkaar. Python of C wordt uitgevoerd met eenvoudige instructies, en die instructies worden uitgevoerd door een schakeling. Een computersysteem is dus een stapel lagen, en elke laag is gebouwd met de laag eronder.</p>
      ${lagenfiguur()}
      <p>De blauwe lagen zijn talen, en bij elke taal hoort één abstracte machine. De grijze lagen maken de sprong naar de taal eronder. Wat elke laag doet, zie je het best als je één optelling volgt, van boven naar beneden.</p>
      <h2>De reis van a + b</h2>
      <p>Bovenaan schrijf je een functie. We gebruiken C in plaats van Python, maar de twee lijken op elkaar. In C zet je voor elke naam welke soort waarde erin zit, en <code>int</code> is een geheel getal.</p>
      ${naast('def som(a, b):\n    return a + b', 'int som(int a, int b) {\n    return a + b;\n}', 'Python', 'C')}
      <p>De processor begrijpt deze tekst niet. Een <b>compiler</b> vertaalt hem daarom vooraf naar instructies. Een <b>interpreter</b>, zoals bij Python, leest het programma en voert het meteen uit. Voor de optelling maakt de compiler één instructie.</p>
      ${code('add a0, a0, a1')}
      <p>De namen a en b zijn verdwenen. De getallen staan nu in a0 en a1. Dat zijn <b>registers</b>, kleine geheugenplaatsen in de processor zelf. De instructie telt <code>a0</code> en <code>a1</code> op en zet de som in <code>a0</code>. In de computer staat die instructie als 32 bits.</p>
      ${code(inBits(w, 32))}
      <p>Welke instructies er bestaan en welke bits erbij horen, ligt vast in de <b>ISA</b>. De <b>processor</b> is de machine die zich aan die afspraak houdt. Neem de oproep <code>som(5, 3)</code>. De processor leest de 32 bits, haalt 5 en 3 uit de registers, telt ze op en schrijft 8 in a0.</p>
      <p>Ook die processor moet iemand ontwerpen. Dat gebeurt in een <b>hardware description language</b>, een taal om schakelingen te beschrijven. De bekendste zijn Verilog en VHDL, en SystemVerilog is een uitbreiding van Verilog. Een schakeling die optelt, beschrijf je zo.</p>
      ${code('assign som = a + b;')}
      <p>Dit lijkt op C, maar het betekent iets anders. Het is geen opdracht die één keer uitgevoerd wordt, maar een stuk elektronica waar altijd de som van a en b uitkomt. Software maakt er een plan van schakelaars en draden van. Helemaal onderaan zijn dat transistoren. Een 1 is daar een hoge spanning op een draad en een 0 een lage. Het resultaat 8 is dan acht draden met <code>${inBits(8)}</code>.</p>
      <p>Je zou nog dieper kunnen gaan, tot bij halfgeleiders en kwantumfysica. Daar stopt deze cursus. We nemen aan dat transistoren bestaan en werken.</p>
      <h2>Wat levert dat op?</h2>
      <p>Lagen maken een computer niet enkel begrijpelijk. Je kan een laag ook vervangen zonder de rest te veranderen. Een nieuwe processor voert je oude programma’s uit, zolang hij dezelfde ISA heeft. En je kan een laag hergebruiken, want één compiler dient voor alle C-programma’s.</p>
      <p>Eén vraag blijft wel open. Waarom zit er tussen C en de schakeling nog een extra taal?</p>`);
    kern(root, ['<b>Abstractie</b> laat details weg die voor je doel niet tellen.', 'Een computer is een stapel <b>abstract machines</b>. Elke laag is gebouwd met de laag eronder en verbergt haar details.', 'De drie talen van deze cursus zijn <b>C</b>, <b>RISC-V</b> en <b>SystemVerilog</b>.', 'De <b>compiler</b> verbindt C met de ISA. De <b>processor</b> verbindt de ISA met de schakeling.']);
  },
});

deel(1, 'talen', 'Van C naar nullen en enen', {
  lead: 'Je schrijft een programma in een taal zoals C of Python, maar een processor voert enkel heel eenvoudige instructies uit. Hier zie je waarom dat zo is, en hoe je programma toch bij de processor raakt.',
  bron: 'Opname 01 Les 1, 36:19–39:35 · slides 1, p. 8–9 · boek §1.3',
  bouw(root) {
    const X = 5, bits = o => `<code>${inBits(Riscv.codeer(o), 32)}</code>`, h = v => `<code>${v.toString(16).padStart(8, '0')}</code>`, sw = Riscv.codeer({ naam: 'sw', rs1: 2, rs2: 8, imm: 28 });
    tekst(root, `<p>Een processor die rechtstreeks C of Python uitvoert, is veel te moeilijk om te bouwen. In één regel C kunnen haakjes, functies en lussen staan, en een schakeling die dat allemaal begrijpt, zou enorm worden. Heel eenvoudige stappen kan een schakeling wel goed uitvoeren. Zelf schrijven wil je die dan weer niet, omdat je er zo veel nodig hebt. Neem deze functie, die een kwadraat berekent.</p>
      ${code('int square(int num) {\n    return num * num;\n}', { titel: 'C' })}
      <p>Dit kan de compiler ervan maken voor een RISC-V-processor. Je hoeft de instructies nog niet te kennen. Kijk enkel hoeveel er nodig zijn en hoe weinig elke instructie doet.</p>
      ${tabel(['Instructies', 'Wat gebeurt er?'], [
        ['<code>addi sp,sp,-32</code><br><code>sw s0,28(sp)</code><br><code>addi s0,sp,32</code>', 'Maak plaats vrij in het geheugen.'],
        ['<code>sw a0,-20(s0)</code>', 'Bewaar num in het geheugen.'],
        ['<code>lw a5,-20(s0)</code>', 'Haal num weer op, in register a5.'],
        ['<code>mul a5,a5,a5</code>', 'Vermenigvuldig a5 met zichzelf.'],
        ['<code>mv a0,a5</code>', 'Zet het resultaat in a0, waar het verwacht wordt.'],
        ['<code>lw s0,28(sp)</code><br><code>addi sp,sp,32</code><br><code>jr ra</code>', 'Ruim op en keer terug.']])}
      <p>C is dus aangenaam om te schrijven maar moeilijk om uit te voeren. Bij instructies is het omgekeerd. Daarom verdeelt men het werk. Jij schrijft in een <b>high-level language</b> zoals C of Python, een programma vertaalt, en de processor voert eenvoudige instructies uit.</p>
      <h2>Assembly en machine language</h2>
      <p>De instructies hierboven staan in <b>assembly language</b>. Elke instructie heeft er een korte naam, zodat mensen ze kunnen lezen. De processor zelf begrijpt enkel <b>machine language</b>, waarin elke instructie een reeks bits is. De vertaling gebeurt daarom in twee stappen. De compiler maakt assembly van C, en de <b>assembler</b> maakt er bits van. Sommige compilers slaan de tussenstap over.</p>
      ${keten([['C', 'high-level language'], ['Compiler', '', 'prog'], ['Assembly', 'instructies met een naam'], ['Assembler', '', 'prog'], ['Machine language', 'bits']])}
      <p>Vraag je de compiler om te <b>optimaliseren</b>, dan laat hij overbodige instructies weg. Van de functie blijven er dan maar twee over. Met <code>mul</code> wordt a0 met zichzelf vermenigvuldigd, en <code>ret</code> keert terug. Zo ziet de oproep <code>square(${X})</code> eruit, met rechts wat er na elke instructie in register a0 staat.</p>
      ${tabel(['Assembly', 'Machine language', 'a0'], [['<span class="zacht">begin</span>', '', X], ['<code>mul a0,a0,a0</code>', bits({ naam: 'mul', rd: 10, rs1: 10, rs2: 10 }), `<b>${X * X}</b>`], ['<code>ret</code>', bits({ naam: 'jalr', rd: 0, rs1: 1, imm: 0 }), X * X]])}
      <h2>En dan de schakeling</h2>
      <p>Ook de laatste stap kan je volgen. Neem uit de eerste lijst de instructie <code>sw s0,28(sp)</code>. Ze bewaart de inhoud van register s0 in het geheugen, 28 plaatsen voorbij de plaats die in register <code>sp</code> staat. In de processor lopen getallen over bundels van 32 draden, met op elke draad een 0 of een 1. Zo’n getal schrijft men kort met 8 <b>hexadecimale</b> cijfers. Dat zijn cijfers die tot vijftien tellen, met de letters a tot f na de 9, zodat één cijfer precies vier bits voorstelt. Op slide 9 staan deze waarden op de draden.</p>
      ${tabel(['Op de draden', 'Betekenis'], [
        [h(sw), 'de instructie <code>sw s0,28(sp)</code> zelf'],
        [h(0x100), 'de plaats in het geheugen waar die instructie staat'],
        [h(0x104), 'de plaats van de volgende instructie, 4 bytes verder'],
        [h(0x200), 'de inhoud van register <code>sp</code>'],
        [h(28), 'het getal 28'],
        [h(0x200 + 28), 'de som van die twee: hier wordt er geschreven'],
        [h(0x01234567), 'de inhoud van register s0, die geschreven wordt']])}
      <p>De inhoud van alle registers en van het geheugen heet samen de <b>toestand</b>. Die bepaalt wat er op de draden staat. Een <b>klok</b> geeft het tempo aan. Dat is een signaal dat de hele tijd omhoog en omlaag gaat, en telkens als het omhooggaat, springt de schakeling naar haar volgende toestand. In de eenvoudigste processor hoort bij elke tik één instructie. Een programma uitvoeren is dan niets anders dan de klok laten tikken. Zo’n processor bouw je in module 5.</p>
      ${extra(`<h2>Waarom niemand nog bits schrijft</h2>
      <p>De eerste programmeurs schreven wel rechtstreeks bits. Dat was zo vervelend dat ze de assembler uitvonden, en later de compiler. Een high-level language heeft drie voordelen. Je schrijft met woorden en formules, soms in een taal die voor één doel gemaakt is, zoals Fortran voor wetenschappelijk rekenen. Je hebt minder regels nodig, dus je werkt vlugger. En je programma hangt niet vast aan één processor, want met een andere compiler vertaal je het voor een andere machine.</p>
      <h2>Wat zit er nog tussen?</h2>
      <p>Compilers en assemblers horen bij de <b>systems software</b>, de laag tussen je toepassing en de hardware. Daar hoort ook het <b>operating system</b> bij, zoals Windows, Linux, iOS of Android. Het regelt de input en output, verdeelt het geheugen en zorgt dat programma’s de computer veilig delen. Ook de <b>loader</b>, die een programma in het geheugen zet, hoort erbij.</p>`)}
      <p>Al die software steunt uiteindelijk op één afspraak met de hardware, namelijk de instructies die de processor begrijpt. Die afspraak bekijken we nu.</p>`);
    kern(root, ['Een processor voert enkel <b>machine language</b> uit: eenvoudige instructies als bits.', '<b>Compiler</b>: van high-level language naar assembly. <b>Assembler</b>: van assembly naar machine language.', 'C is makkelijk te schrijven en moeilijk uit te voeren. Bij machine language is het omgekeerd.', 'Bij elke tik van de <b>klok</b> gaat de schakeling naar haar volgende toestand.', `Het <b>operating system</b> regelt input en output, geheugen, en het delen van de computer. ${NIET}`]);
  },
});

deel(1, 'isa', 'ISA en implementatie', {
  lead: 'Een goedkope en een dure laptop voeren dezelfde programma’s uit, ook al is de ene veel sneller. Dat kan omdat wat een processor doet, losstaat van hoe hij gebouwd is.',
  bron: 'Opname 01 Les 1, 32:25–33:16 en 44:22–45:26 · slides 1, p. 6–7 en 15 · boek §1.4 en §1.12',
  bouw(root) {
    tekst(root, `<p>Vergelijk het met een digitale klok. Wat ze doet, kan je beschrijven zonder haar open te maken. Ze houdt de tijd bij, toont die en heeft een wekker. Hoe ze dat doet, met een kwartskristal, lampjes en knoppen, is een andere vraag. Bij een processor maak je hetzelfde onderscheid.</p>
      <h2>Wat: de ISA</h2>
      <p>Software spreekt de hardware aan met instructies. Je kan ze zien als woorden, en de volledige woordenschat heet de <b>Instruction Set Architecture</b> (ISA), of kortweg architecture. Ze omvat alles wat je moet weten om een correct programma in machine language te schrijven, en zegt dus welke instructies en registers er zijn, en hoe je aan het geheugen en aan input en output geraakt. Het is de grens tussen software en hardware.</p>
      <p>Bekende ISA’s zijn x86 van Intel in veel laptops, ARM in smartphones en RISC-V in deze cursus. Ze verschillen in details, maar lijken eerder op dialecten van één taal dan op verschillende talen. Allemaal zien ze het geheugen als één lange rij bytes. En allemaal hebben ze instructies om te rekenen, om gegevens uit het geheugen te halen of erin te bewaren, en om naar een andere plaats in het programma te springen. Ken je er één, dan leer je de andere snel.</p>
      <p>De bits zijn wel anders. Een programma dat voor x86 vertaald is, werkt dus niet zomaar op ARM. De C-code kan je meestal houden, maar je hebt een andere compiler nodig.</p>
      <h2>Hoe: de implementatie</h2>
      <p>Een concrete processor die zich aan de ISA houdt, heet een <b>implementation</b>. Hoe hij vanbinnen gebouwd is, noemt men ook zijn <b>microarchitecture</b>. Van één ISA kunnen er veel implementaties bestaan. In de iPhone die we eerder openden, zie je dat zelfs op één chip. Er staan twee grote, snelle ARM-processoren op en vier kleine, zuinige. Ze begrijpen dezelfde instructies, dus een app kan op allebei lopen. Op een grote is ze sneller klaar, op een kleine spaart ze je batterij. Het resultaat is hetzelfde.</p>
      ${isafiguur()}
      <p>Boven de ISA zie je enkel software, eronder enkel hardware. Ze moeten elkaar niet kennen, want ze houden zich allebei aan dezelfde afspraak.</p>
      ${tabel(['', 'ISA', 'Implementatie'], [
        ['Vraag', 'Wat doet een instructie?', 'Hoe voert deze processor ze uit?'],
        ['Voorbeeld', '<code>add a0,a0,a1</code> zet de som van a0 en a1 in a0', 'welke schakeling optelt, en hoe snel de klok tikt'],
        ['Verandert het wat een programma berekent?', 'ja', 'nee, enkel hoe snel het klaar is'],
        ['Moet je opnieuw compileren?', 'ja, voor een andere ISA', 'nee']])}
      <p>Zo is ook de vraag van het begin beantwoord. De twee laptops hebben dezelfde ISA en een andere implementatie.</p>
      ${extra(`<h2>De grens met het operating system</h2>
      <p>Een gewoon programma gebruikt niet enkel instructies. Om een bestand te openen vraagt het hulp aan het operating system, dat de details van input en output verbergt. De instructies die gewone programma’s mogen gebruiken, vormen samen met de afspraken over het operating system de <b>application binary interface</b> (ABI). Hebben twee computers dezelfde ABI, dan werkt hetzelfde vertaalde programma op allebei.</p>`, 'uit het boek; de les gebruikt ABI enkel voor de namen van registers')}
      <h2>Voordeel en nadeel</h2>
      <p>Dankzij die vaste afspraak kunnen software en hardware los van elkaar verbeteren. Je koopt een nieuwe processor en al je programma’s lopen er meteen op. Er staat een nadeel tegenover. Net omdat iedereen op de ISA rekent, kan je ze moeilijk veranderen, en een goed idee dat een andere ISA vraagt, komt er dan niet.</p>
      <p>De afspraak blijft dus lang gelijk. Hoe kan het dan dat computers toch zo snel vooruitgaan?</p>`);
    kern(root, ['De <b>ISA</b> is de grens tussen software en hardware: welke instructies en registers er zijn, en wat ze doen.', 'Een <b>implementation</b> is een concrete processor die de ISA volgt. Haar bouw heet de <b>microarchitecture</b>.', 'Implementaties van dezelfde ISA voeren <b>dezelfde programma’s</b> uit. Ze verschillen in snelheid, kost en verbruik.', `De <b>ABI</b> is het deel van de ISA voor gewone programma’s, samen met de afspraken over het operating system. ${NIET}`]);
  },
});
