/* Module 6 · geheugenhiërarchie en caches */
const bin6 = (v, n) => n ? v.toString(2).padStart(n, '0') : '';

deel(6, 'locality', 'Locality en de hiërarchie', {
  lead: 'Snel geheugen is duur en klein, groot geheugen is traag. Door ze te <b>combineren</b> lijkt het geheugen groot én snel.',
  bron: 'Slides 6 · les 6.1 · boek §5.1–5.2',
  bouw(root) {
    tekst(root, `<p>Van een geheugen wil je twee dingen. Het moet groot zijn, want dan kan je grotere problemen aan. En het moet snel zijn, want de processor uit module 5 leest er elke cyclus uit. Die twee wensen gaan slecht samen. Er bestaan verschillende technieken om een bit te bewaren, en de snelle zijn de dure:</p>
      ${tabel(['Technologie', 'Toegangstijd', 'Prijs per GiB (2020)', 'Gebruik'], [['<b>SRAM</b>', '0,5–2,5 ns', '$500–1000', 'caches'], ['<b>DRAM</b>', '50–70 ns', '$3–6', 'hoofdgeheugen'], ['<b>Flash</b>', '5 000–50 000 ns', '$0,06–0,12', 'SSD'], ['<b>Magnetische schijf</b>', '5–20 miljoen ns', '$0,01–0,02', 'grote opslag']])}
      <p>Een SSD is opslag met flash, zonder bewegende delen. Die afweging verdwijnt niet. Was één techniek tegelijk sneller én goedkoper dan een andere, dan werd die andere gewoon niet meer gebruikt. Alle technieken zijn door de jaren sneller geworden, maar de kloof ertussen bleef. Vooral de kloof tussen processor en hoofdgeheugen is een probleem. Bij een klokcyclus van 0,5 ns duurt één toegang tot DRAM al honderd cycli of meer. Een snellere processor die de hele tijd op het geheugen wacht, heeft weinig zin.</p>
      <h2>Programma’s zijn voorspelbaar</h2>
      <p>De uitweg is dat een processor zijn geheugen niet willekeurig aanspreekt. Bekijk je de adressen die een programma na elkaar gebruikt, dan zie je twee soorten regelmaat. De instructies van een lus die duizend keer loopt, worden duizend keer van dezelfde adressen gehaald. Een adres dat net gebruikt is, wordt dus waarschijnlijk binnenkort opnieuw gebruikt. Dat is <b>temporal locality</b>. En instructies worden meestal na elkaar uitgevoerd, op adres 1000, 1004, 1008, net zoals een lus over een array het ene element na het andere leest. Is een adres gebruikt, dan volgen waarschijnlijk adressen in de buurt. Dat is <b>spatial locality</b>.</p>
      <p>Op elk moment werkt een programma dus in een klein stukje van zijn geheugen, en dat stukje verschuift maar langzaam. Het is zoals werken in een bibliotheek. Je legt de boeken die je nodig hebt op je bureau, samen met enkele die ernaast op het rek stonden. Zo loop je maar zelden terug.</p>
      <h2>De hiërarchie</h2>
      <p>Daarom zetten we tussen de processor en het grote geheugen een klein, snel geheugen dat een kopie bewaart van wat nu in gebruik is. Dat heet een <b>cache</b>. Slagen we erin daar bijna altijd het juiste in te hebben, dan lijkt het voor de processor alsof heel zijn geheugen snel is. Hetzelfde idee kan je herhalen, en zo krijg je een <b>memory hierarchy</b>:</p>
      ${keten([['Registers'], ['Cache', 'SRAM'], ['Hoofdgeheugen', 'DRAM'], ['SSD of schijf']])}
      <p>Van links naar rechts wordt elk niveau groter, trager en goedkoper per byte. Wat in een niveau zit, is meestal een deel van wat in het niveau erna staat, en data wordt enkel tussen twee buren gekopieerd. We kunnen het dus met twee niveaus bestuderen.</p>
      <p>De kleinste hoeveelheid die je kopieert, heet een <b>block</b> of <b>cache line</b>. Vindt de processor wat hij zoekt in het bovenste niveau, dan is dat een <b>hit</b>, anders een <b>miss</b>. De <b>hit rate</b> is het deel van de toegangen dat een hit is, en de <b>miss rate</b> is de rest: 1 − hit rate. De <b>hit time</b> is de tijd van een toegang die lukt, en de <b>miss penalty</b> de extra tijd om na een miss het block van beneden te halen. De eenvoudigste manier om dat te doen, zie je hierna.</p>`);
    quiz(root, 'Welke locality?', [
      { v: 'som += a[i] in een lus: de toegangen tot som', juist: 0, uitleg: 'Telkens hetzelfde adres.', opties: [['Temporal'], ['Spatial']] },
      { v: 'som += a[i] in een lus: de toegangen tot a', juist: 1, uitleg: 'Telkens het volgende adres.', opties: [['Temporal'], ['Spatial']] },
    ]);
  },
});

deel(6, 'directmapped', 'Direct-mapped cache', {
  lead: 'De eenvoudigste cache: elk block heeft precies <b>één</b> mogelijke plaats.',
  bron: 'Slides 6 · les 6.1 · boek §5.3',
  bouw(root) {
    tekst(root, `<p>De processor vraagt een adres aan de cache. Zit het erin, dan is hij meteen klaar. Zo niet, dan wordt de waarde uit het hoofdgeheugen gehaald en ook in de cache gezet. Door temporal locality is er straks waarschijnlijk weer om te doen. De vraag is waar je ze zet. Lang zoeken mag niet, want dan is de winst weg.</p>
      <p>De eenvoudigste oplossing is elk block op voorhand een vaste plaats te geven. Neem een cache met 8 plaatsen, voorlopig elk voor één word. Nummer de words in het geheugen 0, 1, 2, … Word 22 hoort dan op plaats 22 mod 8 = 6. Mod is de rest na deling: 22 = 2 · 8 + 6. Zo’n cache heet <b>direct-mapped</b>.</p>
      <p class="formule">index = blocknummer mod aantal blocks in de cache</p>
      <p>Omdat 8 een macht van 2 is, hoef je niet eens te rekenen. De index is gewoon de laagste 3 bits. 22 is 10110, en de laatste drie bits, 110, zijn 6.</p>
      <p>Alleen horen ook words 6, 14 en 30 op plaats 6. Vind je daar het getal 13, dan weet je niet van welk word het is. De cache bewaart daarom naast de data ook de bits van het adres die niet in de index zitten: de <b>tag</b>. Bij word 22 is dat 10. Verder staat er na het opstarten niets zinnigs in de cache. Een <b>valid bit</b> per plaats zegt of je de inhoud mag geloven. Een toegang is dus een hit als de valid bit 1 is én de tag klopt.</p>
      <p>Volg hieronder negen toegangen in een lege cache, en voorspel telkens eerst zelf of het een hit of een miss wordt. Op het examen kan je precies dit gevraagd worden: voor een gegeven cache en een rij adressen tonen hoe de inhoud verandert.</p>`);
    const d = demo(root, 'Negen toegangen', '<p>Groen is een hit, oranje een miss. De getallen zijn nummers van words.</p>');
    const stop = Cache.demoVan(d, { sets: 8, ways: 1, woorden: 1, perWoord: true }, [22, 26, 22, 26, 16, 3, 16, 18, 16], { uitleg: s => `Word ${s.adres} = <code>${bin6(s.tag, 2)} ${bin6(s.index, 3)}</code>: tag ${s.tag}, index ${s.index}. ${s.raak ? '<b>Hit</b>: de valid bit is 1 en de tag klopt.' : s.verdrongen ? `<b>Miss</b>: op die plaats staat tag ${s.verdrongen.tag} (word ${s.verdrongen.blok}). Het nieuwe word vervangt het.` : '<b>Miss</b>: de plaats is nog leeg. Haal het word op.'}` });
    tekst(root, '<p>Bij word 18 zie je het zwakke punt. Het hoort op dezelfde plaats als word 26 en gooit dat eruit (een <b>eviction</b>), ook al zijn er nog plaatsen vrij. Gebruikt een programma die twee om de beurt, dan verdringen ze elkaar voortdurend en helpt de cache niet. Hoe de cache uit een adres afleidt waar ze moet zoeken, is de volgende vraag.</p>');
    check(root, 'Waarom slaat de cache de index niet op?', [['Die volgt uit de plaats in de cache', ''], ['Die is altijd 0', 'Enkel op de eerste plaats.'], ['Die staat in de valid bit', 'De valid bit is maar één bit en zegt enkel of er data staat.']], 0, 'Alles op plaats 6 heeft index 6.');
    return stop;
  },
});

deel(6, 'adres', 'Een adres opsplitsen', {
  lead: 'Voor de cache bestaat een adres uit drie stukken: <b>tag, index en offset</b>.',
  bron: 'Slides 6 · les 6.1 · boek §5.3',
  bouw(root) {
    tekst(root, `<p>Een echt adres telt bytes, geen words. Neem een cache met 1024 plaatsen van één word, en een adres van 32 bits. De laagste 2 bits kiezen een byte binnen het word, en voor de cache maken ze niet uit: ze vormen de <b>offset</b>. De volgende 10 bits kiezen een van de 1024 plaatsen, de <b>index</b>. De 20 bits die overblijven, zijn de <b>tag</b>.</p>
      <p>De hardware om te lezen is dan klein. De index kiest een rij, en die rij geeft haar valid bit, tag en data. Eén comparator (die twee waarden vergelijkt) en één AND-poort maken het hit-signaal:</p>
      ${code('assign index = a[11:2];\nassign hit   = valid[index] && (tag[index] == a[31:12]);\nassign rd    = data[index];    // enkel geldig als hit 1 is')}
      <p>Deze regels zijn een schets: de cursus werkt de hardware niet verder uit, en wat er bij een miss gebeurt, zit er niet in. Ze tonen wel waarom een direct-mapped cache zo snel kan zijn.</p>
      <p>In het algemeen bevat een block meerdere words. De offset telt dan log₂(bytes per block) bits, de index log₂(aantal plaatsen) bits, en de tag alles wat overblijft. Bij 64 blocks van 16 bytes is dat 4 bits offset, 6 bits index en 22 bits tag. Byteadres 1200 ligt dan in block 1200 / 16 = 75. Dat block hoort op plaats 75 mod 64 = 11, en zijn tag is 1.</p>
      <p>Reken hieronder andere caches na. Onderaan staat hoeveel bits de cache echt nodig heeft, want tags en valid bits nemen ook plaats in.</p>`);
    const d = demo(root, 'Reken de cache na', '<p>Adressen zijn 32 bits. Een word is 4 bytes.</p><div class="velder"></div><div data-u></div>');
    const sel = (n, l, o, w) => `<label>${l}<select data-k="${n}">${o.map(([v, t]) => `<option value="${v}"${v === w ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`;
    $('.velder', d).innerHTML = sel('blokken', 'Aantal blocks', [8, 16, 64, 256, 1024, 4096].map(x => [x, x]), 64) + sel('woorden', 'Words per block', [1, 2, 4, 8, 16].map(x => [x, x]), 4) + sel('ways', 'Associativity', [[1, 'direct-mapped'], [2, '2-way'], [4, '4-way'], [8, '8-way']], 1) + '<label>Byteadres<input type="number" min="0" max="4294967295" value="1200" data-k="adres" style="width:140px"></label>';
    const vers = () => {
      const o = Object.fromEntries([...d.querySelectorAll('[data-k]')].map(x => [x.dataset.k, +x.value])), b = Cache.bits({ ...o, adres: 32 }), adres = Math.max(0, Math.min(2 ** 32 - 1, Math.floor(o.adres) || 0)), B = o.woorden * 4, blok = Math.floor(adres / B), idx = blok % b.sets, tag = Math.floor(blok / b.sets), s = adres.toString(2).padStart(32, '0');
      $('[data-u]', d).innerHTML = `<div class="schuif"><div class="velden" style="min-width:480px">${[['tag', 'v-rs1', b.tag, 0], ['index', 'v-rd', b.n, b.tag], ['offset', 'v-imm', b.off, b.tag + b.n]].filter(x => x[2]).map(([n, c, k, v]) => `<div class="${c}" style="--b:${Math.max(k, 3)}"><small>${k} bits</small><code>${s.slice(v, v + k)}</code><b>${n}</b></div>`).join('')}</div></div>
      <p>Block ${blok}, tag ${tag}, ${o.ways > 1 ? 'set' : 'index'} ${idx}, offset ${adres % B}.</p>
      <p><b>Grootte.</b> ${o.blokken} blocks × (${b.data} databits + ${b.tag} tagbits + 1 valid bit) = ${o.blokken} × ${b.perBlok} = <b>${b.tot.toLocaleString('nl-BE')} bits</b>. De data alleen is ${(o.blokken * b.data).toLocaleString('nl-BE')} bits, dus er is ${komma((b.tot / (o.blokken * b.data) - 1) * 100, 1)} % extra nodig.</p>`;
    };
    d.addEventListener('input', vers); vers();
    tekst(root, `<p>Men noemt een cache naar zijn hoeveelheid <b>data</b>. Een ‘cache van 4 KiB’ bevat dus meer dan 4 KiB aan bits. Grotere blocks hebben relatief minder extra nodig, omdat ze één tag delen. Associativity komt <a href="#m6-associativity">verderop</a>. Eerst maken we de blocks groter.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Je verdubbelt het aantal blocks van een direct-mapped cache. Wat gebeurt er met de tag?', juist: 1, uitleg: 'De index krijgt een bit extra, dus de tag verliest er een.', opties: [['1 bit langer'], ['1 bit korter'], ['Blijft gelijk']] },
      { v: 'Een cache heeft blocks van 32 bytes. Hoeveel bits telt de offset?', juist: 0, uitleg: '2⁵ = 32.', opties: [['5'], ['8'], ['32']] },
    ]);
  },
});

deel(6, 'misses', 'Block size, misses en schrijven', {
  lead: 'Grotere blocks gebruiken <b>spatial locality</b>. Schrijven brengt een extra probleem mee.',
  bron: 'Slides 6 · les 6.1 · boek §5.3',
  bouw(root) {
    tekst(root, `<p>Tot nu was een block één word. Daarmee gebruik je enkel temporal locality. Haal je bij een miss meteen de buren mee, bijvoorbeeld 16 of 64 bytes in één keer, dan zijn de volgende toegangen in de buurt al hits. Kijk wat er gebeurt als een programma 16 words na elkaar leest:</p>`);
    const d = demo(root, '16 words na elkaar', '<p>De cache heeft altijd plaats voor 16 words. Enkel de block size verandert.</p>'), k = add(d, '<div style="margin-bottom:12px"></div>'), v = add(d, '<div></div>');
    keuze(k, 'Block size', [[1, '1 word'], [2, '2 words'], [4, '4 words'], [8, '8 words']], 1, w => { const r = Cache.loop({ sets: 16 / w, ways: 1, woorden: +w }, Array.from({ length: 16 }, (_, i) => i * 4), true); v.innerHTML = `<div class="reeks">${r.map(x => `<span class="${x.raak ? 'raak' : 'mis'}">${x.adres / 4}</span>`).join('')}</div><p><b>${Cache.missen(r)} misses</b> op 16 toegangen: miss rate ${komma(Cache.missen(r) / 16 * 100, 1)} %.</p>`; });
    tekst(root, `<p>Toch mag een block niet willekeurig groot zijn. Bij dezelfde cachegrootte zijn er dan minder blocks, die elkaar sneller verdringen, soms nog voor hun words gebruikt zijn. Voorbij een optimum stijgt de miss rate dus weer, en dat optimum ligt lager bij een kleine cache. Bovendien kost een miss meer, want na de wachttijd op het eerste word moet ook de rest nog overgebracht worden. Een truc is de processor al te laten verdergaan zodra het gevraagde word er is (<b>early restart</b>).</p>
      <h2>Wat gebeurt er bij een miss?</h2>
      <p>De cache stuurt het adres naar het hoofdgeheugen en wacht. Ze zet het block met zijn tag in de juiste rij en zet de valid bit op 1. Dan voert ze de toegang opnieuw uit, en die is nu een hit. Dat wachten duurt al snel honderden cycli. Een eenvoudige pipeline staat intussen stil, met bubbles zoals bij een <a href="#m5-loaduse">load-use hazard</a>, maar veel langer. Dit is een belangrijke reden voor out-of-order execution. Die processor voert intussen andere instructies uit.</p>
      <h2>Schrijven</h2>
      <p>Een store schrijft in de cache. Het hoofdgeheugen heeft dan nog de oude waarde: de twee zijn <b>inconsistent</b>. Er zijn twee manieren om daarmee om te gaan.</p>
      <p>Bij <b>write-through</b> gaat elke store meteen ook naar het hoofdgeheugen. Dat is eenvoudig en de twee blijven gelijk, maar het is traag. Zijn 10 % van de instructies stores en kost elke schrijfactie 100 cycli, dan stijgt de CPI van 1 naar 1 + 0,10 · 100 = 11. Daarom zet men er een <b>write buffer</b> tussen, een kleine wachtrij. De processor legt de write erin en werkt verder. Enkel als de buffer vol is, moet hij wachten, en schrijft een programma blijvend sneller dan het geheugen aankan, dan loopt elke buffer vol.</p>
      <p>Bij <b>write-back</b> schrijft een store enkel in de cache. Het block gaat pas naar het hoofdgeheugen wanneer het uit de cache verdrongen wordt, en een <b>dirty bit</b> houdt bij of dat nodig is. Stel dat een teller in een lus 1000 keer verhoogd wordt en al die tijd in de cache blijft. Met write-through zijn dat 1000 writes naar het geheugen, met write-back enkel de eindwaarde. Daartegenover staat dat de cache ingewikkelder is.</p>
      <p>Delen meerdere processoren één geheugen en heeft elk een eigen cache, dan wordt dit nog lastiger. De ene kan een oude waarde zien terwijl de andere al een nieuwe heeft. Daarna pakken we een ander probleem aan: blocks die elkaar verdringen.</p>`);
    check(root, 'Een lus telt 1000 keer 1 op bij dezelfde variabele in het geheugen. Hoeveel writes naar het geheugen zijn er bij write-back (de variabele blijft in de cache)?', [['1000', 'Dat is write-through.'], ['1, wanneer het block vervangen wordt', ''], ['0, ze gaat verloren', 'Een gewijzigd block wordt teruggeschreven voor het verdwijnt.']], 1, 'Enkel de eindwaarde gaat naar het hoofdgeheugen.');
  },
});
