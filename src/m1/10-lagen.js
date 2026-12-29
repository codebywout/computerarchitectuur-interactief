/* Module 1 · wat een computer is, en waarom je hem in lagen bekijkt */
const bits8 = v => (v & 255).toString(2).padStart(8, '0');
/* Demo die een vak telkens opnieuw vult */
const wissel = (d, label, opties, begin, vul) => { let u; keuze(d, label, opties, begin, v => { u ??= add(d, '<div style="margin-top:12px"></div>'); u.innerHTML = ''; vul(u, String(v)); }); };

deel(1, 'digitaal', 'Eén machine voor alles', {
  lead: 'Je smartphone is telefoon, kaart, camera en spelconsole tegelijk. Hoe kan <b>één toestel</b> dat allemaal?',
  bron: 'Les 1 · slides 1 · boek §1.1',
  bouw(root) {
    tekst(root, `<p>Vijftig jaar geleden had je voor elke soort informatie iets anders nodig. Geluid zat als een groef in een plaat. Een foto zat op lichtgevoelig papier. Tekst stond gedrukt. Elk toestel kon maar één ding.</p>
      <p>Drie ideeën hebben dat veranderd. Samen maakten ze de <b>informatierevolutie</b> mogelijk.</p>
      <h2>Idee 1: alles wordt bits</h2>
      <p>Een <b>bit</b> is een 0 of een 1. Met een rij bits kan je bijna elke soort informatie voorstellen. De truc is telkens dezelfde: maak er eerst getallen van, en schrijf die getallen in bits.</p>`);
    const d = demo(root, 'Maak er bits van', '<p>Kies een soort informatie en verander ze.</p>');
    wissel(d, 'Soort informatie', [['getal', 'Getal'], ['tekst', 'Tekst'], ['beeld', 'Beeld'], ['geluid', 'Geluid']], 'getal', (u, v) => {
      if (v === 'getal') regelaars(u, [['g', 'Getal', 0, 255, 1, 77]], ({ g }) => { const w = $('[data-u]', u) || add(u, '<div data-u style="margin-top:12px"></div>'); w.innerHTML = `${tabel([128, 64, 32, 16, 8, 4, 2, 1], [bits8(g).split('').map(b => `<b>${b}</b>`)], { cls: 'regs' })}<p style="margin-top:8px">${g} = ${[128, 64, 32, 16, 8, 4, 2, 1].filter(x => g & x).join(' + ') || 0}. Elke plaats is twee keer zoveel waard als de plaats rechts ervan.</p>`; }, 0);
      if (v === 'tekst') {
        const i = add(u, '<div><label for="m1-t">Typ een woord (zonder accenten)</label><input id="m1-t" type="text" maxlength="8" value="Hallo" style="max-width:240px;display:block;margin-top:4px"></div>'), w = add(u, '<div style="margin-top:12px"></div>');
        const toon = () => { const t = [...$('input', i).value].filter(c => c.charCodeAt(0) < 128); w.innerHTML = `${tabel(['Teken', 'Getal', 'Bits'], t.map(c => [c === ' ' ? 'spatie' : veiligTekst(c), c.charCodeAt(0), `<code>${bits8(c.charCodeAt(0))}</code>`]), { cls: 'regs' })}<p style="margin-top:8px">Elk teken heeft een afgesproken getal. ${t.length} tekens zijn ${t.length * 8} bits.</p>`; };
        $('input', i).addEventListener('input', toon); toon();
      }
      if (v === 'beeld') {
        const P = [0, 0, 255, 255, 0, 0, 0, 255, 90, 90, 255, 0, 255, 90, 255, 255, 90, 255, 255, 90, 90, 90, 90, 255, 0, 255, 90, 90, 255, 0, 0, 0, 255, 255, 0, 0], S = [0, 90, 180, 255]; let n = 8;
        const el = add(u, `<div class="pixels"><div class="puzzel" role="group" aria-label="Pixels">${P.map((_, i) => `<button type="button" data-px="${i}"></button>`).join('')}</div><div></div></div>`);
        const toon = () => { el.querySelectorAll('[data-px]').forEach((b, i) => { b.style.background = `rgb(${P[i]},${P[i]},${P[i]})`; b.setAttribute('aria-label', `Pixel ${i + 1}: ${P[i]}`); b.setAttribute('aria-pressed', i === n); }); el.lastElementChild.innerHTML = `<p>Klik op een vakje om het lichter of donkerder te maken.</p><p>Een beeld is een rooster van <b>pixels</b>. Elke pixel is een getal: 0 is zwart, 255 is wit.</p><p>Pixel ${n + 1} heeft waarde <b>${P[n]}</b>, dus <code>${bits8(P[n])}</code>.</p><p>Het hele beeld: 36 pixels × 8 bits = 288 bits.</p>`; };
        el.addEventListener('click', e => { const b = e.target.closest('[data-px]'); if (b) { n = +b.dataset.px; P[n] = S[(S.indexOf(P[n]) + 1) % 4]; toon(); } }); toon();
      }
      if (v === 'geluid') regelaars(u, [['n', 'Metingen', 4, 40, 4, 12], ['b', 'Bits per meting', 1, 6, 1, 3]], ({ n, b }) => {
        const w = $('[data-u]', u) || add(u, '<div data-u style="margin-top:12px"></div>'), f = x => .5 + .3 * Math.sin(x * 9) + .15 * Math.sin(x * 23 + 1), X = x => 10 + x * 600, Y = y => 150 - y * 130, L = 2 ** b - 1;
        const q = Array.from({ length: n }, (_, k) => Math.round(f((k + .5) / n) * L));
        w.innerHTML = `<svg class="beeld golfje" style="max-width:640px" viewBox="0 0 620 160" role="img" aria-label="Geluidsgolf met ${n} metingen">${q.map((g, k) => `<rect x="${X(k / n) + 1}" y="${Y(g / L)}" width="${600 / n - 2}" height="${Math.max(1, 150 - Y(g / L))}"/>`).join('')}<path d="M${Array.from({ length: 121 }, (_, k) => `${X(k / 120)} ${Y(f(k / 120))}`).join('L')}"/></svg><p style="margin-top:8px">Geluid is een golf. Je meet haar hoogte op vaste momenten. Meer metingen en meer bits volgen de golf beter, maar kosten meer plaats: ${n} × ${b} = <b>${n * b} bits</b>.</p>`;
      }, 0);
    });
    tekst(root, `<p>Video is een reeks beelden, dus ook dat zijn getallen. Zelfs een <b>programma</b> stel je voor met bits. Dat wordt belangrijk in module 2.</p>
      <p>Niet alles lukt al. Voor geur bijvoorbeeld bestaat nog geen goede digitale voorstelling.</p>
      <h2>Idee 2: één machine, elk programma</h2>
      <p>Is alles bits, dan hoef je maar één soort machine te bouwen: een machine die bits verwerkt. Wat ze met die bits doet, staat in een <b>programma</b>. Een ander programma maakt er een ander toestel van. Zo’n machine heet een <b>universele digitale computer</b>.</p>`);
    const e = demo(root, 'Zelfde machine, zelfde data, ander programma', '<p>De data zijn steeds dezelfde 16 bits. Kies welk programma de computer uitvoert.</p>');
    wissel(e, 'Programma', [['som', 'Tel op'], ['tekst', 'Toon als tekst'], ['pixels', 'Toon als pixels']], 'som', (u, v) => {
      u.innerHTML = `${keten([['Data', '01001000 01101001'], ['Computer', { som: 'programma “tel op”', tekst: 'programma “tekst”', pixels: 'programma “pixels”' }[v]], ['Resultaat', { som: '72 + 105 = 177', tekst: 'Hi', pixels: '<span class="tint" style="background:rgb(72,72,72)"></span><span class="tint" style="background:rgb(105,105,105)"></span>' }[v]]])}<p>${{ som: 'Dit programma leest twee getallen: 72 en 105.', tekst: 'Dit programma zoekt welke tekens bij 72 en 105 horen: H en i.', pixels: 'Dit programma tekent twee grijze vakjes met helderheid 72 en 105.' }[v]} De bits zeggen zelf niet wat ze betekenen. Dat bepaalt het programma.</p>`;
    });
    tekst(root, `<p>Er zijn grenzen. Een echte computer heeft geen oneindig geheugen. En er bestaan vragen waarvan bewezen is dat geen enkele computer ze ooit kan berekenen.</p>
      <h2>Idee 3: alles verbonden</h2>
      <p>Bits kan je kopiëren en over een draad of door de lucht sturen. Eén wereldwijd netwerk, het internet, verbindt al die computers. Dat heet <b>universele digitale communicatie</b>.</p>
      <h2>Waarover gaat deze cursus?</h2>
      <p>Deze cursus gaat over idee 2: <b>hoe bouw je zo’n universele computer?</b> Daarvoor heb je ook een deel van idee 1 nodig. Idee 3 hoort bij andere vakken.</p>
      <p>Kan je programmeren in Python, dan weet je al hoe je een computer iets laat doen. Je weet dan nog niet hoe je een toestel bouwt dat Python uitvoert. Dat tweede leer je hier.</p>`);
    check(root, 'Een muziekspeler uit 1980 kan geen navigatie. Een smartphone krijgt navigatie door een app te installeren. Welk idee zie je hier?', [['Alles wordt bits', 'Dat helpt, maar verklaart niet waarom hetzelfde toestel iets nieuws kan.'], ['Eén machine voert elk programma uit', ''], ['Alles is verbonden', 'Het netwerk brengt de app naar je toestel, maar voert ze niet uit.']], 1, 'De hardware blijft gelijk. Enkel het programma is nieuw.');
    kern(root, ['<b>Universele digitale voorstelling</b>: getallen, tekst, beeld, geluid en programma’s schrijf je allemaal als bits.', '<b>Universele digitale computer</b>: één machine voert in principe elke verwerking uit. Het programma bepaalt welke.', '<b>Universele digitale communicatie</b>: één netwerk verbindt alle computers.']);
  },
});

deel(1, 'soorten', 'Soorten computers', {
  lead: 'Hoeveel computers heb je thuis? Tel ook de <b>wasmachine</b>, de tv en de auto mee.',
  bron: 'Aanvulling uit het boek §1.1',
  bouw(root) {
    tekst(root, `<p>De meeste computers zie je niet. Ze zitten in een ander toestel. Alle computers gebruiken dezelfde technologie, maar ze zijn gebouwd voor een ander <b>doel</b>. Daarom kiezen ontwerpers telkens iets anders.</p>
      ${tabel(['Soort', 'Waarvoor?', 'Wat telt het meest?'], [
        ['<b>Personal computer (PC)</b>', 'één gebruiker, met programma’s van anderen', 'goede performance voor een lage prijs'],
        ['<b>Server</b>', 'grote programma’s of veel kleine taken, voor veel gebruikers, via een netwerk', 'veel werk aankunnen en niet uitvallen (dependability)'],
        ['<b>Supercomputer</b>', 'de krachtigste servers, voor zware wetenschap zoals het weer voorspellen', 'de hoogste performance, voor tientallen tot honderden miljoenen dollars'],
        ['<b>Embedded computer</b>', 'één vaste taak binnen een ander toestel: auto, tv, vliegtuig', 'net snel genoeg, goedkoop, zuinig, en vaak heel betrouwbaar']])}
      <p>Embedded computers zijn de <b>grootste groep</b>. Hangen veel van die kleine toestellen draadloos aan het internet, dan spreekt men van het <b>Internet of Things</b> (IoT).</p>`);
    sorteer(root, 'Welke soort computer is dit?', ['PC', 'Server', 'Supercomputer', 'Embedded'], [
      ['De computer die de airbag van een auto bedient', 3, 'Hij doet één vaste taak binnen een ander toestel. Een fout is hier gevaarlijk, dus hij moet heel betrouwbaar zijn.'],
      ['Je laptop', 0, 'Eén gebruiker, veel verschillende programma’s.'],
      ['De computer die een website naar duizenden bezoekers stuurt', 1, 'Veel kleine taken voor veel gebruikers, via een netwerk.'],
      ['Een zaal met honderdduizenden processoren die het klimaat berekent', 2, 'Eén enorme wetenschappelijke berekening.'],
      ['De processor in een muziekspeler', 3, 'Hij moet net snel genoeg zijn. Daarna tellen enkel prijs en verbruik.'],
    ], 'Kies een soort.');
    tekst(root, `<h2>Het post-PC-tijdperk</h2>
      <p>Veertig jaar geleden verdrong de PC de grote computers. Nu is er weer zo’n verschuiving. Sinds 2011 maakt men meer smartphones dan PC’s.</p>
      <ul><li>De plaats van de PC wordt ingenomen door het <b>personal mobile device (PMD)</b>: een smartphone of tablet. Het werkt op een batterij, is draadloos verbonden, en je installeert apps.</li>
      <li>De plaats van de gewone server wordt ingenomen door <b>cloud computing</b>: grote verzamelingen servers die diensten leveren via het internet. Ze staan in reusachtige datacenters, <b>Warehouse Scale Computers</b>, met bijvoorbeeld 50 000 servers.</li></ul>
      <p>Die twee werken samen. Bij een kaartenapp toont je telefoon de kaart, maar de route wordt in de cloud berekend:</p>
      ${keten([['PMD', 'toont en leest je vinger'], ['Netwerk', 'stuurt de vraag door'], ['Cloud', 'rekent en bewaart']])}
      ${kader('Software as a Service (SaaS)', '<p>Software die je via het internet gebruikt, meestal in een browser, in plaats van ze volledig op je eigen toestel te installeren. Voorbeelden: een zoekmachine en een sociaal netwerk.</p>')}
      <h2>Waarom kan dit nu pas?</h2>
      <p>Telkens als rekenen tien keer goedkoper wordt, worden nieuwe toepassingen haalbaar. Computers in auto’s, mobiele telefoons, het uitlezen van DNA, het web en zoekmachines waren ooit sciencefiction. Het boek noemt de informatierevolutie daarom de derde grote revolutie, na die van de landbouw en de industrie.</p>
      <h2>Hoe groot is een terabyte?</h2>
      <p>Geheugens worden zo groot dat je voorvoegsels nodig hebt. Daar zit een valkuil. Vroeger betekende kilobyte soms 1000 bytes en soms 1024 bytes (2¹⁰). Nu zijn er twee reeksen namen:</p>`);
    const d = demo(root, 'Decimaal of binair', '<p>Schuif naar grotere eenheden. Hoe evolueert het verschil?</p>'), N = [['kilobyte', 'KB', 'kibibyte', 'KiB'], ['megabyte', 'MB', 'mebibyte', 'MiB'], ['gigabyte', 'GB', 'gibibyte', 'GiB'], ['terabyte', 'TB', 'tebibyte', 'TiB'], ['petabyte', 'PB', 'pebibyte', 'PiB'], ['exabyte', 'EB', 'exbibyte', 'EiB']], sup = n => `<sup>${n}</sup>`;
    regelaars(d, [['n', 'Stap', 1, 6, 1, 4]], ({ n }) => { const w = $('[data-u]', d) || add(d, '<div data-u style="margin-top:12px"></div>'), [a, b, c, e] = N[n - 1]; w.innerHTML = `${tabel(['', 'Naam', 'Aantal bytes'], [['<b>Decimaal</b>', `${a} (${b})`, `10${sup(3 * n)} = 1000${sup(n)}`], ['<b>Binair</b>', `${c} (${e})`, `2${sup(10 * n)} = 1024${sup(n)}`]])}<p style="margin-top:8px">Een ${c} is <b>${komma((1.024 ** n - 1) * 100, 0)} %</b> groter dan een ${a}.</p>`; }, 0);
    uitgewerkt(root, 'De verdwenen gigabytes', 'Je koopt een schijf van 1 TB. Een programma dat in GiB telt, toont maar 931. Is de schijf kapot?', ['1 TB is 10¹² bytes.', '1 GiB is 2³⁰ = 1 073 741 824 bytes.', `10¹² / 2³⁰ ≈ ${komma(1e12 / 2 ** 30, 0)} GiB. De schijf is in orde, enkel de eenheid verschilt.`]);
    kern(root, ['Er zijn <b>PC’s, servers (met supercomputers als top) en embedded computers</b>. Embedded computers zijn de grootste groep.', 'In het <b>post-PC-tijdperk</b> werken personal mobile devices samen met de <b>cloud</b>.', '1 KB = 10³ bytes, 1 KiB = 2¹⁰ bytes. Het verschil groeit bij grotere eenheden.']);
  },
});

/* Schema van een computer. aan = onderdelen die oplichten */
function computerSchema(aan = []) {
  const D = { input: [10, 20, 'Input', 'toetsenbord, muis'], processor: [230, 20, 'Processor (CPU)', ''], output: [450, 20, 'Output', 'scherm, luidspreker'], memory: [120, 210, 'Primary memory', 'DRAM'], opslag: [340, 210, 'Secondary memory', 'flash, schijf'] }, a = k => aan.includes(k) ? 'aan' : '';
  const s = Object.entries(D).map(([k, [x, y, n, o]]) => { const boven = y < 100; return `<path class="lijn ${a(k)}" d="M${x + 90} ${boven ? 110 : 180}V${boven ? 145 : 210}"/><g class="${a(k)}"><rect x="${x}" y="${y}" width="180" height="${boven ? 90 : 70}" rx="6"/><text class="vet" x="${x + 90}" y="${o ? y + (boven ? 36 : 26) : y + 20}">${n}</text>${o ? `<text class="as" x="${x + 90}" y="${y + (boven ? 58 : 48)}">${o}</text>` : ''}</g>`; }).join('');
  return `<div class="schuif"><svg class="beeld schema" style="max-width:660px;--min:600px" viewBox="0 0 640 290" role="img" aria-label="Schema van een computer">${s}${[['control', 240, 'Control'], ['datapath', 325, 'Datapath']].map(([k, x, n]) => `<g class="binnen ${a(k)}"><rect x="${x}" y="54" width="75" height="42" rx="4"/><text x="${x + 37.5}" y="75">${n}</text></g>`).join('')}<rect class="bus ${aan.length ? 'aan' : ''}" x="10" y="145" width="620" height="35" rx="4"/><text x="320" y="163">bus: verbindt alles</text></svg></div>`;
}

deel(1, 'computer', 'Wat zit er in een computer?', {
  lead: 'Een server, een laptop en een smartphone zien er heel anders uit. Binnenin hebben ze <b>dezelfde vijf onderdelen</b>.',
  bron: 'Les 1 · slides 1 · boek §1.4',
  bouw(root) {
    tekst(root, `<p>Wat moet een computer kunnen? Data binnenkrijgen, data bewaren, ermee rekenen, en het resultaat tonen. Voor elk van die taken is er een onderdeel. En iemand moet de leiding hebben.</p>
      ${tabel(['Onderdeel', 'Taak', 'Voorbeeld'], [['<b>Input</b>', 'brengt data binnen', 'toetsenbord, muis, camera'], ['<b>Output</b>', 'geeft resultaten aan de gebruiker', 'scherm, luidspreker'], ['<b>Memory</b>', 'bewaart het programma en zijn data tijdens de uitvoering', 'DRAM-chips'], ['<b>Datapath</b>', 'rekent', 'optellen, vergelijken'], ['<b>Control</b>', 'zegt wat de andere onderdelen moeten doen, volgens de instructies van het programma', '']])}
      <p>Datapath en control samen heten de <b>processor</b> of <b>CPU</b> (central processing unit). Het boek noemt het datapath de spieren en de control de hersenen.</p>`);
    const d = demo(root, 'Je opent een foto', '<p>Volg stap voor stap welke onderdelen werken.</p>'), balk = add(d, '<div></div>'), v = add(d, '<div style="margin-top:12px"><div class="bericht" aria-live="polite"></div><div data-m style="margin-top:12px"></div></div>');
    const S = [[[], 'Zo zit elke computer ineen. Druk op Volgende.'], [['input', 'memory'], '<b>Input.</b> Je klikt op de foto. De muis brengt die klik binnen als bits.'], [['opslag', 'memory'], '<b>Laden.</b> Het programma en de foto staan in secondary memory. Ze worden gekopieerd naar primary memory, want daar kan de processor er snel bij.'], [['memory', 'processor', 'control'], '<b>Instructies ophalen.</b> De control haalt de instructies van het programma één voor één uit primary memory.'], [['memory', 'processor', 'datapath'], '<b>Rekenen.</b> Het datapath berekent de kleur van elke pixel. De resultaten gaan terug naar primary memory.'], [['memory', 'output'], '<b>Output.</b> Het scherm leest de pixels uit primary memory en toont ze.']];
    const stop = speler(balk, S.length, i => { $('.bericht', v).innerHTML = `<div>${S[i][1]}</div>`; $('[data-m]', v).innerHTML = computerSchema(S[i][0]); }, 3500);
    tekst(root, `<h2>Waarom twee soorten geheugen?</h2>
      <p>Je wil geheugen dat snel is, veel kan bewaren, weinig kost, en niets vergeet als de stroom uitvalt. Zo’n geheugen bestaat niet. Daarom combineert een computer twee soorten.</p>
      ${tabel(['', 'Primary memory (main memory)', 'Secondary memory'], [['<b>Technologie</b>', 'DRAM', 'flash of magnetische schijf'], ['<b>Snelheid</b>', 'snel', 'traag'], ['<b>Prijs per byte</b>', 'hoog', 'laag, dus je kan er veel van hebben'], ['<b>Stroom uit?</b>', 'alles weg: <b>volatile</b>', 'blijft bewaard: <b>nonvolatile</b>'], ['<b>Dient voor</b>', 'programma’s die nu lopen', 'alles wat je wil bewaren']])}
      <p>Hoe groot is het verschil in snelheid? Een toegang tot DRAM duurt ongeveer 50 ns. Stel je voor dat dat <b>1 seconde</b> was. Dan zou één toegang zo lang duren:</p>
      ${kansbalken([['DRAM', .02, '1 seconde'], ['Flash', .3, `${komma(5e-6 / 50e-9 / 60, 1)} tot ${komma(50e-6 / 50e-9 / 60, 0)} minuten`], ['Schijf', 1, `${komma(5e-3 / 50e-9 / 86400, 1)} tot ${komma(20e-3 / 50e-9 / 86400, 1)} dagen`]])}
      <p class="zacht">De balken tonen enkel de volgorde. Op schaal zou de balk van DRAM onzichtbaar zijn.</p>
      ${tabel(['Technologie', 'Toegangstijd', 'Prijs per gigabyte'], [['<b>DRAM</b>', '50 ns', '$ 5 tot 10 (2012)'], ['<b>Flash</b>', '5 tot 50 µs', '$ 0,06 tot 0,12 (2020)'], ['<b>Magnetische schijf</b>', '5 tot 20 ms', '$ 0,01 tot 0,02 (2020)']])}
      <ul><li><b>DRAM</b> is <i>dynamic random access memory</i>. Random access betekent: elke plaats is ongeveer even snel bereikbaar. Bij een band moet je eerst doorspoelen.</li>
      <li>Een <b>magnetische schijf</b> heeft draaiende platen. Door die beweging is ze zo traag. Je vindt ze vooral in servers.</li>
      <li><b>Flash</b> heeft geen bewegende delen, is klein, stevig en zuinig. Daarom zit het in elke smartphone. Het verslijt wel: een bit gaat stuk na 100 000 tot 1 000 000 keer schrijven. Het systeem spreidt het schrijven dus over het hele geheugen.</li></ul>
      <h2>Een derde soort, in de processor zelf</h2>
      ${kader('Cache', '<p>Een klein en snel geheugen dat een buffer vormt voor een groter en trager geheugen, zoals DRAM.</p>')}
      <p>Een cache is gemaakt van <b>SRAM</b> (static random access memory). Dat is sneller dan DRAM, maar er past minder op een chip en het is duurder. Module 6 gaat er volledig over.</p>`);
    sorteer(root, 'Welk onderdeel is dit?', ['Input', 'Output', 'Memory', 'Datapath', 'Control'], [
      ['Een microfoon', 0, 'Geluid gaat van de gebruiker naar de computer.'],
      ['De schakeling die 5 + 3 uitrekent', 3, 'Het datapath voert berekeningen uit.'],
      ['De plaats waar een lopend programma staat', 2, 'Dat is primary memory.'],
      ['De schakeling die beslist dat er nu opgeteld wordt', 4, 'De control leest de instructie en stuurt het datapath.'],
      ['Een luidspreker', 1, 'Geluid gaat van de computer naar de gebruiker.'],
    ], 'Kies een onderdeel.');
    vragen(root, 'Denk na', [['Je typt een tekst en de stroom valt uit voor je bewaart. Waarom ben je de tekst kwijt?', '<p>De tekst stond enkel in primary memory. Dat is volatile. Bewaren betekent: kopiëren naar secondary memory.</p>'], ['Is een touchscreen input of output?', '<p>Allebei. Het toont beelden (output) en registreert je vinger (input).</p>']]);
    kern(root, ['De vijf onderdelen zijn <b>input, output, memory, datapath en control</b>. Datapath en control vormen samen de <b>processor</b>.', '<b>Primary memory</b> is snel, duur en volatile. <b>Secondary memory</b> is traag, goedkoop en nonvolatile.', 'Een programma moet in primary memory staan voor de processor het uitvoert.']);
    return stop;
  },
});

const bin4 = v => v.toString(2).padStart(4, '0');
/* Optellen van 5 en 3, kolom per kolom, zoals een ripple carry adder het doet */
const kolommen = (a, b) => { let c = 0; return [0, 1, 2, 3].map(i => { const p = a >> i & 1, q = b >> i & 1, t = p + q + c, r = [c, p, q, t & 1]; c = t >> 1; return r; }); };
const REIS = () => {
  const w = Riscv.codeer({ naam: 'add', rd: 10, rs1: 10, rs2: 11 }), b = w.toString(2).padStart(32, '0'), v = [[0, 7], [7, 12], [12, 17], [17, 20], [20, 25], [25, 32]].map(([p, q]) => b.slice(p, q));
  return [
    { vraag: 'Hoe zeg je wat er moet gebeuren, zonder aan de hardware te denken?', doet: 'Een programmeertaal geeft je variabelen, uitdrukkingen en functies. Je schrijft <b>wat</b> je wil berekenen.', in: 'jouw idee', uit: 'broncode in C',
      vb: code('int som(int a, int b) {\n    return a + b;\n}'), open: 'Een processor begrijpt geen C. Wie vertaalt dit?', meer: ['m3-types', 'module 3'] },
    { vraag: 'Hoe wordt C iets wat de processor kan uitvoeren?', doet: 'De compiler kiest instructies en registers die samen hetzelfde doen als jouw code.', in: 'broncode in C', uit: 'instructies van de ISA',
      vb: `${code('som:\n    add a0, a0, a1\n    ret')}<p>a en b staan bij de start in de registers <code>a0</code> en <code>a1</code>. Het resultaat moet in <code>a0</code> komen.</p>`, open: 'Welke instructies mag de compiler gebruiken, en wat doen ze precies?', meer: ['m3-toolchain', 'module 3'] },
    { vraag: 'Wat mag software van een processor verwachten?', doet: 'De Instruction Set Architecture (ISA) is een <b>afspraak</b>. Ze legt vast welke registers en instructies er zijn, wat elke instructie doet, en met welke bits je ze schrijft.', in: 'instructies van de compiler', uit: 'een rij bits met een vaste betekenis',
      vb: `${tabel(['funct7', 'rs2', 'rs1', 'funct3', 'rd', 'opcode'], [v.map(x => `<code>${x}</code>`), ['', 'a1', 'a0', '', 'a0', '']])}<p><code>add a0, a0, a1</code> wordt ${Riscv.hex(w, 8)}. Afspraak: tel a0 en a1 op en zet de som in a0.</p>`, open: 'Een afspraak voert zelf niets uit. Welke machine houdt zich eraan?', meer: ['m2-toestand', 'module 2'] },
    { vraag: 'Hoe voert een machine zo’n instructie uit?', doet: 'De processor haalt de instructie op, leest de registers, laat de ALU rekenen en schrijft het resultaat terug.', in: 'de bits van de instructie', uit: 'een taak voor elk onderdeel, zoals “ALU, tel op”',
      vb: `${keten([['Fetch', 'haal add op'], ['Decode', 'a0 = 5, a1 = 3'], ['ALU', '5 + 3'], ['Schrijf', 'a0 = 8']])}<p>We roepen hier <code>som(5, 3)</code> op.</p>`, open: 'De ALU moet kunnen optellen. Hoe bouw je dat?', meer: ['m5-onderdelen', 'module 5'] },
    { vraag: 'Hoe beschrijf je een onderdeel dat kan optellen?', doet: 'In een hardware description language beschrijf je de schakeling. Een tool zet die beschrijving om in poorten.', in: 'wat het onderdeel moet doen', uit: 'poorten en hun verbindingen',
      vb: `${code('assign Sum      = a ^ b ^ CarryIn;\nassign CarryOut = a & b | a & CarryIn | b & CarryIn;')}${tabel(['Bit', 3, 2, 1, 0], ['CarryIn', 'a = 5', 'b = 3', '<b>Sum = 8</b>'].map((n, r) => [n, ...kolommen(5, 3).reverse().map(k => r === 3 ? `<b>${k[r]}</b>` : k[r])]), { cls: 'regs' })}<p>Elke kolom is één kleine adder. Zijn CarryOut is de CarryIn van de kolom links ervan.</p>`, open: 'Waarvan maak je een poort?', meer: ['m4-bouwstenen', 'module 4'] },
    { vraag: 'Hoe wordt een 0 of een 1 iets echts?', doet: 'Een poort bestaat uit transistoren. Een transistor is een schakelaar die je met elektriciteit aan- en uitzet.', in: 'poorten en verbindingen', uit: 'hoge en lage spanning op draden',
      vb: `${tabel(['Draad', 'Sum 3', 'Sum 2', 'Sum 1', 'Sum 0'], [['Spanning', ...bin4(8).split('').map(x => x === '1' ? '<b>hoog</b>' : 'laag')], ['Bit', ...bin4(8)]])}<p>Samen lees je ${bin4(8)}. Dat is 8.</p>`, open: '', meer: ['m1-computer', 'chips maken'] },
  ];
};
/* Klikbare lagen met de stappenbalk: elke laag eindigt met de vraag die de volgende laag beantwoordt */
function laagreis(root) {
  const R = REIS(), el = demo(root, 'Volg a + b naar beneden', '<p>Klik op een laag, of ga stap voor stap. Elke laag eindigt met een vraag voor de laag eronder.</p>');
  const balk = add(el, '<div></div>'), v = add(el, `<div class="laagreis"><div class="trap" role="group" aria-label="Lagen">${LAGEN.map(([n, s, t], i) => `<button type="button" class="${t ? 'tussen' : ''}" data-l="${i}">${n}${s ? `<small>${s}</small>` : ''}</button>`).join('')}</div><div class="laag" aria-live="polite"></div></div>`);
  const stop = speler(balk, R.length, i => {
    const s = R[i]; v.querySelectorAll('[data-l]').forEach((b, k) => { b.setAttribute('aria-pressed', k === i); b.classList.toggle('af', k < i); });
    $('.laag', v).innerHTML = `<h3>${s.vraag}</h3><p>${s.doet}</p><dl><dt>Krijgt</dt><dd>${s.in}</dd><dt>Geeft door</dt><dd>${s.uit}</dd></dl><div class="vb">${s.vb}</div><p>${s.open ? `<b>Nog open:</b> ${s.open}` : '<b>Klaar.</b> De som staat nu in a0. Voor de programmeur is het gewoon <code>som(5, 3) == 8</code>.'} <a href="#${s.meer[0]}">Meer in ${s.meer[1]}</a></p>`;
  }, 5000);
  v.addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b) stop.naar(+b.dataset.l); });
  return stop;
}

deel(1, 'scherm', 'Scherm en netwerk', {
  lead: 'Hoe worden bits een <b>beeld</b>? En hoe geraken ze bij een andere computer?',
  bron: 'Aanvulling uit het boek §1.4',
  bouw(root) {
    tekst(root, `<h2>Van bits naar kleur</h2>
      <p>Een scherm is een rooster van honderdduizenden tot miljoenen <b>pixels</b>. Bij een kleurenscherm krijgt elke pixel drie getallen: rood, groen en blauw. Vaak telt elk getal 8 bits, samen dus 24 bits.</p>`);
    const d = demo(root, 'Meng een pixel', '<p>Welke drie getallen geven geel? En wit?</p>');
    regelaars(d, [['r', 'Rood', 0, 255, 1, 255], ['g', 'Groen', 0, 255, 1, 140], ['b', 'Blauw', 0, 255, 1, 0]], ({ r, g, b }) => { const w = $('[data-u]', d) || add(d, '<div data-u class="mengsel"></div>'); w.innerHTML = `<span style="background:rgb(${r},${g},${b})"></span><p>Bits van deze pixel:<br><code>${bits8(r)} ${bits8(g)} ${bits8(b)}</code></p>`; }, 0);
    tekst(root, `<p>Met 24 bits kan je 2²⁴, dus ruim 16 miljoen kleuren maken.</p>
      ${kader('Frame buffer', '<p>Het stuk geheugen waarin het hele beeld staat, pixel per pixel. Het scherm leest het telkens opnieuw uit. Een programma verandert het beeld door bits in de frame buffer te veranderen.</p>')}`);
    uitgewerkt(root, 'Hoe groot is één beeld?', 'Een tablet heeft 2048 × 1536 pixels van 24 bits. Hoeveel geheugen kost één beeld?', [`2048 × 1536 = ${duizend(`${2048 * 1536}`)} pixels.`, '24 bits per pixel is 3 bytes.', `${duizend(`${2048 * 1536}`)} × 3 = ${duizend(`${2048 * 1536 * 3}`)} bytes, dus ongeveer ${komma(2048 * 1536 * 3 / 1e6, 1)} MB.`]);
    tekst(root, `<h2>Hoe werkt een LCD?</h2>
      <p>Een <b>liquid crystal display (LCD)</b> maakt zelf geen licht. Achter het scherm zit een lamp. Elke pixel is een poortje dat licht doorlaat of tegenhoudt.</p>
      <p>De truc zit in twee filters. Het eerste laat enkel licht door dat verticaal trilt, het tweede enkel licht dat horizontaal trilt. Zonder hulp komt er dus niets door. Tussen de filters zitten vloeibare kristallen.</p>`);
    const e = demo(root, 'Eén pixel van een LCD', '<p>Zet stroom op de kristallen. Voorspel eerst: wordt de pixel licht of donker?</p>');
    wissel(e, 'Stroom', [['uit', 'Geen stroom'], ['aan', 'Stroom']], 'uit', (u, v) => { const o = v === 'uit', p = (x, t, h) => `<rect class="filter" x="${x}" y="30" width="40" height="110"/>${[0, 1, 2].map(k => h ? `<path class="spleet" d="M${x + 6} ${55 + k * 30}H${x + 34}"/>` : `<path class="spleet" d="M${x + 10 + k * 10} 38V132"/>`).join('')}<text class="as" x="${x + 20}" y="158">${t}</text>`;
      u.innerHTML = `<div class="schuif"><svg class="beeld lcd" style="max-width:660px;--min:600px" viewBox="0 0 640 172" role="img" aria-label="${o ? 'Zonder stroom gaat het licht door' : 'Met stroom wordt het licht tegengehouden'}"><path class="licht" d="M60 85H150M190 85H250M390 85H450${o ? 'M490 85H570' : ''}"/><circle class="lamp" cx="40" cy="85" r="20"/><text class="as" x="40" y="158">lamp</text>${p(150, 'filter 1: verticaal', 0)}${p(450, 'filter 2: horizontaal', 1)}<rect class="kristal" x="250" y="30" width="140" height="110"/>${Array.from({ length: 6 }, (_, k) => { const h = o ? k * 18 * Math.PI / 180 : 0, x = 268 + k * 21, s = Math.sin(h) * 9, c = Math.cos(h) * 28; return `<path class="staaf" d="M${x - s} ${85 - c}L${x + s} ${85 + c}"/>`; }).join('')}<text class="as" x="320" y="158">kristallen</text><rect class="pix ${o ? 'aan' : ''}" x="570" y="50" width="60" height="70"/><text class="as" x="600" y="158">pixel</text></svg></div><p>${o ? '<b>Geen stroom:</b> de kristallen vormen een spiraal. Die draait het licht een kwartslag, van verticaal naar horizontaal. Het geraakt door filter 2. De pixel is licht.' : '<b>Stroom:</b> de kristallen gaan recht staan en draaien het licht niet meer. Filter 2 houdt het tegen. De pixel is donker.'}</p>`; });
    tekst(root, `<p>In een <b>active matrix display</b> heeft elke pixel een eigen transistor die de stroom precies regelt. Dat geeft een scherper beeld. Bij kleur zijn het er drie per pixel.</p>
      <h2>En een touchscreen?</h2>
      <p>De meeste touchscreens werken <b>capacitief</b>. Op het glas ligt een doorzichtige geleider met een elektrisch veld. Je vinger geleidt ook stroom, dus een aanraking verstoort dat veld. Het scherm meet waar. Dat kan op meerdere plaatsen tegelijk, en zo herkent het gebaren.</p>
      <h2>Netwerken</h2>
      <p>Bijna elke computer hangt aan een netwerk. Dat geeft drie voordelen:</p>
      <ul><li><b>Communication</b>: computers wisselen snel informatie uit.</li><li><b>Resource sharing</b>: ze delen toestellen, bijvoorbeeld één printer.</li><li><b>Nonlocal access</b>: je kan een computer gebruiken die ver weg staat.</li></ul>
      ${tabel(['', 'Local area network (LAN)', 'Wide area network (WAN)'], [['<b>Afstand</b>', 'meestal één gebouw', 'honderden kilometers, tot een heel continent'], ['<b>Voorbeeld</b>', 'Ethernet: tot 1 km ver en tot 100 gigabit per seconde', 'de grote verbindingen van het internet, vaak met glasvezel'], ['<b>Van wie?</b>', 'meestal van jezelf', 'meestal gehuurd van een telecombedrijf']])}
      <p>Wifi is draadloos. Iedereen in de buurt deelt dan dezelfde lucht, en dus ook de capaciteit. Goedkope radiochips maakten het post-PC-tijdperk mogelijk.</p>
      <p>De snelheid van een netwerk staat in <b>bits</b> per seconde, een bestand in <b>bytes</b>. Vergeet de factor 8 niet.</p>`);
    const f = demo(root, 'Verstuur een bestand', '<p>Het eerste Ethernet haalde 10 megabit per seconde. Vergelijk met vandaag.</p>'), tijd = s => s >= 3600 ? `${komma(s / 3600, 1)} uur` : s >= 60 ? `${komma(s / 60, 1)} minuten` : `${komma(s, 2)} s`;
    regelaars(f, [['g', 'Bestand (GB)', 1, 20, 1, 4]], ({ g }) => { const w = $('[data-u]', f) || add(f, '<div data-u style="margin-top:12px"></div>'); w.innerHTML = `${tabel(['Netwerk', 'Snelheid', 'Tijd'], [['Eerste Ethernet', '10 Mbit/s', 1e7], ['Snel LAN', '1 Gbit/s', 1e9], ['Snelste LAN', '100 Gbit/s', 1e11]].map(([a, b, s]) => [a, b, `<b>${tijd(g * 8e9 / s)}</b>`]))}<p style="margin-top:8px">${g} GB = ${g * 8} gigabit. Dit is de kortst mogelijke tijd, bij volle snelheid.</p>`; }, 0);
    check(root, 'Een LCD-pixel krijgt geen stroom meer. Wat zie je?', [['Een donkere pixel', 'Zonder stroom staan de kristallen in een spiraal en draaien ze het licht.'], ['Een lichte pixel', ''], ['Dat hangt af van de frame buffer', 'De frame buffer bepaalt of er stroom komt. Hier weet je al dat er geen stroom is.']], 1, 'De spiraal draait het licht, zodat het door het tweede filter geraakt.');
    kern(root, ['Een beeld is een rooster van <b>pixels</b>, vaak met 24 bits per pixel. Het staat in de <b>frame buffer</b>.', 'Een <b>LCD</b> maakt geen licht, maar laat licht door of houdt het tegen.', 'Een <b>LAN</b> verbindt computers dichtbij, een <b>WAN</b> over grote afstand.']);
  },
});

deel(1, 'lagen', 'Abstractielagen', {
  lead: 'Een processor heeft miljarden onderdelen. Niemand overziet dat. Hoe kan je hem dan toch <b>begrijpen</b>?',
  bron: 'Les 1 · slides 1 · boek §1.2–1.5',
  bouw(root) {
    tekst(root, `<h2>Te groot voor één hoofd</h2>
      <p>Neem een gewone laptop. Volgens een schatting uit de les staan er 100 tot 200 miljoen lijnen programmacode op. In de processor zitten 1 tot 5 miljard transistoren. Lees je elke seconde één lijn code, dag en nacht, dan ben je na 100 miljoen lijnen ${komma(1e8 / 86400 / 365, 0)} jaar verder.</p>
      <p>Toch bouwen mensen zulke systemen. Hun geheim is <b>abstractie</b>.</p>
      ${kader('Abstractie', '<p>Je laat details weg en houdt enkel de eigenschappen over die je voor een bepaald doel nodig hebt.</p>')}
      <p>Je kent dat van een metroplan. Het toont de haltes en de lijnen. De echte afstanden, de straten en de bochten staan er niet op. Voor een reiziger is dat ideaal. Voor wie een tunnel moet herstellen, is het plan nutteloos. Welke details je weglaat, hangt dus af van je <b>doel</b>.</p>
      <h2>Drie manieren om naar dezelfde computer te kijken</h2>`);
    const d = demo(root, 'Wat wil je doen?', '<p>Kies een doel. De computer blijft dezelfde, maar jij ziet een andere machine.</p>');
    wissel(d, 'Doel', [['app', 'Een app schrijven'], ['comp', 'Een compiler schrijven'], ['cpu', 'Een processor bouwen']], 'app', (u, v) => {
      const [m, z, w] = { app: ['een machine die C of Python uitvoert', 'variabelen, functies, lussen', 'instructies, registers, schakelingen'], comp: ['een machine die RISC-V-instructies uitvoert', 'registers, geheugen, instructies', 'hoe de processor vanbinnen werkt'], cpu: ['een digitale schakeling', 'poorten, draden, een klok', 'hoe één transistor werkt, en welke app er loopt'] }[v];
      u.innerHTML = tabel(null, [['Je ziet de computer als', `<b>${m}</b>`], ['Dit moet je kennen', z], ['Dit denk je weg', w]]);
    });
    tekst(root, `${kader('Abstract machine', '<p>Een computer zoals je hem op één laag ziet, met enkel de eigenschappen die daar tellen.</p>')}
      <h2>De lagen steunen op elkaar</h2>
      <p>Die drie machines staan niet los van elkaar. Je bouwt de ene <b>met</b> de andere: C draait dankzij RISC-V-instructies, en die instructies draaien dankzij een schakeling. We volgen nu één optelling door alle lagen.</p>`);
    const stop = laagreis(root);
    tekst(root, `<h2>Hoe lees je de figuur?</h2>
      <p>De volle blokken zijn talen of afspraken. De gestreepte blokken maken de verbinding met de laag eronder:</p>
      <ul><li>De <b>compiler</b> brengt C naar de ISA.</li><li>De <b>processor</b> voert de ISA uit met een schakeling.</li></ul>
      <p>Onder de transistor kan je nog verder gaan, naar halfgeleiders en kwantumfysica. Deze cursus stopt bij de transistor.</p>
      <h2>Wat win je met lagen?</h2>
      <ul><li><b>Je hoeft niet alles te kennen.</b> Je schreef a + b zonder één transistor te kennen.</li>
      <li><b>Je kan een laag vervangen.</b> Een nieuwe processor voert oude programma’s uit, zolang hij dezelfde ISA heeft.</li>
      <li><b>Je kan een laag hergebruiken.</b> Eén compiler dient voor alle C-programma’s.</li></ul>`);
    sorteer(root, 'Op welke laag hoort dit thuis?', ['Programmeertaal', 'ISA', 'Processor', 'Digitale schakeling'], [
      ['Een variabele van het type int', 0, 'Variabelen en types bestaan in C. De ISA kent enkel registers en geheugen.'],
      ['De instructie add', 1, 'De ISA legt vast dat add bestaat en wat hij doet.'],
      ['De ALU', 2, 'De ALU is een onderdeel van de processor. De ISA zegt niet dat er een ALU moet zijn.'],
      ['Het register a0', 1, 'Software gebruikt a0 bij naam, dus hoort het bij de afspraak. Hoe de processor registers bouwt, staat niet in de ISA.'],
      ['Een AND-poort', 3, 'Met poorten bouw je onderdelen zoals een ALU.'],
      ['Een for-lus', 0, 'De compiler maakt er instructies met sprongen van.'],
      ['Een pipeline', 2, 'Een pipeline is een manier om instructies sneller uit te voeren. Software merkt enkel de tijd.'],
      ['Een transistor', 3, 'Een poort bestaat uit transistoren.'],
    ]);
    kern(root, ['<b>Abstractie</b> laat details weg die voor je doel niet tellen.', 'Een computer is een stapel <b>abstract machines</b>. Elke machine is gebouwd met die eronder en verbergt haar details.', 'De drie lagen van deze cursus zijn een programmeertaal (<b>C</b>), een ISA (<b>RISC-V</b>) en een hardware description language (<b>SystemVerilog</b>).', 'De <b>compiler</b> verbindt C met de ISA. De <b>processor</b> verbindt de ISA met de schakeling.']);
    return stop;
  },
});

deel(1, 'talen', 'Van C naar nullen en enen', {
  lead: 'Waarom bouwt men geen processor die <b>rechtstreeks</b> C of Python uitvoert?',
  bron: 'Les 1 · slides 1 · boek §1.3',
  bouw(root) {
    tekst(root, `<p>Omdat dat te moeilijk is. Een regel C kan heel veel betekenen: haakjes, types, functies, lussen. Een schakeling die dat allemaal begrijpt, zou enorm ingewikkeld zijn.</p>
      <p>Daarom zit er een taal tussen die uit heel <b>eenvoudige instructies</b> bestaat, zoals “tel deze twee getallen op”.</p>
      ${tabel(['', 'C of Python', 'Machine language'], [['<b>Schrijven</b>', 'aangenaam voor mensen', 'heel lastig voor mensen'], ['<b>Uitvoeren</b>', 'moeilijk voor een schakeling', 'eenvoudig voor een schakeling'], ['<b>Vorm</b>', 'uitdrukkingen, functies, lussen', 'een lange lijst kleine stappen']])}
      <p>Een programma, de compiler, slaat de brug. Zo krijg je het beste van twee werelden.</p>
      <h2>Drie vormen van hetzelfde programma</h2>
      <ul><li><b>High-level language</b>: C, Python, Java. Leesbaar voor mensen.</li>
      <li><b>Assembly language</b>: elke instructie krijgt een korte naam, zoals <code>add</code>.</li>
      <li><b>Machine language</b>: dezelfde instructies als bits. Enkel dit begrijpt de processor.</li></ul>`);
    const X = 5, I = [['mul', { rd: 10, rs1: 10, rs2: 10 }, 'mul  a0, a0, a0', 'x * x', 'a0 = a0 × a0'], ['addi', { rd: 10, rs1: 10, imm: 1 }, 'addi a0, a0, 1', '+ 1', 'a0 = a0 + 1'], ['jalr', { rd: 0, rs1: 1, imm: 0 }, 'ret', 'return', 'keer terug']], A = [X, X * X, X * X + 1, X * X + 1];
    const d = demo(root, 'Vertaal en voer uit', `<p>De functie berekent x · x + 1. We roepen ze op met x = ${X}. De processor bewaart x in een <b>register</b>: een kleine geheugenplaats in de processor zelf, met de naam a0.</p>${code('int f(int x) {\n    return x * x + 1;\n}')}`), balk = add(d, '<div></div>'), v = add(d, '<div style="margin-top:12px"><div class="bericht" aria-live="polite"></div><div data-m style="margin-top:12px"></div></div>');
    const T = ['Links staat de assembly van de compiler, rechts dezelfde instructies als bits. x staat al in a0.', `Eerste klokslag: de processor leest de bits van <code>mul</code> en vermenigvuldigt a0 met zichzelf: ${X} × ${X} = ${X * X}.`, `Tweede klokslag: <code>addi</code> telt er 1 bij: ${X * X} + 1 = ${X * X + 1}.`, `Derde klokslag: <code>ret</code> keert terug naar de plaats waar f werd opgeroepen. Het resultaat ${X * X + 1} staat in a0.`];
    const stop = speler(balk, 4, i => { $('.bericht', v).innerHTML = `<div>${T[i]}</div>`; $('[data-m]', v).innerHTML = `${tabel(['Uit C', 'Assembly', 'Machine language', 'Wat het doet'], I.map(([n, o, asm, c, w]) => [c, `<code>${asm.replace(/ +/g, ' ')}</code>`, `<code>${Riscv.codeer({ naam: n, ...o }).toString(2).padStart(32, '0')}</code>`, w]), { cls: 'talen', rij: k => k === i - 1 ? 'nu' : '' })}<p class="teller">Register a0: <b>${A[i]}</b></p>`; }, 3500);
    tekst(root, `<p>Je ziet de essentie van elke computer. Er is een <b>toestand</b>: de inhoud van de registers en het geheugen. Een <b>klok</b> tikt. In deze eenvoudige processor voert elke tik één instructie uit, en die verandert de toestand een klein beetje.</p>
      <h2>Wie vertaalt?</h2>
      ${keten([['C', 'high-level language'], ['Compiler', '', 'prog'], ['Assembly', 'instructies met een naam'], ['Assembler', '', 'prog'], ['Machine language', 'bits']])}
      ${kader('Compiler', '<p>Een programma dat code in een high-level language vertaalt naar assembly language.</p>')}
      ${kader('Assembler', '<p>Een programma dat assembly language omzet in machine language: elke instructie wordt een rij bits.</p>')}
      <p>De eerste programmeurs schreven zelf bits. Dat was zo vervelend dat ze de assembler uitvonden. Later kwam de compiler. Een high-level language geeft drie voordelen:</p>
      <ol><li><b>Natuurlijker denken.</b> Je gebruikt woorden en formules. Een taal kan ook gemaakt zijn voor één doel, zoals Fortran voor wetenschappelijk rekenen.</li><li><b>Sneller werken.</b> Je hebt minder regels nodig voor hetzelfde idee.</li><li><b>Onafhankelijk van de computer.</b> Met een andere compiler werkt je programma op een andere processor.</li></ol>
      <p>Sommige compilers slaan assembly over en maken meteen machine language.</p>
      <h2>En het besturingssysteem?</h2>
      <p>Tussen jouw programma en de hardware zit nog meer software. Het <b>operating system</b> (Windows, Linux, iOS, Android) regelt drie dingen voor alle programma’s: input en output, het verdelen van geheugen, en het veilig delen van de computer. Compilers, assemblers, loaders (die een programma in het geheugen laden) en operating systems heten samen <b>systems software</b>.</p>
      <svg class="beeld ringen" style="max-width:420px" viewBox="0 0 400 230" role="img" aria-label="Hardware in het midden, daarrond systems software, daarrond application software"><ellipse cx="200" cy="115" rx="195" ry="110"/><ellipse class="m" cx="200" cy="125" rx="140" ry="78"/><ellipse class="k" cx="200" cy="140" rx="75" ry="38"/><text x="200" y="26">Application software</text><text x="200" y="74">Systems software</text><text class="vet" x="200" y="140">Hardware</text></svg>
      <p>Lees de figuur van buiten naar binnen. Een toepassing steunt op systems software, en die steunt op de hardware.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Een processor krijgt de tekst “add a0, a0, a1” als letters. Wat gebeurt er?', juist: 2, uitleg: 'Hij begrijpt enkel machine language. De assembler moet de tekst eerst omzetten.', opties: [['Hij telt a0 en a1 op', 'Letters zijn andere bits dan de instructie zelf.'], ['Hij compileert de tekst zelf', 'Compileren is werk van een programma, niet van de hardware.'], ['Hij kan er niets mee, het zijn niet de bits van de instructie']] },
      { v: 'Waarom kan hetzelfde C-programma op een smartphone en op een laptop lopen, terwijl hun processoren een andere machine language hebben?', juist: 0, uitleg: 'Voor elke soort processor bestaat een compiler. De broncode blijft gelijk, de bits verschillen.', opties: [['Een andere compiler vertaalt het voor elke processor'], ['Machine language is overal gelijk', 'Dat is net niet zo.'], ['De processor vertaalt C zelf', 'Geen van beide begrijpt C.']] },
    ]);
    kern(root, ['Een processor voert enkel <b>machine language</b> uit: eenvoudige instructies als bits.', '<b>Compiler</b>: van high-level language naar assembly. <b>Assembler</b>: van assembly naar machine language.', 'De tussenlaag bestaat omdat C makkelijk te schrijven maar moeilijk uit te voeren is, en machine language omgekeerd.', 'Het <b>operating system</b> regelt input en output, geheugen, en het delen van de computer.']);
    return stop;
  },
});

deel(1, 'isa', 'ISA en microarchitecture', {
  lead: 'Een goedkope en een dure laptop voeren <b>dezelfde programma’s</b> uit, maar niet even snel. Wat is gelijk, en wat verschilt?',
  bron: 'Les 1 · slides 1 · boek §1.4, §4.6 en §4.11',
  bouw(root) {
    tekst(root, `<p>Denk aan een klok. Elke klok toont de tijd en laat je een alarm zetten. Binnenin zit bij de ene een slinger en bij de andere een kwartskristal. Wie de klok kan lezen, kan ze allebei gebruiken.</p>
      <p>Bij processoren maak je hetzelfde onderscheid:</p>
      <ul><li><b>Wat</b> de processor kan: welke instructies hij begrijpt en wat ze doen. Dat is de ISA.</li><li><b>Hoe</b> hij dat vanbinnen doet. Dat is de microarchitecture.</li></ul>
      ${kader('Instruction Set Architecture (ISA)', '<p>De afspraak tussen software en hardware: welke toestand de computer heeft (registers en geheugen), welke instructies er zijn, en wat elke instructie met die toestand doet.</p>')}
      <p>Bekende ISA’s zijn x86 (de meeste laptops), ARM (smartphones) en RISC-V (deze cursus). Volgens de les zijn het eerder dialecten van één taal dan verschillende talen: ken je er één, dan leer je de andere snel.</p>
      <p>De ISA bevat dus alles wat je moet weten om een correct programma in machine language te schrijven. Gewone programma’s hebben ook het operating system nodig, bijvoorbeeld om een bestand te openen. Neem je die afspraken erbij, dan krijg je de <b>application binary interface</b>:</p>
      ${kader('Application binary interface (ABI)', '<p>Het deel van de ISA dat gewone programma’s mogen gebruiken, samen met de interface van het operating system. Computers met dezelfde ABI kunnen hetzelfde vertaalde programma uitvoeren.</p>')}
      <h2>Twee processoren, één ISA</h2>
      <p>Hieronder staan twee processoren met <b>dezelfde ISA</b>. Ze voeren hetzelfde programma uit en geven hetzelfde resultaat. Binnenin werken ze anders:</p>
      <ul><li><b>Processor A</b> werkt een instructie volledig af voor hij aan de volgende begint.</li><li><b>Processor B</b> werkt als een lopende band. Elke instructie gaat door vijf stappen. Zodra de eerste instructie naar stap 2 gaat, begint de volgende aan stap 1. Dat heet een <b>pipeline</b>.</li></ul>
      <p>De tijd staat in picoseconden: 1 ps is een miljoenste van een miljoenste seconde.</p>`);
    const d = demo(root, 'Eén programma, twee processoren', '<p>Het programma bestaat uit instructies die niet op elkaar moeten wachten. Voorspel eerst: is B altijd sneller?</p>');
    regelaars(d, [['n', 'Aantal instructies', 1, 6, 1, 4]], ({ n }) => {
      let u = $('[data-u]', d); u ??= add(d, '<div data-u style="margin-top:12px"></div>');
      const L = 34, S = 600 / 4800, tA = n * 800, tB = (n + 4) * 200, H = 17;
      const rij = (y, i, t, delen, duur) => `<text class="as" x="${L - 12}" y="${y + 7}">${i + 1}</text>` + Array.from({ length: delen }, (_, k) => `<rect x="${L + (t + k * duur) * S}" y="${y}" width="${duur * S - 1.5}" height="14" rx="2"/>`).join('');
      const blok = (y, naam, t, f) => `<text class="kop" x="0" y="${y}">${naam}</text>${Array.from({ length: n }, (_, i) => f(y + 14 + i * H, i)).join('')}<path class="eind" d="M${L + t * S} ${y + 14}V${y + 16 + 6 * H}"/><text class="as" x="${L + t * S + 6}" y="${y + 9 + 6 * H}" style="text-anchor:start">${duizend(`${t}`)} ps</text>`;
      u.innerHTML = `<div class="schuif"><svg class="beeld tijdlijn" style="max-width:760px;--min:520px" viewBox="0 0 700 290" role="img" aria-label="Processor A heeft ${tA} ps nodig, processor B ${tB} ps">${blok(10, 'Processor A: één instructie per lange cyclus van 800 ps', tA, (y, i) => rij(y, i, i * 800, 1, 800))}${blok(160, 'Processor B: pipeline met vijf stappen van 200 ps', tB, (y, i) => rij(y, i, i * 200, 5, 200))}</svg></div>
        <p style="margin-top:8px">Resultaat: bij beide hetzelfde. Tijd: A ${duizend(`${tA}`)} ps, B ${duizend(`${tB}`)} ps. <b>${tA < tB ? 'A is hier sneller: één instructie duurt in B langer.' : `B is ${komma(tA / tB, 2)} keer sneller, want de instructies overlappen.`}</b></p>`;
    }, 0);
    tekst(root, `<p>De tijden komen uit het voorbeeld van het boek. Module 5 bouwt beide processoren.</p>
      ${kader('Microarchitecture', '<p>De organisatie van een processor: de belangrijkste onderdelen, hoe ze verbonden zijn en hoe ze gestuurd worden. De slides spreken van de <b>implementation</b> van een ISA.</p>')}
      <h2>Het verschil</h2>
      ${tabel(['', 'ISA', 'Microarchitecture'], [
        ['<b>Vraag</b>', 'Wat doet een instructie?', 'Hoe voert deze processor ze uit?'],
        ['<b>Soort</b>', 'een afspraak', 'een ontwerp dat de afspraak volgt'],
        ['<b>Voorbeelden</b>', 'registers x0–x31, <code>add</code>, <code>lw</code>, de codering in bits', 'pipeline, forwarding, caches, branch prediction'],
        ['<b>Zichtbaar voor een programma?</b>', 'ja', 'enkel in de tijd die het duurt'],
        ['<b>In de formule voor CPU time</b>', 'beïnvloedt alle drie de factoren', 'beïnvloedt CPI en clock cycle time']])}
      <p>Eén ISA kan dus veel microarchitectures hebben: een kleine en zuinige, en een grote en snelle. Er is ook een nadeel. Omdat oude programma’s moeten blijven werken, kan je een vernieuwing die de ISA zelf verandert moeilijk invoeren.</p>`);
    quiz(root, 'Voorspel wat er gebeurt', [
      { v: 'Je vervangt processor A door processor B, met dezelfde ISA. Moet je je programma opnieuw compileren?', juist: 1, uitleg: 'De instructies en hun gedrag blijven gelijk. Enkel de tijd verandert.', opties: [['Ja', 'De compiler vertaalt naar de ISA, en die is niet veranderd.'], ['Nee']] },
      { v: 'Je wil een C-programma van een RISC-V- naar een x86-processor verhuizen. Wat heb je nodig?', juist: 0, uitleg: 'De ISA is anders, dus de instructies moeten anders zijn. De broncode kan meestal blijven.', opties: [['Een compiler voor x86'], ['Niets, de machine code werkt overal', 'Een x86-processor geeft die bits een andere betekenis.'], ['Een andere programmeertaal', 'C hangt niet vast aan één ISA.']] },
      { v: 'Een nieuwe processor krijgt een grotere cache. Wat merkt een bestaand programma?', juist: 2, uitleg: 'Er zijn minder misses, dus de CPI kan dalen. Het resultaat blijft gelijk.', opties: [['Er zijn meer registers', 'Registers horen bij de ISA.'], ['Het geeft een ander resultaat', 'De ISA legt het resultaat vast.'], ['Het duurt mogelijk minder lang']] },
      { v: 'De ISA krijgt er een instructie bij. Wat gebeurt er met oude programma’s?', juist: 0, uitleg: 'De oude instructies doen nog altijd hetzelfde. De nieuwe gebruik je pas als de compiler ze kent en de processor ze uitvoert.', opties: [['Ze werken nog'], ['Ze werken niet meer', 'Er verdwijnt niets uit de afspraak.'], ['Ze worden vanzelf sneller', 'Ze gebruiken de nieuwe instructie niet.']] },
    ]);
    kern(root, ['<b>ISA</b>: welke registers en instructies er zijn, en wat ze doen. Het is de afspraak tussen software en hardware.', '<b>Microarchitecture</b>: hoe één concrete processor de ISA uitvoert.', 'Processoren met dezelfde ISA voeren <b>dezelfde programma’s</b> uit. Ze verschillen in snelheid, kost en verbruik.']);
  },
});
