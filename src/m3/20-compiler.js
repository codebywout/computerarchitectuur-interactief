/* Module 3 · compileren naar RISC-V */
deel(3, 'expressies', 'Uitdrukkingen compileren', {
  lead: 'De compiler geeft elke variabele een <b>plaats</b> en vertaalt elke uitdrukking van binnen naar buiten.',
  bron: 'Slides 3',
  bouw(root) {
    tekst(root, `<h2>Globale variabelen</h2>
      <p>Globale variabelen krijgen een vaste plaats in de sectie <code>.data</code>. Functies komen in <code>.text</code>.</p>
      ${naast('int arr[5];\nint i;\nchar c;\n\nint main() {\n    return 30;\n}', '.data\narr: .zero 20\ni:   .zero 4\nc:   .zero 1\n.text\nmain:\n    li a0, 30\n    ret')}
      <h2>Een uitdrukking</h2>
      <p>Bereken eerst de deeluitdrukkingen en combineer dan. Voor <code>(g + 1) * x</code>: laad g, tel er 1 bij op en vermenigvuldig met x.</p>
      ${naast('long g = 42;\nlong f(long x) {\n    return (g + 1) * x;\n}', '.data\ng: .dword 42\n.text\nf:  la   a1, g\n    ld   a1, 0(a1)\n    addi a1, a1, 1\n    mul  a0, a1, a0\n    ret')}
      <h2>Een toekenning</h2>
      ${kader('lvalue en rvalue', '<p>Links van <code>=</code> moet een <b>lvalue</b> staan: een uitdrukking die een plaats in het geheugen aanduidt, zoals <code>g</code>, <code>a[i]</code> of <code>*p</code>. Rechts staat een <b>rvalue</b>: een waarde. Staat een lvalue rechts, dan neemt de compiler de waarde op die plaats.</p>')}
      <p><code>3 = x</code> en <code>x + 1 = 5</code> kunnen dus niet: links staat geen plaats. In <code>g = g + 1</code> heeft g twee rollen. Links is het een adres (<code>sd</code>), rechts een waarde (<code>ld</code>):</p>`);
    const stop = programma(root, 'g = g + 1', { bron: '.data\ng: .dword 42\n.text\nmain:\n  la   a0, g         # adres van g\n  ld   a1, 0(a0)     # waarde van g\n  addi a1, a1, 1\n  sd   a1, 0(a0)     # schrijf terug', regs: ['a0', 'a1'], mem: [{ naam: 'Geheugen', adres: 'g', n: 1, maat: 8, namen: ['g'] }] });
    tekst(root, `<h2>Arrays en pointers</h2>
      <p><code>p[1] + p[3]</code> met <code>long *p</code> in a0 wordt twee loads met vaste offsets, 1 · 8 en 3 · 8:</p>
      ${code('ld   a1, 8(a0)     # p[1]\nld   a2, 24(a0)    # p[3]\nadd  a0, a1, a2')}
      <p>Een pointer volgen (<code>*p</code>) is gewoon een load of store met het adres uit een register. <code>malloc</code> is een gewone functieoproep.</p>`);
    check(root, 'Welke is géén lvalue?', [['a[i + 1]', 'Dat is een plaats in een array.'], ['*p', 'Dat is de plaats waar p naar wijst.'], ['a + 1', '']], 2, 'a + 1 is een berekende waarde, zonder eigen plaats in het geheugen.');
    return stop;
  },
});

deel(3, 'controle', 'If en while compileren', {
  lead: 'Assembly kent geen if of while. De compiler maakt ze met <b>branches en labels</b>.',
  bron: 'Slides 3 · boek §2.7',
  bouw(root) {
    tekst(root, `<h2>If-then-else</h2>
      <p>Test de voorwaarde. Klopt ze niet, spring dan naar het else-deel. Na het then-deel spring je over het else-deel heen.</p>
      ${naast('if (p > 0) {\n    result = 123;\n} else {\n    result = 345;\n}', '    blez a0, l_else    # niet p > 0\n    li   t1, 123\n    j    l_end\nl_else:\n    li   t1, 345\nl_end:')}
      <p>Vergeet <code>j l_end</code> niet. Anders voert de processor na het then-deel ook het else-deel uit.</p>
      <h2>While</h2>
      <p>De compiler zet de test vaak <b>onderaan</b>. Dan kost elke herhaling maar één sprong in plaats van twee.</p>`);
    const stop = programma(root, 'De som van 0 tot p − 1', { bron: '# long f(long p) {\n#   long sum = 0; long i = 0;\n#   while (i < p) { sum = sum + i; i = i + 1; }\n#   return sum; }\nmain:\n  li   a4, 0         # sum\n  li   a5, 0         # i\n  j    l_cond\nl_loop:\n  add  a4, a4, a5\n  addi a5, a5, 1\nl_cond:\n  blt  a5, a0, l_loop\n  mv   a0, a4', start: { a0: 3 }, regs: ['a0', 'a4', 'a5'] }, 'Het argument p staat in <code>a0</code> en is hier 3.');
    tekst(root, '<p>De eerste sprong naar <code>l_cond</code> zorgt ervoor dat de lus nul keer kan lopen, bijvoorbeeld als p = 0. Een <code>for</code> is een while met een stuk vooraf (<code>i = 0</code>) en een stuk op het einde van elke ronde (<code>i++</code>).</p>');
    check(root, 'Welke branch hoort bij if (a == b) { … } zonder else?', [['beq a0, a1, l_end', 'Dan sla je het blok net over als a en b gelijk zijn.'], ['bne a0, a1, l_end', ''], ['blt a0, a1, l_end', '']], 1, 'Spring over het blok als de voorwaarde niet klopt.');
    return stop;
  },
});

deel(3, 'calling', 'Calling conventions', {
  lead: 'Oproeper en functie moeten <b>afspreken</b> wie welke registers gebruikt en bewaart.',
  bron: 'Slides 3 · boek §2.8',
  bouw(root) {
    tekst(root, `${kader('Calling conventions', '<p>De afspraken over hoe je een functie oproept: waar de argumenten, het return address en het resultaat staan, en welke registers een functie moet bewaren.</p>')}
      <ul><li>Argumenten staan in <code>a0</code> tot <code>a7</code>.</li><li><code>call f</code> zet het return address in <code>ra</code> en springt naar f.</li><li>Het resultaat staat in <code>a0</code>. <code>ret</code> springt naar het adres in ra.</li></ul>
      <h2>Het probleem</h2>
      <p>Functie h roept f op. Er is maar één <code>ra</code>. De oproep van f overschrijft dus het adres waar h zelf naartoe terug moet. Hetzelfde kan gebeuren met elk ander register dat f gebruikt.</p>
      ${kader('Twee soorten registers', '<p><b>Preserved</b> (callee-saved): <code>sp</code> en <code>s0</code>–<code>s11</code>. Na een oproep moeten ze dezelfde waarde hebben. Wil een functie ze gebruiken, dan bewaart ze eerst de oude waarde en zet ze die op het einde terug.</p><p style="margin-top:8px"><b>Non-preserved</b> (caller-saved): <code>ra</code>, <code>t0</code>–<code>t6</code> en <code>a0</code>–<code>a7</code>. Een opgeroepen functie mag ze vrij overschrijven. Heeft de oproeper een waarde daarna nog nodig, dan moet hij ze zelf bewaren.</p>')}
      <p>De <b>caller</b> is de oproeper, de <b>callee</b> de functie die wordt opgeroepen.</p>
      <h2>De stack</h2>
      <p>Bewaren doe je op de <b>stack</b>, een stuk geheugen dat naar <b>lagere</b> adressen groeit. <code>sp</code> wijst naar de top. Plaats maken is sp verlagen, plaats vrijgeven is sp weer verhogen.</p>`);
    const stop = programma(root, 'h roept f op', { bron: '# long f(long x, long y) { return x + y; }\n# long h() { return f(3, 4); }\nmain:\n  call h\n  j    einde\nf:\n  add  a0, a0, a1\n  ret\nh:\n  addi sp, sp, -16\n  sd   ra, 8(sp)      # bewaar ra\n  li   a0, 3\n  li   a1, 4\n  call f              # overschrijft ra\n  ld   ra, 8(sp)      # zet ra terug\n  addi sp, sp, 16\n  ret\neinde:', regs: ['ra', 'sp', 'a0', 'a1'], mem: [{ naam: 'Stack', adres: Riscv.STAPEL - 16, n: 2, maat: 8, stapel: true, omlaag: true }] }, 'Let op <code>ra</code>: die verandert bij elke <code>call</code>.');
    tekst(root, '<p>f roept zelf niets op en gebruikt enkel a-registers. Ze hoeft dus niets te bewaren. De ABI vraagt dat <code>sp</code> altijd een veelvoud van 16 is. Daarom reserveert h 16 bytes, ook al heeft ze er maar 8 nodig.</p>');
    quiz(root, 'Even controleren', [
      { v: 'Je hebt een waarde nodig na een call. Waar bewaar je ze?', juist: 1, uitleg: 'Na de oproep is s1 onveranderd. Je moet dan wel zelf de oude s1 van jouw oproeper bewaren.', opties: [['In t0', 'De opgeroepen functie mag t0 overschrijven.'], ['In s1, nadat je de oude s1 op de stack zette'], ['In a1', 'a1 is non-preserved.']] },
      { v: 'Waarom moet een functie die een andere functie oproept, ra bewaren?', juist: 0, uitleg: 'Anders springt haar ret naar een plaats in zichzelf.', opties: [['call overschrijft ra'], ['ra is preserved'], ['ret verandert ra']] },
    ]);
    return stop;
  },
});

deel(3, 'frames', 'Stack frames', {
  lead: 'Elke lopende functieoproep heeft een eigen stuk van de stack: haar <b>stack frame</b>.',
  bron: 'Slides 3 · boek §2.8',
  bouw(root) {
    tekst(root, `${kader('Stack frame (activation record)', '<p>Het deel van de stack dat bij één functieoproep hoort. Het bevat het bewaarde return address, bewaarde registers, lokale variabelen en eventueel argumenten.</p>')}
      <p>Lokale variabelen hebben een eigen plaats per oproep nodig. Bij recursie lopen immers meerdere oproepen van dezelfde functie tegelijk.</p>
      <p>De <b>frame pointer</b> <code>fp</code> (dat is s0) wijst naar het begin van het frame en blijft tijdens de functie vast. De compiler gebruikt vaste offsets vanaf fp, ook als sp intussen beweegt.</p>
      ${code('long f(long p) {\n    long l = 12;\n    return l + p;\n}')}`);
    const T = Riscv.STAPEL, stop = programma(root, 'Het frame van f(5)', { bron: 'main:\n  li   a0, 5\n  call f\n  j    einde\nf:\n  addi sp, sp, -32    # maak het frame\n  sd   ra, 24(sp)\n  sd   s0, 16(sp)     # oude fp\n  addi s0, sp, 32     # nieuwe fp\n  sd   a0, -24(s0)    # p\n  li   a0, 12\n  sd   a0, -32(s0)    # l = 12\n  ld   a0, -32(s0)    # l\n  ld   a1, -24(s0)    # p\n  add  a0, a0, a1\n  ld   ra, 24(sp)\n  ld   s0, 16(sp)\n  addi sp, sp, 32     # ruim het frame op\n  ret\neinde:', regs: ['ra', 'sp', 's0', 'a0', 'a1'], mem: [{ naam: 'Stack', adres: T - 32, n: 4, maat: 8, stapel: true, omlaag: true, namen: ['l', 'p', 'oude fp', 'ra'] }] });
    tekst(root, `<p>Elke functie heeft dus drie stukken:</p><ol><li><b>Prologue</b>: maak het frame en bewaar registers.</li><li><b>Body</b>: het eigenlijke werk.</li><li><b>Epilogue</b>: zet registers terug, ruim het frame op en keer terug.</li></ol>
      <p>Op het einde moet <code>sp</code> exact zijn beginwaarde hebben. Deze vertaling is niet zuinig: <code>addi a0, a0, 12</code> en <code>ret</code> doen hetzelfde. Een echte compiler optimaliseert dat.</p>
      <h2>Recursie</h2>
      <p>Bij <code>fact(3)</code> staan er op het diepste punt vier frames op de stack: voor n = 3, 2, 1 en 0. Elk frame bewaart zijn eigen n en zijn eigen return address.</p>`);
    const stop2 = programma(root, 'fact(2)', { max: 60, bron: 'main:\n  li   a0, 2\n  call fact\n  j    einde\nfact:\n  addi sp, sp, -16\n  sd   ra, 8(sp)\n  sd   a0, 0(sp)      # n\n  beqz a0, basis\n  addi a0, a0, -1\n  call fact           # fact(n - 1)\n  ld   t0, 0(sp)      # eigen n\n  mul  a0, t0, a0\n  j    klaar\nbasis:\n  li   a0, 1\nklaar:\n  ld   ra, 8(sp)\n  addi sp, sp, 16\n  ret\neinde:', regs: ['ra', 'sp', 'a0', 't0'], mem: [{ naam: 'Stack', adres: T - 48, n: 6, maat: 8, stapel: true, omlaag: true, namen: ['n', 'ra', 'n', 'ra', 'n', 'ra'] }] });
    check(root, 'Een functie vergeet addi sp, sp, 32 op het einde. Wat loopt er mis?', [['Niets, het geheugen is groot genoeg', ''], ['De oproeper zoekt zijn bewaarde registers op de verkeerde plaats', ''], ['Het resultaat in a0 is fout', 'a0 zelf is niet veranderd.']], 1, 'sp is preserved. De oproeper leest 8(sp) en vindt daar iets anders dan wat hij er zette.');
    return [stop, stop2];
  },
});
