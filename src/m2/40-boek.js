/* Module 2 · aanvullingen uit het boek */
deel(2, 'technieken', 'Maskers, grenzen en adressering', {
  lead: 'Een paar vaste <b>technieken</b> komen in veel assembly terug.',
  bron: 'Aanvulling uit het boek §2.6, §2.7, §2.10 en §2.22',
  bouw(root) {
    tekst(root, `<h2>Bits kiezen met een masker</h2>
      ${tabel(['Doel', 'Bewerking', 'Voorbeeld met 1010 1100'], [['bits op 0 zetten', 'AND met 0 op die plaatsen', 'and 0000 1111 geeft 0000 1100'], ['bits op 1 zetten', 'OR met 1 op die plaatsen', 'or 0000 0011 geeft 1010 1111'], ['alle bits omkeren (NOT)', 'XOR met alleen enen', '<code>xori t0, t0, -1</code>'], ['een veld uitlezen', 'schuif naar rechts, dan AND', 'bits 5–2: srli 2, andi 15 geeft 1011']])}
      <h2>Twee grenzen met één vergelijking</h2>
      <p>Je wil weten of 0 ≤ i &lt; n. Vergelijk i en n als <b>unsigned</b> getallen. Een negatieve i ziet er dan uit als een heel groot getal, en valt dus ook buiten de grens:</p>
      ${code('bgeu a0, a1, fout    # springt als i >= n of i < 0')}
      <h2>Switch</h2>
      <p>Een <code>switch</code> kan je vertalen als een rij if-tests. Met veel gevallen is een <b>branch address table</b> beter: een array met het adres van de code van elk geval. Laad het juiste adres en spring ernaar met <code>jalr zero, 0(t0)</code>.</p>
      <h2>Basic block</h2>
      <p>Een <b>basic block</b> is een rij instructies zonder branch (behalve eventueel de laatste) en zonder label (behalve eventueel bij de eerste). Begin je eraan, dan voer je hem helemaal uit. Compilers werken daarom per basic block.</p>
      <h2>Vier manieren om een operand aan te duiden</h2>
      ${tabel(['Addressing mode', 'Waar zit de operand?', 'Voorbeeld'], [['Immediate', 'in de instructie zelf', '<code>addi t0, t0, 4</code>'], ['Register', 'in een register', '<code>add t0, t1, t2</code>'], ['Base', 'in het geheugen, op register + constante', '<code>lw t0, 8(a0)</code>'], ['PC-relative', 'op PC + constante', '<code>beq t0, t1, L</code>']])}
      <h2>Een branch die te ver is</h2>
      <p>Een branch geraakt 4 KiB ver. Ligt L verder, dan keert de assembler de voorwaarde om en gebruikt hij een <code>jal</code>, die 1 MiB ver geraakt:</p>
      ${naast('beq t0, zero, L', 'bne t0, zero, L2\njal zero, L\nL2:', 'Te ver', 'Vervanging')}
      <h2>Machine code terug lezen</h2>
      <p>Wat betekent <code>0x00578833</code>? Lees eerst de opcode, de laagste 7 bits: 0110011, dus R-type. Splits dan de velden:</p>
      ${velden('R', 0x00578833)}
      <p>funct7 en funct3 zijn 0, dus het is add. rs1 = 15, rs2 = 5 en rd = 16: <code>add x16, x15, x5</code>.</p>
      ${kader('Valkuilen', '<ul><li>Het volgende word staat 4 bytes verder, niet 1.</li><li>Gebruik geen pointer naar een lokale variabele nadat de functie terug is.</li><li>Krachtigere instructies zijn niet vanzelf sneller, en zelf assembly schrijven is meestal niet sneller dan een goede compiler.</li></ul>', 'let')}`);
    quiz(root, 'Even controleren', [
      { v: 'Welke instructie houdt enkel de laagste byte van t0 over?', juist: 0, uitleg: '0xff heeft enkel enen in de laagste 8 bits.', opties: [['andi t0, t0, 0xff'], ['ori t0, t0, 0xff'], ['srli t0, t0, 8']] },
      { v: 'i = −1 en n = 10. Springt bgeu i, n, fout?', juist: 0, uitleg: '−1 is als unsigned getal het grootste getal dat er is.', opties: [['Ja'], ['Nee']] },
    ]);
  },
});

deel(2, 'locks', 'Synchronisatie met lr en sc', {
  lead: 'Twee processoren delen geheugen. Een <b>lock</b> zorgt dat ze elkaar niet storen.',
  bron: 'Aanvulling uit het boek §2.11',
  bouw(root) {
    tekst(root, `${kader('Data race', '<p>Twee threads gebruiken dezelfde plaats in het geheugen, minstens één schrijft, en de volgorde ligt niet vast. Het resultaat hangt dan af van wie toevallig eerst is.</p>')}
      <p>Een <b>lock</b> is een plaats in het geheugen: 0 is vrij, 1 is bezet. Eerst lezen en dan schrijven volstaat niet, want een andere processor kan ertussen komen. RISC-V heeft daarvoor twee instructies die samenwerken:</p>
      <ul><li><b>lr.w rd, (rs1)</b> (load-reserved): laad een word en onthoud het adres.</li><li><b>sc.w rd, rs2, (rs1)</b> (store-conditional): schrijf enkel als niemand intussen naar dat adres schreef. rd wordt 0 als het lukte, en anders niet 0.</li></ul>
      ${code('      addi t2, zero, 1      # waarde voor "bezet"\nopnieuw:\n      lr.w t0, (a0)         # lees de lock\n      bne  t0, zero, opnieuw # nog bezet: wacht\n      sc.w t1, t2, (a0)     # probeer 1 te schrijven\n      bne  t1, zero, opnieuw # iemand was eerst\n      # ... hier heb je de lock ...\n      sw   zero, 0(a0)      # geef de lock vrij')}
      <p>Houd het aantal instructies tussen lr en sc klein. Anders mislukt de sc te vaak. De <a href="#sim-riscv">simulator</a> op deze site ondersteunt lr en sc niet.</p>`);
    check(root, 'Twee processoren voeren lr.w uit op dezelfde vrije lock. Processor A doet eerst zijn sc.w. Wat gebeurt er bij B?', [['Ook B krijgt de lock', ''], ['De sc.w van B mislukt en B probeert opnieuw', ''], ['Beide sc.w mislukken', '']], 1, 'A schreef naar het adres, dus de reservatie van B is ongeldig.');
  },
});
