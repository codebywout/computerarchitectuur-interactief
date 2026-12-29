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
  lead: 'In het geheugen staat <code>0x004C4F4C</code>. Is dat een getal, een woord of een opdracht? <b>Dat kan je niet weten.</b>',
  bron: 'Les 2 · slides 2 · boek §2.1, §2.4 en §2.9',
  bouw(root) {
    tekst(root, `<p>In module 1 volgde je <code>a + b</code> door alle lagen, van Python tot transistors. Onderweg kwam je een laag tegen waar de software ophoudt en de hardware begint, en die laag is het onderwerp van deze module. Ze heet de <b>Instruction Set Architecture</b> (ISA). De ISA spreekt af uit welke <b>toestand</b> een computer bestaat, welke <b>instructies</b> je kan geven en wat elke instructie met die toestand doet. Een instructie is één eenvoudige opdracht, zoals “tel deze twee getallen op”.</p>
      <p>Je kan de ISA zien als een programmeertaal die de hardware rechtstreeks uitvoert. Ze is niet gemaakt om prettig in te programmeren, en daarom schrijf je meestal in een taal als Python of C, die daarna wordt vertaald. Toch kan je instructies ook zelf schrijven, op twee manieren die hetzelfde betekenen:</p>
      ${tabel(['', 'Zo ziet het eruit', 'Voor wie?'], [['<b>Assembly language</b>', '<code>add a0, a0, a1</code>', 'mensen'], ['<b>Machine language</b>', `<code>${perVier(tweeB(Riscv.codeer({ naam: 'add', rd: 10, rs1: 10, rs2: 11 }), 32))}</code>`, 'de processor']])}
      <p>Er bestaan verschillende ISA’s, zoals x86 van Intel en ARM. Ze lijken sterk op elkaar, dus wie er één kent, leert de volgende snel. Wij gebruiken <b>RISC-V</b>, omdat die eenvoudig, overzichtelijk en open is, wat betekent dat ze niet van één bedrijf is.</p>
      <p>Een computer bestaat grofweg uit een processor, een geheugen en toestellen voor invoer en uitvoer, verbonden door een <b>bus</b>. Hier kijken we vooral naar wat de processor met het geheugen doet. Over de toestellen zeggen we weinig, want die komen aan bod in het vak besturingssystemen.</p>
      <h2>Alles is bits</h2>
      <p>Voor je instructies kan begrijpen, moet je weten waarop ze werken. De hardware kent enkel een hoge en een lage spanning, die we 1 en 0 noemen, en één zo’n cijfer is een <b>bit</b>. Omdat één bit weinig zegt, werkt men met vaste groepen:</p>
      ${tabel(['Naam', 'Bits', 'Bytes', 'Aantal patronen'], [['<b>byte</b>', 8, 1, `2${hoog(8)} = 256`], ['<b>halfword</b>', 16, 2, `2${hoog(16)} = 65 536`], ['<b>word</b>', 32, 4, `2${hoog(32)} ≈ 4,3 miljard`], ['<b>doubleword</b>', 64, 8, `2${hoog(64)} ≈ 18 triljoen`]])}
      <p>Elke extra bit verdubbelt het aantal mogelijkheden, en daarom zijn er met 8 bits 2${hoog(8)} patronen. Maar wat stelt zo’n patroon voor? Neem één word. De bits hieronder veranderen niet, alleen de manier waarop je ze leest.</p>`);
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
        ['Tekst', 'één teken per byte, van rechts af', leesbaar ? `“${String.fromCharCode(...str).replace(/&/g, '&amp;').replace(/</g, '&lt;')}”` : '<span class="zacht">niets leesbaars</span>'],
        ['Kommagetal', 'teken, exponent en cijfers', Number.isNaN(fl) ? '<span class="zacht">geen getal</span>' : fl === 1 ? '1,0' : fl.toExponential(2).replace('.', ',').replace(/e([+-])(\d+)/, (_, s, e) => ` · 10${hoog((s === '-' ? '−' : '') + e)}`)],
        ['Instructie', 'opgehaald door de processor', h === '00B50533' ? '<code>add a0, a0, a1</code>' : '<span class="zacht">bestaat niet</span>'],
      ].map(([n, hoe, x]) => `<div><dt>${n}<small>${hoe}</small></dt><dd>${x}</dd></div>`).join('');
    });
    tekst(root, `<p>Het eerste word is dus “LOL” voor wie tekst verwacht, en ongeveer 5 miljoen voor wie een getal verwacht, en allebei is even juist. Dit is het belangrijkste idee van dit deel: bits hebben zelf geen betekenis, <b>pas het gebruik bepaalt wat ze betekenen</b>. Een optelinstructie leest ze als een getal en een scherm toont ze als tekens. En als de processor ze ophaalt om uit te voeren, dan zijn ze een instructie. Het type staat dus niet bij de data, maar zit in het programma dat ermee werkt. Open je een foto in een tekstverwerker, dan zie je vreemde tekens, omdat het verkeerde programma de bits leest.</p>
      <p>Al die bits moeten ergens staan. Het hoofdgeheugen en een schijf bieden daarvoor dezelfde eenvoudige vorm: een lange rij bytes, waarin elke byte een volgnummer heeft, haar <b>adres</b>. Zo staat “LOL” in het geheugen vanaf adres 100:</p>
      ${strook([['4C', 2], ['4F', 2], ['4C', 2], ['00', 2]].map(([t, n], i) => [t, n, '', ["'L'", "'O'", "'L'", 'einde'][i]]), { U: 34, adres: a => 100 + a / 2, aria: 'Vier bytes op adres 100 tot 103' })}
      <p>Je kan elke byte apart aanspreken, maar meestal gaat het met grotere stukken tegelijk, omdat een word van 4 bytes uit het hoofdgeheugen halen vaak even lang duurt als één byte. Een schijf leest zelfs per blok, bijvoorbeeld van 4 KiB.</p>
      <p>Meer structuur dan die rij is er niet. Wil je een matrix of een afbeelding bewaren, dan beslist de software zelf hoe. Meestal zet ze de rijen na elkaar, wat <b>row-major order</b> heet. Kolom per kolom kan ook, zolang iedereen die de data leest dat weet. Hoe je grote hoeveelheden bytes benoemt, met KB en KiB, zag je in <a href="#m1-soorten">module 1</a>. Eerst bekijken we hoe je een rij bits kort opschrijft.</p>`);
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
    tekst(root, `<p>Bits opschrijven is omslachtig, want je verliest al snel de tel. Een kortere schrijfwijze begint bij iets wat je al kent. In 253 is de 3 gewoon drie waard, de 5 vijftig en de 2 tweehonderd, omdat elke plaats <b>tien</b> keer meer waard is dan de plaats rechts ervan:</p>
      <p class="formule">253 = 2 · 10² + 5 · 10¹ + 3 · 10⁰</p>
      <p>Binair werkt net zo, alleen is elke plaats <b>twee</b> keer meer waard, dus van rechts naar links 1, 2, 4, 8, 16 enzovoort:</p>
      <p class="formule">1011 = 1 · 8 + 0 · 4 + 1 · 2 + 1 · 1 = 11</p>
      <p>Men nummert de bits van rechts naar links, vanaf 0, zodat bit <i>i</i> 2<sup>i</sup> waard is. De rechtse bit telt het minst en heet de <b>least significant bit</b>, de linkse de <b>most significant bit</b>.</p>
      <p>Daarmee kan je elk getal lezen, maar kort wordt het er niet van. Daarvoor neem je de bits per vier samen. Vier bits geven 16 patronen, en als je elk patroon één cijfer geeft, schrijf je vier keer korter. Na 9 zijn de gewone cijfers op, en dus gaat men verder met de letters A tot F. Dat is het <b>hexadecimale</b> stelsel.</p>
      ${tabel(null, [0, 4, 8, 12].map(r => [0, 1, 2, 3].flatMap(k => [[`<code>${tweeB(r + k, 4)}</code>`, 'l'], `<b>${(r + k).toString(16).toUpperCase()}</b>${r + k > 9 ? ` <span class="zacht">(${r + k})</span>` : ''}`])), { cls: 'regs' })}
      <p>Decimaal is hiervoor niet handig, omdat een decimaal cijfer niet met een vast aantal bits overeenkomt. Een hexadecimaal cijfer is altijd precies vier bits, en daardoor kan je cijfer per cijfer omzetten. Verander hieronder een byte en vergelijk de drie schrijfwijzen.</p>`);
    const d = demo(root, 'Verander een byte', '<p>Klik op de bits. De linkse vier bits zijn het eerste hexadecimale cijfer, de rechtse vier het tweede.</p>'), toon = vulvak(d);
    bitveld(d, 8, 0b00111010, v => {
      const h = v >> 4, l = v & 15, X = q => q.toString(16).toUpperCase(), som = [128, 64, 32, 16, 8, 4, 2, 1].filter(q => v & q).join(' + ') || '0';
      toon(tabel(['Schrijfwijze', 'Waarde', 'Hoe reken je het uit?'], [['Binair', `<code>0b${tweeB(v, 8)}</code>`, 'dat zijn de bits zelf'], ['Hexadecimaal', `<code>0x${X(h)}${X(l)}</code>`, `${tweeB(h, 4)} is ${X(h)}, ${tweeB(l, 4)} is ${X(l)}`], ['Decimaal', `<b>${v}</b>`, `${som}<br>of via hexadecimaal: ${h} · 16 + ${l}`]]));
    }, { kop: i => 2 ** i });
    tekst(root, `<p>Om te weten welk stelsel er staat, kijk je naar het begin: <code>0b</code> is binair, <code>0x</code> is hexadecimaal en zonder voorvoegsel is het decimaal. Zo is <code>10</code> tien, <code>0b10</code> twee en <code>0x10</code> zestien. Hoofdletters of kleine letters maakt niet uit, dus <code>0x3A</code> en <code>0x3a</code> zijn allebei 58. Omzetten tussen de drie doe je zo:</p>`);
    uitgewerkt(root, 'Van decimaal naar binair', 'Schrijf 77 in 8 bits. Probeer het eerst zelf.', ['Zoek de grootste macht van 2 die erin past: 64. Er blijft 77 − 64 = 13 over.', '32 en 16 passen niet in 13. Die bits zijn 0.', '8 past: 13 − 8 = 5. Dan 4: 5 − 4 = 1. Dan 1. De 2 past niet.', `Dus 77 = 64 + 8 + 4 + 1 = <code>0b${tweeB(77, 8)}</code>.`, `In groepen van vier: 0100 is 4 en 1101 is D. Dus ook <code>0x${(77).toString(16).toUpperCase()}</code>.`]);
    uitgewerkt(root, 'Van hexadecimaal naar binair en decimaal', `Wat is <code>0x2F6</code> in bits, en welk getal is dat?`, ['Vertaal elk cijfer apart: 2 is 0010, F is 1111 en 6 is 0110.', `De bits zijn <code>${perVier(tweeB(0x2F6, 12))}</code>.`, 'De plaatsen zijn 16² = 256, 16 en 1 waard.', `2 · 256 + 15 · 16 + 6 = <b>${0x2F6}</b>.`]);
    uitgewerkt(root, 'Van binair naar hexadecimaal', 'Schrijf <code>1011110</code> hexadecimaal.', ['Maak groepen van vier, en begin <b>rechts</b>: 101 en 1110.', 'Vul de linkse groep aan met een 0: 0101 en 1110.', `0101 is 5 en 1110 is E. Dus <code>0x${(0b1011110).toString(16).toUpperCase()}</code>.`]);
    tekst(root, `<p>Rekenen computers dan nooit decimaal? De eerste commerciële computer deed dat wel. Maar ook hij werkte met hoge en lage spanningen, waardoor elk decimaal cijfer vier bits kostte, met zes patronen die nooit gebruikt werden. Sindsdien rekent men binair en zet men enkel om bij invoer en uitvoer. Tot nu toe ging het wel altijd om getallen vanaf 0. Wat met negatieve getallen?</p>`);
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
    tekst(root, `<p>Omdat er geen teken voor “min” bestaat, moet je <b>afspreken</b> welke patronen een negatief getal voorstellen. We werken even met 4 bits, omdat je dan alle 16 patronen kan bekijken.</p>
      <p>De eenvoudigste afspraak is dat de linkse bit het teken geeft en de rest de grootte, zodat 0001 = 1 en 1001 = −1. Dat heet <b>sign and magnitude</b>, en vroege computers deden het zo. Tel die twee getallen nu op:</p>
      ${tabel(['', 'Bits', 'Bedoeld getal'], [['', '<code>0001</code>', '1'], ['+', '<code>1001</code>', '−1'], ['=', '<code>1010</code>', '<span class="nee">−2, maar het moest 0 zijn</span>']])}
      <p>De gewone optelling klopt niet meer, dus zou je voor getallen met een teken een aparte schakeling moeten bouwen. Bovendien zijn er twee nullen, 0000 en 1000.</p>
      <p>Een beter idee vind je op een oude kilometerteller. Staat die op 0000 en draai je één stap terug, dan springt hij op 9999. Met bits is het hetzelfde: één minder dan 0000 is 1111, en dus noemen we 1111 <b>−1</b>. Nog een stap terug is 1110, dus −2. Controleer dat met een optelling: 1111 + 0001 = 1 0000, en omdat er maar 4 bits zijn, valt de voorste 1 weg en blijft 0000 over. Inderdaad is −1 + 1 = 0, en de gewone optelling klopt nu wel.</p>
      <p>Dit komt erop neer dat de hoogste bit <b>negatief</b> telt: in 4 bits is hij −8 waard, en de andere bits tellen gewoon. Probeer het op de cirkel.</p>`);
    const d = demo(root, 'Zestien patronen op een cirkel', '<p>Klik op de bits. De linkse bit is −8 waard.</p>'), toon = vulvak(d);
    bitveld(d, 4, 0b1011, v => {
      const D = [[8, -8], [4, 4], [2, 2], [1, 1]].filter(([q]) => v & q), som = s => D.map(q => q[s]).map((q, i) => i ? `+ ${q}` : komma(q)).join(' ') || '0';
      toon(`<div class="waferplek"><div>${getalcirkel(v)}</div><div><p>De bits zijn <code>${tweeB(v, 4)}</code>.</p>${tabel(null, [['<b>Unsigned</b>', som(0), `<b>${v}</b>`], ['<b>Signed</b>', som(1), `<b>${komma(signedVan(v, 4))}</b>`]])}<p>Rechts op de cirkel zijn beide lezingen gelijk. Links verschillen ze precies 16.</p></div></div>`);
    }, { kop: i => i === 3 ? '−8' : 2 ** i });
    tekst(root, `<p>Deze afspraak heet <b>two’s complement</b>, en bijna elke computer stelt er vandaag gehele getallen met een teken mee voor. Met n bits is de hoogste bit −2ⁿ⁻¹ waard. Getallen met een teken noemt men <b>signed</b>, getallen zonder teken <b>unsigned</b>, en de bits zelf verraden niet welke van de twee bedoeld is: 1011 is unsigned 8 + 2 + 1 = 11 en signed −8 + 2 + 1 = −5. Lees je signed, dan verklapt de hoogste bit het teken, want een 1 betekent negatief. Daarom heet hij de <b>sign bit</b>.</p>
      <p>Er is ook een snelle manier om van teken te wisselen: draai alle bits om en tel er 1 bij op. Dat werkt omdat een getal en zijn omgekeerde bits samen overal een 1 geven, zoals 0101 + 1010 = 1111, en 1111 is −1. Dus is x + omgekeerde = −1, en daaruit volgt −x = omgekeerde + 1.</p>`);
    uitgewerkt(root, 'Schrijf −20 in 8 bits', 'Gebruik omdraaien en 1 optellen.', [`20 = 16 + 4 = <code>${perVier(tweeB(20, 8))}</code>.`, `Draai alles om: <code>${perVier(tweeB(~20, 8))}</code>.`, `Tel er 1 bij op: <code>${perVier(tweeB(-20, 8))}</code>.`, 'Controle: −128 + 64 + 32 + 8 + 4 = −20.']);
    uitgewerkt(root, 'Welk getal is 1111 1000?', 'De byte is signed.', ['De hoogste bit is 1, dus het getal is negatief.', 'Draai om: 0000 0111. Plus 1 is 0000 1000, dat is 8.', 'Het getal is dus <b>−8</b>.', 'Zonder teken zou dezelfde byte 256 − 8 = 248 zijn.']);
    const R = n => [`${n}`, `0 tot ${duizend((2 ** n - 1).toString())}`, `−${duizend((2 ** (n - 1)).toString())} tot ${duizend((2 ** (n - 1) - 1).toString())}`];
    tekst(root, `<p>Met een vast aantal bits kan je maar een beperkt stuk van de getallen voorstellen:</p>
      ${tabel(['Bits', 'Unsigned', 'Signed'], [R(4), R(8), R(16), ['32', '0 tot 4 294 967 295', '−2 147 483 648 tot 2 147 483 647'], [`<i>n</i>`, `0 tot 2${hoog('n')} − 1`, `−2${hoog('n−1')} tot 2${hoog('n−1')} − 1`]])}
      <p>Er is telkens één negatief getal meer dan er positieve zijn, omdat 0 een plaats inneemt in de positieve helft. Daardoor heeft −8 in 4 bits geen tegenhanger: draai 1000 om, tel er 1 bij op, en je krijgt opnieuw 1000. De naam two’s complement komt van de regel dat x en −x als unsigned getallen samen precies 2ⁿ zijn, zoals 5 + 11 = 16 in 4 bits.</p>
      <p>Je komt soms nog andere afspraken tegen. Bij <b>one’s complement</b> draai je enkel de bits om, zonder + 1, wat weer twee nullen geeft en het aftrekken lastiger maakt. Bij <b>biased notation</b> tel je bij elk getal een vaste waarde op, de <b>bias</b>, zodat alles positief wordt. Die zie je terug in de exponent van <a href="#m2-floats">floating point</a>. Two’s complement is sinds 1965 de standaard, vooral omdat dezelfde optelschakeling dan signed én unsigned getallen aankan.</p>`);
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
  const zin = fout ? `${komma(a)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} is ${komma(som)}. Dat past niet, dus je leest <b class="nee">${komma(uit)}</b>.` : `${komma(a)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} is ${komma(som)}. Dat past: <b class="ja">juist</b>.`;
  return `<p class="codetitel">${signed ? 'Signed: van −8 tot 7' : 'Unsigned: van 0 tot 15'}</p><svg class="beeld somlijn" style="max-width:560px" viewBox="0 0 370 140" role="img" aria-label="${signed ? 'Signed' : 'Unsigned'} som op een getallenlijn">${h}</svg><p>${zin}</p>`;
}

deel(2, 'overflow', 'Overflow en breder maken', {
  lead: 'Een kilometerteller met vier cijfers staat op 9999. Eén kilometer verder staat er <b>0000</b>. Een computer doet hetzelfde.',
  bron: 'Les 2 · slides 2 · boek §2.4',
  bouw(root) {
    tekst(root, `<p>Bij die optelling viel de voorste bit weg, en dat was juist de bedoeling. Soms is het dat niet. Twee getallen van 4 bits kunnen samen 5 bits nodig hebben, maar de hardware bewaart er maar 4:</p>
      <p class="formule">1100 + 0110 = 1 0010 → 0010</p>
      <p>Unsigned staat daar 12 + 6 = 2. Dat is fout, omdat 18 niet in 4 bits past. Als het echte resultaat niet past in de voorziene bits, spreekt men van <b>overflow</b>. Lees dezelfde bits nu als signed en er staat −4 + 6 = 2, wat wel klopt. Of er overflow is, hangt dus af van hoe je de bits leest, ook al doet de hardware in beide gevallen precies hetzelfde. Hieronder zie je dat op een getallenlijn.</p>`);
    const d = demo(root, 'Dezelfde som, twee lezingen', '<p>Kies een voorbeeld, of klik zelf op de bits. De hardware telt maar één keer op. Daarna lees je de bits unsigned of signed.</p>');
    const boven = add(d, '<div></div>'), voorbeelden = [[3, 2], [12, 6], [5, 6], [9, 10]];
    let A, B, toon;
    const teken = () => {
      if (!B) return;
      const a = A.v, b = B.v, s = a + b;
      boven.querySelectorAll('button').forEach(k => k.setAttribute('aria-pressed', String(voorbeelden[k.dataset.v]) === String([a, b])));
      toon(`<p class="formule">${tweeB(a, 4)} + ${tweeB(b, 4)} = ${s > 15 ? '<span class="weg">1</span> ' : ''}${tweeB(s & 15, 4)}</p>${s > 15 ? '<p class="zacht">De rode 1 is een vijfde bit. Die past niet en valt weg.</p>' : ''}${somlijn(false, a, b)}${somlijn(true, signedVan(a, 4), signedVan(b, 4))}`);
    };
    const veld = (naam, begin) => { add(d, `<p class="codetitel" style="margin-top:12px">${naam}</p>`); return bitveld(d, 4, begin, teken, { kop: i => 2 ** i }); };
    A = veld('a', 12); B = veld('b', 6); toon = vulvak(d);
    keuze(boven, 'Voorbeeld', [[0, 'Beide juist'], [1, 'Unsigned fout'], [2, 'Signed fout'], [3, 'Beide fout']], 1, i => { A.zet(voorbeelden[i][0]); B.zet(voorbeelden[i][1]); });
    tekst(root, `<p>Met 4 bits gaat het snel mis, maar met 32 bits klopt alles zolang je onder ongeveer 2 miljard blijft, en met 64 bits nog veel verder. Signed overflow herken je aan de tekens. Geven twee positieve getallen een negatief resultaat, dan is er te ver naar boven gegaan (positive overflow), en geven twee negatieve getallen een positief resultaat, dan te ver naar beneden (negative overflow). Tel je een positief en een negatief getal op, dan ligt de som tussen de twee in en kan er nooit overflow zijn.</p>
      <p><b>RISC-V waarschuwt je niet.</b> De instructie <code>add</code> geeft gewoon de laagste bits, en het is aan de programmeertaal of het programma om te beslissen wat er dan moet gebeuren. Python merkt het bijvoorbeeld op en gebruikt meer geheugen, zodat een getal onbeperkt kan groeien. Omdat dat in software gebeurt, is het wel trager.</p>`);
    uitgewerkt(root, 'Tel 100 en 50 op in signed bytes', 'Een signed byte gaat van −128 tot 127.', [`100 = <code>${perVier(tweeB(100, 8))}</code> en 50 = <code>${perVier(tweeB(50, 8))}</code>.`, `De som van de bits is <code>${perVier(tweeB(150, 8))}</code>.`, 'De hoogste bit is 1, dus je leest een negatief getal: −128 + 22 = −106.', 'Twee positieve getallen gaven een negatief resultaat. Dat is <b>overflow</b>.', 'Als unsigned byte staat er 150, en dat is juist.']);
    tekst(root, `<p>Naast te weinig bits kom je ook het omgekeerde tegen: een getal van 8 bits moet in een register van 64 bits, en je moet beslissen wat er in de lege plaatsen links komt. Kijk wat er gebeurt als je 4 bits tot 8 bits uitbreidt.</p>`);
    const e = demo(root, 'Maak 4 bits breder', '<p>Klik op de bits om een getal te kiezen. Daaronder wordt hetzelfde getal op twee manieren 8 bits lang gemaakt.</p>');
    let toonE;
    const tekenBreed = v => {
      const t = v >> 3, sg = signedVan(v, 4);
      /* Eén manier: de vier nieuwe bits (gekleurd) voor de vier oude, en wat je dan leest */
      const manier = (naam, voor, nieuw) => {
        const w = nieuw * 240 + v, u = w === v, g = signedVan(w, 8) === sg;
        const vak = (b, k) => [...b].map(x => `<span class="${k}">${x}</span>`).join('');
        return `<p class="codetitel">${naam}</p><div class="breder" role="img" aria-label="${naam}: ${tweeB(w, 8)}">${vak(`${nieuw}`.repeat(4), 'nieuw')}${vak(tweeB(v, 4), '')}</div>
          <p>Unsigned gelezen: <b class="${u ? 'ja' : 'nee'}">${w}</b>${u ? ', zoals voordien' : `, niet meer ${v}`}. Signed gelezen: <b class="${g ? 'ja' : 'nee'}">${komma(signedVan(w, 8))}</b>${g ? ', zoals voordien' : `, niet meer ${komma(sg)}`}. ${voor}</p>`;
      };
      toonE(`<p>Deze 4 bits zijn <b>${v}</b> als unsigned getal en <b>${komma(sg)}</b> als signed getal.</p>
        ${manier('Zero extension: vul links aan met nullen', 'Dit gebruik je voor unsigned.', 0)}
        ${manier('Sign extension: herhaal de hoogste bit', 'Dit gebruik je voor signed.', t)}
        ${t ? '' : '<p class="zacht">De hoogste bit is 0, dus hier geven beide manieren hetzelfde. Zet de linkse bit op 1 om het verschil te zien.</p>'}`);
    };
    let klaar = false; const bitsBreed = bitveld(e, 4, 0b1011, v => { if (klaar) tekenBreed(v); }, { kop: i => 2 ** i });
    toonE = vulvak(e); klaar = true; tekenBreed(bitsBreed.v);
    tekst(root, `<p>Welke manier juist is, hangt weer af van hoe je leest. Voor een <b>unsigned</b> getal vul je aan met nullen, wat <b>zero extension</b> heet. Voor een <b>signed</b> getal herhaal je de hoogste bit in alle nieuwe plaatsen, en dat heet <b>sign extension</b>. Dat mag omdat links van een negatief getal eigenlijk oneindig veel enen staan, net zoals links van 5 oneindig veel nullen staan die je niet opschrijft. Je ziet het aan −1, dat in 4 bits 1111 is en in 8 bits 1111 1111.</p>
      <p>Nu je weet hoe getallen in bits staan, kunnen we kijken waar die bits in een RISC-V-computer zitten.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Kan een positief plus een negatief getal signed overflow geven?', juist: 1, uitleg: 'De som ligt tussen de twee getallen, dus ze past altijd.', opties: [['Ja'], ['Nee']] },
      { v: 'Wat wordt de signed byte 1000 0010 in 16 bits?', juist: 1, uitleg: 'Herhaal de hoogste bit acht keer. Het blijft −126.', opties: [['0000 0000 1000 0010', 'Dat is +130.'], ['1111 1111 1000 0010'], ['1000 0000 0000 0010', 'De tekenbit verplaatsen verandert de waarde.']] },
      { v: 'Een register van 64 bits bevat alleen enen. Je telt er 9 bij op. Wat staat er dan?', juist: 0, uitleg: 'Alleen enen is −1, en −1 + 9 = 8. De 65ste bit valt weg.', opties: [['8'], ['9'], ['Een foutmelding', 'RISC-V meldt overflow niet.']] },
    ]);
    kern(root, ['<b>Overflow</b>: het echte resultaat past niet in de beschikbare bits. De extra bit valt weg, zonder melding.', 'Dezelfde bits kunnen unsigned overflow geven en signed niet, of omgekeerd.', 'Signed overflow herken je aan het <b>teken</b>: twee gelijke tekens geven een ander teken.', '<b>Sign extension</b> bewaart een signed getal, <b>zero extension</b> een unsigned getal.']);
  },
});
