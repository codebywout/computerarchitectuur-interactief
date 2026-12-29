/* Module 6 · aanvullingen uit het boek */
deel(6, 'amat', 'AMAT en soorten geheugen', {
  lead: 'De <b>average memory access time</b> vat hit time, miss rate en miss penalty samen in één getal.',
  bron: 'Aanvulling uit het boek §5.2, §5.3 en §5.4',
  bouw(root) {
    tekst(root, `<p>Een grotere cache mist minder, maar elke hit duurt misschien langer. De formule voor memory-stall cycles ziet dat tweede niet. <b>AMAT</b> telt het wel mee:</p>
      <p class="formule"><b>AMAT = hit time + miss rate × miss penalty</b></p>
      <p>Met een hit time van 1 cyclus, een miss rate van 5 % en een miss penalty van 20 cycli duurt een toegang gemiddeld 1 + 0,05 · 20 = 2 cycli.</p>`);
    const d = demo(root, 'Vergelijk twee caches', '<p>De kleine cache blijft vast: hit time 1 cyclus en miss rate 5 %. Stel de grote cache in. De miss penalty is voor beide gelijk.</p>');
    regelaars(d, [['h', 'Hit time grote cache (cycli)', 1, 4, .5, 2], ['m', 'Miss rate grote cache (%)', 0, 5, .5, 3], ['p', 'Miss penalty (cycli)', 10, 200, 10, 20]], v => {
      const a = 1 + .05 * v.p, b = v.h + v.m / 100 * v.p, x = Math.max(a, b); let u = $('[data-u]', d); u ??= add(d, '<div data-u style="margin-top:12px"></div>');
      u.innerHTML = `${kansbalken([['Klein', a / x, komma(a, 2)], ['Groot', b / x, komma(b, 2)]])}<p style="margin-top:12px">Klein: 1 + 0,05 · ${v.p} = ${komma(a, 2)}. Groot: ${komma(v.h, 1)} + ${komma(v.m / 100, 3)} · ${v.p} = ${komma(b, 2)}. ${Math.abs(a - b) < .005 ? '<b>Even goed.</b>' : `<b>De ${a < b ? 'kleine' : 'grote'} cache wint.</b>`}</p>`;
    }, 1);
    tekst(root, `<h2>Split cache</h2>
      <p>Op L1 heeft bijna elke processor twee aparte caches, een voor instructies en een voor data: een <b>split cache</b>. Eén gedeelde cache van dezelfde totale grootte mist iets minder, omdat de plaats vrij verdeeld wordt. In het voorbeeld van het boek is dat 3,18 % tegen 3,24 %. Maar met twee caches kan de processor in dezelfde cyclus een instructie ophalen én data lezen, wat een structural hazard vermijdt. Dat weegt veel zwaarder, en het toont dat de miss rate alleen niet beslist.</p>
      <h2>Local en global miss rate</h2>
      <p>Stel dat van 1000 toegangen er 40 missen in L1, en 10 daarvan ook in L2. L2 krijgt maar 40 toegangen te zien en mist er 10: haar <b>local miss rate</b> is 25 %. De <b>global miss rate</b> is 10 op 1000, dus 1 %, en dat is hoe vaak je echt naar het hoofdgeheugen moet. De local miss rate van L2 is hoog omdat L1 de gemakkelijke gevallen al afhandelt.</p>
      <h2>Wat gebeurt er bij een write miss?</h2>
      <p>Schrijft de processor naar een block dat niet in de cache zit, dan kan je het eerst ophalen en dan in de cache schrijven (<b>write allocate</b>). Dat is nuttig als je het block daarna nog gebruikt. Je kan ook enkel in het hoofdgeheugen schrijven (<b>no write allocate</b>). Dat bespaart werk als een programma een groot stuk geheugen overschrijft zonder het te lezen, bijvoorbeeld met nullen.</p>
      <h2>De technologieën van dichtbij</h2>
      <p><b>SRAM</b> bewaart een bit met 6 tot 8 transistoren. Zolang er stroom is, blijft de waarde staan. <b>DRAM</b> gebruikt maar één transistor en bewaart de bit als een lading op een condensator, en is daardoor veel dichter en goedkoper. De lading lekt weg, dus elke rij moet geregeld opnieuw geschreven worden (<b>refresh</b>). DRAM haalt een hele rij tegelijk naar een buffer, zodat de volgende words uit die rij snel komen. Meerdere <b>banks</b> met elk hun eigen rij werken tegelijk, en <b>DDR</b> (double data rate) stuurt data op beide flanken van de klok. Daarom past een groter block goed bij DRAM.</p>
      <p><b>Flash</b> slijt door schrijven, dus spreidt een controller de writes over het hele geheugen (<b>wear leveling</b>). Een <b>magnetische schijf</b> moet bewegen: de kop gaat naar het juiste spoor (<b>seek</b>), wacht tot de sector voorbij draait (<b>rotational latency</b>) en leest dan (<b>transfer</b>). Bij 5400 toeren per minuut wacht je gemiddeld een halve toer: 0,5 / (5400 / 60) s ≈ ${komma(.5 / 90 * 1000, 1)} ms. Daarmee is de weg rond, van a + b tot het geheugen waarin die waarden staan.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Hit time 1 cyclus, miss rate 5 %, miss penalty 20 cycli, klok van 1 ns. Wat is de AMAT?', juist: 1, uitleg: '1 + 0,05 · 20 = 2 cycli.', opties: [['1,05 ns'], ['2 ns'], ['21 ns']] },
      { v: 'Waarom is een grotere block size gunstig bij DRAM?', juist: 0, uitleg: 'De rij staat al in de buffer, dus extra words kosten weinig tijd.', opties: [['Opeenvolgende words uit één rij komen snel'], ['Er is dan geen refresh nodig'], ['De tag wordt langer']] },
    ]);
  },
});
