/* Module 2 · data voorstellen */
const tweeB = (v, n) => BigInt.asUintN(n, BigInt(v)).toString(2).padStart(n, '0');
/* Klikbare bits. toon(waarde) krijgt het unsigned getal */
function bitveld(root, n, begin, toon, { klasse = () => '', kop = i => i } = {}) {
  let v = begin; const el = add(root, `<div class="bits" role="group" aria-label="${n} bits">${Array.from({ length: n }, (_, k) => { const i = n - 1 - k; return `<button type="button" data-b="${i}" class="${klasse(i)}" aria-label="Bit ${i}"><small>${kop(i)}</small><span></span></button>`; }).join('')}</div>`);
  const vers = () => { el.querySelectorAll('button').forEach(b => { const w = v >> +b.dataset.b & 1; $('span', b).textContent = w; b.setAttribute('aria-pressed', !!w); }); toon(v); };
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { v ^= 1 << +b.dataset.b; vers(); } });
  vers(); return { zet(w) { v = w; vers(); }, get v() { return v; } };
}

deel(2, 'bits', 'Bits, bytes en words', {
  lead: 'De hardware kent enkel <b>bits</b>. Wat een rij bits betekent, hangt af van wie ze gebruikt.',
  bron: 'Slides 2 · boek §2.4',
  bouw(root) {
    tekst(root, `<h2>De afspraak tussen hardware en software</h2>
      ${kader('Instruction Set Architecture (ISA)', '<p>De beschrijving van de grens tussen hardware en software. Ze legt vast wat de hardware doet als de software haar toestand op een bepaalde manier klaarzet.</p>')}
      <p>Je kan een ISA zien als een programmeertaal die de hardware rechtstreeks uitvoert. Wij gebruiken <b>RISC-V</b>, omdat die eenvoudig, overzichtelijk en open is.</p>
      <h2>Groepen van bits</h2>
      <p>Een bit is 0 of 1. Bits komen in vaste groepen voor:</p>
      ${tabel(['Naam', 'Bits', 'Bytes', 'Aantal waarden'], [['<b>byte</b>', 8, 1, '2⁸ = 256'], ['<b>halfword</b>', 16, 2, '2¹⁶ = 65 536'], ['<b>word</b>', 32, 4, '2³² ≈ 4,3 miljard'], ['<b>doubleword</b>', 64, 8, '2⁶⁴']])}
      <h2>Drie manieren om hetzelfde te schrijven</h2>
      <p>De byte <code>0b00111010</code> (binair) is ook <code>0x3A</code> (hexadecimaal) en 58 (decimaal). Hexadecimaal is handig omdat één hexadecimaal cijfer precies 4 bits is: 0011 is 3 en 1010 is A.</p>`);
    const d = demo(root, 'Eén byte, vier betekenissen', '<p>Klik op de bits.</p>');
    const uit = document.createElement('div');
    bitveld(d, 8, 0b11001000, v => {
      const c = v >= 32 && v < 127 ? `'${veiligTekst(String.fromCharCode(v))}'` : 'geen zichtbaar teken';
      uit.innerHTML = tabel(['Bekeken als', 'Waarde'], [['Hexadecimaal', `<code>0x${v.toString(16).toUpperCase().padStart(2, '0')}</code>`], ['Unsigned getal', `${v}`], ['Signed getal (volgend deel)', komma(v > 127 ? v - 256 : v)], ['ASCII-teken', c]]);
    }, { kop: i => 2 ** i });
    d.append(uit);
    tekst(root, `<p>De bits veranderen niet. Een optelling ziet er een getal in, een scherm een letter, en de processor soms een instructie.</p>
      <h2>Hoeveel past erin?</h2>
      <p>Let op met grootheden. <b>KB</b> is 10³ bytes, maar <b>KiB</b> is 2¹⁰ = 1024 bytes. Zo ook MB (10⁶) en MiB (2²⁰), GB (10⁹) en GiB (2³⁰).</p>
      <h2>Geheugen is een rij bytes</h2>
      <p>Hoofdgeheugen en opslag bieden allebei een eenvoudige interface: een lange rij bytes, waarbij elke byte een nummer heeft, het <b>adres</b>. Lezen gaat meestal per groep, bijvoorbeeld per word van 4 bytes of per blok van 4 KiB op een schijf. Meer structuur, zoals een afbeelding of een tabel, legt de software er zelf op.</p>`);
    check(root, 'Welke bits horen bij 0xB4?', [['1011 0100', ''], ['1100 0100', 'B is 11, dus 1011.'], ['1011 1000', '4 is 0100.']], 0, 'B = 11 = 1011 en 4 = 0100.');
  },
});

deel(2, 'signed', 'Signed getallen en overflow', {
  lead: 'Negatieve getallen schrijf je in <b>two’s complement</b>. Daardoor werkt één optelling voor alles.',
  bron: 'Slides 2 · boek §2.4 en §3.2',
  bouw(root) {
    tekst(root, `<h2>De hoogste bit telt negatief</h2>
      <p>Neem 4 bits. Als <b>unsigned</b> getal zijn de bits 8, 4, 2 en 1 waard. Dus 1011 = 8 + 2 + 1 = 11.</p>
      <p>Als <b>signed</b> getal in two’s complement telt de hoogste bit negatief: −8, 4, 2 en 1. Dus 1011 = −8 + 2 + 1 = −5.</p>
      ${kader('Bereik', '<p>Met n bits gaat unsigned van 0 tot 2ⁿ − 1, en signed van −2ⁿ⁻¹ tot 2ⁿ⁻¹ − 1. Voor 32 bits: 0 tot 4 294 967 295, of −2 147 483 648 tot 2 147 483 647.</p>')}
      <p>Een getal van teken veranderen doe je zo: draai alle bits om en tel er 1 bij op. Voor 5 = 0101 geeft dat 1010 + 1 = 1011 = −5.</p>
      ${kader('Sign extension', '<p>Zet je een signed getal in een breder register, dan herhaal je de hoogste bit. 1011 wordt 1111 1011, en dat is nog altijd −5. Een unsigned getal vul je aan met nullen: <b>zero extension</b>.</p>')}
      <h2>Optellen met een vaste breedte</h2>
      <p>De hardware telt gewoon bits op en gooit een overdracht voorbij de laatste bit weg. Past het echte resultaat niet in het aantal bits, dan is er <b>overflow</b>.</p>`);
    const d = demo(root, 'Tel twee getallen van 4 bits op', '<p>De bits onderaan zijn voor beide lezingen dezelfde.</p>');
    regelaars(d, [['a', 'a (bits 0000–1111)', 0, 15, 1, 11], ['b', 'b (bits 0000–1111)', 0, 15, 1, 6]], v => {
      const s = v.a + v.b, r = s & 15, g = x => x > 7 ? x - 16 : x, sg = g(v.a) + g(v.b); let u = $('[data-u]', d); u ??= add(d, '<div data-u style="margin-top:12px"></div>');
      u.innerHTML = tabel(['', 'a', 'b', 'Echte som', 'Resultaat in 4 bits', ''], [
        ['Bits', `<code>${tweeB(v.a, 4)}</code>`, `<code>${tweeB(v.b, 4)}</code>`, '', `<code>${tweeB(r, 4)}</code>`, ''],
        ['Unsigned', v.a, v.b, s, r, s > 15 ? '<span class="nee">overflow</span>' : '<span class="ja">klopt</span>'],
        ['Signed', komma(g(v.a)), komma(g(v.b)), komma(sg), komma(g(r)), sg > 7 ? '<span class="nee">positieve overflow</span>' : sg < -8 ? '<span class="nee">negatieve overflow</span>' : '<span class="ja">klopt</span>']]);
    }, 0);
    tekst(root, `<p>Unsigned overflow en signed overflow zijn dus twee verschillende dingen. Bij 0111 + 0001 = 1000 klopt het unsigned resultaat (8), maar signed krijg je −8 in plaats van 8.</p>
      <p><b>Waarom two’s complement?</b> Omdat optellen en aftrekken voor signed en unsigned dan exact dezelfde schakeling gebruiken. RISC-V heeft daarom maar één <code>add</code>. Bij vergelijken en bij laden uit het geheugen maakt het wel verschil: daar bestaan aparte unsigned instructies. RISC-V geeft geen foutmelding bij overflow.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Wat is 1111 1110 als signed byte?', juist: 0, uitleg: 'Draai om: 0000 0001, plus 1 is 2. Het getal is dus −2.', opties: [['−2'], ['254', 'Dat is de unsigned waarde.'], ['−126', 'Dat zou 1000 0010 zijn.']] },
      { v: 'Kan een positief plus een negatief getal overflow geven (signed)?', juist: 1, uitleg: 'De som ligt altijd tussen de twee getallen in, dus ze past.', opties: [['Ja'], ['Nee']] },
    ]);
  },
});
