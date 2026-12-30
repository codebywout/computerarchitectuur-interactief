/* Module 2 · geheugen */
deel(2, 'geheugen', 'Laden en bewaren', {
  lead: 'Je getal staat in het geheugen, maar rekenen kan enkel in registers. <b>Hoe haal je het op?</b>',
  bron: 'Les 2 en 3 · slides 2 · boek §2.3',
  bouw(root) {
    const stop = [];
    tekst(root, `<p>De meeste data staat dus niet op de plaats waar je ermee kan rekenen. Vergelijk het geheugen met een groot magazijn vol genummerde vakken, en de registers met een kleine werkbank. In het magazijn zelf werk je nooit. Je haalt iets naar de werkbank, bewerkt het en legt het resultaat terug.</p>
      ${keten([['Load', 'geheugen → register'], ['Reken', 'in registers'], ['Store', 'register → geheugen']])}
      <p>De instructies die tussen geheugen en registers kopiëren, heten <b>data transfer instructions</b>. De twee belangrijkste laden en bewaren een word.</p>
      ${code('lw t0, 8(a0)    # laad het word op adres a0 + 8 in t0\nsw t0, 8(a0)    # bewaar het word uit t0 op adres a0 + 8')}
      <p><code>lw</code> staat voor load word en <code>sw</code> voor store word. Tussen haakjes staat het <b>base register</b>, waarin een adres zit. Ervoor staat de <b>offset</b>, een vast getal dat bij dat adres wordt opgeteld. Die som is het adres dat echt gebruikt wordt, het <b>effective address</b>. De offset is een immediate van 12 bits en gaat dus weer van −2048 tot 2047. Heb je geen offset nodig, dan schrijf je <code>0(a0)</code>. Let bij een store op de volgorde. In <code>sw t0, 8(a0)</code> is t0 de <b>bron</b>, terwijl bij rekenen en laden het eerste register juist de bestemming is.</p>
      <p>Bijna iedereen verwart weleens een adres met wat er op dat adres staat. Op huisnummer 12 kunnen vier mensen wonen, en aan het nummer zie je dat niet. Zo kan op adres 0x20000 het getal 43 staan. In een register kan dan het ene of het andere zitten.</p>
      <p>Om een adres in een register te zetten, geef je het eerst een naam. Zo’n naam heet een <b>label</b>, en je kiest ze zelf, bijvoorbeeld <code>getal</code>. <code>la a0, getal</code> (load address) zet het adres dat bij die naam hoort in a0. Net als <code>li</code> is het een pseudo-instruction.</p>
      ${tabel(['Na deze instructie', 'staat in het register', 'en dat is'], [['<code>la a0, getal</code>', '0x20000', 'het <b>adres</b>'], ['<code>lw t0, 0(a0)</code>', '43', 'de <b>inhoud</b> op dat adres']])}
      <p>Een volledig programma bestaat uit twee delen. Na <code>.data</code> beschrijf je wat er <b>bij de start</b> in het geheugen staat, en dat deel wordt niet uitgevoerd. Zo zet <code>getal: .word 43</code> een word met de waarde 43 klaar, onder de naam <code>getal</code>. <code>result: .zero 4</code> reserveert 4 bytes met waarde 0. Na <code>.text</code> komen de instructies, en het label <code>main</code> zegt waar het programma begint. Het programma hieronder telt 1 op bij een getal uit het geheugen en bewaart het resultaat op een andere plaats.</p>`);
    stop.push(programma(root, 'Load, reken, store', { bron: '.data\ngetal:  .word 43      # een word: 43\nresult: .zero 4       # 4 bytes, nog 0\n.text\nmain:\n  la   a0, getal      # adres van getal\n  lw   t0, 0(a0)      # inhoud van getal\n  addi t0, t0, 1\n  sw   t0, 4(a0)      # in result', regs: ['a0', 't0'], mem: [{ naam: 'Geheugen', adres: 'getal', n: 2, namen: ['getal', 'result'] }] }, '<code>la</code> bestaat uit twee echte instructies. Daarom duurt ze hier twee stappen.'));
    tekst(root, `<p>Op welk adres de data echt terechtkomt, ligt pas vast als het programma geladen wordt, en zo hoef je zelf geen adressen bij te houden.</p>
      <p>Let ook op wat er na <code>lw</code> gebeurt. Het getal 43 bestaat dan twee keer, in het geheugen en in t0. Verander je t0, dan verandert het geheugen pas mee bij de <code>sw</code>.</p>
      <p>Dit werkt enkel als het adresregister echt een adres bevat. Vergeet je dat klaar te zetten, dan gebruikt de load wat er toevallig in het register zit.</p>`);
    stop.push(programma(root, 'Een vergeten adres', { bron: 'main:\n  # la a0, getal   <- vergeten\n  lw   t0, 0(a0)', regs: ['a0', 't0'] }, 'Hier staat er toevallig 0 in a0.'));
    tekst(root, `<p>Krijg je bij de oefeningen de melding ‘accessed invalid memory’, controleer dan eerst dat register.</p>
      `);
    tekst(root, `<p>Neem als voorbeeld <code>b = a + 7</code>, waarbij a en b words in het geheugen zijn. Het adres van a staat in a0 en dat van b in a1.</p>
      ${code('lw   t0, 0(a0)     # laad a\naddi t0, t0, 7     # reken in een register\nsw   t0, 0(a1)     # bewaar in b')}
      <p>Eén regel C wordt zo drie instructies, waarvan er maar één rekent.</p>
      <p>Tot hier lazen en schreven we altijd een heel word. Een word beslaat vier adressen, en dus kan je je afvragen welke byte op welk adres staat.</p>`);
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
    tekst(root, `<p>De bytes staan in omgekeerde volgorde, en toch is er niets misgegaan. Elk adres hoort bij één byte, dus een word vult vier adressen na elkaar. Voor de volgorde van die vier bytes zijn er twee redelijke keuzes, en computers hebben ze allebei gebruikt.</p>`);
    const d = demo(root, 'Kies de volgorde', '<p>Het word <code>0x12345678</code> wordt bewaard op adres 0x1000.</p>');
    wissel(d, 'Volgorde', [['klein', 'Little-endian (RISC-V)'], ['groot', 'Big-endian']], 'klein', (u, k) => {
      const b = [0x12, 0x34, 0x56, 0x78].map((v, i) => [v.toString(16), `b${i}`]), m = k === 'klein' ? [...b].reverse() : b;
      u.innerHTML = `<p class="codetitel">Het word in een register (belangrijkste byte links)</p>${byteRij(b, 'Register')}<p class="codetitel">In het geheugen (laagste adres links)</p>${byteRij(m.map(([t, c], i) => [t, c, `0x${(0x1000 + i).toString(16)}`]), 'Geheugen')}<p>${k === 'klein' ? 'De <b>minst</b> belangrijke byte, 78, staat op het laagste adres.' : 'De <b>meest</b> belangrijke byte, 12, staat op het laagste adres.'}</p>`;
    });
    tekst(root, `<p>Bij <b>little-endian</b> staat de minst belangrijke byte op het laagste adres. Zo werken RISC-V en de meeste computers van vandaag. Bij <b>big-endian</b> staat daar juist de meest belangrijke byte. Geen van beide is beter. Zolang je hele words laadt en bewaart, merk je er niets van, omdat <code>lw</code> de bytes zelf weer juist samenzet. Je ziet de volgorde pas als je hetzelfde geheugen met een andere grootte leest, of als je data uitwisselt met een machine die het anders doet.</p>
      <p>Met een andere grootte lezen kan inderdaad, want er bestaan loads en stores voor één, twee, vier en acht bytes.</p>
      ${tabel(['Grootte', 'Load signed', 'Load unsigned', 'Store'], [['byte (1)', '<code>lb</code>', '<code>lbu</code>', '<code>sb</code>'], ['halfword (2)', '<code>lh</code>', '<code>lhu</code>', '<code>sh</code>'], ['word (4)', '<code>lw</code>', '<code>lwu</code> (RV64)', '<code>sw</code>'], ['doubleword (8)', '<code>ld</code> (RV64)', 'niet nodig', '<code>sd</code> (RV64)']])}
      <p>De naam van de instructie zegt wat ze doet. Eerst komt <b>l</b>oad of <b>s</b>tore, dan <b>b</b>yte, <b>h</b>alfword, <b>w</b>ord of <b>d</b>oubleword, en eventueel een <b>u</b> voor unsigned. Laad je minder bytes dan er in het register passen, dan moet de rest nog gevuld worden. Dat gaat zoals bij <a href="#m2-overflow">Overflow en breder maken</a>: sign extension voor een signed waarde en zero extension voor een unsigned. Met de u kies je de tweede.</p>`);
    const e = demo(root, 'Laad met een andere grootte', '<p>In het geheugen staan vanaf het adres in a0 de bytes F8, FF, 34 en 12.</p>'), M = [0xF8, 0xFF, 0x34, 0x12];
    wissel(e, 'Instructie', ['lb', 'lbu', 'lh', 'lhu', 'lw'].map(k => [k, `${k} t0, 0(a0)`]), 'lb', (u, k) => {
      const n = { b: 1, h: 2, w: 4 }[k[1]], z = k.endsWith('u'), neg = M[n - 1] > 127, vul = !z && neg ? 'ff' : '00', H = v => v.toString(16).padStart(2, '0');
      let w = 0n; for (let i = 0; i < 8; i++) w |= BigInt(i < n ? M[i] : parseInt(vul, 16)) << BigInt(8 * i); w = BigInt.asIntN(64, w);
      u.innerHTML = `<p class="codetitel">Geheugen (laagste adres links)</p>${byteRij(M.map((v, i) => [H(v), i < n ? 'kies' : '', `+${i}`]), 'Geheugen')}<p class="codetitel">Register t0 (belangrijkste byte links)</p>${byteRij(Array.from({ length: 8 }, (_, i) => 7 - i).map(i => i < n ? [H(M[i]), 'kies'] : [vul, 'vul']), 'Register t0')}<p>${n === 1 ? 'Er wordt 1 byte geladen' : `Er worden ${n} bytes geladen`}. ${z ? 'De u betekent unsigned, dus de rest wordt 0.' : `De hoogste bit van de geladen data is ${neg ? 1 : 0}, dus de rest wordt ${neg ? 'gevuld met enen' : '0'}.`} In t0 staat <b>${Riscv.getal(w)}</b>.</p>`;
    });
    tekst(root, `<p>Voor tekst gebruik je <code>lbu</code>, omdat tekens als unsigned bytes bewaard worden. Bij een store speelt die keuze niet. De instructie <code>sb</code> schrijft de laagste byte van het register en laat de rest vallen, en daarom bestaat er geen <code>sbu</code>. In het programma hieronder komt alles samen: je bewaart een word en leest er daarna losse bytes uit. Met <code>li t0, 0x123456F8</code> komt dat getal eerst in t0. Het is te groot voor één instructie, dus maakt de assembler er twee van. Hoe dat werkt, lees je in Grote constanten en verre sprongen.</p>`);
    stop.push(programma(root, 'Bewaar een word, lees losse bytes', { bron: '.data\nplek: .zero 4\n.text\nmain:\n  la  a0, plek\n  li  t0, 0x123456F8\n  sw  t0, 0(a0)\n  lb  t1, 0(a0)     # signed\n  lbu t2, 0(a0)     # unsigned\n  lb  t3, 3(a0)', regs: ['a0', 't0', 't1', 't2', 't3'], mem: [{ naam: 'Geheugen (bytes)', adres: 'plek', n: 4, maat: 1, hex: true }] }, 'Voorspel wat er in t1, t2 en t3 komt.'));
    tekst(root, `<p>De volgorde van de bytes merk je wanneer je geheugen byte per byte bekijkt. Stel dat een debugger vanaf adres 0x10000 de bytes 7F 45 4C 46 toont. RISC-V is little-endian, dus de eerste byte is de minst belangrijke en komt rechts. <code>lw</code> laadt van dat adres daarom <code>0x464C457F</code>. Op een big-endian machine zou het 0x7F454C46 zijn.</p>`);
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
    tekst(root, `<p>Met een base register en een offset kan je nu ook met een <b>array</b> werken, een rij elementen van dezelfde soort. In het geheugen staan die elementen vlak na elkaar, zonder gaten. Neem vier words.</p>
      ${strook([['10', 4, '', 'a[0]'], ['20', 4, '', 'a[1]'], ['30', 4, 'groen', 'a[2]'], ['40', 4, '', 'a[3]']], { U: 24, adres: a => `+${a}`, aria: 'Array van vier words' })}
      <p>Elk word is 4 bytes groot, dus de adressen springen telkens 4 verder. Element 2 begint daardoor 2 · 4 = 8 bytes na het begin. In het algemeen geldt de volgende regel.</p>
      <p class="formule">adres van a[i] = beginadres + i · grootte van één element</p>
      <p>Zo zie je meteen waarom men vanaf 0 telt: a[0] staat <b>op</b> het beginadres. Wie dat adres kent, kan aan elk element, en daarom geef je een array door als één adres. Kies hieronder een grootte en een index.</p>`);
    const d = demo(root, 'Zoek het adres', '<p>De array begint op adres 0x2000.</p>'), toon = vulvak(d); let soort = 4, stand = { i: 3 };
    const vers = () => { const { i } = stand, a = 0x2000 + i * soort, N = { 1: 'bytes', 2: 'halfwords', 4: 'words', 8: 'doublewords' }[soort]; toon(`${strook(Array.from({ length: 6 }, (_, k) => [`a[${k}]`, 4, k === i ? 'groen' : '']), { U: 20, adres: q => `+${q / 4 * soort}`, aria: `Array van zes ${N}, element ${i} licht op` })}<p>${i} · ${soort} = ${i * soort} bytes na het begin. Adres: 0x2000 + ${i * soort} = <b>0x${a.toString(16).toUpperCase()}</b>.</p>`); };
    keuze(d, 'Soort element', [[1, 'byte'], [2, 'halfword'], [4, 'word'], [8, 'doubleword']], 4, v => { soort = +v; vers(); });
    regelaars(d, [['i', 'Index i', 0, 5, 1, 3]], v => { stand = v; vers(); }, 0);
    tekst(root, `<p>Ken je de index al wanneer je het programma schrijft, dan reken je de offset zelf uit en zet je die in de instructie. Voor a[2] in een array van words wordt dat <code>lw t0, 8(a0)</code>.</p>`);
    tekst(root, `<p>Neem <code>a[5] = h + a[3]</code>, met een array van words. Het beginadres staat in a0 en h in a1. a[3] staat 3 · 4 = 12 bytes ver, en a[5] staat 5 · 4 = 20 bytes ver. In de instructies staan dus 12 en 20, niet 3 en 5.</p>
      ${code('lw  t0, 12(a0)    # a[3]\nadd t0, a1, t0    # h + a[3]\nsw  t0, 20(a0)    # a[5]')}`);
    tekst(root, `<p>Vaak ligt i niet vast, bijvoorbeeld omdat het in een lus telkens verandert. Dan moet het programma het adres zelf berekenen, want de offset moet een constante zijn en <code>lw t0, a1(a0)</code> bestaat niet. Je telt dus eerst i · 4 bij het beginadres op. Maal 4 doe je door 2 plaatsen naar links te schuiven.</p>`);
    const stop = programma(root, 'Lees a[i]', { bron: '.data\na: .word 10, 20, 30, 40\n.text\nmain:\n  la   a0, a\n  li   a1, 3        # i = 3\n  slli t0, a1, 2    # i * 4\n  add  t0, a0, t0   # adres van a[i]\n  lw   t1, 0(t0)    # a[i]', regs: ['a0', 'a1', 't0', 't1'], mem: [{ naam: 'Array a', adres: 'a', n: 4, namen: ['a[0]', 'a[1]', 'a[2]', 'a[3]'] }] });
    tekst(root, `<p>De klassieke fout is 1 optellen om bij het volgende element te komen. Het volgende word staat <b>4</b> adressen verder. C en Python verbergen dat voor je, maar in assembly moet je er zelf aan denken. Dezelfde formule werkt voor elementen van elke grootte. Is een element zelf weer een array, dan krijg je een tabel met rijen en kolommen.</p>
      <p>Sommige computers eisen ook dat een word op een veelvoud van 4 begint, een <b>alignment restriction</b>. RISC-V eist dat niet, al kan uitgelijnde data wel sneller geladen worden.</p>
      <p>Alle programma’s tot nu liepen gewoon van boven naar beneden. Om alle elementen van een array af te gaan, moet een programma kunnen kiezen en herhalen.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Een array van doublewords begint op 0x2000. Waar staat element 5?', juist: 0, uitleg: '5 · 8 = 40 = 0x28.', opties: [['0x2028'], ['0x2005', 'Je moet de index met de grootte vermenigvuldigen.'], ['0x2014', 'Dat klopt voor words van 4 bytes.'], ['0x2040', '40 is decimaal. Hexadecimaal is dat 28.']] },
      { v: 'a0 is het begin van een array van halfwords. Welke instructie laadt a[7]?', juist: 1, uitleg: 'Een halfword is 2 bytes, dus 7 · 2 = 14.', opties: [['lh t0, 7(a0)', 'Dat is het midden van een element.'], ['lh t0, 14(a0)'], ['lw t0, 14(a0)', 'lw leest 4 bytes, dus ook een stuk van a[8].']] },
    ]);
    kern(root, ['Elementen staan <b>vlak na elkaar</b>. Het beginadres stelt de array voor.', 'Adres van a[i] = begin + i · <b>grootte van een element</b>.', 'Vaste index: reken de offset zelf uit. Index in een register: <code>slli</code>, <code>add</code>, en dan <code>lw</code>.']);
    return stop;
  },
});
