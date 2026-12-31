/* Module 6 · geheugenhiërarchie en caches */
deel(6, 'locality', 'Een geheugen dat groot én snel lijkt', {
  lead: 'Het liefst had je één geheugen dat zowel groot als snel is. Zo’n geheugen is onbetaalbaar, maar je kan het wel nabootsen met een klein en een groot geheugen samen.',
  bron: 'Opname 06 Les 1, 2:06–9:37 en 16:34–19:53 · slides 6, p. 3–4 en 9–10 · boek §5.1–5.2',
  bouw(root) {
    tekst(root, `<p>Er bestaan verschillende manieren om een bit te bewaren, en de snelle zijn de dure. Dit zijn de vier belangrijkste, met prijzen van 2020.</p>
      ${tabel(['Technologie', 'Eén toegang', 'Prijs per GiB'], [['<b>SRAM</b>', '0,5–2,5 ns', '$500–1000'], ['<b>DRAM</b>', '50–70 ns', '$3–6'], ['<b>Flash</b>', '5–50 µs', '$0,06–0,12'], ['<b>Magnetische schijf</b>', '5–20 ms', '$0,01–0,02']])}
      <p>Een GiB is ongeveer een miljard bytes. Een microseconde (µs) is duizend nanoseconden, en een milliseconde (ms) een miljoen. Een schijf is dus miljoenen keren trager dan SRAM.</p>
      <p>SRAM (static RAM) bewaart elke bit in een klein circuit, zoals de flip-flops uit module 4. DRAM (dynamic RAM) bewaart een bit als een kleine elektrische lading. Het hoofdgeheugen van je computer is DRAM. Flash zit in een SSD, en een magnetische schijf is een klassieke harde schijf.</p>
      <p>Die afweging verdwijnt niet. Was één techniek zowel sneller als goedkoper dan een andere, dan zou niemand die andere nog gebruiken. Wat overblijft, is dus altijd ofwel snel en duur, ofwel traag en goedkoop.</p>
      <h2>De processor wacht</h2>
      <p>In module 5 namen we aan dat een geheugen binnen één cyclus antwoordt. Bij een cyclus van 0,5 ns duurt één toegang tot DRAM in werkelijkheid ${50 / .5} cycli of meer. Een snelle processor heeft dan weinig zin, want hij staat meestal te wachten.</p>
      <p>Toch is er een uitweg. Een processor gebruikt zijn geheugen namelijk niet willekeurig.</p>
      <h2>Wat een lus met het geheugen doet</h2>
      <p>Deze lus telt de elementen van een array op. In a0 staat het adres van het volgende element, en in a2 het adres net voorbij het laatste. Links staat het adres van elke instructie.</p>
      ${code(LUS.instr.map((t, i) => `${LUS.code + 4 * i}  ${i ? '    ' : 'lus:'} ${t}`).join('\n'))}
      <p>De array begint op adres ${LUS.data}. De figuur toont elk adres dat de processor aanspreekt, van links naar rechts in de tijd. Blauw is een instructie ophalen, grijs is een element lezen.</p>
      ${toegangfiguur()}
      <p>Je ziet twee soorten regelmaat. De instructies komen elke ronde van dezelfde vier adressen. Loopt de lus duizend keer, dan wordt adres ${LUS.code} duizend keer gelezen. Een adres dat net gebruikt is, wordt dus waarschijnlijk snel opnieuw gebruikt. Dat heet <b>temporal locality</b>, naar de tijd.</p>
      <p>De data komt nooit twee keer van hetzelfde adres, maar wel telkens van het volgende. Een adres in de buurt van een gebruikt adres komt dus waarschijnlijk ook snel aan de beurt. Dat heet <b>spatial locality</b>, naar de ruimte. Ook instructies hebben ze, want na ${LUS.code} volgt meestal ${LUS.code + 4}.</p>
      <p>Een programma werkt dus even in een klein stukje van zijn geheugen, en verhuist dan naar een ander stukje. Het is zoals studeren in een bibliotheek. De paar boeken die je nu nodig hebt, leg je op je bureau. Je loopt niet voor elke zin terug naar het rek.</p>`);
    kern(root, ['Een geheugen is <b>snel en duur</b> (SRAM) of <b>traag en goedkoop</b> (DRAM, flash, schijf).', '<b>Temporal locality</b>: een adres dat net gebruikt is, komt waarschijnlijk snel terug.', '<b>Spatial locality</b>: adressen in de buurt komen waarschijnlijk ook snel.', 'Een lus over een array heeft beide.']);
  },
});

deel(6, 'hierarchie', 'Een cache ertussen', {
  lead: 'Een klein geheugen kan snel zijn, een groot geheugen is traag. Combineer je de twee, dan lijkt het voor een programma alsof ook het grote geheugen snel is.',
  bron: 'Opname 06 Les 1, 9:37–16:34 · slides 6, p. 5–7 · boek §5.1',
  bouw(root) {
    tekst(root, `<p>Je zet het kleine geheugen tussen de processor en het grote. Het bewaart een kopie van wat het programma nu gebruikt. Zo’n tussengeheugen heet een <b>cache</b>.</p>
      <p>In de figuur is elk vakje een stukje geheugen. De blauwe stukjes zijn nu in gebruik, en daarvan zit een kopie in de cache.</p>
      ${cachefiguur()}
      <p>De processor vraagt alles eerst aan de cache. Zit het erin, dan heeft hij het meteen. Zit het er niet in, dan komt het uit het hoofdgeheugen en gaat er een kopie in de cache. Zit bijna alles erin, dan lijkt heel het geheugen snel.</p>
      <h2>De woorden die erbij horen</h2>
      <p>De kleinste hoeveelheid die je kopieert, heet een <b>block</b> of <b>cache line</b>. Vindt de processor wat hij zoekt in de cache, dan is dat een <b>hit</b>. Anders is het een <b>miss</b>.</p>
      <p>Stel dat van 1000 toegangen er 950 een hit zijn. De <b>hit rate</b> is dan 95%, en de <b>miss rate</b> is de rest, 5%.</p>
      <p>Ook de tijden hebben een naam. De <b>hit time</b> is hoe lang een hit duurt. Daarin zit ook het nakijken of het wel een hit is. De <b>miss penalty</b> is de extra tijd van een miss, om het block op te halen en in de cache te zetten.</p>
      <h2>Meer dan twee niveaus</h2>
      <p>Hetzelfde idee kan je herhalen. Zo krijg je een <b>memory hierarchy</b>, een reeks geheugens die telkens groter en trager worden.</p>
      ${niveaufiguur()}
      <p>Elk niveau bevat meestal een deel van het niveau eronder. Data wordt altijd gekopieerd tussen twee buren. Daarom volstaat het om te begrijpen hoe twee niveaus samenwerken. Wij nemen de cache en het hoofdgeheugen.</p>`);
    kern(root, ['Een <b>cache</b> is een klein, snel geheugen met kopieën uit een groter, trager geheugen.', 'Een <b>block</b> (cache line) is de kleinste hoeveelheid die gekopieerd wordt.', '<b>Hit</b>: gevonden in de cache. <b>Miss</b>: niet gevonden. De <b>miss rate</b> is 1 − de <b>hit rate</b>.', 'De <b>hit time</b> is de tijd van een hit. De <b>miss penalty</b> is de extra tijd van een miss.', 'Een <b>memory hierarchy</b> herhaalt dit idee over meerdere niveaus.']);
  },
});

deel(6, 'directmapped', 'Direct-mapped cache', {
  lead: 'Vraagt de processor een word, dan moet de cache meteen weten of ze het heeft. De eenvoudigste oplossing is dat elk word maar op één plaats in de cache mag staan.',
  bron: 'Opname 06 Les 1, 19:53–35:45 · slides 6, p. 12–14 · boek §5.3',
  bouw(root) {
    const r = Cache.loop({ sets: 8, ways: 1, woorden: 1, perWoord: true }, [22, 26, 22, 26, 16, 3, 16, 18, 16]), w = s => `${bin6(s.tag, 2)} ${bin6(s.index, 3)}`;
    tekst(root, `<p>De cache moet dan enkel op die plaats kijken. Overal zoeken zou te lang duren, en dan is de winst weg.</p>
      <p>We nemen een kleine cache met 8 plaatsen, en in elke plaats past één word. Een block is hier dus gewoon één word. Het geheugen telt 32 words, met nummers 0 tot 31. Schrijf die nummers in rijen van 8, en de kolom is de plaats in de cache.</p>
      ${plaatsfiguur()}
      <p>Word 22 staat in kolom 6 en hoort dus op plaats 6. Je vindt die plaats met de rest van een deling, want 22 = 2 × 8 + 6. In Python is dat <code>22 % 8</code>, en in de cursus schrijft men 22 mod 8. Een cache die zo werkt, heet <b>direct-mapped</b>.</p>
      <p class="formule">plaats = nummer mod aantal plaatsen</p>
      <p>De hardware hoeft niet te delen. In het binair is 22 gelijk aan 10110. De laatste drie bits, 110, zijn 6. Die bits heten de <b>index</b>.</p>
      <h2>Welk word staat er?</h2>
      <p>Op plaats 6 kan ook word 6, 14 of 30 staan. Vindt de processor daar een waarde, dan weet hij niet van welk word ze is. De cache onthoudt daarom ook de rij. Dat zijn de overige bits van het nummer. Bij 22 zijn dat de bits 10, dus rij 2 als je vanaf 0 telt. Die bits heten de <b>tag</b>. De index zelf moet ze niet bewaren, want die volgt uit de plaats.</p>
      <p>Er is nog een probleem. Na het opstarten staan er willekeurige bits in de cache. Elke plaats heeft daarom een <b>valid bit</b>, die zegt of de inhoud iets betekent. Eerst zijn die allemaal 0.</p>
      <p>Een toegang is dus een hit als de valid bit 1 is én de tag klopt.</p>
      <h2>Negen toegangen</h2>
      <p>De processor leest negen words, en de cache is eerst leeg. De spatie in het binaire nummer staat tussen de tag en de index. De derde kolom zegt wat er vóór de toegang op die plaats stond.</p>
      ${tabel(['Word', 'Binair', 'Daar stond', ''], r.map((s, i) => { const v = i ? r[i - 1].na[s.index][0] : null; return [s.adres, `<code>${w(s)}</code>`, v ? `tag ${bin6(v.tag, 2)}` : 'niets', uitkomst(s)]; }), { cls: 'waarheid smal' })}
      <p>De eerste twee zijn een miss, want hun plaats is nog leeg. Daarna komen dezelfde words terug, en dat zijn hits. Dat is temporal locality.</p>
      <p>Kijk naar word 18. Zijn plaats, 010, is niet leeg. Er staat tag 11, en word 18 heeft tag 10. Het is dus een miss. Word 26 stond daar en moet plaatsmaken. Dat heet een <b>eviction</b>. Op het einde bevat de cache dit:</p>
      ${tabel(['Index', 'V', 'Tag', 'Data'], r.at(-1).na.map(([x], i) => [`<code>${bin6(i, 3)}</code>`, x ? 1 : 0, x ? bin6(x.tag, 2) : '', x ? `word ${x.blok}` : '']), { cls: 'waarheid smal' })}
      <h2>Het zwakke punt</h2>
      <p>Word 18 gooide word 26 eruit, terwijl er nog vier plaatsen leeg waren. Gebruikt een programma die twee om de beurt, dan is elke toegang een miss. Verderop lossen we dat op.</p>`);
    kern(root, ['<b>Direct-mapped</b>: elk block heeft precies één plaats, zijn nummer mod het aantal plaatsen.', 'De <b>index</b> kiest de plaats. De <b>tag</b> zegt welk block er staat. De <b>valid bit</b> zegt of de inhoud telt.', 'Een <b>hit</b>: de valid bit is 1 en de tag klopt.', 'Een <b>eviction</b>: een block moet weg om plaats te maken voor een ander.']);
  },
});

deel(6, 'adres', 'Een adres opsplitsen', {
  lead: 'Een echt adres telt 32 bits, en de cache verdeelt die in stukken. Het ene stuk zegt waar ze moet kijken, het andere of het juiste word daar staat.',
  bron: 'Opname 06 Les 1, 35:45–39:22 · slides 6, p. 15 · boek §5.3',
  bouw(root) {
    const b = Cache.bits({ blokken: 1024, woorden: 1 }), A = 8244, s = A.toString(2).padStart(32, '0');
    tekst(root, `<p>Hoe groot elk stuk is, hangt af van de grootte van de cache. Neem er een met 1024 plaatsen van één word. We lezen adres ${getal(A)}.</p>
      ${adresfiguur([['tag', b.tag, '', s.slice(0, 20)], ['index', b.n, 'blauw', s.slice(20, 30)], ['offset', b.off, '', s.slice(30)]], `Adres ${A}: 20 bits tag, 10 bits index en 2 bits offset.`)}
      <p>Begin rechts. Een adres telt bytes, en een word heeft er 4. De laatste 2 bits zeggen welke byte van het word je bedoelt. Dat is de <b>offset</b>, en om te zoeken heeft de cache die niet nodig.</p>
      <p>De volgende bits zijn de index. Om uit 1024 plaatsen te kiezen heb je 10 bits nodig, want 2<sup>10</sup> = 1024. Hier staat er ${parseInt(s.slice(20, 30), 2)}. De ${b.tag} bits die overblijven, zijn de tag. Die is hier ${parseInt(s.slice(0, 20), 2)}.</p>
      <h2>Lezen in hardware</h2>
      <p>De cache is een tabel met 1024 rijen. In elke rij staan een valid bit, een tag en een word. De figuur toont vier van die rijen.</p>
      ${leesfiguur()}
      <p>De index kiest één rij. Het vakje met = vergelijkt de tag uit die rij met de tag van het adres. De AND-poort geeft 1 als ze gelijk zijn en de valid bit ook 1 is. Dat is het signaal <code>hit</code>.</p>
      <p>De data komt altijd naar buiten, ook als ze niet klopt. De processor gebruikt ze enkel als <code>hit</code> 1 is. In SystemVerilog zijn dat drie toekenningen:</p>
      ${code('assign data = d[a[11:2]];\nassign tag  = t[a[11:2]];\nassign hit  = v[a[11:2]]\n              && (tag == a[31:12]);')}
      <p>Hier zijn <code>v</code>, <code>t</code> en <code>d</code> de drie kolommen van de tabel, en <code>a</code> is het adres. Bits 11 tot 2 zijn de index, en bits 31 tot 12 de tag. Wat er bij een miss gebeurt, zit er niet in. De cursus werkt die hardware niet uit.</p>
      <h2>Hoe groot is de cache echt?</h2>
      <p>Men noemt dit een cache van 4 KiB, want er past 1024 × 4 bytes data in. De tags en valid bits telt men niet mee, maar ze nemen wel plaats in. Per rij zijn dat 32 + ${b.tag} + 1 = ${b.perBlok} bits.</p>
      <p class="formule">1024 × ${b.perBlok} = ${getal(b.tot)} bits</p>
      <p>De data alleen is ${getal(1024 * 32)} bits. Er is dus ${komma((b.tot / 32768 - 1) * 100, 0)}% extra nodig. Met grotere blocks wordt dat veel minder.</p>`);
    kern(root, ['Een adres bestaat uit <b>tag</b>, <b>index</b> en <b>offset</b>, van links naar rechts.', 'De offset kiest een byte in het block, de index een plaats, en de tag is wat overblijft.', 'Een direct-mapped cache lezen vraagt één vergelijking en één AND-poort.', 'De grootte van een cache is haar hoeveelheid <b>data</b>. Tags en valid bits komen erbij.']);
  },
});

deel(6, 'blokken', 'Grotere blocks', {
  lead: 'Een programma dat een array overloopt, leest words die vlak na elkaar in het geheugen staan. Brengt de cache bij een miss meteen de buren mee, dan zijn de volgende toegangen hits.',
  bron: 'Opname 06 Les 1, 39:22–42:21 · slides 6, p. 16 · boek §5.3',
  bouw(root) {
    const b = Cache.bits({ blokken: 64, woorden: 4 }), A = 1200, s = A.toString(2).padStart(32, '0'), blok = A / 16, maten = [1, 2, 4, 8, 16];
    const T = Array.from({ length: 16 }, (_, i) => [i * 4, (68 + i) * 4]).flat(), twee = maten.map(w => Cache.missen(Cache.loop({ sets: 16 / w, ways: 1, woorden: w }, T, true)));
    tekst(root, `<p>Tot nu was een block één word, en dan helpt enkel temporal locality. Met blocks van meerdere words gebruik je ook spatial locality.</p>
      <p>Hier leest een programma 16 words na elkaar uit een lege cache. In de cache passen telkens 16 words, en enkel de grootte van de blocks verschilt. Blauw is een hit, en × is een miss.</p>
      ${blockfiguur()}
      <p>Met blocks van 4 words haalt de eerste miss ook words 1, 2 en 3 binnen. De volgende drie toegangen zijn dan hits. In echte caches is een block vaak 16 tot 64 bytes groot.</p>
      <h2>Het adres verandert mee</h2>
      <p>De offset moet nu een byte kiezen in een heel block. Neem 64 plaatsen met blocks van 16 bytes, en adres ${A}.</p>
      ${adresfiguur([['tag', b.tag, '', s.slice(0, 22)], ['index', b.n, 'blauw', s.slice(22, 28)], ['offset', b.off, '', s.slice(28)]], `Adres ${A}: ${b.tag} bits tag, ${b.n} bits index en ${b.off} bits offset.`)}
      <p>Met 16 bytes per block telt de offset 4 bits, want 2<sup>4</sup> = 16. Met 64 plaatsen telt de index 6 bits. Er blijven 32 − 6 − 4 = ${b.tag} bits over voor de tag.</p>
      <p>Je kan het ook uitrekenen zonder bits. Deel het adres eerst door de grootte van een block. Doe daarna hetzelfde als bij de kleine cache.</p>
      ${tabel(['Wat', 'Berekening', ''], [['blocknummer', `${A} / 16`, blok], ['index', `${blok} mod 64`, blok % 64], ['tag', `${blok} / 64, naar beneden`, Math.floor(blok / 64)]])}
      <p>De bits zeggen hetzelfde. De index is <code>${s.slice(22, 28)}</code>, en dat is ${blok % 64}.</p>
      <h2>Te groot is ook niet goed</h2>
      <p>De cache blijft even groot, dus met grotere blocks zijn er minder plaatsen. Stel dat een programma twee arrays optelt. Het leest om de beurt een element uit de ene en uit de andere. Beide arrays tellen 16 words, en de tweede begint bij word 68. De cache is weer 16 words groot.</p>
      ${tabel(['Words per block', ...maten], [['Plaatsen', ...maten.map(w => 16 / w)], ['Misses op 32', ...twee]], { cls: 'waarheid smal' })}
      <p>Eerst daalt het aantal misses. Bij blocks van 4 words mist enkel de eerste toegang tot elk block, en de 32 words vullen samen 8 blocks.</p>
      <p>Bij 8 words zijn er nog maar twee plaatsen, 0 en 1. Words 0 tot 7 van de eerste array vormen block 0, en dat hoort op plaats 0. De tweede array begint bij word 68, en dat zit in block 68 / 8 = 8, naar beneden afgerond. Ook dat hoort op plaats 0, want 8 mod 2 = 0. Het programma leest om de beurt uit beide blocks, en ze gooien elkaar er telkens uit. Dat stopt als de tweede array aan haar volgende block begint, maar verderop gebeurt het opnieuw.</p>
      <p>Bij 16 is de hele cache één block. Elke toegang gooit dan het block van de andere array eruit.</p>
      <p>Er is nog een nadeel. Een groter block ophalen duurt langer, dus stijgt de miss penalty. De beste grootte hangt af van de cache. Hoe groter ze is, hoe groter haar blocks mogen zijn.</p>`);
    kern(root, ['Met blocks van meerdere words gebruikt een cache <b>spatial locality</b>.', 'Blocknummer = adres / bytes per block. Index = blocknummer mod aantal plaatsen.', 'De offset telt log<sub>2</sub>(bytes per block) bits. Bij 16 bytes zijn dat er 4, want 2<sup>4</sup> = 16.', 'Te grote blocks verdringen elkaar en maken de <b>miss penalty</b> groter.']);
  },
});

deel(6, 'schrijven', 'Misses en writes', {
  lead: 'Bij een hit krijgt de processor zijn data meteen. Hier bekijken we wat er bij een miss gebeurt, en wat er verandert als de processor schrijft in plaats van leest.',
  bron: 'Opname 06 Les 1, 42:21–46:12 · slides 6, p. 17–18 en 36 · boek §5.3',
  bouw(root) {
    tekst(root, `<p>Bij een miss wacht de processor. De cache doet ondertussen drie dingen:</p>
      <ol><li>Ze stuurt het adres naar het hoofdgeheugen.</li><li>Ze wacht op het antwoord, al snel honderden cycli.</li><li>Ze zet het block op zijn plaats, met zijn tag, en zet de valid bit op 1.</li></ol>
      <p>Daarna gebeurt de toegang opnieuw, en nu is het een hit. Onze pipeline staat al die tijd stil. Dat is een stall zoals bij een <a href="#m5-loaduse">load-use hazard</a>, maar veel langer. Een processor met out-of-order execution voert intussen andere instructies uit. Dat is een belangrijke reden om er zo een te bouwen.</p>
      <h2>Schrijven</h2>
      <p>Een store schrijft in de cache. Maar in het hoofdgeheugen staat dan nog de oude waarde. De twee zijn <b>inconsistent</b>, want ze hebben een andere waarde voor hetzelfde adres. Er zijn twee manieren om daarmee om te gaan.</p>
      <ul><li><b>Write-through</b>: elke store schrijft meteen ook naar het hoofdgeheugen.</li><li><b>Write-back</b>: een store schrijft enkel in de cache. Het hoofdgeheugen krijgt de waarde pas als het block uit de cache moet.</li></ul>
      <p>Neem een lus die een teller in het geheugen verhoogt van 0 tot 1000. De teller blijft al die tijd in de cache. De twee laatste kolommen tonen wat er in het hoofdgeheugen staat.</p>
      ${tabel(['Na', 'Cache', 'Write-through', 'Write-back'], [['het begin', 0, 0, 0], ['store 1', 1, 1, 0], ['store 2', 2, 2, 0], ['store 1000', 1000, 1000, 0], ['de eviction', '–', 1000, 1000]], { cls: 'waarheid smal' })}
      <p>Beide eindigen met 1000. Met write-through schreef je daarvoor 1000 keer naar het trage geheugen, met write-back maar één keer.</p>
      <h2>De prijs van write-through</h2>
      <p>Stel dat 1 op 10 instructies een store is, en dat schrijven naar het hoofdgeheugen 100 cycli kost. Een processor met CPI 1 krijgt er dan per instructie gemiddeld 10 cycli bij.</p>
      <p class="formule">CPI = 1 + 0,10 × 100 = ${1 + .1 * 100}</p>
      <p>Daarom komt er een <b>write buffer</b> bij, een kleine wachtrij. De processor legt de waarde erin en werkt verder. Is de rij vol, dan moet hij toch wachten. Schrijft een programma voortdurend sneller dan het geheugen kan volgen, dan helpt geen enkele buffer.</p>
      <h2>Welke is beter?</h2>
      <p>Write-through is eenvoudiger. Bij een miss mag je het oude block gewoon weggooien, want het hoofdgeheugen heeft alles al. Write-back spaart writes uit, maar moet een gewijzigd block eerst terugschrijven.</p>
      <p>Een computer heeft vandaag meerdere processoren, die samen één hoofdgeheugen gebruiken. Heeft elk een eigen cache, dan kan de ene nog een oude waarde zien terwijl de andere al een nieuwe schreef. Dat oplossen is een vak apart.</p>
      ${extra(`<h2>Moet dit block terug?</h2>
      <p>Bij write-back moet de cache weten of een block gewijzigd is. Anders zou ze elk block moeten terugschrijven, ook als er enkel uit gelezen werd. Daarvoor krijgt elke plaats een extra bit, de <b>dirty bit</b>. Een store zet hem op 1. Komt er een nieuw block op die plaats, dan wordt hij weer 0.</p>
      <p>Neem de <a href="#m6-directmapped">direct-mapped cache met 8 plaatsen</a>. Words 22 en 14 horen allebei op plaats 6, dus ze gooien elkaar eruit. In het hoofdgeheugen is word 22 eerst 5 en word 14 is 3. De tabel toont plaats 6 na elke toegang, en rechts word 22 in het hoofdgeheugen.</p>
      ${tabel(['Toegang', '', 'Dirty', 'Tag', 'Data', 'Word 22'], terugschrijven().map(s => [s.t, s.raak ? '<b class="ja">hit</b>' : 'miss', s.dirty, s.tag, s.data, s.terug ? `<span class="nieuw">${s.geheugen}</span>` : s.geheugen]), { cls: 'waarheid smal' })}
      <p>Na de store staat er 9 in de cache, maar nog 5 in het hoofdgeheugen. Dat is niet erg zolang word 22 in de cache zit, want de processor kijkt eerst daar. De dirty bit onthoudt dat er nog iets te doen is.</p>
      <p>Bij de derde toegang moet word 22 plaatsmaken voor word 14. De dirty bit is 1, dus schrijft de cache eerst de 9 terug. Pas daarna haalt ze word 14 op. Deed ze het omgekeerd, dan was de 9 voorgoed weg.</p>
      ${terugfiguur()}
      <p>Bij de vierde toegang moet word 14 weg. Zijn dirty bit is 0, dus het hoofdgeheugen heeft al dezelfde waarde. De cache overschrijft het zonder iets terug te schrijven. Word 22 komt terug binnen met de juiste waarde, 9.</p>
      <p>Een miss kan bij write-back dus twee keer naar het hoofdgeheugen gaan, één keer om te schrijven en één keer om te lezen.</p>`)}`);
    kern(root, ['Bij een miss haalt de cache het block op, en doet de processor een <b>stall</b> van vaak honderden cycli.', '<b>Write-through</b>: elke store gaat ook naar het hoofdgeheugen. Eenvoudig, en altijd consistent.', '<b>Write-back</b>: het block gaat pas terug bij een eviction. Veel minder writes, maar ingewikkelder.', 'Een <b>write buffer</b> laat de processor verder werken terwijl er geschreven wordt.', `De <b>dirty bit</b> zegt of een block gewijzigd is. Enkel dan moet het bij een eviction terug. ${NIET}`]);
  },
});
