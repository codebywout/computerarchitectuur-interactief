/* Module 6 · aanvullingen uit het boek */
deel(6, 'amat', 'AMAT en soorten geheugen', {
  lead: 'De <b>average memory access time</b> vat hit time, miss rate en miss penalty samen in één getal.',
  bron: 'Aanvulling uit het boek §5.2, §5.3 en §5.4',
  bouw(root) {
    tekst(root, `<p class="formule"><b>AMAT = hit time + miss rate × miss penalty</b></p>
      <p>De miss rate alleen zegt niet genoeg. Een grotere cache heeft minder misses, maar elke hit duurt misschien langer. AMAT rekent beide mee.</p>`);
    const d = demo(root, 'Vergelijk twee caches', '<p>De kleine cache blijft vast: hit time 1 cyclus en miss rate 5 %. Stel de grote cache in. De miss penalty is voor beide gelijk.</p>');
    regelaars(d, [['h', 'Hit time grote cache (cycli)', 1, 4, .5, 2], ['m', 'Miss rate grote cache (%)', 0, 5, .5, 3], ['p', 'Miss penalty (cycli)', 10, 200, 10, 20]], v => {
      const a = 1 + .05 * v.p, b = v.h + v.m / 100 * v.p, x = Math.max(a, b); let u = $('[data-u]', d); u ??= add(d, '<div data-u style="margin-top:12px"></div>');
      u.innerHTML = `${kansbalken([['Klein', a / x, komma(a, 2)], ['Groot', b / x, komma(b, 2)]])}<p style="margin-top:12px">Klein: 1 + 0,05 · ${v.p} = ${komma(a, 2)}. Groot: ${komma(v.h, 1)} + ${komma(v.m / 100, 3)} · ${v.p} = ${komma(b, 2)}. ${Math.abs(a - b) < .005 ? '<b>Even goed.</b>' : `<b>De ${a < b ? 'kleine' : 'grote'} cache wint.</b>`}</p>`;
    }, 1);
    tekst(root, `<h2>Split cache</h2>
      <p>Een <b>split cache</b> bestaat uit twee aparte caches: één voor instructies en één voor data. Eén gedeelde cache van dezelfde totale grootte heeft meestal een iets lagere miss rate. Toch kiest men op L1 voor split: zo kan de processor in dezelfde cyclus een instructie ophalen én data lezen. Dat vermijdt een structural hazard.</p>
      <h2>Local en global miss rate</h2>
      <p>Van 1000 toegangen missen er 40 in L1, en 10 daarvan missen ook in L2.</p>
      <ul><li><b>Local miss rate</b> van L2: 10 van de 40 toegangen die L2 ziet, dus 25 %.</li><li><b>Global miss rate</b>: 10 van alle 1000 toegangen, dus 1 %.</li></ul>
      <p>De local miss rate van L2 is hoog, omdat L1 de gemakkelijke hits al opvangt.</p>
      <h2>Wat gebeurt er bij een write miss?</h2>
      ${tabel(['', 'Wat', 'Wanneer handig'], [['<b>Write allocate</b>', 'haal het block op en schrijf dan in de cache', 'als je het block daarna nog gebruikt'], ['<b>No write allocate</b>', 'schrijf enkel naar het geheugen', 'als je een groot stuk geheugen overschrijft, bijvoorbeeld met nullen']])}
      <h2>De technologieën van dichtbij</h2>
      <ul><li><b>SRAM</b> bewaart een bit met 6 tot 8 transistoren, zoals een latch. Zolang er stroom is, blijft de waarde.</li><li><b>DRAM</b> bewaart een bit als lading op een condensator, met maar één transistor. De lading lekt weg, dus elke rij moet geregeld opnieuw geschreven worden (<b>refresh</b>). DRAM leest een hele rij tegelijk naar een buffer. Volgende words uit dezelfde rij komen daarna veel sneller.</li><li><b>Flash</b> slijt door schrijven. Een controller spreidt de writes daarom over alle blocks (<b>wear leveling</b>).</li><li>Een <b>magnetische schijf</b> moet bewegen: de kop naar het juiste spoor (<b>seek</b>), dan wachten tot de sector voorbijkomt (<b>rotational latency</b>), en dan lezen (<b>transfer</b>). Bij 5400 toeren per minuut wacht je gemiddeld een halve toer: 0,5 / (5400 / 60) s ≈ ${komma(.5 / 90 * 1000, 1)} ms.</li></ul>`);
    quiz(root, 'Even controleren', [
      { v: 'Hit time 1 cyclus, miss rate 5 %, miss penalty 20 cycli, klok van 1 ns. Wat is de AMAT?', juist: 1, uitleg: '1 + 0,05 · 20 = 2 cycli.', opties: [['1,05 ns'], ['2 ns'], ['21 ns']] },
      { v: 'Waarom is grotere block size gunstig bij DRAM?', juist: 0, uitleg: 'De rij staat al in de buffer, dus extra words kosten weinig tijd.', opties: [['Opeenvolgende words uit één rij komen snel'], ['Er is dan geen refresh nodig'], ['De tag wordt langer']] },
    ]);
  },
});
