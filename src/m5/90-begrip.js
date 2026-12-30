/* Module 5 · herhaling */
deel(5, 'begrip', 'Begrip toetsen', {
  lead: 'Met deze vragen ga je na of je module 5 zonder hulp kan uitleggen. Beantwoord elke vraag eerst zelf, en klik ze pas daarna open.',
  bron: 'Herhaling van module 5',
  bouw(root) {
    const A = 'lw x5, 0(x10)\nadd x6, x5, x7\nsub x8, x6, x5\nsw x8, 4(x10)', B = 'lw x5, 0(x1)\nsw x6, 0(x5)', C = 'add x1, x1, x2\nadd x1, x1, x3\nadd x1, x1, x4', u = (t, f) => Pijp.uitlegVan(Pijp.plan(instr5(t), f)).join(' ');
    vragen(root, 'De single-cycle processor', [
      ['Welke onderdelen van de processor hebben een klok, en waarom net die?', '<p>De PC, de register file en het data memory. Dat is alles wat een RISC-V-programma onthoudt. De rest hangt enkel af van zijn ingangen.</p>'],
      ['Waarom heeft deze processor twee geheugens?', '<p>Een <code>lw</code> haalt in dezelfde cyclus een instructie op en leest data. Een geheugen met één adres kan dat niet.</p>'],
      ['Wat doet de ALU bij een <code>sw</code>? En bij een <code>beq</code>?', '<p>Bij een <code>sw</code> telt ze een register en de immediate op tot een adres. Bij een <code>beq</code> trekt ze twee registers van elkaar af, en <code>isZero</code> zegt of er 0 uitkomt.</p>'],
      ['Welke waarde hebben <code>RegWrite</code>, <code>ALUSrc</code>, <code>MemWrite</code> en <code>Branch</code> bij een <code>sw</code>?', `<p>${['RegWrite', 'ALUSrc', 'MemWrite', 'Branch'].map(k => `<code>${k}</code> is ${Datapath.CTL.sw[k]}`).join(', ')}.</p>`],
      ['Bij <code>beq</code> maakt <code>memToReg</code> niet uit. Waarom <code>RegWrite</code> wel?', '<p><code>memToReg</code> kiest welke waarde naar de register file gaat. Als er niet geschreven wordt, is dat gelijk. Staat <code>RegWrite</code> verkeerd op 1, dan overschrijf je een register.</p>'],
      ['<code>add</code> en <code>sub</code> hebben dezelfde opcode. Waar zit het verschil, en wie gebruikt het?', '<p>In bit 30, een bit van funct7. De ALU control kijkt ernaar als ALUOp 10 is.</p>'],
      ['Waarom staan rs1 en rs2 in elk formaat op dezelfde bits?', '<p>De register file kan dan al lezen voor de processor weet welke instructie het is.</p>'],
      [`Wat doet deze regel, en waarom staat er <code>>> 2</code>? ${code('assign rd = RAM[a >> 2];')}`, '<p>Hij leest het word op adres a. Adressen tellen bytes, en de tabel telt words van 4 bytes. Delen door 4 geeft de juiste plaats.</p>'],
    ]);
    vragen(root, 'Pipelining', [
      ['Maakt pipelining een instructie sneller?', '<p>Nee. Eén instructie duurt even lang of langer. Er komen wel meer instructies per seconde klaar, dus de throughput stijgt.</p>'],
      ['De stages duren 200, 100, 200, 200 en 100 ps. Je maakt ID dubbel zo snel. Wat verandert er aan de klok?', '<p>Niets. De traagste stage bepaalt de cyclus, en die duurt nog altijd 200 ps.</p>'],
      ['Hoeveel cycli kosten 20 instructies als er niemand moet wachten?', '<p>5 + 19 = 24.</p>'],
      ['Waarom staat rd ook in MEM/WB?', '<p>In WB moet de register file weten waar de waarde naartoe moet. In IF/ID staat dan al een veel jongere instructie.</p>'],
      ['Een instructie leest in ID een register dat een andere in dezelfde cyclus in WB schrijft. Welke waarde krijgt ze?', '<p>De nieuwe. In de pipeline schrijft de register file in de eerste helft van de cyclus en leest ze in de tweede helft.</p>'],
      [`Hoeveel cycli duurt deze code met forwarding? Teken het diagram. ${code(A)}`, `${pijpfiguur(A, true, 'De add wacht één cyclus op de load.')}<p>${u(A, true)}</p>`],
      ['En dezelfde code zonder forwarding?', `${tabel(['Instructie', 'Wacht', 'WB in cyclus'], Pijp.plan(instr5(A), false).map(o => [`<code>${o.i.tekst.replace(/\s+/g, ' ')}</code>`, o.stalls, o.WB]))}<p>${pijpcycli(A, false)} cycli. Elke instructie leest haar registers pas in de cyclus waarin de vorige in WB zit.</p>`],
      [`Waar haalt de derde <code>add</code> zijn x1? ${code(C)}`, '<p>Uit EX/MEM. Beide vorige instructies schrijven x1, en de tweede is de jongste.</p>'],
      [`Moet de <code>sw</code> hier wachten? ${code(B)}`, `<p>Ja. Hij heeft x5 nodig in EX, om het adres te berekenen. Dat is een load-use hazard en kost één cyclus.</p>`],
    ]);
    vragen(root, 'Branches, exceptions en meer', [
      ['Wat is het verschil tussen een stall en een flush?', '<p>Bij een stall wachten instructies en gaan ze daarna verder. Bij een flush worden ze weggegooid. In beide gevallen zet de hardware stuursignalen op 0.</p>'],
      [`Een branch springt negen keer en dan één keer niet, telkens opnieuw. Hoe vaak is een predictor met 1 bit juist? En met 2 bits? ${NIET}`, '<p>Met 1 bit gaat het twee keer op tien fout, dus 80% juist. Met 2 bits is enkel de laatste keer fout, dus 90%.</p>'],
      [`Een branch springt om de beurt wel en niet. Helpt een predictor met 2 bits? ${NIET}`, '<p>Nee. Vertrekt hij van ‘zeker T’, dan schuift hij heen en weer tussen ‘zeker T’ en ‘misschien T’. Hij voorspelt altijd T, en is dus de helft van de keren fout.</p>'],
      [`Een <code>lw</code> geeft in MEM een exception, en een jongere instructie tegelijk in ID. Welke behandel je? ${NIET}`, '<p>Die van de <code>lw</code>. In de volgorde van het programma was de jongere nog niet aan de beurt.</p>'],
      ['Wat is het verschil tussen een interrupt en een synchronous exception?', '<p>Een synchronous exception wordt veroorzaakt door één instructie. Een interrupt komt van buitenaf, bijvoorbeeld van het toetsenbord.</p>'],
      ['Wie beslist welke instructies samen starten bij static multiple issue? En bij dynamic?', '<p>Bij static de compiler, vooraf. Bij dynamic de processor, tijdens het uitvoeren.</p>'],
      ['Waarom schrijft een out-of-order processor zijn resultaten toch in volgorde weg?', '<p>Zo lijkt het alsof het programma gewoon in volgorde liep. Een exception blijft precise, en fout gespeculeerd werk kan nog weg.</p>'],
      [`Kan forwarding een antidependence oplossen? ${NIET}`, '<p>Nee, want er is geen waarde om door te geven. Een ander register kiezen helpt wel.</p>'],
    ], 'Meer oefenen kan in de <a href="#sim-pipeline">pipeline-simulator</a>.');
  },
});
