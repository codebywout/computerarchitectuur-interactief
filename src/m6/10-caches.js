/* Module 6 · geheugenhiërarchie en caches */
const bin6 = (v, n) => n ? v.toString(2).padStart(n, '0') : '';

deel(6, 'locality', 'Locality en de hiërarchie', {
  lead: 'Snel geheugen is duur en klein, groot geheugen is traag. Door ze te <b>combineren</b> lijkt het geheugen groot én snel.',
  bron: 'Slides 6 · boek §5.1–5.2',
  bouw(root) {
    tekst(root, `${tabel(['Technologie', 'Toegangstijd', 'Prijs per GiB (2020)', 'Gebruik'], [['<b>SRAM</b>', '0,5–2,5 ns', '$500–1000', 'caches'], ['<b>DRAM</b>', '50–70 ns', '$3–6', 'hoofdgeheugen'], ['<b>Flash</b>', '5 000–50 000 ns', '$0,06–0,12', 'SSD'], ['<b>Magnetische schijf</b>', '5–20 miljoen ns', '$0,01–0,02', 'grote opslag']])}
      <p>De cijfers veranderen, maar de verhoudingen blijven. Een processor met een cyclus van 0,5 ns wacht meer dan 100 cycli op DRAM. De processor werd door de jaren veel sneller, het hoofdgeheugen nauwelijks.</p>
      <h2>Programma’s zijn voorspelbaar</h2>
      <p>Zit je in de bibliotheek aan een werkstuk, dan leg je een paar boeken op je bureau. Je hebt ze waarschijnlijk straks weer nodig. Programma’s gedragen zich ook zo:</p>
      ${kader('Temporal locality', '<p>Een adres dat net gebruikt is, wordt waarschijnlijk <b>binnenkort opnieuw</b> gebruikt. Voorbeeld: de instructies in een lus, of de teller van die lus.</p>')}
      ${kader('Spatial locality', '<p>Is een adres gebruikt, dan worden waarschijnlijk binnenkort adressen <b>in de buurt</b> gebruikt. Voorbeeld: opeenvolgende instructies, of een lus over een array.</p>')}
      <p>Daarom houden we in een klein, snel geheugen een kopie van wat recent gebruikt is, met de buren erbij.</p>
      <h2>De hiërarchie</h2>
      ${keten([['Registers'], ['Cache', 'SRAM'], ['Hoofdgeheugen', 'DRAM'], ['SSD of schijf']])}
      <p>Van links naar rechts wordt het geheugen groter, trager en goedkoper per byte. De data van een niveau is meestal een deel van de data van het niveau erna.</p>
      <h2>Woordenschat</h2>
      ${tabel(['Term', 'Betekenis'], [['<b>Cache</b>', 'het snellere geheugen dat kopieën bevat van een trager geheugen'], ['<b>Block</b> of <b>line</b>', 'de kleinste hoeveelheid data die je kopieert'], ['<b>Hit</b> / <b>miss</b>', 'de data zit wel / niet in dit niveau'], ['<b>Hit rate</b>', 'deel van de toegangen dat een hit is'], ['<b>Miss rate</b>', 'deel dat een miss is: 1 − hit rate'], ['<b>Hit time</b>', 'tijd voor een toegang die een hit is'], ['<b>Miss penalty</b>', 'tijd om een miss af te handelen']])}`);
    quiz(root, 'Welke locality?', [
      { v: 'som += a[i] in een lus: de toegangen tot som', juist: 0, uitleg: 'Telkens hetzelfde adres.', opties: [['Temporal'], ['Spatial']] },
      { v: 'som += a[i] in een lus: de toegangen tot a', juist: 1, uitleg: 'Telkens het volgende adres.', opties: [['Temporal'], ['Spatial']] },
    ]);
  },
});

deel(6, 'directmapped', 'Direct-mapped cache', {
  lead: 'De eenvoudigste cache: elk block heeft precies <b>één</b> mogelijke plaats.',
  bron: 'Slides 6 · boek §5.3',
  bouw(root) {
    tekst(root, `<p>Neem een cache met 8 plaatsen, elk voor één word. We nummeren de words in het geheugen: 0, 1, 2, … Word 22 komt op plaats 22 mod 8 = 6.</p>
      <p class="formule">index = blocknummer mod aantal blocks in de cache</p>
      <p>Bij 8 plaatsen zijn dat gewoon de laagste 3 bits: 22 = 10<b>110</b>, en 110 is 6.</p>
      <h2>Welk word staat er?</h2>
      <p>Ook word 6, 14 en 30 horen op plaats 6. De cache moet dus onthouden <b>welk</b> van die words er staat. Daarvoor bewaart hij de overige bits: de <b>tag</b>. Voor 22 is dat 10 = 2.</p>
      <p>In het begin staat er niets zinnigs in de cache. Een <b>valid bit</b> zegt of een plaats echte data bevat.</p>
      <p>Een toegang is een hit als de valid bit 1 is én de tag klopt.</p>`);
    const d = demo(root, 'Negen toegangen', '<p>Groen is een hit, oranje een miss. De getallen zijn nummers van words. Voorspel telkens eerst zelf.</p>');
    const stop = Cache.demoVan(d, { sets: 8, ways: 1, woorden: 1, perWoord: true }, [22, 26, 22, 26, 16, 3, 16, 18, 16], { uitleg: s => `Word ${s.adres} = <code>${bin6(s.tag, 2)} ${bin6(s.index, 3)}</code>: tag ${s.tag}, index ${s.index}. ${s.raak ? '<b>Hit</b>: de valid bit is 1 en de tag klopt.' : s.verdrongen ? `<b>Miss</b>: op die plaats staat tag ${s.verdrongen.tag} (word ${s.verdrongen.blok}). Het nieuwe word vervangt het.` : '<b>Miss</b>: de plaats is nog leeg. Haal het word op.'}` });
    tekst(root, '<p>Word 26 en word 18 horen op dezelfde plaats: 26 mod 8 = 18 mod 8 = 2. Daarom verdringt 18 het vorige, ook al zijn er nog plaatsen vrij.</p>');
    check(root, 'Waarom slaat de cache de index niet op?', [['Die volgt uit de plaats in de cache', ''], ['Die is altijd 0', ''], ['Die staat in de valid bit', '']], 0, 'Alles op plaats 6 heeft index 6.');
    return stop;
  },
});

deel(6, 'adres', 'Een adres opsplitsen', {
  lead: 'Een adres bestaat voor de cache uit drie stukken: <b>tag, index en offset</b>.',
  bron: 'Slides 6 · boek §5.3',
  bouw(root) {
    tekst(root, `<p>Echte adressen tellen bytes, en een block bevat meestal meerdere words. De laagste bits kiezen dan de byte binnen het block: de <b>offset</b>.</p>
      <ul><li><b>Offset</b>: log₂(bytes per block) bits.</li><li><b>Index</b>: log₂(aantal sets) bits. Bij een direct-mapped cache is een set één block.</li><li><b>Tag</b>: alle bits die overblijven.</li></ul>
      <p>Voorbeeld: blocks van 16 bytes en 64 blocks. Dan heeft de offset 4 bits, de index 6 bits, en de tag 32 − 6 − 4 = 22 bits.</p>
      <p>Byteadres 1200: block 1200 / 16 = 75. Index: 75 mod 64 = 11. Tag: 75 / 64 = 1 (naar beneden afgerond). Offset: 0.</p>`);
    const d = demo(root, 'Reken de cache na', '<p>Adressen zijn 32 bits. Een word is 4 bytes.</p><div class="velder"></div><div data-u></div>');
    const sel = (n, l, o, w) => `<label>${l}<select data-k="${n}">${o.map(([v, t]) => `<option value="${v}"${v === w ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`;
    $('.velder', d).innerHTML = sel('blokken', 'Aantal blocks', [8, 16, 64, 256, 1024, 4096].map(x => [x, x]), 64) + sel('woorden', 'Words per block', [1, 2, 4, 8, 16].map(x => [x, x]), 4) + sel('ways', 'Associativity', [[1, 'direct-mapped'], [2, '2-way'], [4, '4-way'], [8, '8-way']], 1) + '<label>Byteadres<input type="number" min="0" max="4294967295" value="1200" data-k="adres" style="width:140px"></label>';
    const vers = () => {
      const o = Object.fromEntries([...d.querySelectorAll('[data-k]')].map(x => [x.dataset.k, +x.value])), b = Cache.bits(o), adres = Math.max(0, Math.min(2 ** 32 - 1, Math.floor(o.adres) || 0)), B = o.woorden * 4, blok = Math.floor(adres / B), idx = blok % b.sets, tag = Math.floor(blok / b.sets), s = adres.toString(2).padStart(32, '0');
      $('[data-u]', d).innerHTML = `<div class="schuif"><div class="velden" style="min-width:480px">${[['tag', 'v-rs1', b.tag, 0], ['index', 'v-rd', b.n, b.tag], ['offset', 'v-imm', b.off, b.tag + b.n]].filter(x => x[2]).map(([n, c, k, v]) => `<div class="${c}" style="--b:${Math.max(k, 3)}"><small>${k} bits</small><code>${s.slice(v, v + k)}</code><b>${n}</b></div>`).join('')}</div></div>
      <p>Block ${blok}, tag ${tag}, ${o.ways > 1 ? 'set' : 'index'} ${idx}, offset ${adres % B}.</p>
      <p><b>Grootte.</b> ${o.blokken} blocks × (${b.data} databits + ${b.tag} tagbits + 1 valid bit) = ${o.blokken} × ${b.perBlok} = <b>${b.tot.toLocaleString('nl-BE')} bits</b>. De data alleen is ${(o.blokken * b.data).toLocaleString('nl-BE')} bits, dus er is ${komma((b.tot / (o.blokken * b.data) - 1) * 100, 1)} % extra nodig.</p>`;
    };
    d.addEventListener('input', vers); vers();
    tekst(root, `<p>Men noemt een cache naar zijn hoeveelheid <b>data</b>. Een “cache van 4 KiB” heeft dus meer dan 4 KiB aan bits nodig.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Je verdubbelt het aantal blocks van een direct-mapped cache. Wat gebeurt er met de tag?', juist: 1, uitleg: 'De index krijgt een bit extra, dus de tag verliest er een.', opties: [['1 bit langer'], ['1 bit korter'], ['Blijft gelijk']] },
      { v: 'Een cache heeft blocks van 32 bytes. Hoeveel bits telt de offset?', juist: 0, uitleg: '2⁵ = 32.', opties: [['5'], ['8'], ['32']] },
    ]);
  },
});

deel(6, 'misses', 'Block size, misses en schrijven', {
  lead: 'Grotere blocks gebruiken <b>spatial locality</b>. Schrijven brengt een extra probleem mee.',
  bron: 'Slides 6 · boek §5.3',
  bouw(root) {
    tekst(root, `<h2>Hoe groot maak je een block?</h2>
      <p>Lees je een array van words na elkaar, dan is met blocks van 1 word elke eerste toegang een miss. Met blocks van 4 words brengt één miss ook de drie volgende words mee.</p>`);
    const d = demo(root, '16 words na elkaar', '<p>De cache heeft altijd plaats voor 16 words. Enkel de block size verandert.</p>'), k = add(d, '<div style="margin-bottom:12px"></div>'), v = add(d, '<div></div>');
    keuze(k, 'Block size', [[1, '1 word'], [2, '2 words'], [4, '4 words'], [8, '8 words']], 1, w => { const r = Cache.loop({ sets: 16 / w, ways: 1, woorden: +w }, Array.from({ length: 16 }, (_, i) => i * 4), true); v.innerHTML = `<div class="reeks">${r.map(x => `<span class="${x.raak ? 'raak' : 'mis'}">${x.adres / 4}</span>`).join('')}</div><p><b>${Cache.missen(r)} misses</b> op 16 toegangen: miss rate ${komma(Cache.missen(r) / 16 * 100, 1)} %.</p>`; });
    tekst(root, `<p>Toch is groter niet altijd beter:</p><ul><li>Bij een vaste cachegrootte zijn er minder blocks. Ze verdringen elkaar dan sneller, en de miss rate stijgt weer.</li><li>De miss penalty stijgt, want er moet meer data opgehaald worden.</li></ul>
      <h2>Wat gebeurt er bij een miss?</h2>
      <ol><li>Stuur het adres naar het geheugen.</li><li>Wacht tot de data er is. Dat duurt vele cycli.</li><li>Zet de data in de cache, vul de tag in en zet de valid bit op 1.</li><li>Voer de toegang opnieuw uit. Nu is het een hit.</li></ol>
      <p>Intussen staat een eenvoudige pipeline stil. Een out-of-order processor kan ondertussen andere instructies uitvoeren.</p>
      <h2>Schrijven</h2>
      <p>Een store schrijft naar de cache. Het hoofdgeheugen bevat dan nog de oude waarde: cache en geheugen zijn <b>inconsistent</b>.</p>
      ${tabel(['', 'Write-through', 'Write-back'], [['Wat', 'schrijf altijd naar cache én geheugen', 'schrijf enkel naar de cache; het geheugen volgt als het block vervangen wordt'], ['Voordeel', 'eenvoudig; een miss hoeft nooit een oud block terug te schrijven', 'schrijven gaat op de snelheid van de cache; meerdere writes in een block kosten maar één keer geheugen'], ['Nadeel', 'elke store gaat naar het trage geheugen', 'ingewikkelder; je moet bijhouden welke blocks gewijzigd zijn (dirty bit)']])}
      ${kader('Write buffer', '<p>Een kleine wachtrij voor writes naar het geheugen. De processor zet de write erin en werkt meteen verder. Enkel als de buffer vol is, moet hij wachten.</p>')}
      <p>Delen meerdere processoren hetzelfde geheugen, dan wordt het moeilijker: een andere cache kan nog een oude kopie hebben.</p>`);
    check(root, 'Een lus telt 1000 keer 1 op bij dezelfde variabele in het geheugen. Hoeveel writes naar het geheugen zijn er bij write-back (de variabele blijft in de cache)?', [['1000', 'Dat is write-through.'], ['1, wanneer het block vervangen wordt', ''], ['0, ze gaat verloren', '']], 1);
  },
});
