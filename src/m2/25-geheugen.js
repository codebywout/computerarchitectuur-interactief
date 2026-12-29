/* Module 2 · geheugen */
deel(2, 'geheugen', 'Laden en bewaren', {
  lead: 'Je getal staat in het geheugen, maar rekenen kan enkel in registers. <b>Hoe haal je het op?</b>',
  bron: 'Les 2 en 3 · slides 2 · boek §2.3',
  bouw(root) {
    const stop = [];
    tekst(root, `<h2>Een magazijn en een werkbank</h2>
      <p>Het geheugen is een groot magazijn met genummerde vakken. De registers zijn een kleine werkbank. Je werkt nooit in het magazijn zelf. Je haalt iets naar de werkbank, bewerkt het, en legt het resultaat terug.</p>
      ${keten([['Load', 'geheugen → register'], ['Reken', 'in registers'], ['Store', 'register → geheugen']])}
      <p>Bijna elk programma bestaat uit dit patroon. De instructies die kopiëren tussen geheugen en registers heten <b>data transfer instructions</b>.</p>
      <h2>Het adres opgeven</h2>
      ${code('lw t0, 8(a0)    # laad het word op adres a0 + 8 in t0\nsw t0, 8(a0)    # bewaar het word uit t0 op adres a0 + 8')}
      <p><code>lw</code> is load word, <code>sw</code> is store word. Tussen haakjes staat het <b>base register</b>: daarin zit een adres. Het getal ervoor is de <b>offset</b>. De som van de twee is het adres dat gebruikt wordt. De offset is een immediate van 12 bits, dus ook hier van −2048 tot 2047. Wil je geen offset, schrijf dan <code>0(a0)</code>.</p>
      ${kader('Let op de volgorde bij een store', '<p>Bij <code>sw t0, 8(a0)</code> is t0 de <b>bron</b>. Anders dan bij rekenen en laden verandert het eerste register hier niet.</p>', 'let')}
      <h2>Een adres is niet de inhoud</h2>
      <p>Dit is de fout die bijna iedereen één keer maakt. Op huisnummer 12 wonen 4 mensen. Het nummer 12 zegt niets over het aantal bewoners. Net zo kan op adres 0x20000 het getal 43 staan. In een register kan het ene of het andere zitten:</p>
      ${tabel(['Na deze instructie', 'staat in het register', 'en dat is'], [['<code>la a0, getal</code>', '0x20000', 'het <b>adres</b>'], ['<code>lw t0, 0(a0)</code>', '43', 'de <b>inhoud</b> op dat adres']])}
      <p><code>la</code> (load address) is een pseudo-instruction. Je geeft een naam, en krijgt het adres dat bij die naam hoort.</p>
      <h2>Een volledig programma</h2>
      <p>We tellen 1 op bij een getal in het geheugen, en bewaren het resultaat op een andere plaats. Een assemblyprogramma heeft twee delen. Na <code>.data</code> beschrijf je wat er <b>bij de start</b> in het geheugen staat. Dat wordt niet uitgevoerd. Na <code>.text</code> staan de instructies.</p>`);
    stop.push(programma(root, 'Load, reken, store', { bron: '.data\ngetal:  .word 43      # een word met waarde 43\nresult: .zero 4       # 4 bytes met waarde 0\n.text\nmain:\n  la   a0, getal      # adres van getal\n  lw   t0, 0(a0)      # inhoud van getal\n  addi t0, t0, 1\n  sw   t0, 4(a0)      # result staat 4 bytes verder', regs: ['a0', 't0'], mem: [{ naam: 'Geheugen', adres: 'getal', n: 2, namen: ['getal', 'result'] }] }, '<code>la</code> bestaat uit twee echte instructies. Daarom duurt ze hier twee stappen.'));
    tekst(root, `<p><code>getal</code> en <code>result</code> zijn <b>labels</b>: namen voor een adres. Jij kiest de naam, en het echte adres wordt later ingevuld. Dat is handig, want je weet vooraf niet waar je data terechtkomt.</p>
      <p>Na <code>lw</code> bestaat het getal 43 twee keer: in het geheugen en in t0. Verander je t0, dan verandert het geheugen niet mee. Dat gebeurt pas bij de <code>sw</code>.</p>
      <h2>Als het adres niet bestaat</h2>
      <p>Vergeet je het adres klaar te zetten, dan gebruikt de load wat er toevallig in het register zit:</p>`);
    stop.push(programma(root, 'Een vergeten adres', { bron: 'main:\n  # la a0, getal   <- vergeten\n  lw   t0, 0(a0)', regs: ['a0', 't0'] }, 'Hier staat er toevallig 0 in a0.'));
    tekst(root, `<p>Krijg je bij de oefeningen “accessed invalid memory”, controleer dan eerst of het register met het adres wel een adres bevat.</p>`);
    uitgewerkt(root, 'Vertaal b = a + 7', 'De variabelen a en b zijn words in het geheugen. Het adres van a staat in a0, dat van b in a1.', ['Laad a: <code>lw t0, 0(a0)</code>.', 'Reken in een register: <code>addi t0, t0, 7</code>.', 'Bewaar in b: <code>sw t0, 0(a1)</code>.', 'Drie instructies voor één regel C, waarvan er maar één rekent.']);
    quiz(root, 'Even controleren', [
      { v: 'a0 bevat 0x20010. Op dat adres staat het word 5. Wat staat er in t0 na lw t0, 0(a0)?', juist: 0, uitleg: 'Een load haalt de inhoud op.', opties: [['5'], ['0x20010', 'Dat is het adres, en dat staat in a0.'], ['0']] },
      { v: 'Hoe tel je 1 op bij een word in het geheugen?', juist: 2, uitleg: 'Rekenen kan enkel in registers.', opties: [['Met één addi', 'addi werkt enkel op registers.'], ['Met addi en dan sw', 'Je moet de oude waarde eerst ophalen.'], ['Met lw, addi en sw']] },
      { v: 'Welk register verandert door sw t1, 4(a0)?', juist: 2, uitleg: 'Enkel het geheugen op adres a0 + 4 verandert.', opties: [['t1'], ['a0'], ['Geen enkel']] },
    ]);
    kern(root, ['Patroon: <b>load, reken, store</b>.', 'Adres = <b>base register + offset</b>, geschreven als <code>offset(register)</code>.', 'Een adres is niet de inhoud. <code>la</code> geeft het adres, <code>lw</code> geeft de inhoud.', 'Bij een store is het eerste register de bron.', 'Een ongeldig adres geeft een <b>fault</b>.']);
    return stop;
  },
});

/* Een doubleword-register als 8 bytes. bytes van hoog naar laag: [tekst, klasse] */
const byteRij = (l, naam) => `<div class="schuif"><div class="byterij" role="img" aria-label="${naam}: ${l.map(q => q[0]).join(' ')}">${l.map(([t, c, o]) => `<span class="${c || ''}"><b>${t}</b>${o === undefined ? '' : `<small>${o}</small>`}</span>`).join('')}</div></div>`;

deel(2, 'bytevolgorde', 'Bytes in een word', {
  lead: 'Je bewaart <code>0x12345678</code> en kijkt daarna byte per byte in het geheugen. Er staat <b>78 56 34 12</b>. Wat is hier gebeurd?',
  bron: 'Les 2 en 3 · slides 2 · boek §2.3, §2.4 en §2.9',
  bouw(root) {
    const stop = [], T = 0x12345678;
    tekst(root, `<h2>Een word is vier adressen groot</h2>
      <p>Elk adres hoort bij één byte. Een word heeft vier bytes, dus het vult vier adressen. Welke byte komt eerst? Er zijn twee redelijke keuzes, en computers hebben ze allebei gebruikt.</p>`);
    const d = demo(root, 'Kies de volgorde', '<p>Het word <code>0x12345678</code> wordt bewaard op adres 0x1000.</p>');
    wissel(d, 'Volgorde', [['klein', 'Little-endian (RISC-V)'], ['groot', 'Big-endian']], 'klein', (u, k) => {
      const b = [0x12, 0x34, 0x56, 0x78].map((v, i) => [v.toString(16), `b${i}`]), m = k === 'klein' ? [...b].reverse() : b;
      u.innerHTML = `<p class="codetitel">Het word in een register (belangrijkste byte links)</p>${byteRij(b, 'Register')}<p class="codetitel">In het geheugen (laagste adres links)</p>${byteRij(m.map(([t, c], i) => [t, c, `0x${(0x1000 + i).toString(16)}`]), 'Geheugen')}<p>${k === 'klein' ? 'De <b>minst</b> belangrijke byte, 78, staat op het laagste adres.' : 'De <b>meest</b> belangrijke byte, 12, staat op het laagste adres.'}</p>`;
    });
    tekst(root, `${kader('Little-endian en big-endian', '<p><b>Little-endian</b>: de minst belangrijke byte staat op het laagste adres. Zo werken RISC-V en de meeste computers van vandaag. <b>Big-endian</b>: de meest belangrijke byte staat op het laagste adres.</p>')}
      <p>Geen van beide is beter. Laad en bewaar je altijd hele words, dan merk je er niets van: <code>lw</code> zet de bytes zelf weer in de juiste volgorde. Je merkt het pas als je hetzelfde geheugen met een <b>andere grootte</b> leest, of als je data uitwisselt met een andere machine.</p>
      <h2>Kleiner of groter dan een word</h2>
      ${tabel(['Grootte', 'Load signed', 'Load unsigned', 'Store'], [['byte (1)', '<code>lb</code>', '<code>lbu</code>', '<code>sb</code>'], ['halfword (2)', '<code>lh</code>', '<code>lhu</code>', '<code>sh</code>'], ['word (4)', '<code>lw</code>', '<code>lwu</code> (RV64)', '<code>sw</code>'], ['doubleword (8)', '<code>ld</code> (RV64)', 'niet nodig', '<code>sd</code> (RV64)']])}
      <p>De letters helpen: <b>l</b>oad of <b>s</b>tore, dan <b>b</b>yte, <b>h</b>alf, <b>w</b>ord of <b>d</b>oubleword, en een <b>u</b> voor unsigned.</p>
      <h2>Waarmee vul je de rest van het register?</h2>
      <p>Een register van RV64 heeft 8 bytes. Laad je er maar één, dan blijven er 7 over. Je kent het antwoord al uit <a href="#m2-overflow">Overflow en breder maken</a>: sign extension voor signed, zero extension voor unsigned. De letter u in de instructie kiest.</p>`);
    const e = demo(root, 'Laad met een andere grootte', '<p>In het geheugen staan vanaf het adres in a0 de bytes F8, FF, 34 en 12.</p>'), M = [0xF8, 0xFF, 0x34, 0x12];
    wissel(e, 'Instructie', ['lb', 'lbu', 'lh', 'lhu', 'lw'].map(k => [k, `${k} t0, 0(a0)`]), 'lb', (u, k) => {
      const n = { b: 1, h: 2, w: 4 }[k[1]], z = k.endsWith('u'), neg = M[n - 1] > 127, vul = !z && neg ? 'ff' : '00', H = v => v.toString(16).padStart(2, '0');
      let w = 0n; for (let i = 0; i < 8; i++) w |= BigInt(i < n ? M[i] : parseInt(vul, 16)) << BigInt(8 * i); w = BigInt.asIntN(64, w);
      u.innerHTML = `<p class="codetitel">Geheugen (laagste adres links)</p>${byteRij(M.map((v, i) => [H(v), i < n ? 'kies' : '', `+${i}`]), 'Geheugen')}<p class="codetitel">Register t0 (belangrijkste byte links)</p>${byteRij(Array.from({ length: 8 }, (_, i) => 7 - i).map(i => i < n ? [H(M[i]), 'kies'] : [vul, 'vul']), 'Register t0')}<p>${n === 1 ? 'Er wordt 1 byte geladen' : `Er worden ${n} bytes geladen`}. ${z ? 'De u betekent unsigned, dus de rest wordt 0.' : `De hoogste bit van de geladen data is ${neg ? 1 : 0}, dus de rest wordt ${neg ? 'gevuld met enen' : '0'}.`} In t0 staat <b>${Riscv.getal(w)}</b>.</p>`;
    });
    tekst(root, `<p>Letters bewaar je als unsigned bytes. Voor tekst gebruik je dus <code>lbu</code>.</p>
      <p>Een store heeft dit probleem niet. <code>sb</code> schrijft de laagste byte van het register en laat de rest vallen. Daarom bestaat er geen <code>sbu</code>. Voor <code>lw</code> op RV32 is er ook niets te vullen: het word past precies.</p>`);
    stop.push(programma(root, 'Bewaar een word, lees losse bytes', { bron: '.data\nplek: .zero 4\n.text\nmain:\n  la  a0, plek\n  li  t0, 0x123456F8\n  sw  t0, 0(a0)\n  lb  t1, 0(a0)     # signed\n  lbu t2, 0(a0)     # unsigned\n  lb  t3, 3(a0)', regs: ['a0', 't0', 't1', 't2', 't3'], mem: [{ naam: 'Geheugen (bytes)', adres: 'plek', n: 4, maat: 1, hex: true }] }, 'Voorspel wat er in t1, t2 en t3 komt.'));
    uitgewerkt(root, 'Een word samenstellen', 'Een debugger toont vanaf adres 0x10000 de bytes 7F 45 4C 46. Welk word laadt lw van dat adres op RISC-V?', ['RISC-V is little-endian, dus de eerste byte is de minst belangrijke. Die komt rechts.', 'Zet de bytes in omgekeerde volgorde: 46 4C 45 7F.', 'Het word is <code>0x464C457F</code>.', 'Op een big-endian machine zou het 0x7F454C46 zijn.']);
    quiz(root, 'Even controleren', [
      { v: 'Op adres 0x100 staat het word 0xAABBCCDD (little-endian). Wat laadt lbu t0, 1(a0) als a0 = 0x100?', juist: 1, uitleg: 'Op 0x100 staat DD, op 0x101 staat CC.', opties: [['0xBB', 'Dat krijg je bij big-endian.'], ['0xCC'], ['0xDD', 'Dat staat op offset 0.']] },
      { v: 'Een byte bevat 0x80. Wat staat er na lb in het register?', juist: 0, uitleg: 'De hoogste bit is 1, dus sign extension vult aan met enen: −128.', opties: [['−128'], ['128', 'Dat geeft lbu.'], ['0']] },
      { v: 'Een byte bevat 0x25. Maakt het uit of je lb of lbu gebruikt?', juist: 1, uitleg: 'De hoogste bit is 0. Beide vullen dus aan met nullen.', opties: [['Ja'], ['Nee']] },
    ]);
    kern(root, ['RISC-V is <b>little-endian</b>: de minst belangrijke byte staat op het laagste adres.', 'Je merkt de bytevolgorde enkel als je met een andere grootte leest, of data uitwisselt.', '<code>lb</code>, <code>lh</code> en <code>lw</code> doen <b>sign extension</b>. Met een <code>u</code> erbij wordt het <b>zero extension</b>.']);
    return stop;
  },
});

deel(2, 'arrays', 'Arrays', {
  lead: 'In Python schrijf je <code>a[2]</code>. In het geheugen bestaan enkel adressen. <b>Waar staat element 2?</b>',
  bron: 'Les 2 · slides 2 · boek §2.3 en §2.22',
  bouw(root) {
    tekst(root, `<p>Een <b>array</b> is een rij elementen van dezelfde soort. In het geheugen staan ze vlak achter elkaar, zonder gaten. Neem vier words: 10, 20, 30 en 40.</p>
      ${strook([['10', 4, '', 'a[0]'], ['20', 4, '', 'a[1]'], ['30', 4, 'groen', 'a[2]'], ['40', 4, '', 'a[3]']], { U: 24, adres: a => `+${a}`, aria: 'Array van vier words' })}
      <p>Elk word is 4 bytes, dus de adressen springen telkens met 4. Element 2 begint op 2 · 4 = 8 bytes na het begin.</p>
      <p class="formule">adres van a[i] = beginadres + i · grootte van één element</p>
      <p>Daarom telt men vanaf 0: a[0] staat <b>op</b> het beginadres. Wie het beginadres kent, kan aan elk element. Een array geef je dus door als één adres.</p>`);
    const d = demo(root, 'Zoek het adres', '<p>De array begint op adres 0x2000.</p>'), toon = vulvak(d); let soort = 4, stand = { i: 3 };
    const vers = () => { const { i } = stand, a = 0x2000 + i * soort, N = { 1: 'bytes', 2: 'halfwords', 4: 'words', 8: 'doublewords' }[soort]; toon(`${strook(Array.from({ length: 6 }, (_, k) => [`a[${k}]`, 4, k === i ? 'groen' : '']), { U: 20, adres: q => `+${q / 4 * soort}`, aria: `Array van zes ${N}, element ${i} licht op` })}<p>${i} · ${soort} = ${i * soort} bytes na het begin. Adres: 0x2000 + ${i * soort} = <b>0x${a.toString(16).toUpperCase()}</b>.</p>`); };
    keuze(d, 'Soort element', [[1, 'byte'], [2, 'halfword'], [4, 'word'], [8, 'doubleword']], 4, v => { soort = +v; vers(); });
    regelaars(d, [['i', 'Index i', 0, 5, 1, 3]], v => { stand = v; vers(); }, 0);
    tekst(root, `<h2>De index is een vast getal</h2>
      <p>Is de index bekend, dan reken je de offset zelf uit en schrijf je hem in de instructie. Voor a[2] met words: <code>lw t0, 8(a0)</code>.</p>`);
    uitgewerkt(root, 'Vertaal a[5] = h + a[3]', 'De array bevat words. Het beginadres staat in a0 en h in a1.', ['a[3] staat 3 · 4 = 12 bytes ver, a[5] staat 5 · 4 = 20 bytes ver.', code('lw  t0, 12(a0)    # a[3]\nadd t0, a1, t0    # h + a[3]\nsw  t0, 20(a0)    # a[5]'), 'Let op: 12 en 20, niet 3 en 5.']);
    tekst(root, `<h2>De index staat in een register</h2>
      <p>Verandert i tijdens het programma, dan moet het programma het adres zelf berekenen. <code>lw t0, a1(a0)</code> bestaat niet: de offset moet een constante zijn. Maal 4 doe je door 2 plaatsen naar links te schuiven.</p>`);
    const stop = programma(root, 'Lees a[i]', { bron: '.data\na: .word 10, 20, 30, 40\n.text\nmain:\n  la   a0, a\n  li   a1, 3        # i = 3\n  slli t0, a1, 2    # i * 4\n  add  t0, a0, t0   # adres van a[i]\n  lw   t1, 0(t0)    # a[i]', regs: ['a0', 'a1', 't0', 't1'], mem: [{ naam: 'Array a', adres: 'a', n: 4, namen: ['a[0]', 'a[1]', 'a[2]', 'a[3]'] }] });
    tekst(root, `${kader('Klassieke fout', '<p>Het volgende word staat <b>4</b> adressen verder, niet 1. C en Python verbergen dat voor jou. In assembly moet je er zelf aan denken.</p>', 'let')}
      <p>De formule werkt voor elementen van elke grootte. Dat kan ook een array zijn: zo maak je een tabel met rijen en kolommen.</p>
      <h2>Uitlijning</h2>
      <p>Sommige computers eisen dat een word op een veelvoud van 4 staat. Dat heet een <b>alignment restriction</b>. RISC-V eist het niet, maar uitgelijnde data laden kan sneller zijn.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Een array van doublewords begint op 0x2000. Waar staat element 5?', juist: 0, uitleg: '5 · 8 = 40 = 0x28.', opties: [['0x2028'], ['0x2005', 'Je moet de index met de grootte vermenigvuldigen.'], ['0x2014', 'Dat klopt voor words van 4 bytes.'], ['0x2040', '40 is decimaal. Hexadecimaal is dat 28.']] },
      { v: 'a0 is het begin van een array van halfwords. Welke instructie laadt a[7]?', juist: 1, uitleg: 'Een halfword is 2 bytes, dus 7 · 2 = 14.', opties: [['lh t0, 7(a0)', 'Dat is het midden van een element.'], ['lh t0, 14(a0)'], ['lw t0, 14(a0)', 'lw leest 4 bytes, dus ook een stuk van a[8].']] },
    ]);
    kern(root, ['Elementen staan <b>vlak na elkaar</b>. Het beginadres stelt de array voor.', 'Adres van a[i] = begin + i · <b>grootte van een element</b>.', 'Vaste index: reken de offset zelf uit. Index in een register: <code>slli</code>, <code>add</code>, en dan <code>lw</code>.']);
    return stop;
  },
});
