/* Module 6 · performance, associativity, software en overzicht */
deel(6, 'performance', 'Wat kost een miss?', {
  lead: 'Een cache die maar 2% van de keren mist, lijkt heel goed. Toch kan de processor dan nog een groot deel van de tijd op het geheugen wachten.',
  bron: 'Opname 06 Les 1, 46:12–50:24 · slides 6, p. 20–21 · boek §5.4',
  bouw(root) {
    const N = 10000, cpi = 2, haal = N * .02, dat = N * .36 * .04, stall = (haal + dat) * 100, tot = N * cpi + stall;
    tekst(root, `<p>Elke miss is namelijk heel duur. Een vuistregel telt hoeveel cycli de processor op het geheugen wacht:</p>
      <p class="formule">wachtcycli = toegangen × miss rate × miss penalty</p>
      <p>De Engelse naam is <b>memory-stall cycles</b>. We rekenen een voorbeeld uit voor ${getal(N)} instructies.</p>
      <h2>Een voorbeeld</h2>
      <p>De processor heeft twee caches, een voor instructies en een voor data. Zonder misses is zijn CPI 2. De instruction cache mist 2% van de keren en de data cache 4%. Een miss kost 100 cycli, en 36% van de instructies is een load of store.</p>
      <p>Elke instructie moet opgehaald worden, dus dat zijn ${getal(N)} toegangen. Daarnaast zijn er ${getal(N * .36)} toegangen tot data.</p>
      ${tabel(['', 'Toegangen', 'Misses', 'Cycli'], [['Uitvoeren', '', '', getal(N * cpi)], ['Instructies ophalen', getal(N), getal(haal), getal(haal * 100)], ['Data', getal(N * .36), getal(dat), getal(dat * 100)], ['<b>Samen</b>', '', getal(haal + dat), `<b>${getal(tot)}</b>`]])}
      <p>Bij het ophalen zijn er ${getal(N)} × 0,02 = ${getal(haal)} misses, en die kosten elk 100 cycli. Bij de data zijn het er ${getal(N * .36)} × 0,04 = ${getal(dat)}. De eerste rij is het werk zelf, met 2 cycli per instructie.</p>
      <p>De echte CPI is dus ${getal(tot)} / ${getal(N)} = ${komma(tot / N)}. Met een cache die nooit mist, zou hetzelfde programma ${komma(tot / N / cpi)} keer zo snel zijn. Van alle tijd gaat ${Math.round(stall / tot * 100)}% naar wachten.</p>
      <p>Maak je enkel de processor sneller, dan wordt dat aandeel nog groter. Met een CPI van 1 blijven de ${getal(stall)} wachtcycli bestaan, en is wachten ${Math.round(stall / (N + stall) * 100)}% van de tijd. Dat is de wet van Amdahl uit module 1.</p>
      <h2>Wat de vuistregel niet ziet</h2>
      <p>De formule telt enkel misses. Een grotere cache mist minder, maar zoeken in een grotere tabel duurt langer. Dan stijgt de hit time, en die staat niet in de formule.</p>
      <p>Wie een cache ontwerpt, heeft bovendien veel keuzes, zoals het aantal niveaus, de grootte, de block size, write-through of write-back, en aparte caches voor instructies en data of niet. Om ontwerpen echt te vergelijken, voer je de programma’s uit die je wil versnellen. Zo’n meting met echte programma’s heet een <b>benchmark</b>.</p>
      <p>De formule toont wel waar je moet zoeken. Je kan de miss rate verlagen, of de miss penalty.</p>`);
    kern(root, ['<b>Memory-stall cycles</b> = toegangen × miss rate × miss penalty.', 'Per instructie is er één toegang om ze op te halen, en bij een load of store nog een tweede.', 'Een snellere processor met hetzelfde geheugen wacht een groter deel van de tijd.', 'De formule is een vuistregel: ze ziet de <b>hit time</b> niet.']);
  },
});

deel(6, 'associativity', 'Meer dan één plaats per block', {
  lead: 'In een direct-mapped cache kunnen words 26 en 18 elkaar blijven verdringen, terwijl de rest leeg is. Dat vermijd je door een block op meer dan één plaats toe te laten.',
  bron: 'Opname 06 Les 1, 50:24–58:21 · slides 6, p. 22–25 · boek §5.4',
  bouw(root) {
    const V = [26, 18, 26, 10, 26, 18], L = w => Cache.loop({ sets: 8 / w, ways: w, woorden: 1, perWoord: true }, V), r1 = L(1), r2 = L(2), r8 = L(8), M = Cache.missen, set = s => s.na[2].map(x => x.blok).join(' en ');
    const B = w => Cache.bits({ blokken: 1024, ways: w, woorden: 1 });
    tekst(root, `<p>Je verdeelt de cache daarvoor in groepjes, de <b>sets</b>. De index kiest een set, en daarbinnen mag het block overal staan. De plaatsen in een set heten <b>ways</b>.</p>
      <p>De figuur toont vier keer een cache met 8 plaatsen. Blauw zijn de plaatsen waar block 22 mag staan. Een block is hier weer één word.</p>
      ${setfiguur()}
      <p>Met 2 ways zijn er vier sets, en block 22 hoort in set 22 mod 4 = 2. Dat heet <b>2-way set-associative</b>. Is er maar één set, dan mag een block overal staan. Zo’n cache is <b>fully associative</b>.</p>
      <p class="formule">set = blocknummer mod aantal sets</p>
      <h2>Wie moet weg?</h2>
      <p>Is een set vol, dan moet je bij een miss kiezen welk block plaatsmaakt. Een gebruikelijke regel is <b>least recently used</b>, kortweg <b>LRU</b>. Je gooit het block weg dat het langst niet gebruikt is. Door temporal locality is dat waarschijnlijk het minst nodig.</p>
      <h2>Zes toegangen vergeleken</h2>
      <p>We lezen blocks ${V.join(', ')}. Bij 2 ways horen ze alle drie in set 2, want 26, 18 en 10 geven bij deling door 4 telkens rest 2. Met 1 way zijn er 8 sets, en ook dan horen ze op dezelfde plaats. De derde kolom toont wat daar na elke toegang in staat.</p>
      ${tabel(['Block', '1 way', 'Set 2 bij 2 ways', '2 ways', '8 ways'], V.map((v, i) => [v, uitkomst(r1[i]), set(r2[i]), uitkomst(r2[i]), uitkomst(r8[i])]).concat([['misses', M(r1), '', M(r2), M(r8)]]), { cls: 'waarheid smal' })}
      <p>Met één way is alles een miss. Met 2 ways passen 26 en 18 naast elkaar. Bij block 10 is de set vol. Block 26 is net nog gebruikt, dus moet 18 weg. Daardoor is de laatste toegang weer een miss. Met 8 ways is er plaats voor alle drie, en mist enkel de eerste keer.</p>
      <h2>De prijs</h2>
      <p>Met meer ways moet je op meer plaatsen kijken. Na elkaar zoeken is te traag, dus vergelijkt de hardware alle ways tegelijk. Zo ziet dat eruit bij 2 ways.</p>
      ${waysfiguur()}
      <p>Elk vakje ‘klopt?’ vergelijkt de tag met die van het adres en kijkt naar de valid bit. Met 4 ways heb je er vier nodig, en een mux met vier ingangen. Dat kost hardware, en het maakt de hit time iets langer.</p>
      <p>Ook de tags worden langer. Er zijn minder sets, dus minder indexbits, en wat niet in de index zit, hoort in de tag. Dit is de cache van 1024 words:</p>
      ${tabel(['Ways', 1, 2, 4, 1024], [['Sets', ...[1, 2, 4, 1024].map(w => B(w).sets)], ['Index', ...[1, 2, 4, 1024].map(w => `${B(w).n} bits`)], ['Tag', ...[1, 2, 4, 1024].map(w => `${B(w).tag} bits`)]], { cls: 'waarheid smal' })}
      <p>Ten slotte moet LRU onthouden wanneer elk block gebruikt werd. Bij 2 ways volstaat één bit per set, die zegt welke van de twee het laatst gebruikt is. De andere moet dan weg. Bij meer ways wordt dat zo ingewikkeld dat men het benadert, of gewoon een willekeurig block kiest.</p>
      <h2>Hoeveel ways zijn genoeg?</h2>
      <p>Het boek geeft metingen voor een data cache van 64 KiB met blocks van 16 words.</p>
      ${tabel(['Ways', 1, 2, 4, 8], [['Miss rate', '10,3%', '8,6%', '8,3%', '8,1%']], { cls: 'waarheid smal' })}
      <p>De stap van 1 naar 2 ways levert het meeste op. Daarna wordt de winst klein. In de praktijk zie je 8 tot hoogstens 16 ways.</p>`);
    kern(root, ['<b>Set-associative</b>: de index kiest een set, en in die set mag het block op elke <b>way</b> staan.', 'Direct-mapped heeft 1 way. <b>Fully associative</b> heeft maar één set.', '<b>LRU</b> vervangt het block dat het langst niet gebruikt is.', 'Meer ways geven een lagere miss rate, maar vragen meer vergelijkingen, langere tags en soms een langere hit time.']);
  },
});

deel(6, 'multilevel', 'Een cache achter de cache', {
  lead: 'Een miss kost honderden cycli, omdat het hoofdgeheugen zo traag is. Met een tweede cache ertussen moet de processor daar veel minder vaak op wachten.',
  bron: 'Opname 06 Les 1, 58:21–1:00:21 · slides 6, p. 26 · boek §5.4',
  bouw(root) {
    const N = 1000, a = 20, b = 5, een = N + a * 400, twee = N + a * 20 + b * 400;
    tekst(root, `<p>Die tweede cache staat tussen de eerste en het hoofdgeheugen. De eerste heet <b>L1</b> en de tweede <b>L2</b>, naar het Engelse <i>level</i>. L2 is trager dan L1, maar groter. Mis je in L1, dan is de kans groot dat L2 het block wel heeft.</p>
      <h2>Een voorbeeld</h2>
      <p>Een processor heeft een CPI van 1 als alles een hit is. Van ${N} instructies missen er ${a} in L1. Naar het hoofdgeheugen gaan kost 400 cycli.</p>
      <p>Nu komt er een L2 bij, die in 20 cycli antwoordt. Van de ${a} misses vindt ze er ${a - b}. De overige ${b} moeten toch naar het hoofdgeheugen. Boven de pijlen staat hoeveel instructies er zo ver raken.</p>
      ${niveaus([N, a, b])}
      ${tabel(['Cycli voor 1000 instructies', 'Enkel L1', 'L1 en L2'], [['Uitvoeren', getal(N), getal(N)], ['Wachten op L2', '', `${a} × 20 = ${a * 20}`], ['Wachten op DRAM', `${a} × 400 = ${getal(a * 400)}`, `${b} × 400 = ${getal(b * 400)}`], ['<b>Samen</b>', `<b>${getal(een)}</b>`, `<b>${getal(twee)}</b>`], ['CPI', komma(een / N), komma(twee / N)]])}
      <p>De processor is ${komma(een / N)} / ${komma(twee / N)} = ${komma(een / twee, 1)} keer zo snel. De ${b} instructies die ver moeten gaan, wachten eerst op L2 en dan nog op DRAM. Daarom tellen ze in beide rijen mee.</p>
      <h2>Elk een eigen taak</h2>
      <p>Met twee niveaus moet geen van beide alles goed kunnen. L1 wordt bij elke toegang gebruikt, dus telt vooral haar <b>hit time</b>. Ze is klein en eenvoudig.</p>
      <p>L2 komt enkel aan de beurt na een miss, dus mag ze trager zijn. Voor haar telt de <b>miss rate</b>, want wie ook daar mist, moet naar het trage geheugen. Ze is veel groter, met vaak grotere blocks en meer ways. Veel processoren hebben daarachter nog een L3.</p>`);
    kern(root, ['Een <b>multilevel cache</b> verlaagt de miss penalty: na een miss in L1 heeft L2 het block vaak wel.', '<b>L1</b> is klein en moet een korte hit time hebben.', '<b>L2</b> is groter en moet een lage miss rate hebben.', 'Een miss in beide niveaus kost de tijd van L2 én die van het hoofdgeheugen.']);
  },
});

deel(6, 'software', 'Code die de cache helpt', {
  lead: 'Ook als programmeur kan je voor minder misses zorgen. Twee programma’s die hetzelfde berekenen, kunnen daardoor sterk verschillen in snelheid.',
  bron: 'Opname 06 Les 1, 1:00:21–1:06:09 · slides 6, p. 27–30 · boek §5.4',
  bouw(root) {
    const n = 16, [t1, m1] = vermenigvuldig(n, n), [t2, m2] = vermenigvuldig(n, 4), pct = (a, b) => `${Math.round(a / b * 100)}%`;
    tekst(root, `<p>Locality hangt af van de volgorde waarin je programma zijn data gebruikt, en die kies je zelf. Een matrix toont dat het best.</p>
      <h2>Rij per rij of kolom per kolom</h2>
      <p>Een matrix is een tabel van getallen. In C schrijf je <code>int a[8][8]</code> voor 8 rijen van 8 getallen, en <code>a[i][j]</code> is het getal op rij i en kolom j. C bewaart zo’n matrix rij per rij. Na <code>a[0][7]</code> komt in het geheugen dus <code>a[1][0]</code>. Deze twee programma’s maken dezelfde som. Enkel de twee lussen zijn van plaats gewisseld.</p>
      ${naast('for (i = 0; i < 8; i++)\n  for (j = 0; j < 8; j++)\n    som += a[i][j];', 'for (j = 0; j < 8; j++)\n  for (i = 0; i < 8; i++)\n    som += a[i][j];', 'Rij per rij', 'Kolom per kolom')}
      <p>We volgen beide op een fully associative cache. Ze heeft plaats voor 4 blocks van 4 elementen. Blauw is een hit, en × is een miss.</p>
      ${matrixfiguur()}
      <p>Rij per rij gebruik je elk block helemaal, met telkens één miss en dan drie hits. Kolom per kolom spring je telkens naar een ander block. Eén kolom raakt er 8, en er passen er maar 4. Begin je aan de volgende kolom, dan is het block dat je nodig hebt al weg.</p>
      <h2>Matrices vermenigvuldigen</h2>
      <p>Bij C = A × B komt elk element van C uit een rij van A en een kolom van B. Je vermenigvuldigt het eerste getal van de rij met het eerste van de kolom, het tweede met het tweede, enzovoort. De som van die producten is het element van C.</p>
      <p>Je loopt dus tegelijk door een rij en door een kolom, en een van de twee ligt altijd slecht in het geheugen. In deze code staan de matrices kolom per kolom in één lange array. Het element op rij <code>i</code> en kolom <code>j</code> is dan <code>C[i+j*n]</code>.</p>
      ${code('for (i = 0; i < n; i++)\n  for (j = 0; j < n; j++) {\n    cij = C[i+j*n];\n    for (k = 0; k < n; k++)\n      cij += A[i+k*n] * B[k+j*n];\n    C[i+j*n] = cij;\n  }')}
      <p>Voor elke rij <code>i</code> van A loopt de code door heel B. Past B niet in de cache, dan is elk element alweer weg voor je het opnieuw nodig hebt.</p>
      <h2>In stukken werken</h2>
      <p>De oplossing heet een <b>blocked algorithm</b>. Je verdeelt elke matrix in kleine vierkanten en werkt ze per drie af. Hieronder draagt een stuk van A keer een stuk van B bij tot een stuk van C.</p>
      ${stukfiguur()}
      <p>De drie blauwe stukken passen samen in de cache. Je gebruikt hun elementen meermaals na elkaar, en gaat dan pas naar het volgende drietal. In code komen er drie lussen bij, die over de stukken lopen. S is de zijde van een stuk.</p>
      ${code('for (sj = 0; sj < n; sj += S)\n  for (si = 0; si < n; si += S)\n    for (sk = 0; sk < n; sk += S)\n      do_block(n, si, sj, sk, A, B, C);')}
      <p>De functie <code>do_block</code> bevat dezelfde drie lussen als daarnet. Ze lopen nu enkel van <code>si</code> tot <code>si + S</code>, van <code>sj</code> tot <code>sj + S</code> en van <code>sk</code> tot <code>sk + S</code>.</p>
      <p>Volg nu welke stukken aan de beurt komen. Elke matrix is verdeeld in 4 × 4 stukken, en elke stap is één oproep van <code>do_block</code>. Dit zijn de eerste zes.</p>
      ${stapfiguur()}
      <p>In stap 1 tot 4 verandert enkel <code>sk</code>, de binnenste lus. Het stuk van C blijft staan. In A schuif je naar rechts langs een rij, en in B naar onder langs een kolom. Dat is dezelfde regel als bij gewone getallen, een rij van A keer een kolom van B, maar dan met stukken. Na vier stappen is het eerste stuk van C klaar. In stap 5 begint <code>sk</code> opnieuw en gaat <code>si</code> verder, naar het stuk eronder.</p>
      <p>Voor matrices van ${n} × ${n} rekenden we de misses na. De cache is fully associative, met 16 blocks van 4 getallen.</p>
      ${tabel(['Versie', 'Toegangen', 'Misses', ''], [['Gewoon', getal(t1), getal(m1), pct(m1, t1)], ['Stukken van 4 × 4', getal(t2), getal(m2), pct(m2, t2)]])}
      <p>Het aantal vermenigvuldigingen is gelijk. In beide versies leest de binnenste lus 16 × 16 × 16 keer een getal uit A en een uit B, samen 8192 toegangen. De rest zijn toegangen tot C. De tweede versie leest en schrijft C vaker, want ze komt in totaal vier keer bij elk element langs. Toch mist ze veel minder.</p>
      <p>Je kan die ${getal(m2)} natellen. Een stuk telt 4 × 4 getallen en ligt in 4 blocks van de cache. Drie stukken vragen dus 12 blocks, en die passen samen in de 16. Er zijn 4 × 4 × 4 = 64 stappen. Elke stap haalt een nieuw stuk van A en van B binnen, en dat geeft 8 misses. Een stuk van C blijft vier stappen in de cache, dus elk van de 16 stukken wordt maar één keer opgehaald.</p>
      <p class="formule">64 × 8 + 16 × 4 = ${64 * 8 + 16 * 4}</p>
      <p>In de gewone versie is dat anders. B alleen al vult 64 blocks, vier keer meer dan er passen. Volgens het boek levert dit op echte computers een factor 2 tot meer dan 10 op.</p>
      <h2>Minder instructies is niet altijd sneller</h2>
      <p>Quicksort en radix sort zijn twee manieren om te sorteren. Voor grote arrays voert radix sort minder instructies uit. Toch is het op een echte processor trager, want het heeft veel meer cache misses. Instructies tellen volstaat dus niet om algoritmes te vergelijken.</p>`);
    kern(root, ['Doorloop data in de volgorde waarin ze in het geheugen staat. In C is dat <b>rij per rij</b>.', 'Een <b>blocked algorithm</b> werkt in stukken die samen in de cache passen.', 'Het aantal bewerkingen blijft gelijk. Enkel de volgorde verandert, en dus de locality.', 'Een algoritme met minder instructies kan door cache misses toch trager zijn.']);
  },
});

deel(6, 'framework', 'Vier vragen over elke cache', {
  lead: 'Er bestaan veel verschillende caches, maar ze verschillen telkens op dezelfde punten. Ken je die, dan kan je elke cache volledig beschrijven.',
  bron: 'Opname 06 Les 1, 1:13:04–1:18:44 · slides 6, p. 32–36 · boek §5.8',
  bouw(root) {
    tekst(root, `<p>Het boek doet dat met vier vragen. De antwoorden ken je al, dus dit is meteen een samenvatting.</p>
      <h2>1. Waar mag een block staan?</h2>
      <p>Op één plaats (direct-mapped), op elke way van één set (set-associative), of overal (fully associative).</p>
      <h2>2. Hoe vind je een block?</h2>
      <p>Dat hangt af van het vorige antwoord. Hoe meer plaatsen, hoe meer tags je moet vergelijken.</p>
      ${tabel(['Soort', 'Hoe zoeken?', 'Vergelijkingen'], [['Direct-mapped', 'via de index', '1'], ['Set-associative', 'index, dan in de set', '1 per way'], ['Fully associative', 'overal', '1 per block'], ['', 'aparte opzoektabel', '0']])}
      <p>De laatste rij is een andere aanpak. Een aparte tabel onthoudt waar elk block staat. Een block mag dan overal staan, en toch moet je niet zoeken.</p>
      <h2>3. Welk block moet weg?</h2>
      <p>Het block dat het langst niet gebruikt is (LRU), of een willekeurig (<b>random</b>). Random is eenvoudiger om te bouwen en doet het soms even goed. Bij direct-mapped is er geen keuze.</p>
      <h2>4. Wat gebeurt er bij een write?</h2>
      <p>Write-through of write-back. Write-through is eenvoudiger, en een miss kost er minder, want het oude block moet nooit eerst teruggeschreven worden. Bij write-back schrijft de processor zo snel als de cache kan, en spaar je writes naar het hoofdgeheugen uit.</p>
      <h2>Een cache beschrijven</h2>
      <p>Met die vier antwoorden ligt een cache vast. Neem een 2-way cache met 8 blocks van 16 bytes, die LRU en write-back gebruikt. Er zijn 8 / 2 = 4 sets.</p>
      ${tabel(['Vraag', 'Antwoord'], [['Waar?', 'in een van de 2 ways van set (blocknummer mod 4)'], ['Hoe vinden?', '2 indexbits kiezen de set, en dan vergelijk je 2 tags'], ['Welk weg?', 'het block van die set dat het langst niet gebruikt is'], ['Een write?', 'enkel in de cache, en pas bij een eviction in het hoofdgeheugen']])}
      <p>Block 13 hoort bijvoorbeeld in set 13 mod 4 = 1. Zitten daar al block 5 en block 9, en is block 5 het langst niet gebruikt, dan moet block 5 weg. Is het gewijzigd, dan wordt het eerst teruggeschreven.</p>
      <h2>Caches zijn overal</h2>
      <p>Het idee is breder dan de hardware tussen processor en geheugen. Je kan de registers zien als een cache voor het geheugen. Daar beslist de compiler wat erin zit. Je browser bewaart onderdelen van websites op je schijf, zodat je ze niet telkens moet downloaden.</p>
      <p>Bij <b>virtual memory</b> is het hoofdgeheugen zelf een cache voor de schijf. De blocks heten daar <b>pages</b>, en men zoekt met zo’n aparte tabel. Dat leer je in het vak Besturingssystemen.</p>`);
    kern(root, ['<b>Waar</b> mag een block staan: direct-mapped, set-associative of fully associative.', '<b>Hoe</b> vind je het: via de index, door te zoeken, of met een aparte tabel.', '<b>Welk</b> block moet weg: LRU of random.', '<b>Wat</b> bij een write: write-through of write-back.']);
  },
});

deel(6, 'drie', 'Drie soorten misses', {
  lead: 'Mist een cache te vaak, dan kan je ze groter maken of anders indelen. Wat het best helpt, hangt af van de oorzaak van de misses.',
  bron: 'Opname 06 Les 1, 1:18:44–1:24:30 · slides 6, p. 37 en 39 · boek §5.8',
  bouw(root) {
    const r = soorten({ sets: 4, ways: 1, woorden: 1, perWoord: true }, [0, 4, 0, 1, 2, 3, 4]);
    tekst(root, `<p>Er zijn drie oorzaken, en hun Engelse namen beginnen allemaal met een C.</p>
      <ul><li>Een <b>compulsory miss</b> of <b>cold-start miss</b> is de allereerste toegang tot een block. Het kan nog niet in de cache zitten.</li><li>Een <b>capacity miss</b> komt doordat de cache te klein is. Het programma gebruikt meer blocks dan erin passen.</li><li>Een <b>conflict miss</b> komt doordat te veel blocks in dezelfde set horen, terwijl er elders nog plaats is.</li></ul>
      <h2>Zo herken je ze</h2>
      <p>Is het de eerste toegang tot het block, dan is de miss compulsory. Zo niet, vergelijk dan met een fully associative cache die even groot is en LRU gebruikt. Mist die ook, dan is het een capacity miss. Is het daar een hit, dan is het een conflict miss.</p>
      <p>Hier leest een direct-mapped cache met 4 plaatsen zeven blocks. In de direct-mapped cache hoort elk block op plaats nummer mod 4. De derde kolom is die fully associative cache.</p>
      ${tabel(['Block', 'Direct', 'Fully', 'Soort'], r.map(s => [s.blok, uitkomst(s), uitkomst({ raak: s.vol }), s.soort]), { cls: 'waarheid smal' })}
      <p>Bij de derde toegang is block 0 net verdrongen door block 4, want ze horen allebei op plaats 0. De drie andere plaatsen waren nog leeg. Dat is een conflict. Bij de laatste toegang zijn er al vijf verschillende blocks gebruikt. Die passen nooit samen in vier plaatsen. In de fully associative cache moest block 4 net weg voor block 3, want het was het langst niet gebruikt. Ook daar is het dus een miss, en daarom noem je hem capacity.</p>
      <h2>Wat helpt?</h2>
      ${tabel(['Verandering', 'Minder', 'Nadeel'], [['Grotere cache', 'capacity misses', 'langere hit time'], ['Meer ways', 'conflict misses', 'langere hit time'], ['Grotere blocks', 'compulsory misses', 'grotere miss penalty']])}
      <p>Elke verbetering heeft dus een nadeel. Ook software kan helpen. Een blocked algorithm heeft minder blocks tegelijk nodig, en dus minder capacity misses.</p>
      <h2>Wat komt het vaakst voor?</h2>
      <p>In de metingen van het boek zijn er zo weinig compulsory misses dat je ze op de grafiek niet ziet. Een miss op een instructie van een lus gebeurt één keer, en daarna volgen duizenden hits. Het aantal capacity misses daalt naarmate de cache groter wordt. Van de conflict misses verdwijnt het grootste deel al bij de stap van 1 naar 2 ways.</p>`);
    kern(root, ['<b>Compulsory</b>: de eerste toegang tot een block.', '<b>Capacity</b>: ook een fully associative cache van dezelfde grootte mist.', '<b>Conflict</b>: enkel een miss omdat te veel blocks in dezelfde set horen.', 'Een grotere cache helpt tegen capacity, meer ways tegen conflict.']);
  },
});
