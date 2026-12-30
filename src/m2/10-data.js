/* Module 2 · data voorstellen */
deel(2, 'bits', 'Bits hebben geen betekenis', {
  lead: 'Het geheugen van een computer bevat enkel nullen en enen. Een reeks van 32 kan een getal, een woord of een opdracht voorstellen, en aan de bits zelf zie je niet welk van de drie het is.',
  bron: 'Opname 02 Les 1, 0:00–19:00 · slides 2, p. 3–12 · boek §1.1, §2.1 en §2.3',
  bouw(root) {
    tekst(root, `<p>In module 1 volgde je <code>a + b</code> van Python tot transistors. Halverwege lag de grens tussen software en hardware, en die grens is het onderwerp van deze module. Ze heet de <b>Instruction Set Architecture</b>, kortweg ISA. Een ISA beschrijft uit welke toestand een computer bestaat, welke instructies je hem kan geven en wat elke instructie met die toestand doet. Een instructie is daarbij één kleine opdracht, zoals ‘tel deze twee getallen op’.</p>
      <p>Je kan de ISA zien als een programmeertaal die de hardware rechtstreeks uitvoert. Ze is niet bedoeld om vlot in te programmeren. Daarvoor zijn er Python en C, die door een compiler of interpreter naar instructies vertaald worden. Wij schrijven hier wel zelf instructies, omdat je zo ziet wat een computer echt doet.</p>
      <p>Elke instructie kan je op twee manieren opschrijven. <b>Assembly language</b> gebruikt leesbare afkortingen. <b>Machine language</b> is dezelfde instructie in bits, en enkel die vorm begrijpt de processor. Deze twee regels betekenen dus precies hetzelfde.</p>
      ${tabel(null, [['Assembly', '<code>add a0, a0, a1</code>'], ['Machine language', `<code>${perVier(tweeB(Riscv.codeer({ naam: 'add', rd: 10, rs1: 10, rs2: 11 }), 32))}</code>`]])}
      <p>Er bestaan verschillende ISA’s. Intel gebruikt x86, de meeste telefoons ARM. Wij leren <b>RISC-V</b>, omdat die eenvoudig, overzichtelijk en open is. Geen enkel bedrijf is de eigenaar. De talen lijken bovendien sterk op elkaar, dus wie er één kent, leert een andere snel.</p>
      <p>Van de computer zelf bekijken we enkel de processor en het geheugen, die met een bus verbonden zijn. Schermen, schijven en andere toestellen komen kort aan bod en worden uitgewerkt in het vak besturingssystemen.</p>
      <h2>Van bit tot word</h2>
      <p>De hardware kent maar twee toestanden, een hoge en een lage spanning. We noemen ze 1 en 0, en één zo’n cijfer is een <b>bit</b>. Met n bits kan je 2ⁿ verschillende patronen maken, want elke extra bit verdubbelt het aantal. Voor de gebruikelijke groepen bestaan vaste namen.</p>
      ${tabel(['Naam', 'Bits', 'Bytes', 'Aantal patronen'], [['byte', 8, 1, `2${hoog(8)} = 256`], ['halfword', 16, 2, `2${hoog(16)} = 65 536`], ['word', 32, 4, `2${hoog(32)}, ruim 4 miljard`], ['doubleword', 64, 8, `2${hoog(64)}`]])}
      <h2>Wat betekent een patroon?</h2>
      <p>Neem bijvoorbeeld het word <code>${perVier(tweeB(0x004C4F4C, 32))}</code>. Gebruikt een optelinstructie dit word, dan is het een getal, namelijk ${(0x4C4F4C).toString().replace(/\B(?=(\d{3})+$)/g, ' ')}. Stuur je het naar een scherm, dan zijn het vier bytes die elk een teken voorstellen, en verschijnt er ‘LOL’. Haalt de processor het op om het uit te voeren, dan probeert hij het als instructie te lezen.</p>
      <p>Bits hebben dus geen betekenis van zichzelf. <b>Hun betekenis volgt uit wat je ermee doet.</b> In het geheugen staat nergens genoteerd of iets een getal of een tekst is, enkel het programma weet dat. Daarom zie je vreemde tekens als je een foto opent in een tekstverwerker. Dit idee komt in de hele module terug.</p>
      <h2>Een lange rij bytes</h2>
      <p>Het geheugen is een lange rij bytes, en een schijf ziet er voor de software net zo uit. Elke byte heeft een volgnummer, haar <b>adres</b>. Staat de tekst ‘LOL’ vanaf adres 100, dan ziet dat stukje er zo uit.</p>
      ${strook([['4C', 2, '', "'L'"], ['4F', 2, '', "'O'"], ['4C', 2, '', "'L'"], ['00', 2, '', 'einde']], { U: 34, adres: a => 100 + a / 2, aria: 'Vier bytes op adres 100 tot 103' })}
      <p>Je kan elke byte apart opvragen, maar meestal is het efficiënter om er meerdere tegelijk te halen. Een word van 4 bytes uit het hoofdgeheugen lezen duurt ongeveer even lang als één byte. Een schijf leest daarom hele blokken van bijvoorbeeld 4 KiB.</p>
      <p>Meer structuur dan die rij is er niet. Wil je een afbeelding of een matrix bewaren, dan moet je zelf kiezen hoe je twee dimensies in één rij legt. Meestal zet men de rijen na elkaar, <b>row-major order</b>. De matrix met rijen 1 2 en 3 4 staat dan als 1 2 3 4 in het geheugen. Kolom per kolom, dus 1 3 2 4, kan ook, zolang alle code dezelfde afspraak volgt.</p>
      <h2>Kilobyte of kibibyte?</h2>
      <p>Voor grote hoeveelheden bestaan twee reeksen namen. Een kilobyte is 1000 bytes. Bij geheugen werkt men liever met machten van 2, en 2${hoog(10)} = 1024 ligt daar dicht bij. Vaak noemt men dat ook een kilobyte, maar de juiste naam is <b>kibibyte</b>. Hoe groter de eenheid, hoe meer de twee uit elkaar lopen.</p>
      ${tabel(['Macht van 10', '', 'Macht van 2', '', 'Verschil'], [['kilobyte (KB)', 1, 'kibibyte (KiB)'], ['megabyte (MB)', 2, 'mebibyte (MiB)'], ['gigabyte (GB)', 3, 'gibibyte (GiB)'], ['terabyte (TB)', 4, 'tebibyte (TiB)']].map(([a, k, b]) => [a, `10${hoog(3 * k)}`, b, `2${hoog(10 * k)}`, `${Math.round((1.024 ** k - 1) * 100)}%`]))}
      <p>Losse bits uitschrijven wordt al snel onleesbaar. Daarom zoeken we eerst een kortere schrijfwijze.</p>`);
    kern(root, ['Een <b>ISA</b> beschrijft de toestand van een computer en wat elke instructie ermee doet.', 'Assembly is de leesbare vorm van machine language.', 'Een byte is 8 bits, een halfword 16, een word 32 en een doubleword 64.', 'Bits krijgen pas betekenis door hoe je ze gebruikt.', 'Geheugen is een rij bytes. Het nummer van een byte is haar <b>adres</b>.']);
  },
});

deel(2, 'binair', 'Binair en hexadecimaal', {
  lead: 'Een rij van 32 nullen en enen is moeilijk te lezen, en je maakt snel een fout als je ze overschrijft. Daarom noteer je bits meestal hexadecimaal, met één teken per groepje van vier.',
  bron: 'Opname 02 Les 1, 6:37–9:15 · slides 2, p. 7 · boek §2.4 en §2.5',
  bouw(root) {
    tekst(root, `<p>Begin bij iets wat je al kent. In het decimale getal 253 is de 3 gewoon drie waard, de 5 vijftig en de 2 tweehonderd. Elke plaats telt tien keer zwaarder dan de plaats rechts ervan. Binair werkt net zo, maar met twee in plaats van tien. Van rechts naar links zijn de plaatsen dus 1, 2, 4, 8, 16 enzovoort waard.</p>
      <p class="formule">1011 = 1 · 8 + 0 · 4 + 1 · 2 + 1 · 1 = 11</p>
      <p>Men nummert de bits van rechts naar links, te beginnen bij 0, zodat bit i precies 2ⁱ waard is. De rechtse bit telt het minst mee en heet de <b>least significant bit</b>, de linkse is de <b>most significant bit</b>.</p>
      <p>Om een decimaal getal om te zetten, haal je er telkens de grootste macht van 2 uit. Bij 77 is dat 64, en dan blijft er 13 over. Daar passen 32 en 16 niet in, maar 8 wel, en van de overblijvende 5 maak je 4 + 1. Dus 77 = 64 + 8 + 4 + 1, en in acht bits is dat ${bits8(77)}.</p>
      <h2>Vier bits per cijfer</h2>
      <p>Korter wordt het pas als je de bits per vier samenneemt. Vier bits geven 16 patronen, en als je elk patroon een eigen cijfer geeft, krijg je het <b>hexadecimale</b> stelsel. Na 9 zijn de gewone cijfers op en gaat men verder met de letters A tot F.</p>
      ${tabel(null, [0, 4, 8, 12].map(r => [0, 1, 2, 3].flatMap(k => [`<code>${tweeB(r + k, 4)}</code>`, `<b>${(r + k).toString(16).toUpperCase()}</b>${r + k > 9 ? ` <span class="zacht">(${r + k})</span>` : ''}`])), { cls: 'regs' })}
      <p>Omdat elk hexadecimaal cijfer voor precies vier bits staat, kan je cijfer per cijfer omzetten. Dat lukt met decimale cijfers niet, en daarom schrijft men bits liever hexadecimaal. Zo wordt 77, of 0100 1101, hexadecimaal 4D. Boven elke bit staat haar waarde.</p>
      ${plaatswaarde([...'01001101'], [128, 64, 32, 16, 8, 4, 2, 1], '77 in acht bits: 64, 8, 4 en 1 staan op 1. De linkse vier bits zijn hexadecimaal 4, de rechtse vier D.', [[0, '4'], [4, 'D']].map(([k, t]) => `<path d="M${8 + k * 44} 64v6h168v-6"/>${label(92 + k * 44, 84, t, 'c vet')}`).join(''), 96)}
      <p>Van bits naar hexadecimaal maak je de groepen altijd <b>vanaf rechts</b>. Het getal 1011110 splits je in 101 en 1110. De linkse groep vul je aan tot 0101, en je leest 5E. Omgekeerd schrijf je elk cijfer uit, en bij 2F6 krijg je dan 0010, 1111 en 0110. Wil je de decimale waarde kennen, dan gebruik je de plaatswaarden 256, 16 en 1. Dat geeft 2 · 256 + 15 · 16 + 6 = ${0x2F6}.</p>
      <h2>Hoe zie je welk stelsel het is?</h2>
      <p>De schrijfwijze 10 kan tien, twee of zestien betekenen. Daarom zet men een voorvoegsel voor het getal, zoals in de taal C. Dat is <code>0b</code> voor binair en <code>0x</code> voor hexadecimaal. Zonder voorvoegsel is het decimaal. Deze drie getallen zijn dus gelijk.</p>
      <p class="formule">0b00111010 = 0x3A = 58</p>
      <p>Reken het gerust na. De groep 0011 is 3 en 1010 is A, en 3 · 16 + 10 is 58. Of je hoofdletters of kleine letters schrijft, maakt niet uit.</p>
      <p>Wen ook aan hexadecimaal tellen, want adressen schrijf je bijna altijd zo. Acht bytes na adres 0x10008 komt 0x10010, omdat 8 + 8 zestien is en je zestien als 10 schrijft.</p>
      <p>Ook de computer rekent binair. De eerste commerciële computer werkte nog decimaal, maar bewaarde elk cijfer toch in enkele bits. Dat bleek zo inefficiënt dat men ervan afstapte. Tegenwoordig zet men getallen enkel bij invoer en uitvoer om. Alle getallen tot nu waren wel nul of groter. Voor een minteken is er tussen nullen en enen geen plaats.</p>`);
    kern(root, ['Bit i is 2ⁱ waard. De waarde van een getal is de som van de bits die 1 zijn.', 'Eén hexadecimaal cijfer is precies vier bits. Groepeer vanaf rechts.', '<code>0b</code> is binair, <code>0x</code> hexadecimaal, zonder voorvoegsel is het decimaal.']);
  },
});

/* Cirkel met de 16 patronen van 4 bits. Buiten staat de unsigned waarde, binnen de signed waarde. */
function getalcirkel() {
  const P = (i, r) => { const h = (i * 22.5 - 90) * Math.PI / 180; return [180 + r * Math.cos(h), 180 + r * Math.sin(h)].map(q => q.toFixed(1)); };
  const [ax, ay] = P(7.5, 62), [bx, by] = P(7.5, 172);
  return `<svg class="beeld cirkel" style="max-width:380px" viewBox="0 0 360 360" role="img" aria-label="Cirkel met de zestien patronen van 4 bits, met hun unsigned en signed waarde"><circle class="baan" cx="180" cy="180" r="118"/><path class="grens" d="M${ax} ${ay}L${bx} ${by}"/>${Array.from({ length: 16 }, (_, i) => { const [x, y] = P(i, 118), [u, v] = P(i, 156), [s, t] = P(i, 80), g = signedVan(i, 4); return `<g><rect x="${x - 19}" y="${y - 11}" width="38" height="22" rx="4"/><text x="${x}" y="${y}">${tweeB(i, 4)}</text><text class="as" x="${u}" y="${v}">${i}</text><text class="${g < 0 ? 'neg' : 'pos'}" x="${s}" y="${t}">${g < 0 ? '−' : g ? '+' : ''}${Math.abs(g)}</text></g>`; }).join('')}<text class="as" x="180" y="172">binnen: signed</text><text class="as" x="180" y="190">buiten: unsigned</text></svg>`;
}

deel(2, 'signed', 'Negatieve getallen', {
  lead: 'In een computer bestaan enkel nullen en enen, dus een minteken kan je niet bewaren. Toch moet hij met getallen zoals −5 kunnen rekenen.',
  bron: 'Opname 02 Les 1, 1:00:36–1:08:27 · slides 2, p. 19 en 23 · boek §2.4',
  bouw(root) {
    const R = n => [n, `0 tot ${duizend((2 ** n - 1).toString())}`, `−${duizend((2 ** (n - 1)).toString())} tot ${duizend((2 ** (n - 1) - 1).toString())}`];
    tekst(root, `<p>Omdat bits zelf niets betekenen, kan je afspreken dat sommige patronen een negatief getal voorstellen. De vraag is welke afspraak het handigst is. We zoeken dat uit met 4 bits, want dan zijn er maar 16 patronen.</p>
      <p>De eerste afspraak die in je opkomt, gebruikt de linkse bit als minteken en de andere bits voor de grootte. Dan is 0001 gelijk aan 1 en 1001 gelijk aan −1. Dit heet <b>sign and magnitude</b>, en vroege computers werkten zo. Er is alleen een probleem zodra je optelt. De gewone optelling van 0001 en 1001 geeft 1010, en dat is −2 in plaats van 0. Je hebt dus een aparte schakeling nodig voor getallen met een teken. Bovendien zijn er twee patronen voor nul, 0000 en 1000.</p>
      <h2>Tellen onder nul</h2>
      <p>Draai de vraag daarom om. Welk patroon moet −1 zijn, als de gewone optelling moet blijven kloppen? Het moet een patroon zijn dat samen met 0001 nul geeft. Dat is 1111, want 1111 + 0001 = 1 0000. Er is maar plaats voor vier bits, dus de voorste 1 valt weg en er blijft 0000 over.</p>
      <p>Je kent dit van een oude kilometerteller. Draai je die vanaf 0000 één stap terug, dan staat er 9999. Met bits ga je van 0000 naar 1111, en dat is −1. Nog een stap terug is 1110, of −2, en zo ga je door tot 1000, of −8. Zet je de 16 patronen op een cirkel, dan zie je wat er gebeurt. Rechts zijn beide lezingen gelijk, links verschillen ze telkens 16.</p>
      ${getalcirkel()}
      <p>Deze afspraak heet <b>two’s complement</b>. Getallen die je zo leest, noemt men <b>signed</b>. Lees je alle patronen als nul of groter, dan zijn ze <b>unsigned</b>. Bijna elke computer werkt sinds 1965 met two’s complement, omdat één optelschakeling dan volstaat voor beide soorten. Ook aftrekken werkt voor beide gelijk.</p>
      <h2>Een signed getal lezen</h2>
      <p>Hoe weet je zonder cirkel welk getal een patroon is? De hoogste bit telt negatief mee, en de andere bits tellen gewoon. Met 4 bits is de hoogste bit −8 waard, met n bits −2ⁿ⁻¹. Het patroon 1011 is dus</p>
      <p class="formule">−8 + 2 + 1 = −5 (signed) &nbsp;of&nbsp; 8 + 2 + 1 = 11 (unsigned)</p>
      <p>Een signed getal met een 1 vooraan is altijd negatief, en daarom heet die bit de <b>sign bit</b>. Verwar dit niet met sign and magnitude, want de bits na de sign bit zijn niet gewoon de grootte van het getal.</p>
      <h2>Van teken wisselen</h2>
      <p>Om x in −x te veranderen, <b>draai je alle bits om en tel je er 1 bij op</b>. Voor −20 in acht bits begin je bij 20, of ${bits8(20)}. Omdraaien geeft ${bits8(~20)}, en met 1 erbij krijg je ${bits8(-20)}. De controle klopt, want −128 + 64 + 32 + 8 + 4 = −20.</p>
      <p>Dit werkt omdat een getal en zijn omgekeerde samen op elke plaats een 1 geven, zoals bij 0101 + 1010 = 1111. Dat is −1. Uit x + omgekeerde = −1 volgt dat −x gelijk is aan het omgekeerde plus 1.</p>
      <p>Dezelfde stappen helpen bij het lezen. De signed byte 1111 1000 is negatief. Omdraaien en 1 optellen geeft 0000 1000, of 8, dus er staat −8.</p>
      <h2>Hoe ver kom je?</h2>
      ${tabel(['Bits', 'Unsigned', 'Signed'], [R(4), R(8), R(16), ['32', '0 tot 4 294 967 295', '−2 147 483 648 tot 2 147 483 647'], ['n', `0 tot 2${hoog('n')} − 1`, `−2${hoog('n−1')} tot 2${hoog('n−1')} − 1`]])}
      <p>Er is telkens één negatief getal meer dan er positieve zijn, omdat nul bij de patronen met een 0 vooraan hoort. Met 4 bits bestaat −8 dus wel, maar 8 niet. Wissel je −8 van teken, dan krijg je opnieuw 1000.</p>
      ${extra(`<p>In het boek kom je nog twee andere afspraken tegen. Bij <b>one’s complement</b> draai je enkel de bits om, zonder er 1 bij te tellen, en dan zijn er weer twee nullen. Bij <b>biased notation</b> tel je bij elk getal een vaste waarde op, zodat alles nul of groter wordt. Die laatste komt terug bij <a href="#m2-floats">floating point</a>.</p>`)}`);
    kern(root, ['In <b>two’s complement</b> is de hoogste bit −2ⁿ⁻¹ waard.', 'Van teken wisselen: draai alle bits om en tel er 1 bij op.', 'Met n bits loopt unsigned van 0 tot 2ⁿ − 1 en signed van −2ⁿ⁻¹ tot 2ⁿ⁻¹ − 1.', 'Eén optelschakeling werkt voor signed en unsigned.']);
  },
});

/* Eén som op een getallenlijn: het groene vak is wat in 4 bits past. Valt de som erbuiten, dan komt ze 16 verder terug binnen. */
function somlijn(signed, a, b) {
  const lo = signed ? -8 : 0, hi = lo + 15, som = a + b, uit = som > hi ? som - 16 : som < lo ? som + 16 : som;
  const x = q => 15 + (q - (signed ? -16 : 0)) * 11, getal = (q, y, k = '') => `<text class="${k}" x="${x(q)}" y="${y}">${komma(q)}</text>`;
  const punt = (q, k) => `<circle class="${k}" cx="${x(q)}" cy="60" r="5"/>`;
  const sprong = (van, naar, y, top, k) => `<path class="${k}" d="M${x(van)} ${y}Q${(x(van) + x(naar)) / 2} ${top} ${x(naar)} ${y}"/>`;
  const fout = uit !== som;
  let h = `<rect class="vakje" x="${x(lo) - 6}" y="46" width="${15 * 11 + 12}" height="28" rx="6"/><path class="as" d="M10 60H360"/>`;
  for (let q = lo; q <= hi; q++) h += `<path class="as" d="M${x(q)} 57v6"/>`;
  h += sprong(a, som, 54, 0, 'sprong') + `<text x="${(x(a) + x(som)) / 2}" y="16">${b > 0 ? '+' : ''}${komma(b)}</text>` + punt(a, 'start') + getal(a, 86, 'grijs');
  if (fout) h += sprong(som, uit, 94, 140, 'terug') + punt(som, 'mis') + getal(som, 86, 'mis') + `<text class="grijs" x="${(x(som) + x(uit)) / 2}" y="131">${som > hi ? '−16' : '+16'}</text>`;
  h += punt(uit, 'eind') + getal(uit, 86, 'eind');
  return `<p class="codetitel">${signed ? 'Signed, van −8 tot 7' : 'Unsigned, van 0 tot 15'}</p><svg class="beeld somlijn" style="max-width:520px" viewBox="0 0 370 ${fout ? 140 : 100}" role="img" aria-label="${komma(a)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} is ${komma(som)}, gelezen als ${komma(uit)}">${h}</svg>`;
}

deel(2, 'overflow', 'Overflow en breder maken', {
  lead: 'Een kilometerteller met vier cijfers springt na 9999 terug naar 0000, omdat er geen plaats is voor een vijfde cijfer. Bij een computer kan een optelling op dezelfde manier fout lopen.',
  bron: 'Opnames 02 Les 1, 56:14–1:00:36 en 1:08:27–1:11:23, en 02 Les 2, 35:36–39:25 · slides 2, p. 20–21 · boek §2.4',
  bouw(root) {
    tekst(root, `<p>Een computer rekent met een vast aantal bits. Is het resultaat van een optelling te lang, dan gooit de hardware de voorste bit gewoon weg. Bij −1 + 1 kwam dat goed uit, maar meestal wil je dat niet. Neem opnieuw 4 bits.</p>
      <p class="formule">1100 + 0110 = 1 0010 → 0010</p>
      <p>Lees je deze bits unsigned, dan staat er 12 + 6 = 2. Dat is fout, want 18 past niet in 4 bits. Als het echte resultaat niet past, spreekt men van <b>overflow</b>. Lees je dezelfde bits signed, dan staat er −4 + 6 = 2, en dat klopt wel. De hardware doet twee keer hetzelfde, maar of er overflow is, hangt af van hoe jij de bits leest.</p>
      ${somlijn(false, 12, 6)}${somlijn(true, -4, 6)}
      <p>Het groene vak toont welke getallen in 4 bits passen. Een som die erbuiten valt, belandt 16 plaatsen verder, weer in het vak.</p>
      <p>Bij unsigned getallen gaat het mis zodra de som te groot is. Bij signed getallen kan het aan twee kanten fout lopen. Met 4 bits geeft 6 + 6 het patroon 1100, en dat lees je als −4, want de som is te groot (positive overflow). Omgekeerd geeft −7 + −7 het patroon 0010, of 2, terwijl −14 te klein is (negative overflow). In de les heet dat ook underflow. <b>Signed overflow herken je dus aan het teken</b>, want twee getallen met hetzelfde teken geven een som met het andere teken. Tel je een positief en een negatief getal op, dan ligt de som ertussenin en kan er niets misgaan.</p>
      <p>Met 4 bits loopt het snel fout, maar met 32 bits klopt alles zolang je onder ongeveer 2 miljard blijft. Bij 64 bits ligt die grens nog veel verder. Gaat het toch mis, dan <b>waarschuwt RISC-V je niet</b>. Je krijgt de laagste bits en het programma loopt door. Tel je bijvoorbeeld 9 op bij 64 enen op een rij, dan krijg je 8.</p>
      <p>In Python merk je daar niets van. Daar controleert software elke berekening, en een te groot getal wordt over meerdere words verdeeld. Zo kan een getal onbeperkt groeien, al is dat wel trager dan één instructie.</p>
      <h2>Van weinig naar veel bits</h2>
      <p>Soms heb je juist plaats over, bijvoorbeeld als je een getal van 8 bits wil optellen bij een getal van 64 bits. Wat zet je dan in de lege plaatsen? Neem het patroon 1011 en maak er acht bits van.</p>
      <p>Is het een unsigned getal, dan staat er 11. Je vult aan met nullen, en 0000 1011 is nog steeds 11. Dat heet <b>zero extension</b>. Is het een signed getal, dan staat er −5, en met nullen ervoor zou dat opeens 11 worden. Daarom herhaal je de sign bit in alle nieuwe plaatsen. Dan is 1111 1011 gelijk aan −128 + 64 + 32 + 16 + 8 + 2 + 1, en dat is weer −5. Dit heet <b>sign extension</b>.</p>
      ${tabel(['', '4 bits', '8 bits', 'Waarde'], [['Zero extension (unsigned)', '<code>1011</code>', '<code>0000 1011</code>', '11'], ['Sign extension (signed)', '<code>1011</code>', '<code>1111 1011</code>', '−5'], ['Sign extension (signed)', '<code>0101</code>', '<code>0000 0101</code>', '5']])}
      <p>Je kan het zo onthouden. Voor een positief getal staan in gedachten eindeloos veel nullen, voor een negatief getal eindeloos veel enen. Bij uitbreiden schrijf je er daar enkele van op.</p>
      <p>Je weet nu hoe getallen in bits staan. Tijd om te kijken waar die bits zich in de computer bevinden.</p>`);
    kern(root, ['Bij <b>overflow</b> past het resultaat niet in de beschikbare bits. De hardware laat de extra bit vallen, zonder melding.', 'Dezelfde bits kunnen unsigned overflow geven en signed niet, of omgekeerd.', 'Signed overflow: twee getallen met hetzelfde teken geven een som met het andere teken.', '<b>Zero extension</b> behoudt een unsigned getal, <b>sign extension</b> een signed getal.']);
  },
});
