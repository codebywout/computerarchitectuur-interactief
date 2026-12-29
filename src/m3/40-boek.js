/* Module 3 · aanvullingen uit het boek */
deel(3, 'sort', 'Een volledig voorbeeld: sorteren', {
  lead: 'Een functie met twee lussen die een andere functie oproept. <b>Alles</b> uit deze module komt samen.',
  bron: 'Aanvulling uit het boek §2.13',
  bouw(root) {
    tekst(root, `${naast('void swap(int v[], size_t k) {\n    int temp = v[k];\n    v[k] = v[k+1];\n    v[k+1] = temp;\n}', 'void sort(int v[], size_t n) {\n    for (i = 0; i < n; i += 1)\n        for (j = i-1;\n             j >= 0 && v[j] > v[j+1];\n             j -= 1)\n            swap(v, j);\n}', 'C: swap', 'C: sort')}
      <p>Vertaal zo’n functie in drie stappen:</p>
      <ol><li><b>Verdeel de registers.</b> <code>swap</code> is een leaf procedure: ze roept niets op en heeft genoeg aan t-registers. In <code>sort</code> moeten v, n, i en j de oproep van swap overleven, dus die staan in s-registers.</li><li><b>Vertaal de body.</b> De twee voorwaarden met <code>&amp;&amp;</code> worden twee branches. Is de eerste onwaar, dan test je de tweede niet.</li><li><b>Bewaar en herstel</b> ra en de gebruikte s-registers.</li></ol>`);
    const bron = `.data
v: .word 8, 3, 5
.text
main:
  la   a0, v
  li   a1, 3
  call sort
  j    einde
swap:
  slli t0, a1, 2
  add  t0, a0, t0      # adres van v[k]
  lw   t1, 0(t0)
  lw   t2, 4(t0)
  sw   t2, 0(t0)
  sw   t1, 4(t0)
  ret
sort:
  addi sp, sp, -40
  sd   ra, 32(sp)
  sd   s0, 24(sp)
  sd   s1, 16(sp)
  sd   s2, 8(sp)
  sd   s3, 0(sp)
  mv   s0, a0          # v
  mv   s1, a1          # n
  li   s2, 0           # i
for1:
  bge  s2, s1, klaar
  addi s3, s2, -1      # j = i - 1
for2:
  blt  s3, zero, op1   # j < 0
  slli t0, s3, 2
  add  t0, s0, t0
  lw   t1, 0(t0)       # v[j]
  lw   t2, 4(t0)       # v[j+1]
  ble  t1, t2, op1     # al juist
  mv   a0, s0
  mv   a1, s3
  call swap
  addi s3, s3, -1
  j    for2
op1:
  addi s2, s2, 1
  j    for1
klaar:
  ld   ra, 32(sp)
  ld   s0, 24(sp)
  ld   s1, 16(sp)
  ld   s2, 8(sp)
  ld   s3, 0(sp)
  addi sp, sp, 40
  ret
einde:`.replace('ble  t1, t2, op1 ', 'bge  t2, t1, op1 ');
    const stop = programma(root, 'Sorteer 8, 3, 5', { bron, max: 200, regs: ['a0', 'a1', 's2', 's3', 't1', 't2'], mem: [{ naam: 'Array v', adres: 'v', n: 3, namen: ['v[0]', 'v[1]', 'v[2]'] }] }, 's2 is i en s3 is j. Volg hoe de array verandert bij elke swap.');
    tekst(root, `<h2>Inlining</h2>
      <p>Een compiler kan de code van <code>swap</code> rechtstreeks in <code>sort</code> zetten. Dan vallen de oproep en het klaarzetten van argumenten weg. Doe je dat op veel plaatsen, dan wordt de code langer. Dat kan meer cache misses geven.</p>
      <p>Het boek vergelijkt dit programma met verschillende optimalisaties. Noch de instruction count, noch de CPI alleen voorspelt de snelheid. En een beter algoritme (Quicksort) wint meer dan de beste compiler.</p>`);
    check(root, 'Waarom staat j in s3 en niet in t3?', [['t-registers zijn trager', ''], ['swap mag t-registers overschrijven', ''], ['Omdat j negatief kan zijn', '']], 1);
    return stop;
  },
});

deel(3, 'java', 'Java, JIT en lazy linking', {
  lead: 'Sommige vertalingen gebeuren pas <b>terwijl</b> het programma loopt.',
  bron: 'Aanvulling uit het boek §2.12',
  bouw(root) {
    tekst(root, `<h2>Java</h2>
      ${keten([['Java-programma'], ['Compiler'], ['Bytecode', '.class'], ['Java Virtual Machine']])}
      <p>De Java-compiler maakt geen machine code voor een echte processor, maar <b>bytecode</b>: instructies voor een bedachte machine. De <b>Java Virtual Machine</b> (JVM) is een <b>interpreter</b>: een programma dat die instructies één voor één uitvoert.</p>
      <ul><li><b>Voordeel</b>: dezelfde bytecode werkt op elke computer met een JVM.</li><li><b>Nadeel</b>: interpreteren is trager dan machine code uitvoeren.</li></ul>
      ${kader('Just In Time compiler (JIT)', '<p>Een compiler die tijdens de uitvoering werkt. Hij zoekt de methodes die veel gebruikt worden en vertaalt die naar machine code van de computer zelf.</p>')}
      <h2>Lazy procedure linkage</h2>
      <p>Bij dynamic linking hoeft een functie pas gelinkt te worden als je ze voor het <b>eerst</b> oproept:</p>
      <ol><li>Het programma roept een klein tussenstuk op. Dat springt naar een adres uit een tabel.</li><li>De eerste keer wijst dat adres naar de dynamic linker. Die zoekt de echte functie en zet haar adres in de tabel.</li><li>Elke volgende oproep springt via de tabel meteen naar de functie.</li></ol>
      <p>Functies die je nooit oproept, kosten zo geen linktijd.</p>`);
    check(root, 'Wat voert een JVM zonder JIT uit?', [['Machine code van de processor', ''], ['Bytecode, instructie per instructie', ''], ['Java-broncode', 'Die is al vertaald naar bytecode.']], 1);
  },
});
