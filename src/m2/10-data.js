/* Module 2 · data voorstellen */
const tweeB = (v, n) => BigInt.asUintN(n, BigInt(v)).toString(2).padStart(n, '0');
const signedVan = (v, n) => v >= 2 ** (n - 1) ? v - 2 ** n : v;
const hoog = t => `<sup>${t}</sup>`;
/* Klikbare bits. toon(waarde) krijgt het unsigned getal */
function bitveld(root, n, begin, toon, { klasse = () => '', kop = i => i } = {}) {
  let v = begin; const el = add(root, `<div class="bits" role="group" aria-label="${n} bits">${Array.from({ length: n }, (_, k) => { const i = n - 1 - k; return `<button type="button" data-b="${i}" class="${klasse(i)}" aria-label="Bit ${i}"><small>${kop(i)}</small><span></span></button>`; }).join('')}</div>`);
  const vers = () => { el.querySelectorAll('button').forEach(b => { const w = v >> +b.dataset.b & 1; $('span', b).textContent = w; b.setAttribute('aria-pressed', !!w); }); toon(v); };
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { v ^= 1 << +b.dataset.b; vers(); } });
  vers(); return { zet(w) { v = w; vers(); }, get v() { return v; } };
}
/* Vul altijd hetzelfde vak onder de bediening van een demo */
const vulvak = d => { const u = document.createElement('div'); u.style.marginTop = '12px'; return h => { if (!u.isConnected) d.append(u); u.innerHTML = h; }; };
/* Bits in groepen van vier */
const perVier = b => b.replace(/(.{4})(?=.)/g, '$1 ');

deel(2, 'bits', 'Bits hebben geen betekenis', {
  lead: 'In het geheugen staat <code>0x004C4F4C</code>, een korte schrijfwijze voor 32 bits. Is dat een getal, een woord of een opdracht? <b>Dat kan je niet weten.</b>',
  bron: 'Les 2 · slides 2 · boek §2.1, §2.4 en §2.9',
  bouw(root) {
    tekst(root, `<p>In module 1 volgde je <code>a + b</code> door alle lagen, van Python tot transistors. Halverwege kwam je op de grens tussen software en hardware. Die grens is het onderwerp van deze module, en ze heet de <b>Instruction Set Architecture</b> (ISA). De ISA legt drie dingen vast. Ze zegt uit welke <b>toestand</b> een computer bestaat, welke <b>instructies</b> je kan geven en wat elke instructie met die toestand doet. Een instructie is daarbij één eenvoudige opdracht, zoals ‘tel deze twee getallen op’.</p>
      <p>Je kan de ISA zien als een programmeertaal die de hardware rechtstreeks uitvoert. Prettig programmeren is het niet, en daarom schrijf je meestal in Python of C en laat je die code vertalen. Toch kan je instructies ook zelf schrijven. Dat kan op twee manieren, die precies hetzelfde betekenen.</p>
      ${tabel(['', 'Zo ziet het eruit', 'Voor wie?'], [['<b>Assembly language</b>', '<code>add a0, a0, a1</code>', 'mensen'], ['<b>Machine language</b>', `<code>${perVier(tweeB(Riscv.codeer({ naam: 'add', rd: 10, rs1: 10, rs2: 11 }), 32))}</code>`, 'de processor']])}
      <p>Niet elke processor gebruikt dezelfde ISA. Intel heeft x86 en veel telefoons gebruiken ARM. Die talen lijken sterk op elkaar, dus wie er één kent, leert de volgende snel. In deze cursus leer je <b>RISC-V</b>. Die ISA is eenvoudig en overzichtelijk, en ze is open: geen enkel bedrijf is er de eigenaar van.</p>
      <p>Een computer bestaat grofweg uit een processor, een geheugen en toestellen voor invoer en uitvoer. Een <b>bus</b> verbindt die onderdelen. Wij kijken vooral naar wat de processor met het geheugen doet. De toestellen komen aan bod in het vak besturingssystemen.</p>
      <h2>Alles is bits</h2>
      <p>Om instructies te begrijpen, moet je eerst weten waarop ze werken. De hardware kent enkel een hoge en een lage spanning, en die noemen we 1 en 0. Eén zo’n cijfer is een <b>bit</b>. Met één bit kan je weinig zeggen, en daarom neemt men er altijd een vast aantal samen.</p>
      ${tabel(['Naam', 'Bits', 'Bytes', 'Aantal patronen'], [['<b>byte</b>', 8, 1, `2${hoog(8)} = 256`], ['<b>halfword</b>', 16, 2, `2${hoog(16)} = 65 536`], ['<b>word</b>', 32, 4, `2${hoog(32)} ≈ 4,3 miljard`], ['<b>doubleword</b>', 64, 8, `2${hoog(64)} ≈ 18 triljoen`]])}
      <p>Elke extra bit verdubbelt het aantal mogelijke patronen. Met 8 bits zijn er dus 2${hoog(8)}, of 256. Maar wat betekent zo’n patroon? Neem één word. In de figuur hieronder blijven de bits dezelfde, enkel de manier waarop je ze leest, verandert.</p>`);
    const f = add(root, `<figure class="figuur lezen"><div data-k></div><div class="word" aria-live="polite"></div><dl></dl><figcaption>Kies een ander word. De bits staan bovenaan, met onder elke byte haar hexadecimale cijfers.</figcaption></figure>`);
    const duizend = n => `${n}`.replace(/\B(?=(\d{3})+$)/g, ' ').replace('-', '−');
    keuze($('[data-k]', f), 'Word', ['004C4F4C', '00B50533', 'FFFFFFFF', '3F800000'].map(h => [h, `0x${h}`]), '004C4F4C', h => {
      const w = parseInt(h, 16), v = new DataView(new ArrayBuffer(4)); v.setUint32(0, w); const fl = v.getFloat32(0);
      /* tekst: byte per byte vanaf rechts, tot aan de eerste 0-byte */
      const by = [0, 8, 16, 24].map(s => w >>> s & 255), tot = by.indexOf(0), str = tot < 0 ? by : by.slice(0, tot), leesbaar = str.length && str.every(c => c >= 32 && c < 127);
      $('.word', f).innerHTML = [0, 2, 4, 6].map(i => `<span><code>${perVier(tweeB(parseInt(h.slice(i, i + 2), 16), 8))}</code><small>${h.slice(i, i + 2)}</small></span>`).join('');
      $('dl', f).innerHTML = [
        ['Unsigned getal', 'alle 32 bits tellen mee', duizend(w)],
        ['Signed getal', 'de linkse bit geeft het teken', duizend(w | 0)],
        ['Tekst', 'één teken per byte, van rechts af', leesbaar ? `‘${String.fromCharCode(...str).replace(/&/g, '&amp;').replace(/</g, '&lt;')}’` : '<span class="zacht">niets leesbaars</span>'],
        ['Kommagetal', 'teken, exponent en cijfers', Number.isNaN(fl) ? '<span class="zacht">geen getal</span>' : fl === 1 ? '1,0' : fl.toExponential(2).replace('.', ',').replace(/e([+-])(\d+)/, (_, s, e) => ` · 10${hoog((s === '-' ? '−' : '') + e)}`)],
        ['Instructie', 'opgehaald door de processor', h === '00B50533' ? '<code>add a0, a0, a1</code>' : '<span class="zacht">bestaat niet</span>'],
      ].map(([n, hoe, x]) => `<div><dt>${n}<small>${hoe}</small></dt><dd>${x}</dd></div>`).join('');
    });
    tekst(root, `<p>Wie tekst verwacht, leest in het eerste word ‘LOL’. Wie een getal verwacht, leest ongeveer 5 miljoen. Allebei hebben ze gelijk. Dit is het belangrijkste idee van dit deel: <b>bits krijgen pas betekenis door wat je ermee doet</b>. Voor een optelinstructie zijn ze een getal en voor een scherm zijn het tekens. Haalt de processor ze op om ze uit te voeren, dan zijn ze een instructie. Nergens bij de data staat om welk type het gaat. Dat weet enkel het programma dat ermee werkt, en daarom zie je vreemde tekens als je een foto opent in een tekstverwerker.</p>
      <p>Al die bits moeten ook ergens staan. Het hoofdgeheugen en de schijf zien er daarvoor op dezelfde eenvoudige manier uit, namelijk als een lange rij bytes. Elke byte heeft een volgnummer, haar <b>adres</b>. Zo staat de tekst ‘LOL’ in het geheugen vanaf adres 100.</p>
      ${strook([['4C', 2], ['4F', 2], ['4C', 2], ['00', 2]].map(([t, n], i) => [t, n, '', ["'L'", "'O'", "'L'", 'einde'][i]]), { U: 34, adres: a => 100 + a / 2, aria: 'Vier bytes op adres 100 tot 103' })}
      <p>Je kan elke byte apart aanspreken, maar meestal haalt de computer er meerdere tegelijk op. Vier bytes uit het hoofdgeheugen halen duurt vaak even lang als één byte. Een schijf gaat nog verder en leest altijd een heel blok, bijvoorbeeld van 4 KiB.</p>
      <p>Meer structuur dan die ene rij bestaat er niet. Wil je een tabel of een afbeelding bewaren, dan kiest de software zelf hoe ze dat doet. Meestal zet ze de rijen na elkaar, en dat heet <b>row-major order</b>. Kolom per kolom mag ook, zolang wie de data leest dat weet. Hoe je grote aantallen bytes benoemt, met KB en KiB, zag je in <a href="#m1-soorten">module 1</a>. Bits zelf uitschrijven wordt wel snel lang, en daarom bekijken we eerst een kortere schrijfwijze.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Je ziet de byte 0x41 in het geheugen. Is dat de letter A of het getal 65?', juist: 2, uitleg: 'De byte is gewoon 0100 0001. Een programma maakt er een letter of een getal van.', opties: [['De letter A', 'Enkel voor een programma dat tekst verwacht.'], ['Het getal 65', 'Enkel voor een programma dat een getal verwacht.'], ['Dat hangt af van wie de byte gebruikt']] },
      { v: 'Hoeveel patronen kan je maken met 10 bits?', juist: 1, uitleg: '2¹⁰ = 1024.', opties: [['20', 'Elke bit verdubbelt het aantal. Je telt er niet telkens 2 bij.'], ['1024'], ['100']] },
    ]);
    kern(root, ['Een <b>ISA</b> beschrijft de toestand van een computer en wat elke instructie ermee doet.', '<b>Assembly</b> is de leesbare vorm van <b>machine language</b>.', 'byte = 8 bits, halfword = 16, word = 32, doubleword = 64.', 'Bits hebben geen eigen betekenis. Het <b>gebruik</b> bepaalt die.', 'Geheugen is een rij bytes. Het nummer van een byte is haar <b>adres</b>.']);
  },
});

deel(2, 'binair', 'Binair en hexadecimaal', {
  lead: 'Niemand leest graag <code>00111010111100010100110000001111</code>. Hoe schrijf je bits <b>kort</b>, zonder iets te verliezen?',
  bron: 'Les 2 · slides 2 · boek §2.4 en §2.5',
  bouw(root) {
    tekst(root, `<p>Een lange rij nullen en enen schrijf je makkelijk verkeerd over. Een kortere schrijfwijze begint bij iets wat je al kent. In het getal 253 is de 3 gewoon drie waard, de 5 vijftig en de 2 tweehonderd. Elke plaats is <b>tien</b> keer zoveel waard als de plaats rechts ervan.</p>
      <p class="formule">253 = 2 · 10² + 5 · 10¹ + 3 · 10⁰</p>
      <p>Binair werkt op dezelfde manier, maar dan met <b>twee</b>. Van rechts naar links zijn de plaatsen 1, 2, 4, 8, 16 enzovoort waard.</p>
      <p class="formule">1011 = 1 · 8 + 0 · 4 + 1 · 2 + 1 · 1 = 11</p>
      <p>De bits krijgen een nummer, van rechts naar links en te beginnen bij 0. Zo is bit <i>i</i> altijd 2<sup>i</sup> waard. De rechtse bit telt het minst mee en heet de <b>least significant bit</b>. De linkse heet de <b>most significant bit</b>.</p>
      <p>Nu kan je elk binair getal lezen, maar korter is het nog niet. Daarvoor neem je de bits per vier samen. Vier bits geven 16 patronen, en elk patroon krijgt één eigen cijfer. Na de 9 zijn de gewone cijfers op, dus gaat men verder met de letters A tot F. Dat is het <b>hexadecimale</b> stelsel.</p>
      ${tabel(null, [0, 4, 8, 12].map(r => [0, 1, 2, 3].flatMap(k => [[`<code>${tweeB(r + k, 4)}</code>`, 'l'], `<b>${(r + k).toString(16).toUpperCase()}</b>${r + k > 9 ? ` <span class="zacht">(${r + k})</span>` : ''}`])), { cls: 'regs' })}
      <p>Waarom niet gewoon decimaal? Een decimaal cijfer komt niet overeen met een vast aantal bits. Een hexadecimaal cijfer staat altijd voor precies vier bits, en daardoor kan je cijfer per cijfer omzetten. Verander hieronder een byte en vergelijk de drie schrijfwijzen.</p>`);
    const d = demo(root, 'Verander een byte', '<p>Klik op de bits. De linkse vier bits zijn het eerste hexadecimale cijfer, de rechtse vier het tweede.</p>'), toon = vulvak(d);
    bitveld(d, 8, 0b00111010, v => {
      const h = v >> 4, l = v & 15, X = q => q.toString(16).toUpperCase(), som = [128, 64, 32, 16, 8, 4, 2, 1].filter(q => v & q).join(' + ') || '0';
      toon(tabel(['Schrijfwijze', 'Waarde', 'Hoe reken je het uit?'], [['Binair', `<code>0b${tweeB(v, 8)}</code>`, 'dat zijn de bits zelf'], ['Hexadecimaal', `<code>0x${X(h)}${X(l)}</code>`, `${tweeB(h, 4)} is ${X(h)}, ${tweeB(l, 4)} is ${X(l)}`], ['Decimaal', `<b>${v}</b>`, `${som}<br>of via hexadecimaal: ${h} · 16 + ${l}`]]));
    }, { kop: i => 2 ** i });
    tekst(root, `<p>Aan het begin van een getal zie je in welk stelsel het geschreven is. Met <code>0b</code> ervoor is het binair, met <code>0x</code> hexadecimaal en zonder voorvoegsel decimaal. Zo is <code>10</code> tien, <code>0b10</code> twee en <code>0x10</code> zestien. Hoofdletters en kleine letters mogen allebei, dus <code>0x3A</code> en <code>0x3a</code> zijn allebei 58. De voorbeelden hieronder tonen hoe je van het ene stelsel naar het andere gaat.</p>`);
    tekst(root, `<p>Schrijf bijvoorbeeld 77 in 8 bits. De grootste macht van 2 die erin past, is 64, en er blijft 13 over. 32 en 16 passen niet in 13, dus die bits zijn 0. Daarna passen 8, 4 en 1 wel, en 2 niet. Dus 77 = 64 + 8 + 4 + 1 = <code>0b${tweeB(77, 8)}</code>. Hexadecimaal is dat <code>0x${(77).toString(16).toUpperCase()}</code>, want 0100 is 4 en 1101 is D.</p>`);
    tekst(root, `<p>In de andere richting vertaal je elk hexadecimaal cijfer apart. Bij <code>0x2F6</code> is 2 gelijk aan 0010, F aan 1111 en 6 aan 0110. De bits zijn dus <code>${perVier(tweeB(0x2F6, 12))}</code>. Voor de decimale waarde zijn de drie plaatsen 256, 16 en 1 waard. Dat geeft 2 · 256 + 15 · 16 + 6 = <b>${0x2F6}</b>.</p>`);
    tekst(root, `<p>Van binair naar hexadecimaal maak je groepen van vier, en je begint <b>rechts</b>. Bij <code>1011110</code> zijn dat 101 en 1110. De linkse groep vul je aan met een 0, tot 0101. Omdat 0101 gelijk is aan 5 en 1110 aan E, krijg je <code>0x${(0b1011110).toString(16).toUpperCase()}</code>.</p>`);
    tekst(root, `<p>Rekenen computers dan nooit decimaal? De eerste commerciële computer deed dat wel. Ook die werkte met hoge en lage spanningen, dus kostte elk decimaal cijfer vier bits. Zes van de zestien patronen bleven daarbij ongebruikt. Daarom rekent men nu binair en zet men enkel bij invoer en uitvoer om. Alle getallen tot hier waren 0 of groter. Hoe zit het met negatieve getallen?</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Welke bits horen bij 0xB4?', juist: 0, uitleg: 'B is 11, dus 1011. En 4 is 0100.', opties: [['1011 0100'], ['1100 0100', 'B is 11, dus 1011. 1100 is C.'], ['1011 1000', '1000 is 8, niet 4.']] },
      { v: 'In het geheugen volgt na adres 0x10008 een blok van 8 bytes. Op welk adres begint het volgende blok?', juist: 1, uitleg: '0x10008 + 8: de 8 wordt 16, dus 0 met 1 onthouden. Dat geeft 0x10010.', opties: [['0x10016', 'Dat is decimaal geteld. 8 + 8 = 16 = 0x10.'], ['0x10010'], ['0x1000F', 'F is maar 15.']] },
      { v: 'Hoeveel hexadecimale cijfers heeft een word?', juist: 1, uitleg: '32 bits gedeeld door 4 bits per cijfer.', opties: [['4', 'Dat is het aantal bytes.'], ['8'], ['16', 'Dat hoort bij een doubleword.']] },
    ]);
    kern(root, ['Bit <i>i</i> is 2<sup>i</sup> waard. Je telt de waarden van alle bits die 1 zijn op.', 'Eén <b>hexadecimaal</b> cijfer is precies vier bits. Groepeer vanaf rechts.', '<code>0b</code> is binair, <code>0x</code> is hexadecimaal, niets is decimaal.']);
  },
});

/* Cirkel met de 16 patronen van 4 bits. Buiten staat de unsigned waarde, binnen de signed waarde. pad = patronen die oplichten */
function getalcirkel(nu, pad = [], grens = false) {
  const P = (i, r) => { const h = (i * 22.5 - 90) * Math.PI / 180; return [180 + r * Math.cos(h), 180 + r * Math.sin(h)].map(q => q.toFixed(1)); };
  const [ax, ay] = P(7.5, 62), [bx, by] = P(7.5, 172);
  return `<svg class="beeld cirkel" style="max-width:400px" viewBox="0 0 360 360" role="img" aria-label="Cirkel met de zestien patronen van 4 bits, patroon ${tweeB(nu, 4)} licht op"><circle class="baan" cx="180" cy="180" r="118"/>${grens ? `<path class="grens" d="M${ax} ${ay}L${bx} ${by}"/>` : ''}${Array.from({ length: 16 }, (_, i) => { const [x, y] = P(i, 118), [u, v] = P(i, 156), [s, t] = P(i, 80), g = signedVan(i, 4); return `<g class="${i === nu ? 'nu' : pad.includes(i) ? 'pad' : ''}"><rect x="${x - 19}" y="${y - 11}" width="38" height="22" rx="4"/><text x="${x}" y="${y}">${tweeB(i, 4)}</text><text class="as" x="${u}" y="${v}">${i}</text><text class="${g < 0 ? 'neg' : 'pos'}" x="${s}" y="${t}">${g < 0 ? '−' : g ? '+' : ''}${Math.abs(g)}</text></g>`; }).join('')}<text class="as" x="180" y="172">binnen: signed</text><text class="as" x="180" y="190">buiten: unsigned</text></svg>`;
}

deel(2, 'signed', 'Negatieve getallen', {
  lead: 'Er zijn enkel nullen en enen. Er is geen minteken. Hoe schrijf je dan <b>−5</b>?',
  bron: 'Les 2 · slides 2 · boek §2.4',
  bouw(root) {
    tekst(root, `<p>Voor ‘min’ bestaat er geen apart teken. Je moet dus <b>afspreken</b> welke patronen een negatief getal voorstellen. We werken even met 4 bits, omdat je dan alle 16 patronen kan overzien.</p>
      <p>De eenvoudigste afspraak gebruikt de linkse bit als minteken en de andere bits voor de grootte. Dan is 0001 gelijk aan 1 en 1001 gelijk aan −1. Dat heet <b>sign and magnitude</b>, en vroege computers deden het zo. Tel die twee getallen eens op.</p>
      ${tabel(['', 'Bits', 'Bedoeld getal'], [['', '<code>0001</code>', '1'], ['+', '<code>1001</code>', '−1'], ['=', '<code>1010</code>', '<span class="nee">−2, maar het moest 0 zijn</span>']])}
      <p>De gewone optelling klopt niet meer. Je zou voor getallen met een teken dus een aparte schakeling moeten bouwen. Bovendien bestaan er dan twee nullen, 0000 en 1000.</p>
      <p>Een beter idee zie je op een oude kilometerteller. Staat die op 0000 en draai je één stap terug, dan springt hij op 9999. Met bits gaat het net zo. Eén minder dan 0000 is 1111, en dus spreken we af dat 1111 <b>−1</b> is. Nog een stap terug is 1110, en dat is −2.</p>
      <p>Of die afspraak werkt, zie je met een optelling. 1111 + 0001 geeft 1 0000, maar er is maar plaats voor 4 bits. De voorste 1 valt weg en er blijft 0000 over. Zo is −1 + 1 gelijk aan 0, met de gewone optelling.</p>
      <p>Je kan de afspraak ook anders zeggen: de hoogste bit telt <b>negatief</b> mee. Met 4 bits is hij −8 waard en de andere bits tellen gewoon. Probeer het op de cirkel.</p>`);
    const d = demo(root, 'Zestien patronen op een cirkel', '<p>Klik op de bits. De linkse bit is −8 waard.</p>'), toon = vulvak(d);
    bitveld(d, 4, 0b1011, v => {
      const D = [[8, -8], [4, 4], [2, 2], [1, 1]].filter(([q]) => v & q), som = s => D.map(q => q[s]).map((q, i) => i ? `+ ${q}` : komma(q)).join(' ') || '0';
      toon(`<div class="waferplek"><div>${getalcirkel(v)}</div><div><p>De bits zijn <code>${tweeB(v, 4)}</code>.</p>${tabel(null, [['<b>Unsigned</b>', som(0), `<b>${v}</b>`], ['<b>Signed</b>', som(1), `<b>${komma(signedVan(v, 4))}</b>`]])}<p>Rechts op de cirkel zijn beide lezingen gelijk. Links verschillen ze precies 16.</p></div></div>`);
    }, { kop: i => i === 3 ? '−8' : 2 ** i });
    tekst(root, `<p>Deze afspraak heet <b>two’s complement</b>, en bijna elke computer gebruikt ze vandaag voor gehele getallen met een teken. Met n bits is de hoogste bit −2ⁿ⁻¹ waard. Getallen met een teken noemt men <b>signed</b>, getallen zonder teken <b>unsigned</b>. Aan de bits zelf zie je niet welke van de twee bedoeld is. Zo is 1011 unsigned 8 + 2 + 1 = 11, maar signed −8 + 2 + 1 = −5. Lees je een getal als signed, dan verraadt de hoogste bit het teken. Een 1 betekent negatief, en daarom heet die bit de <b>sign bit</b>.</p>
      <p>Van teken wisselen gaat snel: draai alle bits om en tel er 1 bij op. Waarom dat werkt, zie je als je een getal optelt bij zijn omgekeerde. Elke plaats geeft dan een 1, zoals bij 0101 + 1010 = 1111. Die rij enen is −1. Dus is x plus zijn omgekeerde gelijk aan −1, en daaruit volgt dat −x het omgekeerde plus 1 is.</p>`);
    tekst(root, `<p>Zo schrijf je bijvoorbeeld −20 in 8 bits. Je begint bij 20 = 16 + 4 = <code>${perVier(tweeB(20, 8))}</code>. Alles omdraaien geeft <code>${perVier(tweeB(~20, 8))}</code>, en 1 erbij optellen geeft <code>${perVier(tweeB(-20, 8))}</code>. Je kan dat controleren, want −128 + 64 + 32 + 8 + 4 = −20.</p>`);
    tekst(root, `<p>Ook terugrekenen gaat zo. Neem de signed byte 1111 1000. De hoogste bit is 1, dus het getal is negatief. Omdraaien geeft 0000 0111, en plus 1 is dat 0000 1000, of 8. De byte stelt dus <b>−8</b> voor. Unsigned gelezen zou dezelfde byte 256 − 8 = 248 zijn.</p>`);
    const R = n => [`${n}`, `0 tot ${duizend((2 ** n - 1).toString())}`, `−${duizend((2 ** (n - 1)).toString())} tot ${duizend((2 ** (n - 1) - 1).toString())}`];
    tekst(root, `<p>Met een vast aantal bits kan je maar een beperkt stuk van alle getallen voorstellen.</p>
      ${tabel(['Bits', 'Unsigned', 'Signed'], [R(4), R(8), R(16), ['32', '0 tot 4 294 967 295', '−2 147 483 648 tot 2 147 483 647'], [`<i>n</i>`, `0 tot 2${hoog('n')} − 1`, `−2${hoog('n−1')} tot 2${hoog('n−1')} − 1`]])}
      <p>Er is altijd één negatief getal meer dan er positieve zijn, want 0 neemt een plaats in aan de positieve kant. Daardoor heeft −8 in 4 bits geen tegenhanger. Draai je 1000 om en tel je er 1 bij op, dan krijg je weer 1000. De naam two’s complement komt van een andere eigenschap. Lees je x en −x als unsigned getallen, dan is hun som precies 2ⁿ, zoals 5 + 11 = 16 bij 4 bits.</p>
      <p>Je komt soms nog andere afspraken tegen. Bij <b>one’s complement</b> draai je enkel de bits om, zonder 1 op te tellen. Dat geeft weer twee nullen en maakt aftrekken lastiger. Bij <b>biased notation</b> tel je bij elk getal een vaste waarde op, de <b>bias</b>, zodat alles positief wordt. Die kom je opnieuw tegen in de exponent van <a href="#m2-floats">floating point</a>.</p>
      <p>Voor gehele getallen is two’s complement sinds 1965 de standaard, vooral omdat één optelschakeling dan zowel signed als unsigned getallen aankan. Alleen kan het resultaat van zo’n optelling te groot zijn voor de beschikbare bits.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Wat is 1111 1110 als signed byte?', juist: 0, uitleg: 'Draai om: 0000 0001. Plus 1 is 2. Het getal is dus −2.', opties: [['−2'], ['254', 'Dat is de unsigned waarde.'], ['−126', 'Dat is 1000 0010. De bits na de tekenbit zijn niet de grootte.']] },
      { v: 'Waarom kiest iedereen voor two’s complement?', juist: 1, uitleg: 'De optelling bekijkt enkel bits. Ze klopt voor signed en unsigned.', opties: [['Je kan er grotere getallen mee schrijven', 'Het aantal patronen blijft gelijk.'], ['Dezelfde optelschakeling werkt voor signed en unsigned'], ['Het is het makkelijkst te lezen voor mensen', 'Dat is eerder sign and magnitude.']] },
    ]);
    kern(root, ['In <b>two’s complement</b> telt de hoogste bit negatief: −2ⁿ⁻¹.', 'Van teken wisselen: <b>draai alle bits om en tel er 1 bij op</b>.', 'Bereik met n bits: unsigned 0 tot 2ⁿ − 1, signed −2ⁿ⁻¹ tot 2ⁿ⁻¹ − 1.', 'Eén optelschakeling werkt voor signed én unsigned.']);
  },
});

/* Eén som op een getallenlijn: het groene vak is wat in 4 bits past. Valt de som erbuiten, dan komt ze 16 verder terug binnen. */
function somlijn(signed, a, b) {
  const lo = signed ? -8 : 0, hi = lo + 15, som = a + b, uit = som > hi ? som - 16 : som < lo ? som + 16 : som;
  const x = q => 15 + (q - (signed ? -16 : 0)) * 11, getal = (q, y, k = '') => `<text class="${k}" x="${x(q)}" y="${y}">${komma(q)}</text>`;
  const punt = (q, k) => `<circle class="${k}" cx="${x(q)}" cy="60" r="5"/>`;
  const sprong = (van, naar, y, top, k) => `<path class="${k}" d="M${x(van)} ${y}Q${(x(van) + x(naar)) / 2} ${top} ${x(naar)} ${y}"/>`;
  const fout = uit !== som, dicht = fout && a !== uit && Math.abs(a - uit) < 2;
  let h = `<rect class="vakje" x="${x(lo) - 6}" y="46" width="${15 * 11 + 12}" height="28" rx="6"/><path class="as" d="M10 60H360"/>`;
  for (let q = lo; q <= hi; q++) h += `<path class="as" d="M${x(q)} 57v6"/>`;
  if (b) h += sprong(a, som, 54, 0, 'sprong') + `<text x="${(x(a) + x(som)) / 2}" y="16">${b > 0 ? '+' : ''}${komma(b)}</text>`;
  h += punt(a, 'start') + getal(a, 86, 'grijs');
  if (fout) h += sprong(som, uit, 94, 140, 'terug') + punt(som, 'mis') + getal(som, 86, 'mis') + `<text class="grijs" x="${(x(som) + x(uit)) / 2}" y="131">${som > hi ? '−16' : '+16'}</text>`;
  h += punt(uit, 'eind') + (uit === a ? '' : getal(uit, dicht ? 101 : 86, 'eind'));
  const oordeel = fout ? '<span class="nee">overflow</span>' : '<span class="ja">juist</span>';
  return `<p class="codetitel">${signed ? 'Signed, −8 tot 7' : 'Unsigned, 0 tot 15'}: ${oordeel}</p><svg class="beeld somlijn" style="max-width:560px" viewBox="0 0 370 140" role="img" aria-label="${komma(a)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} is ${komma(som)}, gelezen als ${komma(uit)}">${h}</svg>`;
}

deel(2, 'overflow', 'Overflow en breder maken', {
  lead: 'Een kilometerteller met vier cijfers staat op 9999. Eén kilometer verder staat er <b>0000</b>. Een computer doet hetzelfde.',
  bron: 'Les 2 · slides 2 · boek §2.4',
  bouw(root) {
    tekst(root, `<p>Bij −1 + 1 viel de voorste bit weg, en dat was juist de bedoeling. Soms is het dat niet. Twee getallen van 4 bits kunnen samen 5 bits nodig hebben, terwijl de hardware er maar 4 bewaart.</p>
      <p class="formule">1100 + 0110 = 1 0010 → 0010</p>
      <p>Als unsigned getallen staat hier 12 + 6 = 2. Dat is fout, want 18 past niet in 4 bits. Past het echte resultaat niet in de beschikbare bits, dan spreekt men van <b>overflow</b>. Lees je dezelfde bits als signed, dan staat er −4 + 6 = 2, en dat klopt wel. Of er overflow is, hangt dus af van hoe je de bits leest, ook al doet de hardware twee keer precies hetzelfde. In de figuur zie je de som op een getallenlijn. Komt ze buiten het groene vak, dan valt de vijfde bit weg en lees je 16 te weinig of te veel.</p>`);
    const d = demo(root, 'Dezelfde som, twee lezingen', '<p>Klik op de bits.</p>'), optel = add(d, '<div class="optel"></div>');
    let A, B, som, toon;
    const teken = () => {
      if (!toon) return;
      const a = A.v, b = B.v, t = a + b;
      som.innerHTML = [t > 15 ? '1' : '', ...tweeB(t & 15, 4)].map((x, n) => `<span${n ? '' : ' class="weg"'}>${x}</span>`).join('');
      toon(somlijn(false, a, b) + somlijn(true, signedVan(a, 4), signedVan(b, 4)));
    };
    A = bitveld(optel, 4, 12, teken, { kop: i => 2 ** i }); B = bitveld(optel, 4, 6, teken, { kop: i => 2 ** i });
    som = add(optel, '<div class="som4"></div>'); toon = vulvak(d); teken();
    tekst(root, `<p>Met 4 bits gaat het snel mis. Met 32 bits klopt alles zolang je onder ongeveer 2 miljard blijft, en met 64 bits nog veel verder. Signed overflow herken je aan de tekens. Geven twee positieve getallen een negatief resultaat, dan is de som te groot (positive overflow). Geven twee negatieve getallen een positief resultaat, dan is ze te klein (negative overflow). Tel je een positief en een negatief getal op, dan ligt de som tussen die twee in en kan er nooit overflow zijn.</p>
      <p><b>RISC-V waarschuwt je niet.</b> De instructie <code>add</code> geeft gewoon de laagste bits. Wat er dan moet gebeuren, beslist de programmeertaal of je programma. Python merkt het bijvoorbeeld op en gebruikt meer geheugen, zodat een getal onbeperkt kan groeien. Omdat dat in software gebeurt, is het wel trager.</p>`);
    tekst(root, `<p>Tel bijvoorbeeld 100 en 50 op in signed bytes, die van −128 tot 127 gaan. In bits is 100 gelijk aan <code>${perVier(tweeB(100, 8))}</code> en 50 aan <code>${perVier(tweeB(50, 8))}</code>. De som is <code>${perVier(tweeB(150, 8))}</code>. De hoogste bit is 1, dus je leest een negatief getal: −128 + 22 = −106. Twee positieve getallen geven zo een negatief resultaat, en dat is <b>overflow</b>. Unsigned gelezen staat er 150, en dat is wel juist.</p>`);
    tekst(root, `<p>Het omgekeerde komt ook voor: je hebt te veel plaats. Een getal van 8 bits moet bijvoorbeeld in een register (een kleine geheugenplaats in de processor) van 64 bits. Wat zet je dan in de lege plaatsen links? Kijk wat er gebeurt als je 4 bits uitbreidt tot 8.</p>`);
    const e = demo(root, 'Maak 4 bits breder', '<p>Klik op de bits.</p>');
    let toonE;
    const tekenBreed = v => {
      const sg = signedVan(v, 4);
      /* De vier nieuwe bits (gekleurd) voor de vier oude, met het getal dat bewaard blijft */
      const rij = (naam, nieuw, waarde) => {
        const vak = (b, k) => [...b].map(x => `<span class="${k}">${x}</span>`).join(''), bits = `${nieuw}`.repeat(4);
        return `<p class="codetitel">${naam}</p><div class="breder" role="img" aria-label="${naam}: ${bits}${tweeB(v, 4)} is ${komma(waarde)}">${vak(bits, 'nieuw')}${vak(tweeB(v, 4), '')}<b>= ${komma(waarde)}</b></div>`;
      };
      toonE(`<p>Unsigned <b>${v}</b>, signed <b>${komma(sg)}</b></p>${rij('Zero extension, voor unsigned', 0, v)}${rij('Sign extension, voor signed', v >> 3, sg)}`);
    };
    let klaar = false; const bitsBreed = bitveld(e, 4, 0b1011, v => { if (klaar) tekenBreed(v); }, { kop: i => 2 ** i });
    toonE = vulvak(e); klaar = true; tekenBreed(bitsBreed.v);
    tekst(root, `<p>Welke manier juist is, hangt weer af van hoe je het getal leest. Een <b>unsigned</b> getal vul je aan met nullen, en dat heet <b>zero extension</b>. Bij een <b>signed</b> getal herhaal je de hoogste bit in alle nieuwe plaatsen, en dat heet <b>sign extension</b>. Dat mag, omdat links van een negatief getal in gedachten eindeloos veel enen staan. Het is zoals de eindeloos veel nullen links van 5, die je ook niet opschrijft. Zo is −1 in 4 bits 1111 en in 8 bits 1111 1111.</p>
      <p>Je weet nu hoe getallen in bits staan. De volgende vraag is waar die bits zich in een RISC-V-computer bevinden.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Kan een positief plus een negatief getal signed overflow geven?', juist: 1, uitleg: 'De som ligt tussen de twee getallen, dus ze past altijd.', opties: [['Ja'], ['Nee']] },
      { v: 'Wat wordt de signed byte 1000 0010 in 16 bits?', juist: 1, uitleg: 'Herhaal de hoogste bit acht keer. Het blijft −126.', opties: [['0000 0000 1000 0010', 'Dat is +130.'], ['1111 1111 1000 0010'], ['1000 0000 0000 0010', 'De tekenbit verplaatsen verandert de waarde.']] },
      { v: 'Een register van 64 bits bevat enkel enen. Je telt er 9 bij op. Wat staat er dan?', juist: 0, uitleg: 'Alleen enen is −1, en −1 + 9 = 8. De 65ste bit valt weg.', opties: [['8'], ['9'], ['Een foutmelding', 'RISC-V meldt overflow niet.']] },
    ]);
    kern(root, ['<b>Overflow</b>: het echte resultaat past niet in de beschikbare bits. De extra bit valt weg, zonder melding.', 'Dezelfde bits kunnen unsigned overflow geven en signed niet, of omgekeerd.', 'Signed overflow herken je aan het <b>teken</b>: twee gelijke tekens geven een ander teken.', '<b>Sign extension</b> bewaart een signed getal, <b>zero extension</b> een unsigned getal.']);
  },
});
