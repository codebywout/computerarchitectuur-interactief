/* Module 3 · aanvullingen uit het boek */
deel(3, 'sort', 'Een volledig voorbeeld: sorteren', {
  lead: 'Een functie met twee lussen die een andere functie oproept. <b>Alles</b> uit deze module komt samen.',
  bron: 'Aanvulling uit het boek §2.13',
  bouw(root) {
    tekst(root, `<p>Het boek werkt een groter voorbeeld uit waarin bijna alles uit deze module samenkomt. <code>sort</code> heeft twee geneste lussen en roept <code>swap</code> op, die twee buren in een array verwisselt.</p>
      ${naast('void swap(int v[], size_t k) {\n    int temp = v[k];\n    v[k] = v[k+1];\n    v[k+1] = temp;\n}', 'void sort(int v[], size_t n) {\n    for (i = 0; i < n; i += 1)\n        for (j = i-1;\n             j >= 0 && v[j] > v[j+1];\n             j -= 1)\n            swap(v, j);\n}', 'C: swap', 'C: sort')}
      <p>Begin bij zo’n functie met het verdelen van de registers. <code>swap</code> roept niets op (een <b>leaf procedure</b>) en heeft genoeg aan t-registers. In <code>sort</code> moeten <code>v</code>, <code>n</code>, <code>i</code> en <code>j</code> de oproep van swap overleven, dus die komen in s-registers. Vertaal daarna de body: de twee voorwaarden met <code>&amp;&amp;</code> worden twee branches, en is de eerste onwaar, dan test je de tweede niet. Ten slotte bewaart de prologue <code>ra</code> en de gebruikte s-registers, en zet de epilogue ze terug.</p>`);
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
    tekst(root, `<p>Een compiler kan de code van <code>swap</code> ook rechtstreeks in <code>sort</code> zetten (<b>inlining</b>). Dan vallen de oproep en het klaarzetten van de argumenten weg. Doe je dat op veel plaatsen, dan wordt de code wel langer, en dat kan meer cache misses geven. De processor vindt dan vaker niet wat hij zoekt in zijn snelle geheugen (module 6). Het boek vergelijkt dit programma bij verschillende optimalisaties: instruction count of CPI alleen voorspellen de snelheid niet. En een beter algoritme, zoals Quicksort, wint meer dan de beste compiler. Al deze vertalingen gebeurden voor het programma startte, maar dat hoeft niet.</p>`);
    check(root, 'Waarom staat j in s3 en niet in t3?', [['t-registers zijn trager', ''], ['swap mag t-registers overschrijven', ''], ['Omdat j negatief kan zijn', '']], 1);
    return stop;
  },
});

deel(3, 'java', 'Java, JIT en lazy linking', {
  lead: 'Sommige vertalingen gebeuren pas <b>terwijl</b> het programma loopt.',
  bron: 'Aanvulling uit het boek §2.12',
  bouw(root) {
    tekst(root, `<p>Tot nu toe gebeurde alle vertaling voor het programma startte. Java doet het anders. De Java-compiler maakt geen machine code voor een echte processor, maar <b>bytecode</b>: instructies voor een bedachte machine.</p>
      ${keten([['Java-programma'], ['Compiler'], ['Bytecode', '.class'], ['Java Virtual Machine']])}
      <p>De <b>Java Virtual Machine</b> (JVM) is een <b>interpreter</b>, een programma dat die instructies één voor één uitvoert. Daardoor werkt dezelfde bytecode op elke computer met een JVM, maar interpreteren is trager dan machine code uitvoeren. Daarom heeft de JVM ook een <b>Just In Time compiler</b> (JIT), die tijdens de uitvoering de veelgebruikte methodes opzoekt en ze alsnog naar machine code van de computer vertaalt.</p>
      <p>Ook linken kan uitgesteld worden tot het nodig is. Bij <b>lazy procedure linkage</b> roept het programma een klein tussenstuk op, dat springt naar een adres uit een tabel. De eerste keer wijst dat adres naar de dynamic linker, die de echte functie zoekt en haar adres in de tabel zet. Elke volgende oproep gaat via de tabel meteen naar de functie. Wat je nooit oproept, kost zo geen linktijd. Daarmee is de weg van broncode tot lopend programma rond, en blijft over hoe de hardware die bits uitvoert.</p>`);
    check(root, 'Wat voert een JVM zonder JIT uit?', [['Machine code van de processor', ''], ['Bytecode, instructie per instructie', ''], ['Java-broncode', 'Die is al vertaald naar bytecode.']], 1);
  },
});
