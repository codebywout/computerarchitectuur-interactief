/* Module 5 · herhaling */
deel(5, 'begrip', 'Begrip toetsen', {
  lead: 'Een eenvoudige processor is goed te begrijpen. De jacht op snelheid maakt echte processoren ingewikkeld.',
  bron: 'Module 5 herhaald',
  bouw(root) {
    waarOnwaar(root, [
      ['Pipelining maakt elke afzonderlijke instructie sneller.', 0, 'De throughput stijgt. Eén instructie duurt even lang of langer.'],
      ['Met forwarding zijn er nooit nog stalls door data hazards.', 0, 'Een load-use hazard kost nog 1 cyclus.'],
      ['In de single-cycle processor bepaalt lw de lengte van de klokcyclus.', 1, 'lw gebruikt alle onderdelen na elkaar.'],
      ['Een flush zet de stuursignalen van een instructie op 0.', 1, 'De instructie loopt door, maar schrijft niets.'],
      ['Een structural hazard los je op met forwarding.', 0, 'Daarvoor heb je extra hardware nodig, of een stall.'],
      ['Een interrupt wordt veroorzaakt door de instructie die net bezig is.', 0, 'Een interrupt komt van buitenaf.'],
      ['Een 2-bit predictor kan bij een patroon om en om slechter zijn dan 60 % juist.', 1, 'Bij T, N, T, N blijft hij T voorspellen en is hij in de helft van de gevallen fout.'],
    ]);
    const A = 'lw x5, 0(x10)\nadd x6, x5, x7\nsub x8, x6, x5\nsw x8, 4(x10)', p = Pijp.plan(instr5(A), true), q = Pijp.plan(instr5(A), false);
    vragen(root, 'Teken zelf het pipeline-diagram', [
      [`Met forwarding: hoeveel cycli duurt deze code? ${code(A)}`, `${Pijp.tabelVan(p)}<p style="margin-top:8px">${Pijp.cycli(p)} cycli. ${Pijp.uitlegVan(p).join(' ')}</p>`],
      ['Dezelfde code zonder forwarding?', `${Pijp.tabelVan(q)}<p style="margin-top:8px">${Pijp.cycli(q)} cycli. ${Pijp.uitlegVan(q).join(' ')}</p>`],
    ], 'Meer oefenen kan in de <a href="#sim-pipeline">pipeline-simulator</a>.');
    kern(root, [
      'Het <b>datapath</b> bewaart en verwerkt data. De <b>control</b> stelt het datapath in voor elke instructie.',
      '<b>Single-cycle</b>: CPI 1, maar een lange klokcyclus. <b>Pipeline</b>: korte cyclus, en instructies overlappen.',
      'Pipelining verhoogt de <b>throughput</b>. Eén instructie wordt er niet sneller door.',
      'Drie soorten hazards: <b>structural</b>, <b>data</b> en <b>control</b>.',
      '<b>Forwarding</b> lost de meeste data hazards op. Een load-use hazard kost nog één stall.',
    ]);
  },
});
