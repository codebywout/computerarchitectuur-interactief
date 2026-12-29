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
    tekst(root, `<h2>Waar zijn we?</h2>
      <p>In module 1 volgde je <code>a + b</code> door alle lagen. Nu kijk je naar de laag tussen software en hardware: de <b>Instruction Set Architecture</b>.</p>
      ${kader('Instruction Set Architecture (ISA)', '<p>De beschrijving van de grens tussen hardware en software. Ze legt vast welke <b>toestand</b> een computer heeft, en hoe elke <b>instructie</b> die toestand verandert.</p>')}
      <p>Een <b>instructie</b> is één eenvoudige opdracht aan de processor, zoals “tel deze twee getallen op”. Je kan een ISA zien als een programmeertaal die de hardware rechtstreeks uitvoert.</p>
      <p>Je kan dezelfde instructie op twee manieren schrijven:</p>
      ${tabel(['', 'Zo ziet het eruit', 'Voor wie?'], [['<b>Assembly language</b>', '<code>add a0, a0, a1</code>', 'mensen'], ['<b>Machine language</b>', `<code>${perVier(tweeB(Riscv.codeer({ naam: 'add', rd: 10, rs1: 10, rs2: 11 }), 32))}</code>`, 'de processor']])}
      <p>Er bestaan veel ISA’s, zoals x86 van Intel en ARM. Ze lijken op elkaar zoals dialecten van één taal. Ken je er één, dan leer je de volgende snel. Wij gebruiken <b>RISC-V</b>: die is eenvoudig, overzichtelijk en open. Open betekent dat ze niet van één bedrijf is.</p>
      <p>Voor je instructies kan begrijpen, moet je weten waarop ze werken. Daar beginnen we mee.</p>
      <h2>Bits in groepen</h2>
      <p>Hardware kent enkel een hoge en een lage spanning. Die twee toestanden noemen we 1 en 0: een <b>bit</b>. Eén bit is weinig, dus bits komen in vaste groepen:</p>
      ${tabel(['Naam', 'Bits', 'Bytes', 'Aantal patronen'], [['<b>byte</b>', 8, 1, `2${hoog(8)} = 256`], ['<b>halfword</b>', 16, 2, `2${hoog(16)} = 65 536`], ['<b>word</b>', 32, 4, `2${hoog(32)} ≈ 4,3 miljard`], ['<b>doubleword</b>', 64, 8, `2${hoog(64)} ≈ 18 triljoen`]])}
      <p>Waarom 2${hoog(8)}? Elke extra bit verdubbelt het aantal mogelijkheden. Met 1 bit heb je 2 patronen, met 2 bits 4, met 3 bits 8, enzovoort.</p>
      <h2>Eén word, veel lezingen</h2>
      <p>De bits hieronder veranderen niet. Alleen de manier waarop je ze leest, verandert.</p>`);
    const d = demo(root, 'Lees hetzelfde word op vijf manieren', '<p>Kies een word van 32 bits.</p>'), W = { a: 0x004C4F4C, b: 0x00B50533, c: 0xFFFFFFFF, d: 0x3F800000 };
    wissel(d, 'Word', Object.entries(W).map(([k, v]) => [k, `0x${v.toString(16).toUpperCase().padStart(8, '0')}`]), 'a', (u, k) => {
      const w = W[k], f = new DataView(new ArrayBuffer(4)); f.setUint32(0, w); const fl = f.getFloat32(0), by = [0, 8, 16, 24].map(s => w >>> s & 255);
      const t = by.map(b => b >= 32 && b < 127 ? String.fromCharCode(b) : b === 0 ? '<span class="zacht">einde</span>' : '<span class="zacht">?</span>').join(' ');
      u.innerHTML = `<p><code>${perVier(tweeB(w, 32))}</code></p>${tabel(['Wie leest?', 'Wat ziet hij?'], [
        ['een instructie voor unsigned getallen', BigInt(w).toString().replace(/\B(?=(\d{3})+$)/g, ' ')],
        ['een instructie voor signed getallen', `${w | 0}`.replace(/\B(?=(\d{3})+$)/g, ' ').replace('-', '−')],
        ['een scherm dat tekst toont', t],
        ['een instructie voor kommagetallen', Number.isNaN(fl) ? 'geen getal' : fl === 1 ? '1,0' : `${fl.toExponential(2).replace('.', ',').replace(/e([+-])(\d+)/, (_, s, e) => ` · 10${hoog((s === '-' ? '−' : '') + e)}`)}`],
        ['de processor, als instructie', k === 'b' ? '<code>add a0, a0, a1</code>' : 'geen geldige instructie']])}`;
    });
    tekst(root, `<p>Het eerste word is dus “LOL” voor wie tekst verwacht, en ongeveer 5 miljoen voor wie een getal verwacht. Allebei is even juist.</p>
      ${kader('Belangrijkste idee van dit deel', '<p>Bits hebben zelf geen betekenis. <b>Hoe je ze gebruikt, bepaalt wat ze betekenen.</b> Het type staat niet bij de data, maar zit in het programma dat ermee werkt.</p>')}
      <p>Het boek vergelijkt het met het woord “won”. In het Engels is dat “gewonnen”, in Korea is het geld. Zonder context weet je het niet. Open je een foto in een tekstverwerker, dan krijg je vreemde tekens: het verkeerde programma leest de bits.</p>
      <h2>Geheugen is een lange rij bytes</h2>
      <p>Hoofdgeheugen en een schijf bieden dezelfde eenvoudige interface: een rij bytes. Elke byte heeft een volgnummer, zijn <b>adres</b>. Zo staat “LOL” in het geheugen vanaf adres 100:</p>
      ${strook([['4C', 2], ['4F', 2], ['4C', 2], ['00', 2]].map(([t, n], i) => [t, n, '', ["'L'", "'O'", "'L'", 'einde'][i]]), { U: 34, adres: a => 100 + a / 2, aria: 'Vier bytes op adres 100 tot 103' })}
      <p>Je mag per byte lezen, maar meestal gaat het in grotere happen. Een word van 4 bytes uit het hoofdgeheugen lezen duurt vaak even lang als één byte lezen. Een schijf leest per blok, bijvoorbeeld van 4 KiB.</p>
      <p>Meer structuur is er niet. Wil je een afbeelding bewaren, dan beslist de software zelf hoe. Vaak zet ze de pixels rij per rij achter elkaar. Kolom per kolom kan ook, zolang iedereen die de afbeelding leest dat weet.</p>`);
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
    tekst(root, `<h2>Eerst: hoe werkt 253?</h2>
      <p>In 253 is de 3 gewoon 3 waard, de 5 is 50 waard, en de 2 is 200 waard. Elke plaats is <b>tien</b> keer meer waard dan de plaats rechts ervan:</p>
      <p class="formule">253 = 2 · 10² + 5 · 10¹ + 3 · 10⁰</p>
      <p>Binair werkt net zo, maar elke plaats is <b>twee</b> keer meer waard. Van rechts naar links: 1, 2, 4, 8, 16, …</p>
      <p class="formule">1011 = 1 · 8 + 0 · 4 + 1 · 2 + 1 · 1 = 11</p>
      <p>De bits hebben een nummer, van rechts naar links en vanaf 0. Bit <i>i</i> is 2<sup>i</sup> waard. De rechtse bit is de <b>least significant bit</b>, want hij telt het minst. De linkse is de <b>most significant bit</b>.</p>
      <h2>Hexadecimaal: vier bits per cijfer</h2>
      <p>Vier bits geven 16 patronen. Geef elk patroon één cijfer, en je schrijft bits vier keer korter. Na 9 zijn de gewone cijfers op, dus we gaan verder met A tot F.</p>
      ${tabel(null, [0, 4, 8, 12].map(r => [0, 1, 2, 3].flatMap(k => [[`<code>${tweeB(r + k, 4)}</code>`, 'l'], `<b>${(r + k).toString(16).toUpperCase()}</b>${r + k > 9 ? ` <span class="zacht">(${r + k})</span>` : ''}`])), { cls: 'regs' })}
      <p>Waarom is decimaal hier niet handig? Omdat een decimaal cijfer niet met een vast aantal bits overeenkomt. Een hexadecimaal cijfer is altijd precies 4 bits.</p>`);
    const d = demo(root, 'Verander een byte', '<p>Klik op de bits. De linkse vier bits zijn het eerste hexadecimale cijfer, de rechtse vier het tweede.</p>'), toon = vulvak(d);
    bitveld(d, 8, 0b00111010, v => {
      const h = v >> 4, l = v & 15, X = q => q.toString(16).toUpperCase(), som = [128, 64, 32, 16, 8, 4, 2, 1].filter(q => v & q).join(' + ') || '0';
      toon(tabel(['Schrijfwijze', 'Waarde', 'Hoe reken je het uit?'], [['Binair', `<code>0b${tweeB(v, 8)}</code>`, 'dat zijn de bits zelf'], ['Hexadecimaal', `<code>0x${X(h)}${X(l)}</code>`, `${tweeB(h, 4)} is ${X(h)}, ${tweeB(l, 4)} is ${X(l)}`], ['Decimaal', `<b>${v}</b>`, `${som}<br>of via hexadecimaal: ${h} · 16 + ${l}`]]));
    }, { kop: i => 2 ** i });
    tekst(root, `<p>Het begin van een getal zegt hoe je het leest: <code>0b</code> is binair, <code>0x</code> is hexadecimaal, en niets is decimaal. Let op: <code>10</code> is tien, <code>0b10</code> is twee en <code>0x10</code> is zestien. Hoofdletters of kleine letters maakt niet uit.</p>
      <h2>Omzetten</h2>`);
    uitgewerkt(root, 'Van decimaal naar binair', 'Schrijf 77 in 8 bits. Probeer het eerst zelf.', ['Zoek de grootste macht van 2 die erin past: 64. Er blijft 77 − 64 = 13 over.', '32 en 16 passen niet in 13. Die bits zijn 0.', '8 past: 13 − 8 = 5. Dan 4: 5 − 4 = 1. Dan 1. De 2 past niet.', `Dus 77 = 64 + 8 + 4 + 1 = <code>0b${tweeB(77, 8)}</code>.`, `In groepen van vier: 0100 is 4 en 1101 is D. Dus ook <code>0x${(77).toString(16).toUpperCase()}</code>.`]);
    uitgewerkt(root, 'Van hexadecimaal naar binair en decimaal', `Wat is <code>0x2F6</code> in bits, en welk getal is dat?`, ['Vertaal elk cijfer apart: 2 is 0010, F is 1111 en 6 is 0110.', `De bits zijn <code>${perVier(tweeB(0x2F6, 12))}</code>.`, 'De plaatsen zijn 16² = 256, 16 en 1 waard.', `2 · 256 + 15 · 16 + 6 = <b>${0x2F6}</b>.`]);
    uitgewerkt(root, 'Van binair naar hexadecimaal', 'Schrijf <code>1011110</code> hexadecimaal.', ['Maak groepen van vier, en begin <b>rechts</b>: 101 en 1110.', 'Vul de linkse groep aan met een 0: 0101 en 1110.', `0101 is 5 en 1110 is E. Dus <code>0x${(0b1011110).toString(16).toUpperCase()}</code>.`]);
    tekst(root, `<p>Waarom rekenen computers niet gewoon decimaal? De eerste commerciële computer deed dat. Maar die gebruikte ook spanningen die hoog of laag zijn, dus elk decimaal cijfer kostte vier bits, waarvan zes patronen nooit gebruikt werden. Sindsdien rekent men binair, en zet men enkel om bij invoer en uitvoer.</p>`);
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
    tekst(root, `<p>Je moet een deel van de patronen <b>afspreken</b> als negatief. We werken met 4 bits. Dan zijn er maar 16 patronen, en kan je ze allemaal bekijken.</p>
      <h2>Eerste idee: een bit als minteken</h2>
      <p>De eenvoudigste afspraak: de linkse bit is het teken, de rest is de grootte. Dan is 0001 = 1 en 1001 = −1. Dat heet <b>sign and magnitude</b>. Vroege computers deden het zo. Probeer nu op te tellen:</p>
      ${tabel(['', 'Bits', 'Bedoeld getal'], [['', '<code>0001</code>', '1'], ['+', '<code>1001</code>', '−1'], ['=', '<code>1010</code>', '<span class="nee">−2, maar het moest 0 zijn</span>']])}
      <p>De gewone optelling werkt dus niet meer. Je hebt een aparte schakeling nodig. Bovendien zijn er twee nullen: 0000 en 1000. Het moet beter kunnen.</p>
      <h2>Tweede idee: tel terug vanaf nul</h2>
      <p>Denk aan een oude kilometerteller. Staat hij op 0000 en draai je één stap terug, dan springt hij op 9999. Doe hetzelfde met bits: één minder dan 0000 is 1111. Laten we 1111 dus <b>−1</b> noemen. Nog een stap terug is 1110, dus −2.</p>
      <p>Controleer met een optelling. 1111 + 0001 = 1 0000. Er zijn maar 4 bits, dus de voorste 1 valt weg. Er blijft 0000 over. En inderdaad: −1 + 1 = 0. <b>De gewone optelling klopt.</b></p>`);
    const d = demo(root, 'Zestien patronen op een cirkel', '<p>Klik op de bits. De linkse bit is −8 waard.</p>'), toon = vulvak(d);
    bitveld(d, 4, 0b1011, v => {
      const D = [[8, -8], [4, 4], [2, 2], [1, 1]].filter(([q]) => v & q), som = s => D.map(q => q[s]).map((q, i) => i ? `+ ${q}` : komma(q)).join(' ') || '0';
      toon(`<div class="waferplek"><div>${getalcirkel(v)}</div><div><p>De bits zijn <code>${tweeB(v, 4)}</code>.</p>${tabel(null, [['<b>Unsigned</b>', som(0), `<b>${v}</b>`], ['<b>Signed</b>', som(1), `<b>${komma(signedVan(v, 4))}</b>`]])}<p>Rechts op de cirkel zijn beide lezingen gelijk. Links verschillen ze precies 16.</p></div></div>`);
    }, { kop: i => i === 3 ? '−8' : 2 ** i });
    tekst(root, `${kader('Two’s complement', '<p>De afspraak waarbij de hoogste bit <b>negatief</b> telt. Met n bits is de hoogste bit −2ⁿ⁻¹ waard, en alle andere bits tellen gewoon. Zo stelt elke computer vandaag gehele getallen met teken voor.</p>')}
      <p>Getallen met een teken heten <b>signed</b>, getallen zonder teken <b>unsigned</b>. Dus 1011 is unsigned 8 + 2 + 1 = 11, en signed −8 + 2 + 1 = −5. De hoogste bit verklapt het teken: 1 is negatief. Daarom heet hij de <b>sign bit</b>.</p>
      <h2>Van teken wisselen</h2>
      <p>Draai alle bits om en tel er 1 bij op. Dat werkt in beide richtingen.</p>
      <p>Waarom? Tel een getal op bij zijn omgekeerde bits. Je krijgt op elke plaats een 1, bijvoorbeeld 0101 + 1010 = 1111. En 1111 is −1. Dus x + omgekeerde = −1, en daarom is −x = omgekeerde + 1.</p>`);
    uitgewerkt(root, 'Schrijf −20 in 8 bits', 'Gebruik omdraaien en 1 optellen.', [`20 = 16 + 4 = <code>${perVier(tweeB(20, 8))}</code>.`, `Draai alles om: <code>${perVier(tweeB(~20, 8))}</code>.`, `Tel er 1 bij op: <code>${perVier(tweeB(-20, 8))}</code>.`, 'Controle: −128 + 64 + 32 + 8 + 4 = −20.']);
    uitgewerkt(root, 'Welk getal is 1111 1000?', 'De byte is signed.', ['De hoogste bit is 1, dus het getal is negatief.', 'Draai om: 0000 0111. Plus 1 is 0000 1000, dat is 8.', 'Het getal is dus <b>−8</b>.', 'Zonder teken zou dezelfde byte 256 − 8 = 248 zijn.']);
    const R = n => [`${n}`, `0 tot ${duizend((2 ** n - 1).toString())}`, `−${duizend((2 ** (n - 1)).toString())} tot ${duizend((2 ** (n - 1) - 1).toString())}`];
    tekst(root, `<h2>Hoe ver kan je tellen?</h2>
      ${tabel(['Bits', 'Unsigned', 'Signed'], [R(4), R(8), R(16), ['32', '0 tot 4 294 967 295', '−2 147 483 648 tot 2 147 483 647'], [`<i>n</i>`, `0 tot 2${hoog('n')} − 1`, `−2${hoog('n−1')} tot 2${hoog('n−1')} − 1`]])}
      <p>Er is één negatief getal meer dan er positieve zijn, want 0 neemt een plaats in bij de positieve helft. Zo heeft −8 in 4 bits geen tegenhanger: draai 1000 om, tel er 1 bij, en je krijgt opnieuw 1000.</p>
      <p>De naam two’s complement komt van deze regel: x en −x zijn als unsigned getallen samen precies 2ⁿ. In 4 bits is 5 + 11 = 16.</p>
      <h2>Andere afspraken die je tegenkomt</h2>
      ${tabel(['Naam', 'Hoe werkt het?', 'Nadeel of gebruik'], [['<b>Sign and magnitude</b>', 'aparte tekenbit', 'twee nullen, en optellen is lastig'], ['<b>One’s complement</b>', 'enkel alle bits omdraaien, zonder + 1', 'twee nullen, en aftrekken kost een extra stap'], ['<b>Biased notation</b>', 'tel bij elk getal een vaste waarde (de bias) op, zodat alles positief wordt', 'gebruikt in de exponent van kommagetallen, zie <a href="#m2-floats">Floating point</a>'], ['<b>Two’s complement</b>', 'de hoogste bit telt negatief', 'de standaard sinds 1965']])}`);
    quiz(root, 'Even controleren', [
      { v: 'Wat is 1111 1110 als signed byte?', juist: 0, uitleg: 'Draai om: 0000 0001. Plus 1 is 2. Het getal is dus −2.', opties: [['−2'], ['254', 'Dat is de unsigned waarde.'], ['−126', 'Dat is 1000 0010. De bits na de tekenbit zijn niet de grootte.']] },
      { v: 'Waarom kiest iedereen voor two’s complement?', juist: 1, uitleg: 'De optelling bekijkt enkel bits. Ze klopt voor signed en unsigned.', opties: [['Je kan er grotere getallen mee schrijven', 'Het aantal patronen blijft gelijk.'], ['Dezelfde optelschakeling werkt voor signed en unsigned'], ['Het is het makkelijkst te lezen voor mensen', 'Dat is eerder sign and magnitude.']] },
    ]);
    kern(root, ['In <b>two’s complement</b> telt de hoogste bit negatief: −2ⁿ⁻¹.', 'Van teken wisselen: <b>draai alle bits om en tel er 1 bij op</b>.', 'Bereik met n bits: unsigned 0 tot 2ⁿ − 1, signed −2ⁿ⁻¹ tot 2ⁿ⁻¹ − 1.', 'Eén optelschakeling werkt voor signed én unsigned.']);
  },
});

/* Alle sommen van twee getallen van 4 bits: welke passen niet? */
function somrooster(signed, a, b) {
  const lo = signed ? -8 : 0, hi = lo + 15, g = q => signed ? signedVan(q, 4) : q, n = { ok: 0, op: 0, neer: 0 }; let s = '';
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const t = x + y + 2 * lo, k = t > hi ? 'op' : t < lo ? 'neer' : 'ok'; n[k]++; s += `<rect class="${k}" x="${34 + x * 13}" y="${10 + (15 - y) * 13}" width="12" height="12"/>`; }
  const X = g(a) - lo, Y = g(b) - lo, as = signed ? [0, 4, 8, 12, 15] : [0, 5, 10, 15];
  return { n, svg: `<svg class="beeld rooster" style="max-width:300px" viewBox="0 0 250 256" role="img" aria-label="Rooster van alle sommen ${signed ? 'signed' : 'unsigned'}">${s}<rect class="nu" x="${33 + X * 13}" y="${9 + (15 - Y) * 13}" width="14" height="14"/>${as.map(q => `<text class="as" x="${40 + q * 13}" y="230">${komma(q + lo)}</text><text class="as" x="18" y="${16 + (15 - q) * 13}">${komma(q + lo)}</text>`).join('')}<text class="as" x="138" y="248">a</text><text class="as" x="6" y="114">b</text></svg>` };
}

deel(2, 'overflow', 'Overflow en breder maken', {
  lead: 'Een kilometerteller met vier cijfers staat op 9999. Eén kilometer verder staat er <b>0000</b>. Een computer doet hetzelfde.',
  bron: 'Les 2 · slides 2 · boek §2.4',
  bouw(root) {
    tekst(root, `<h2>Er is geen plaats voor de extra bit</h2>
      <p>Een optelling van twee getallen van 4 bits kan 5 bits nodig hebben. De hardware bewaart er maar 4. De vijfde bit gooit ze weg.</p>
      <p class="formule">1100 + 0110 = 1 0010 → 0010</p>
      <p>Unsigned staat daar 12 + 6 = 2. Dat is fout, want 18 past niet in 4 bits.</p>
      ${kader('Overflow', '<p>Het echte resultaat van een bewerking past niet in het aantal bits dat ervoor voorzien is.</p>')}
      <p>Lees nu dezelfde bits als signed: −4 + 6 = 2. Dat klopt wel! <b>Overflow hangt dus af van hoe je de bits leest.</b> De bits onderaan zijn in beide gevallen dezelfde.</p>`);
    const d = demo(root, 'Alle sommen van 4 bits', '<p>Kies twee patronen. In het rooster zie je alle 256 sommen tegelijk. Jouw som heeft een dikke rand.</p>'), toon = vulvak(d);
    regelaars(d, [['a', 'a (als patroon)', 0, 15, 1, 12], ['b', 'b (als patroon)', 0, 15, 1, 6]], v => {
      const s = v.a + v.b, r = s & 15, g = x => signedVan(x, 4), sg = g(v.a) + g(v.b), U = somrooster(false, v.a, v.b), S = somrooster(true, v.a, v.b);
      toon(`${tabel(['', 'a', 'b', 'Echte som', 'Resultaat in 4 bits', ''], [
        ['Bits', `<code>${tweeB(v.a, 4)}</code>`, `<code>${tweeB(v.b, 4)}</code>`, '', `<code>${tweeB(r, 4)}</code>`, ''],
        ['Unsigned', v.a, v.b, s, r, s > 15 ? '<span class="nee">overflow</span>' : '<span class="ja">klopt</span>'],
        ['Signed', komma(g(v.a)), komma(g(v.b)), komma(sg), komma(g(r)), sg > 7 ? '<span class="nee">te groot</span>' : sg < -8 ? '<span class="nee">te klein</span>' : '<span class="ja">klopt</span>']])}
        <div class="naast" style="margin-top:12px"><div><p class="codetitel">Unsigned: ${U.n.ok} van 256 kloppen</p>${U.svg}</div><div><p class="codetitel">Signed: ${S.n.ok} van 256 kloppen</p>${S.svg}</div></div><p class="zacht">Groen klopt. Rood is te groot, oranje is te klein (te ver onder nul).</p>`);
    }, 0);
    tekst(root, `<p>Met 4 bits gaat het dus snel mis. Met 32 bits klopt alles zolang je onder ongeveer 2 miljard blijft, en met 64 bits nog veel verder.</p>
      <h2>Hoe herken je signed overflow?</h2>
      <ul><li>Twee <b>positieve</b> getallen geven een negatief resultaat: overflow.</li><li>Twee <b>negatieve</b> getallen geven een positief resultaat: overflow.</li><li>Een positief en een negatief getal: nooit overflow. De som ligt altijd tussen de twee in.</li></ul>
      <p><b>RISC-V waarschuwt je niet.</b> <code>add</code> geeft gewoon de laagste bits. Taal, besturingssysteem en programma moeten zelf beslissen wat er dan gebeurt. Python bijvoorbeeld merkt het op en gebruikt meer geheugen, zodat getallen er onbeperkt kunnen groeien. Dat gebeurt in software en is dus trager.</p>`);
    uitgewerkt(root, 'Tel 100 en 50 op in signed bytes', 'Een signed byte gaat van −128 tot 127.', [`100 = <code>${perVier(tweeB(100, 8))}</code> en 50 = <code>${perVier(tweeB(50, 8))}</code>.`, `De som van de bits is <code>${perVier(tweeB(150, 8))}</code>.`, 'De hoogste bit is 1, dus je leest een negatief getal: −128 + 22 = −106.', 'Twee positieve getallen gaven een negatief resultaat. Dat is <b>overflow</b>.', 'Als unsigned byte staat er 150, en dat is juist.']);
    tekst(root, `<h2>Van smal naar breed</h2>
      <p>Soms moet een getal van 8 bits in een register van 64 bits. Wat zet je in de lege plaatsen links? Bekijk het met 4 en 8 bits:</p>`);
    const e = demo(root, 'Maak 4 bits breder', '<p>Klik op de 4 bits. De nieuwe bits staan vet.</p>'), toonE = vulvak(e);
    bitveld(e, 4, 0b1011, v => { const t = v >> 3; toonE(tabel(['Manier', 'Nieuwe bits', 'Signed gelezen', 'Unsigned gelezen'], [['<b>Zero extension</b>: vul aan met 0', `<code><b>0000</b> ${tweeB(v, 4)}</code>`, `${v}${t ? ' <span class="nee">fout</span>' : ' <span class="ja">juist</span>'}`, `${v} <span class="ja">juist</span>`], ['<b>Sign extension</b>: herhaal de hoogste bit', `<code><b>${`${t}`.repeat(4)}</b> ${tweeB(v, 4)}</code>`, `${komma(signedVan(v, 4))} <span class="ja">juist</span>`, `${t ? v + 240 : v}${t ? ' <span class="nee">fout</span>' : ' <span class="ja">juist</span>'}`]])); }, { kop: i => i === 3 ? '±8' : 2 ** i });
    tekst(root, `${kader('Sign extension en zero extension', '<p><b>Sign extension</b> herhaalt de hoogste bit in alle nieuwe plaatsen. Zo blijft een <b>signed</b> getal gelijk. <b>Zero extension</b> vult aan met nullen. Zo blijft een <b>unsigned</b> getal gelijk.</p>')}
      <p>Waarom mag je de tekenbit herhalen? −1 is in 4 bits 1111 en in 8 bits 1111 1111. Links van een negatief getal staan eigenlijk oneindig veel enen, net zoals links van 5 oneindig veel nullen staan. We schrijven ze enkel niet op.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Kan een positief plus een negatief getal signed overflow geven?', juist: 1, uitleg: 'De som ligt tussen de twee getallen, dus ze past altijd.', opties: [['Ja'], ['Nee']] },
      { v: 'Wat wordt de signed byte 1000 0010 in 16 bits?', juist: 1, uitleg: 'Herhaal de hoogste bit acht keer. Het blijft −126.', opties: [['0000 0000 1000 0010', 'Dat is +130.'], ['1111 1111 1000 0010'], ['1000 0000 0000 0010', 'De tekenbit verplaatsen verandert de waarde.']] },
      { v: 'Een register van 64 bits bevat alleen enen. Je telt er 9 bij op. Wat staat er dan?', juist: 0, uitleg: 'Alleen enen is −1, en −1 + 9 = 8. De 65ste bit valt weg.', opties: [['8'], ['9'], ['Een foutmelding', 'RISC-V meldt overflow niet.']] },
    ]);
    kern(root, ['<b>Overflow</b>: het echte resultaat past niet in de beschikbare bits. De extra bit valt weg, zonder melding.', 'Dezelfde bits kunnen unsigned overflow geven en signed niet, of omgekeerd.', 'Signed overflow herken je aan het <b>teken</b>: twee gelijke tekens geven een ander teken.', '<b>Sign extension</b> bewaart een signed getal, <b>zero extension</b> een unsigned getal.']);
  },
});
