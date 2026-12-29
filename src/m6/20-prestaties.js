/* Module 6 · associativity, performance en software */
deel(6, 'associativity', 'Associativity', {
  lead: 'Mag een block op <b>meerdere</b> plaatsen staan, dan verdringen blocks elkaar minder vaak.',
  bron: 'Slides 6 · boek §5.4',
  bouw(root) {
    tekst(root, `<ul><li><b>Direct-mapped</b>: één mogelijke plaats per block.</li><li><b>Set-associative</b>: de cache is verdeeld in sets van n plaatsen (<b>ways</b>). Een block hoort bij één set, maar mag daarin op elke way staan.</li><li><b>Fully associative</b>: elk block mag overal staan. Er is maar één set.</li></ul>
      <p class="formule">set = blocknummer mod aantal sets &nbsp;&nbsp; aantal sets = aantal blocks / n</p>
      <p>Direct-mapped is dus 1-way set-associative.</p>
      ${kader('LRU: least recently used', '<p>Is de set vol, dan moet er een block weg. LRU kiest het block dat het langst niet gebruikt is. Dat steunt op temporal locality. Een eenvoudiger alternatief is een willekeurig block kiezen (<b>random</b>).</p>')}`);
    const d = demo(root, 'Zelfde grootte, andere indeling', '<p>De cache heeft 4 blocks van 1 word. We lezen de blocks 0, 8, 0, 6, 8.</p>'), k = add(d, '<div style="margin-bottom:12px"></div>'), h = add(d, '<div></div>'); let stop;
    keuze(k, 'Associativity', [[1, 'Direct-mapped'], [2, '2-way'], [4, 'Fully associative']], 1, w => {
      stop?.(); h.innerHTML = ''; const c = { sets: 4 / w, ways: +w, woorden: 1, perWoord: true }, m = Cache.missen(Cache.loop(c, [0, 8, 0, 6, 8]));
      stop = Cache.demoVan(h, c, [0, 8, 0, 6, 8], { uitleg: (s, i) => `Block ${s.adres} hoort in ${w > 1 ? 'set' : 'plaats'} ${s.adres} mod ${c.sets} = ${s.index}. ${s.raak ? '<b>Hit.</b>' : `<b>Miss.</b>${s.verdrongen ? ` Block ${s.verdrongen.blok} moet weg${w > 1 ? ': dat is het langst niet gebruikt' : ''}.` : ''}`}${i === 4 ? ` Totaal: ${m} misses op 5.` : ''}` });
    });
    tekst(root, `<h2>De prijs</h2>
      <ul><li>Bij n ways moet je n tags tegelijk vergelijken. Dat kost n comparators en een mux die de juiste data kiest. De hit time kan daardoor stijgen.</li><li>Met minder sets is de index korter en de tag langer. Er zijn dus meer tagbits nodig.</li><li>Je moet bijhouden welk block het langst niet gebruikt is.</li></ul>
      <p>De grootste winst zit in de stap van 1 naar 2 ways. Daarna wordt de winst snel kleiner, vooral bij grote caches.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Een cache heeft 64 blocks en is 4-way. Hoeveel sets zijn er?', juist: 1, uitleg: '64 / 4 = 16.', opties: [['4'], ['16'], ['64']] },
      { v: 'Hoeveel indexbits heeft een fully associative cache?', juist: 0, uitleg: 'Er is maar één set, dus er valt niets te kiezen.', opties: [['0'], ['1'], ['Evenveel als de tag']] },
    ]);
    return () => stop?.();
  },
});

deel(6, 'performance', 'Cache performance', {
  lead: 'Misses kosten <b>cycli</b>. Met een extra niveau cache kost een miss minder.',
  bron: 'Slides 6 · boek §5.4',
  bouw(root) {
    tekst(root, `<p class="formule">memory-stall cycles = aantal geheugentoegangen × miss rate × miss penalty</p>
      <p>Voorbeeld: een processor heeft CPI 1 als alles een hit is. Elke instructie doet 1 toegang om zichzelf op te halen, en 30 % doet nog een load of store. Dat zijn 1,3 toegangen per instructie. Met een miss rate van 3 % en een miss penalty van 100 cycli komen er 1,3 · 0,03 · 100 = 3,9 cycli bij. De CPI wordt 4,9. De processor wacht dus het grootste deel van de tijd.</p>`);
    const d = demo(root, 'Stel de cache in');
    regelaars(d, [['m', 'Miss rate (%)', 0, 10, .5, 3], ['p', 'Miss penalty (cycli)', 10, 300, 10, 100], ['t', 'Toegangen per instructie', 1, 1.6, .1, 1.3]], v => { const s = v.t * v.m / 100 * v.p; let u = $('[data-u]', d); u ??= add(d, '<div data-u style="margin-top:12px"></div>'); u.innerHTML = `${kansbalken([['Rekenen', 1 / (1 + s), '1'], ['Wachten', s / (1 + s), komma(s, 2), 'te']])}<p style="margin-top:12px">CPI = 1 + ${komma(s, 2)} = <b>${komma(1 + s, 2)}</b>. De processor wacht ${komma(s / (1 + s) * 100, 0)} % van de tijd.</p>`; }, 1);
    tekst(root, `<p>Maak je de processor zelf sneller, dan blijft het geheugen even traag. Het wachten weegt dan relatief nog zwaarder door.</p>
      <h2>Drie knoppen</h2>
      ${tabel(['Wat verbeteren', 'Hoe', 'Risico'], [['Miss rate', 'grotere cache, grotere blocks, meer associativity', 'hogere hit time of miss penalty'], ['Miss penalty', 'meerdere niveaus cache', 'meer hardware'], ['Hit time', 'kleine, eenvoudige cache', 'hogere miss rate']])}
      <h2>Multilevel caches</h2>
      <p>Zet een tweede cache (L2) tussen de eerste (L1) en het geheugen. Mis je in L1, dan is de kans groot dat L2 de data heeft.</p>
      <p>Voorbeeld met één toegang per instructie. CPI zonder misses is 1, naar het geheugen kost 200 cycli, en L1 mist 3 %.</p>
      <ul><li>Zonder L2: 1 + 0,03 · 200 = <b>7</b>.</li><li>Met L2: 20 cycli om L2 te bereiken, en nog 1 % van alle toegangen moet naar het geheugen. 1 + 0,03 · 20 + 0,01 · 200 = <b>3,6</b>.</li></ul>
      <p>De processor is met L2 dus 7 / 3,6 ≈ 1,9 keer sneller.</p>
      <p>De niveaus hebben elk een ander doel. <b>L1</b> wordt bij elke toegang gebruikt en moet vooral een lage <b>hit time</b> hebben: klein en eenvoudig. <b>L2</b> wordt enkel na een miss gebruikt en moet vooral een lage <b>miss rate</b> hebben: groter, met grotere blocks en meer associativity.</p>`);
    check(root, 'Een programma met CPI 2 (zonder misses) heeft 1 toegang per instructie, 2 % misses en een penalty van 100. Hoeveel sneller loopt het met een perfecte cache?', [['1,5 keer', ''], ['2 keer', ''], ['4 keer', '']], 1, 'Met misses is de CPI 2 + 0,02 · 100 = 4. 4 / 2 = 2.');
  },
});

deel(6, 'software', 'Software die de cache gebruikt', {
  lead: 'Twee programma’s met evenveel bewerkingen kunnen sterk verschillen in <b>snelheid</b>, enkel door de volgorde van hun toegangen.',
  bron: 'Slides 6 · boek §5.4 en §5.15',
  bouw(root) {
    tekst(root, `<h2>Rij per rij of kolom per kolom?</h2>
      <p>C bewaart een matrix rij per rij. Loop je over een rij, dan liggen de elementen naast elkaar. Loop je over een kolom, dan spring je telkens een hele rij verder.</p>`);
    const N = 8, d = demo(root, 'Een matrix van 8 × 8', '<p>De cache is fully associative, met 4 blocks van 4 elementen. Rood is een miss, groen een hit.</p>'), k = add(d, '<div style="margin-bottom:12px"></div>'), v = add(d, '<div></div>');
    keuze(k, 'Volgorde', [['rij', 'Rij per rij'], ['kol', 'Kolom per kolom']], 'rij', x => {
      const V = Array.from({ length: N * N }, (_, i) => { const a = Math.floor(i / N), b = i % N; return x === 'rij' ? a * N + b : b * N + a; }), r = Cache.loop({ sets: 1, ways: 4, woorden: 4 }, V.map(e => e * 4), true), kl = []; V.forEach((e, i) => { kl[e] = r[i].raak; });
      v.innerHTML = `<div class="naast"><div>${code(x === 'rij' ? 'for (int i = 0; i < 8; i++)\n  for (int j = 0; j < 8; j++)\n    som += a[i][j];' : 'for (int j = 0; j < 8; j++)\n  for (int i = 0; i < 8; i++)\n    som += a[i][j];')}<p style="margin-top:12px"><b>${Cache.missen(r)} misses</b> op 64 toegangen.</p></div><div class="matrix" style="--n:8">${kl.map(q => `<i class="${q ? 'raak' : 'mis'}"></i>`).join('')}</div></div>`;
    });
    tekst(root, `<p>Bij kolom per kolom raakt elke kolom 8 verschillende blocks. De cache heeft er maar 4. Tegen dat je de volgende kolom begint, is het juiste block al verdrongen.</p>
      <h2>Blocking</h2>
      <p>Bij het vermenigvuldigen van matrices heb je rijen van A én kolommen van B nodig. Eén van de twee ligt altijd slecht. De oplossing: verdeel de matrices in kleine vierkante stukken, zo klein dat de drie stukken samen in de cache passen. Werk een stuk volledig af voor je naar het volgende gaat. Dat heet een <b>blocked algorithm</b>. Het verhoogt vooral de temporal locality.</p>
      ${code('for (sj = 0; sj < n; sj += BLOCK)\n  for (si = 0; si < n; si += BLOCK)\n    for (sk = 0; sk < n; sk += BLOCK)\n      do_block(n, si, sj, sk, A, B, C);   // gewone 3 lussen, op een stuk')}`);
    const n = 16, T = [[], []], raak = (l, i, j, q) => l.push((q + i + j * n) * 8), doe = (l, B) => { for (let sj = 0; sj < n; sj += B) for (let si = 0; si < n; si += B) for (let sk = 0; sk < n; sk += B) for (let i = si; i < si + B; i++) for (let j = sj; j < sj + B; j++) { raak(l, i, j, 512); for (let p = sk; p < sk + B; p++) { raak(l, i, p, 0); raak(l, p, j, 256); } raak(l, i, j, 512); } };
    doe(T[0], n); doe(T[1], 4); const M = T.map(l => [l.length, Cache.missen(Cache.loop({ sets: 1, ways: 16, woorden: 8 }, l, true))]);
    add(root, `<section class="vak"><h2>Nagerekend voor matrices van 16 × 16</h2>${tabel(['Versie', 'Toegangen', 'Misses', 'Miss rate'], [['Gewoon', ...M[0]], ['Blocked, stukken van 4 × 4', ...M[1]]].map(([a, b, c]) => [a, duizend(`${b}`), duizend(`${c}`), `${komma(c / b * 100, 1)} %`]))}<p class="zacht" style="margin-top:8px">Gesimuleerd met een fully associative cache van 16 blocks van 4 doubles en LRU. De matrices staan kolom per kolom in het geheugen, zoals in de slides.</p></section>`);
    tekst(root, `<h2>Ook bij sorteren</h2>
      <p>Radix sort voert voor grote arrays minder instructies uit dan quicksort. Toch kan quicksort sneller zijn: het heeft veel minder cache misses. Enkel instructies tellen volstaat dus niet om algoritmes te vergelijken.</p>`);
    check(root, 'Wat maakt een blocked algorithm sneller?', [['Het doet minder vermenigvuldigingen', 'Het aantal bewerkingen blijft gelijk.'], ['Het gebruikt data opnieuw voor ze uit de cache verdwijnt', ''], ['Het maakt de cache groter', '']], 1);
  },
});

deel(6, 'framework', 'Vier vragen en drie soorten misses', {
  lead: 'Elk niveau van de hiërarchie kan je beschrijven met dezelfde <b>vier vragen</b>.',
  bron: 'Slides 6 · boek §5.8',
  bouw(root) {
    tekst(root, `<p>Het idee van een snel geheugen vóór een traag geheugen komt vaker voor dan enkel bij caches. Registers zijn een niveau dat de compiler beheert. Bij <b>virtual memory</b> is het hoofdgeheugen een cache voor de schijf, met blocks die <b>pages</b> heten. Dat komt terug in Besturingssystemen.</p>
      <h2>1. Waar mag een block staan?</h2>
      ${tabel(['Schema', 'Aantal sets', 'Blocks per set'], [['Direct-mapped', 'aantal blocks', '1'], ['Set-associative', 'aantal blocks / associativity', 'associativity (meestal 2 tot 16)'], ['Fully associative', '1', 'aantal blocks']])}
      <h2>2. Hoe vind je een block?</h2>
      ${tabel(['Schema', 'Methode', 'Vergelijkingen'], [['Direct-mapped', 'index', '1'], ['Set-associative', 'index, dan zoeken in de set', 'associativity'], ['Fully associative', 'overal zoeken, of een aparte opzoektabel', 'aantal blocks, of 0 met een tabel']])}
      <h2>3. Welk block vervang je bij een miss?</h2>
      <p><b>Random</b> of <b>LRU</b>. Bij direct-mapped is er geen keuze.</p>
      <h2>4. Wat gebeurt er bij schrijven?</h2>
      <p><b>Write-through</b> of <b>write-back</b>.</p>
      <h2>Drie soorten misses (de drie C’s)</h2>
      ${tabel(['Soort', 'Oorzaak', 'Wat helpt?'], [['<b>Compulsory</b> (cold-start)', 'de allereerste toegang tot een block', 'grotere blocks'], ['<b>Capacity</b>', 'de cache is te klein voor alle blocks die het programma nodig heeft', 'een grotere cache'], ['<b>Conflict</b>', 'te veel blocks horen in dezelfde set', 'meer associativity']])}
      <p>Zo herken je ze. Is het de eerste toegang tot het block? Dan is de miss compulsory. Zou een even grote fully associative cache ook een miss geven? Dan is hij capacity. Anders is hij conflict. Een fully associative cache heeft dus nooit conflict misses.</p>`);
    quiz(root, 'Welke soort miss?', [
      { v: 'Een direct-mapped cache met 4 blocks leest 0, 4, 0. De derde toegang is een …', juist: 2, uitleg: 'Fully associative zouden 0 en 4 naast elkaar passen.', opties: [['compulsory miss'], ['capacity miss'], ['conflict miss']] },
      { v: 'Een fully associative cache (LRU) met 4 blocks leest 0, 1, 2, 3, 4, 0. De laatste toegang is een …', juist: 1, uitleg: 'Er zijn 5 blocks nodig en er is plaats voor 4.', opties: [['compulsory miss'], ['capacity miss'], ['conflict miss']] },
    ]);
  },
});

deel(6, 'begrip', 'Begrip toetsen', {
  lead: 'Dankzij locality lijkt een klein snel geheugen en een groot traag geheugen samen op één groot en snel geheugen.',
  bron: 'Module 6 herhaald',
  bouw(root) {
    waarOnwaar(root, [
      ['Een grotere block size verlaagt altijd de miss rate.', 0, 'Zijn er te weinig blocks, dan verdringen ze elkaar en stijgt de miss rate.'],
      ['Bij write-back kan een read miss een write naar het geheugen veroorzaken.', 1, 'Als het vervangen block gewijzigd was, moet het eerst teruggeschreven worden.'],
      ['Meer associativity bij dezelfde cachegrootte geeft een langere tag.', 1, 'Minder sets, dus een kortere index.'],
      ['LRU heeft ook nut in een direct-mapped cache.', 0, 'Er is maar één plaats, dus geen keuze.'],
      ['L1 is meestal groter dan L2.', 0, 'L1 is klein om snel te zijn.'],
      ['Een lus van 10 instructies heeft temporal én spatial locality.', 1, 'De instructies staan naast elkaar en worden telkens herhaald.'],
    ]);
    const b = Cache.bits({ blokken: 256, woorden: 8 });
    vragen(root, 'Reken zelf', [
      ['Een direct-mapped cache bevat 8 KiB data met blocks van 8 words. Adressen zijn 32 bits. Hoeveel bits heeft de cache in totaal nodig?', `Een block is 32 bytes, dus er zijn 8192 / 32 = 256 blocks. Offset 5 bits, index 8 bits, tag 32 − 8 − 5 = ${b.tag} bits. Per block 256 + ${b.tag} + 1 = ${b.perBlok} bits. Totaal 256 × ${b.perBlok} = ${duizend(`${b.tot}`)} bits.`],
      ['In welke set komt byteadres 0x1A4 bij een 2-way cache met 16 blocks van 16 bytes?', '0x1A4 = 420. Block = 420 / 16 = 26 (naar beneden). Er zijn 16 / 2 = 8 sets. 26 mod 8 = 2, met tag 3.'],
    ], 'Maak zelf nieuwe oefeningen met de <a href="#sim-cache">cache-simulator</a>.');
  },
});
