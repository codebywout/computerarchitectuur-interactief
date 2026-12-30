/* Module 6 · associativity, performance en software */
deel(6, 'associativity', 'Associativity', {
  lead: 'Mag een block op <b>meerdere</b> plaatsen staan, dan verdringen blocks elkaar minder vaak.',
  bron: 'Slides 6 · les 6.1 · boek §5.4',
  bouw(root) {
    tekst(root, `<p>In een direct-mapped cache kunnen twee words die toevallig dezelfde index hebben nooit samen in de cache zitten, al staat de rest leeg. Je kan dat oplossen door een block de keuze te geven tussen twee plaatsen. De cache wordt dan verdeeld in <b>sets</b> van twee plaatsen, de <b>ways</b>. De index kiest een set, en binnen die set mag het block op elke way staan. Dat is een <b>2-way set-associative</b> cache. Je kan verder gaan, naar 4 of 8 ways, tot er maar één set is en elk block overal mag staan: <b>fully associative</b>. Een direct-mapped cache is zo gezien gewoon 1-way.</p>
      <p class="formule">set = blocknummer mod aantal sets &nbsp;&nbsp; aantal sets = aantal blocks / aantal ways</p>
      <p>Is een set vol, dan moet er bij een miss een block weg. Een gebruikelijke keuze is <b>least recently used</b> (LRU): het block dat het langst niet gebruikt is, want door temporal locality is dat waarschijnlijk niet meer nodig. Vergelijk dezelfde vijf toegangen in drie indelingen van een cache met 4 blocks:</p>`);
    const d = demo(root, 'Zelfde grootte, andere indeling', '<p>Elk block is 1 word. We lezen de blocks 0, 8, 0, 6, 8.</p>'), k = add(d, '<div style="margin-bottom:12px"></div>'), h = add(d, '<div></div>'); let stop;
    keuze(k, 'Associativity', [[1, 'Direct-mapped'], [2, '2-way'], [4, 'Fully associative']], 1, w => {
      stop?.(); h.innerHTML = ''; const c = { sets: 4 / w, ways: +w, woorden: 1, perWoord: true }, m = Cache.missen(Cache.loop(c, [0, 8, 0, 6, 8]));
      stop = Cache.demoVan(h, c, [0, 8, 0, 6, 8], { uitleg: (s, i) => `Block ${s.adres} hoort in ${w > 1 ? 'set' : 'plaats'} ${s.adres} mod ${c.sets} = ${s.index}. ${s.raak ? '<b>Hit.</b>' : `<b>Miss.</b>${s.verdrongen ? ` Block ${s.verdrongen.blok} moet weg${w > 1 ? ': dat is het langst niet gebruikt' : ''}.` : ''}`}${i === 4 ? ` Totaal: ${m} misses op 5.` : ''}` });
    });
    tekst(root, `<h2>De prijs</h2>
      <p>Met n ways weet je niet meer op welke plaats je moet kijken. Om de hit time kort te houden, vergelijkt de hardware alle n tags van de set tegelijk. Dat vraagt n comparators en daarna een mux die de data van de juiste way kiest, en die mux maakt de cache iets trager. Ook de tags worden langer: minder sets betekent minder indexbits, en wat niet in de index zit, hoort in de tag. Voor een cache van 8 words met adressen van 32 bits:</p>
      ${tabel(['Indeling', 'Sets', 'Indexbits', 'Tagbits'], [['Direct-mapped', 1], ['2-way', 2], ['4-way', 4], ['Fully associative', 8]].map(([n, w]) => { const b = Cache.bits({ blokken: 8, ways: w, woorden: 1 }); return [n, b.sets, b.n, b.tag]; }))}
      <p>Ten slotte kost LRU zelf ook iets, omdat je moet bijhouden wat wanneer gebruikt is. Bij 2 ways volstaat daarvoor één bit per set, maar vanaf 4 ways benadert men LRU liever, of men kiest gewoon een willekeurig block (<b>random</b>). Dat is eenvoudiger en doet het bij grote caches bijna even goed.</p>
      <p>De winst zit vooral in de eerste stap. Bij een data cache van 64 KiB met blocks van 16 words mat het boek:</p>
      ${tabel(['Ways', '1', '2', '4', '8'], [['Data miss rate', '10,3 %', '8,6 %', '8,3 %', '8,1 %']])}
      <p>Daarom hebben echte caches zelden meer dan 8 of 16 ways. Of zo’n verandering loont, moet je kunnen berekenen.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Een cache heeft 64 blocks en is 4-way. Hoeveel sets zijn er?', juist: 1, uitleg: '64 / 4 = 16.', opties: [['4'], ['16'], ['64']] },
      { v: 'Hoeveel indexbits heeft een fully associative cache?', juist: 0, uitleg: 'Er is maar één set, dus er valt niets te kiezen.', opties: [['0'], ['1'], ['Evenveel als de tag']] },
    ]);
    return () => stop?.();
  },
});

deel(6, 'performance', 'Cache performance', {
  lead: 'Misses kosten <b>cycli</b>. Met een extra niveau cache kost een miss minder.',
  bron: 'Slides 6 · les 6.1 · boek §5.4',
  bouw(root) {
    tekst(root, `<p>Hoe goed is een cache? Een ruwe maat is hoeveel cycli de processor op het geheugen wacht:</p>
      <p class="formule">memory-stall cycles = aantal geheugentoegangen × miss rate × miss penalty</p>
      <p>Neem een processor met CPI 2 als alles een hit is. Er zijn twee caches, een voor instructies en een voor data. De instruction cache mist 2 % van de keren en de data cache 4 %. Een miss kost 100 cycli, en 36 % van de instructies is een load of store. Per instructie komen er dan 0,02 · 100 = 2 cycli bij voor het ophalen en 0,36 · 0,04 · 100 = 1,44 cycli voor de data. De CPI is niet 2 maar 5,44. Met een cache die nooit mist, zou het programma 2,72 keer sneller lopen. Speel met de getallen:</p>`);
    const d = demo(root, 'Stel de cache in', '<p>Eén miss rate voor alle toegangen, en een processor met CPI 1 zonder misses.</p>');
    regelaars(d, [['m', 'Miss rate (%)', 0, 10, .5, 3], ['p', 'Miss penalty (cycli)', 10, 300, 10, 100], ['t', 'Toegangen per instructie', 1, 1.6, .1, 1.3]], v => { const s = v.t * v.m / 100 * v.p; let u = $('[data-u]', d); u ??= add(d, '<div data-u style="margin-top:12px"></div>'); u.innerHTML = `${kansbalken([['Rekenen', 1 / (1 + s), '1'], ['Wachten', s / (1 + s), komma(s, 2), 'te']])}<p style="margin-top:12px">CPI = 1 + ${komma(s, 2)} = <b>${komma(1 + s, 2)}</b>. De processor wacht ${komma(s / (1 + s) * 100, 0)} % van de tijd.</p>`; }, 1);
    tekst(root, `<p>Maak je enkel de processor sneller, dan blijft het geheugen even traag en weegt het wachten nog zwaarder. Verlaag je in het voorbeeld de CPI van 2 naar 1, dan stijgt het deel van de tijd dat naar het geheugen gaat van 63 % naar 77 %. Dat is de wet van Amdahl uit module 1.</p>
      <p>De formule blijft een vuistregel. Ze houdt bijvoorbeeld geen rekening met de hit time, die stijgt als je de cache groter of ingewikkelder maakt. Wie echt wil weten welk ontwerp beter is, laat er de programma’s op los die ertoe doen.</p>
      <h2>Multilevel caches</h2>
      <p>Om de miss rate te verlagen heb je nu grotere blocks, meer associativity en een grotere cache. Om de miss penalty te verlagen zet je een tweede cache, <b>L2</b>, tussen de eerste, <b>L1</b>, en het hoofdgeheugen. Mis je in L1, dan is de kans groot dat L2 het block wel heeft.</p>
      <p>Neem een processor van 4 GHz met CPI 1 zonder misses en een hoofdgeheugen van 100 ns (400 cycli). De L1 mist bij 2 % van de instructies. Zonder L2 is de CPI 1 + 0,02 · 400 = <b>9</b>. Voeg een L2 toe die in 5 ns (20 cycli) antwoordt, zodat nog maar 0,5 % tot het hoofdgeheugen moet. Dan is de CPI 1 + 0,02 · 20 + 0,005 · 400 = <b>3,4</b>. De processor is 2,6 keer sneller.</p>
      <p>Met twee niveaus kan elk zijn eigen doel krijgen. L1 wordt bij elke toegang gebruikt en moet vooral een lage <b>hit time</b> hebben, dus is ze klein en eenvoudig. L2 wordt enkel na een miss gebruikt en moet vooral een lage <b>miss rate</b> hebben, dus is ze veel groter, vaak met grotere blocks en meer ways. Moderne processors hebben ook nog een L3. De hardware is niet de enige die misses kan vermijden.</p>`);
    check(root, 'Een programma met CPI 2 (zonder misses) heeft 1 toegang per instructie, 2 % misses en een penalty van 100. Hoeveel sneller loopt het met een perfecte cache?', [['1,5 keer', ''], ['2 keer', ''], ['4 keer', '']], 1, 'Met misses is de CPI 2 + 0,02 · 100 = 4. 4 / 2 = 2.');
  },
});

deel(6, 'software', 'Software die de cache gebruikt', {
  lead: 'Twee programma’s met evenveel bewerkingen kunnen sterk verschillen in <b>snelheid</b>, enkel door de volgorde van hun toegangen.',
  bron: 'Slides 6 · les 6.1 · boek §5.4',
  bouw(root) {
    tekst(root, `<p>Locality is niet alleen iets dat programma’s vanzelf hebben. Als programmeur kan je ze verbeteren. C bewaart een matrix rij per rij: <code>a[0][0]</code>, <code>a[0][1]</code>, … staan naast elkaar. Loop je over een rij, dan gebruik je elk block helemaal. Loop je over een kolom, dan spring je telkens een hele rij verder.</p>`);
    const N = 8, d = demo(root, 'Een matrix van 8 × 8', '<p>De cache is fully associative, met 4 blocks van 4 elementen. Rood is een miss, groen een hit.</p>'), k = add(d, '<div style="margin-bottom:12px"></div>'), v = add(d, '<div></div>');
    keuze(k, 'Volgorde', [['rij', 'Rij per rij'], ['kol', 'Kolom per kolom']], 'rij', x => {
      const V = Array.from({ length: N * N }, (_, i) => { const a = Math.floor(i / N), b = i % N; return x === 'rij' ? a * N + b : b * N + a; }), r = Cache.loop({ sets: 1, ways: 4, woorden: 4 }, V.map(e => e * 4), true), kl = []; V.forEach((e, i) => { kl[e] = r[i].raak; });
      v.innerHTML = `<div class="naast"><div>${code(x === 'rij' ? 'for (int i = 0; i < 8; i++)\n  for (int j = 0; j < 8; j++)\n    som += a[i][j];' : 'for (int j = 0; j < 8; j++)\n  for (int i = 0; i < 8; i++)\n    som += a[i][j];')}<p style="margin-top:12px"><b>${Cache.missen(r)} misses</b> op 64 toegangen.</p></div><div class="matrix" style="--n:8">${kl.map(q => `<i class="${q ? 'raak' : 'mis'}"></i>`).join('')}</div></div>`;
    });
    tekst(root, `<p>Bij kolom per kolom raakt elke kolom 8 verschillende blocks, en de cache heeft er maar 4. Tegen dat je aan de volgende kolom begint, is het block dat je opnieuw nodig hebt al verdrongen.</p>
      <h2>Blocking</h2>
      <p>Bij het vermenigvuldigen van matrices heb je rijen van A én kolommen van B nodig, dus één van de twee ligt altijd slecht. De gewone versie ziet er zo uit; de matrices staan hier kolom per kolom in één lange array:</p>
      ${code('for (int i = 0; i < n; ++i)\n  for (int j = 0; j < n; ++j) {\n    double cij = C[i+j*n];\n    for (int k = 0; k < n; k++)\n      cij += A[i+k*n] * B[k+j*n];\n    C[i+j*n] = cij;\n  }')}
      <p>Voor elke <code>i</code> loopt ze de hele matrix B door. Past B niet in de cache, dan is elk element al verdrongen tegen dat het weer nodig is. Een <b>blocked algorithm</b> verdeelt de matrices daarom in kleine vierkante stukken. De drie stukken die je tegelijk gebruikt, passen samen in de cache. Het algoritme werkt een stuk volledig af voor het aan het volgende begint. De drie binnenste lussen verhuizen naar <code>do_block</code>, die enkel over zo’n stuk loopt:</p>
      ${code('for (sj = 0; sj < n; sj += BLOCK)\n  for (si = 0; si < n; si += BLOCK)\n    for (sk = 0; sk < n; sk += BLOCK)\n      do_block(n, si, sj, sk, A, B, C);   // de 3 lussen, op een stuk')}
      <p>Het aantal vermenigvuldigingen blijft gelijk. Alleen de volgorde verandert, en daarmee de locality.</p>`);
    const n = 16, T = [[], []], raak = (l, i, j, q) => l.push((q + i + j * n) * 8), doe = (l, B) => { for (let sj = 0; sj < n; sj += B) for (let si = 0; si < n; si += B) for (let sk = 0; sk < n; sk += B) for (let i = si; i < si + B; i++) for (let j = sj; j < sj + B; j++) { raak(l, i, j, 512); for (let p = sk; p < sk + B; p++) { raak(l, i, p, 0); raak(l, p, j, 256); } raak(l, i, j, 512); } };
    doe(T[0], n); doe(T[1], 4); const M = T.map(l => [l.length, Cache.missen(Cache.loop({ sets: 1, ways: 16, woorden: 8 }, l, true))]);
    add(root, `<section class="vak"><h2>Nagerekend voor matrices van 16 × 16</h2>${tabel(['Versie', 'Toegangen', 'Misses', 'Miss rate'], [['Gewoon', ...M[0]], ['Blocked, stukken van 4 × 4', ...M[1]]].map(([a, b, c]) => [a, duizend(`${b}`), duizend(`${c}`), `${komma(c / b * 100, 1)} %`]))}<p class="zacht" style="margin-top:8px">Gesimuleerd op deze pagina met een fully associative cache van 16 blocks van 4 doubles en LRU.</p></section>`);
    tekst(root, `<p>Op echte computers levert blocking een factor 2 tot meer dan 10 op, afhankelijk van de machine en de grootte van de matrices.</p>
      <h2>Ook bij sorteren</h2>
      <p>Radix sort voert voor grote arrays minder instructies uit dan quicksort, zoals je uit een analyse van de complexiteit verwacht. Op een echte processor is radix sort toch niet sneller, want het heeft veel meer cache misses, en die wegen zwaarder dan de uitgespaarde instructies. Instructies tellen volstaat dus niet om algoritmes te vergelijken. Na al deze technieken is het tijd om elk niveau van de hiërarchie op dezelfde manier te beschrijven.</p>`);
    check(root, 'Wat maakt een blocked algorithm sneller?', [['Het doet minder vermenigvuldigingen', 'Het aantal bewerkingen blijft gelijk.'], ['Het gebruikt data opnieuw voor ze uit de cache verdwijnt', ''], ['Het maakt de cache groter', 'De cache is hardware en verandert niet.']], 1, 'Dat is betere temporal locality.');
  },
});

deel(6, 'framework', 'Vier vragen en drie soorten misses', {
  lead: 'Elk niveau van de hiërarchie kan je beschrijven met dezelfde <b>vier vragen</b>.',
  bron: 'Slides 6 · les 6.1 · boek §5.8',
  bouw(root) {
    tekst(root, `<p>Een snel geheugen dat de plaats inneemt van een groter en trager geheugen kom je op veel plaatsen tegen. De registers zijn zo’n niveau, alleen beheert niet de hardware maar de compiler wat erin staat. Je browser bewaart pagina’s die je vaak bezoekt op je eigen computer. En bij <b>virtual memory</b> is het hoofdgeheugen een cache voor de schijf, met blocks die <b>pages</b> heten; dat komt terug in Besturingssystemen. Voor de niveaus in de hardware en bij virtual memory helpen vier vragen om de keuzes te ordenen. Ze dekken niet alles, maar je kent de antwoorden al.</p>
      ${tabel(['Vraag', 'Mogelijke antwoorden'], [['<b>1. Waar mag een block staan?</b>', 'op één plaats (direct-mapped), in één set (set-associative) of overal (fully associative)'], ['<b>2. Hoe vind je een block?</b>', 'via de index (1 vergelijking), via de index en dan zoeken in de set (één per way), overal zoeken (één per block), of een aparte opzoektabel'], ['<b>3. Welk block vervang je?</b>', 'random of LRU; bij direct-mapped is er geen keuze'], ['<b>4. Wat gebeurt er bij schrijven?</b>', 'write-through of write-back']])}
      <p>De opzoektabel uit vraag 2 is wat virtual memory doet. Een miss is daar zo duur dat volledige vrijheid loont, en zoeken in miljoenen plaatsen kan niet.</p>
      <h2>Drie soorten misses</h2>
      <p>Niet elke miss heeft dezelfde oorzaak, en dus helpt niet elke maatregel. Men onderscheidt de <b>drie C’s</b>. De allereerste toegang tot een block mist altijd: een <b>compulsory</b> of <b>cold-start miss</b>. Daar doe je weinig aan, al haal je met grotere blocks meer tegelijk binnen. Een <b>capacity miss</b> ontstaat doordat het programma meer blocks nodig heeft dan de cache kan bevatten. Dan helpt enkel een grotere cache, of software met een kleinere werkverzameling. Een <b>conflict miss</b> ontstaat doordat te veel blocks in dezelfde set willen, terwijl er elders plaats is; daar helpt meer associativity tegen.</p>
      <p>Zo bepaal je de soort. Is het de eerste toegang tot het block, dan is de miss compulsory. Zou een even grote fully associative cache ook missen, dan is het capacity. Anders is het conflict.</p>
      <p>In de metingen van het boek zijn compulsory misses verwaarloosbaar. Capacity misses dalen gestaag met een grotere cache, en het meeste conflict misses verdwijnen al bij de stap van 1 naar 2 ways. Elke verbetering heeft wel een keerzijde:</p>
      ${tabel(['Verandering', 'Goed voor de miss rate', 'Mogelijk nadeel'], [['Grotere cache', 'minder capacity misses', 'hogere hit time'], ['Meer associativity', 'minder conflict misses', 'hogere hit time'], ['Grotere blocks', 'meer spatial locality', 'hogere miss penalty; bij zeer grote blocks zelfs meer misses']])}`);
    quiz(root, 'Welke soort miss?', [
      { v: 'Een direct-mapped cache met 4 blocks leest 0, 4, 0. De derde toegang is een …', juist: 2, uitleg: 'Fully associative zouden 0 en 4 naast elkaar passen.', opties: [['compulsory miss'], ['capacity miss'], ['conflict miss']] },
      { v: 'Een fully associative cache (LRU) met 4 blocks leest 0, 1, 2, 3, 4, 0. De laatste toegang is een …', juist: 1, uitleg: 'Er zijn 5 blocks nodig en er is plaats voor 4.', opties: [['compulsory miss'], ['capacity miss'], ['conflict miss']] },
    ]);
  },
});
