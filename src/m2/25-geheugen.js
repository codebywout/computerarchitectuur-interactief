/* Module 2 · geheugen */
deel(2, 'geheugen', 'Laden en bewaren', {
  lead: 'Een processor rekent enkel met getallen die in registers staan, terwijl de meeste gegevens in het geheugen zitten. Je moet ze dus eerst ophalen, en het resultaat daarna terugschrijven.',
  bron: 'Opname 02 Les 2, 8:11–32:08 · slides 2, p. 24 · boek §2.3',
  bouw(root) {
    const P = '.data\ngetal:  .word 43      # een word met waarde 43\nresult: .word 0       # plaats voor het antwoord\n.text\nmain:\n  la   t1, getal      # t1 = adres van getal\n  lw   t2, 0(t1)      # t2 = inhoud op dat adres\n  addi t2, t2, 1\n  la   t3, result     # t3 = adres van result\n  sw   t2, 0(t3)      # bewaar t2 in result';
    tekst(root, `<p>Vergelijk het geheugen met een groot magazijn vol genummerde vakken, en de registers met een kleine werkbank. In het magazijn zelf werk je niet. Je haalt iets naar de werkbank, bewerkt het daar en legt het resultaat terug. Bijna elk programma volgt dat patroon: <b>load, reken, store</b>.</p>
      <p>Een <b>load</b> kopieert van het geheugen naar een register, een <b>store</b> van een register naar het geheugen. Voor een word heten ze <code>lw</code> (load word) en <code>sw</code> (store word).</p>
      ${code('lw t0, 8(a0)    # t0 = word op adres a0 + 8\nsw t0, 8(a0)    # word op adres a0 + 8 = t0')}
      <p>Tussen haakjes staat het <b>base register</b>, dat een adres bevat. Ervoor staat de <b>offset</b>, een constante die daarbij wordt opgeteld. Bevat a0 het adres 0x20000, dan gaan beide instructies dus over adres 0x20008.</p>
      ${tekening(420, 156, 'Register a0 bevat 0x20000. Met offset 8 kom je bij het word op 0x20008. Een load kopieert het naar t0, een store kopieert t0 naar daar.',
        label(110, 12, 'registers', 'as grijs') + label(16, 41, 'a0', 'links c') + doos(48, 26, 124, 30, '0x20000', 'geel', '', 'c') + label(16, 103, 't0', 'links c') + doos(48, 88, 124, 30, '43', 'blauw', '', 'c')
        + label(324, 12, 'geheugen', 'as grijs') + ['0x20000', '0x20004', '0x20008', '0x2000c'].map((a, i) => label(282, 41 + i * 31, a, 'rechts c as') + doos(288, 26 + i * 31, 84, 31, i === 2 ? '43' : '', i === 2 ? 'blauw' : '', '', 'c')).join('')
        + pijl([[226, 97], [176, 97]], 'b') + label(201, 84, 'lw', 'c b') + pijl([[176, 110], [226, 110]], 'g') + label(201, 126, 'sw', 'c g') + pijl([[176, 41], [226, 41]]) + pijl([[374, 41], [384, 41], [384, 103], [374, 103]]) + label(390, 72, '+8', 'links c'))}
      <p>De offset is weer een immediate van 12 bits. Je schrijft hem decimaal, of hexadecimaal met <code>0x</code> ervoor, en ook een offset van nul moet er staan, zoals in <code>0(a0)</code>.</p>
      <p>Let op de volgorde bij een store. Bij alle vorige instructies stond de bestemming vooraan, maar in <code>sw t0, 8(a0)</code> is t0 de <b>bron</b>. Een store verandert geen enkel register.</p>
      <h2>Een adres is niet de inhoud</h2>
      <p>Op huisnummer 12 kunnen vier mensen wonen, en aan het nummer zie je dat niet. Zo kan op adres 0x20000 het getal 43 staan. Een register kan het ene of het andere bevatten, en het is aan jou om te onthouden welk van de twee het is. Dit is de meest gemaakte fout bij het programmeren in assembly.</p>
      <p>Hoe weet je op welk adres iets staat? Dat kies je niet zelf. Je geeft de data een naam, een <b>label</b>, en als het programma geladen wordt, beslist systeemsoftware waar ze terechtkomt. Zo blijft je programma werken op een computer waar andere adressen vrij zijn. Met <code>la t1, getal</code> (load address) zet je het adres van het label <code>getal</code> in t1. Ook dat is een pseudo-instruction.</p>
      <h2>Een volledig programma</h2>
      <p>Een programma bestaat uit twee delen. Na de regel <code>.data</code> beschrijf je wat er bij de start in het geheugen moet staan. Dat deel wordt niet uitgevoerd. Na de regel <code>.text</code> komen de instructies. Dit programma telt 1 op bij een getal uit het geheugen en bewaart het resultaat op een andere plaats. Met <code>.word 43</code> zet je een word met waarde 43 klaar.</p>
      ${code(P)}
      ${verloop(P, ['t1', 't2', 't3'], { mem: [['getal', 'getal', 0, 4], ['result', 'result', 0, 4]] })}
      <p>Na de <code>lw</code> bestaat het getal 43 twee keer, in het geheugen en in t2. De <code>addi</code> verandert enkel de kopie in het register. Pas de <code>sw</code> past het geheugen aan, en <code>getal</code> zelf blijft 43.</p>
      <p>Vergeet je de <code>la</code>, dan gebruikt de load wat er toevallig in t1 staat. Meestal is dat geen geldig adres, en dan stopt het programma met een fout zoals ‘accessed invalid memory’. Controleer in dat geval eerst het register tussen haakjes.</p>
      <p>Heb je maar één adresregister nodig, dan is de offset handig. Omdat <code>result</code> hier 4 bytes na <code>getal</code> staat, kon je het antwoord ook bewaren met <code>sw t2, 4(t1)</code>.</p>
      <p>Een word beslaat vier adressen, maar in de instructie noem je er maar één. Welke byte staat waar?</p>`);
    kern(root, ['Vast patroon: <b>load, reken, store</b>.', '<code>offset(register)</code> betekent: het adres in dat register plus de offset.', '<code>la</code> geeft het adres, <code>lw</code> geeft de inhoud.', 'Bij een store staat de bron vooraan.', '<code>.data</code> beschrijft het geheugen bij de start, <code>.text</code> bevat de instructies.']);
  },
});

deel(2, 'bytevolgorde', 'Bytes in een word', {
  lead: 'Bewaar je <code>0x12345678</code> in het geheugen en bekijk je het daarna byte per byte, dan lees je 78 56 34 12. De bytes lijken omgekeerd te staan, en daar is een reden voor.',
  bron: 'Opnames 02 Les 2, 32:08–39:25 en 02 Les 3, 27:55–41:16 · slides 2, p. 24–26 · boek §2.3, §2.4 en §2.9',
  bouw(root) {
    tekst(root, `<p>Er is niets misgegaan. Elk adres hoort bij één byte, dus een word vult vier adressen na elkaar. In welke volgorde die vier bytes staan, moet iemand ooit kiezen, en er zijn twee redelijke mogelijkheden.</p>
      <p>Bij <b>little-endian</b> staat de minst belangrijke byte op het laagste adres, bij <b>big-endian</b> de meest belangrijke. Voor het word <code>0x12345678</code> op adres 0x1000 zie je hier het verschil.</p>
      ${tekening(420, 258, 'In het register staat 12 34 56 78. Bij big-endian komen de bytes in die volgorde in het geheugen, bij little-endian omgekeerd: 78 56 34 12.',
        ['12', '34', '56', '78'].map((t, i) => { const k = ['blauw', '', '', 'groen'][i], x = 112 + i * 76, m = x + 35, c = ['b', '', '', 'g'][i], z = 112 + (3 - i) * 76 + 35; return doos(x, 24, 70, 30, t, k, '', 'c') + pijl([[m, 82], [m, 56]], c) + doos(x, 112, 70, 32, t, k, '', 'c') + pijl([[m, 146], [z, 194]], c) + doos(z - 35, 196, 70, 30, t, k, '', 'c') + label(m, 12, `0x100${i}`, 'c as') + label(m, 242, `0x100${i}`, 'c as'); }).join('')
        + ['12', '34', '56', '78'].map((t, i) => `<path class="${['b', '', '', 'g'][i]}" d="M${147 + i * 76} 82V110"/>`).join('') + label(4, 39, 'Big-endian', 'links') + label(4, 128, 'Register', 'links vet') + label(4, 211, 'Little-endian', 'links'))}
      <p>Geen van beide is beter. RISC-V is little-endian, net als de meeste computers van vandaag. Dat ziet er achterstevoren uit, omdat wij de minst belangrijke cijfers achteraan schrijven.</p>
      <p>Zolang je hele words bewaart en laadt, merk je er niets van, want <code>lw</code> zet de bytes zelf weer goed. De volgorde wordt pas zichtbaar als je hetzelfde geheugen met een andere grootte leest, of als je data uitwisselt met een machine die het anders doet. Ook in een debugger zie je ze. Die toont het geheugen meestal in rijen van acht bytes, met links het adres van de eerste.</p>
      ${tabel(null, [['<code>0x10000</code>', '<code>7f 45 4c 46 02 01 01 00</code>'], ['<code>0x10008</code>', '<code>00 00 00 00 00 00 00 00</code>'], ['<code>0x10010</code>', '<code>02 00 f3 00 01 00 00 00</code>']])}
      <p>Welk word laadt <code>lw</code> van adres 0x10000? De eerste byte, 7f, is de minst belangrijke en komt dus rechts. Het word is <code>0x464c457f</code>.</p>
      <h2>Loads en stores van elke grootte</h2>
      <p>Niet alles is een word. Een letter is één byte, en een adres op RV64 een doubleword. Voor elke grootte is er daarom een load en een store. De letter aan het einde zegt hoe groot: <b>b</b>yte, <b>h</b>alfword, <b>w</b>ord of <b>d</b>oubleword.</p>
      ${tabel(['Grootte', 'Load signed', 'Load unsigned', 'Store'], [['1 byte', '<code>lb</code>', '<code>lbu</code>', '<code>sb</code>'], ['2 bytes', '<code>lh</code>', '<code>lhu</code>', '<code>sh</code>'], ['4 bytes', '<code>lw</code>', '<code>lwu</code> *', '<code>sw</code>'], ['8 bytes', '<code>ld</code> *', '', '<code>sd</code> *']])}
      <p>De instructies met een sterretje bestaan enkel op RV64. Bij RV32 vult een word het hele register, dus is er niets te kiezen.</p>
      <p>Waarom zijn er twee soorten loads? Laad je één byte in een register van 64 bits, dan moeten de andere 56 bits ook een waarde krijgen. Dat is precies het probleem uit <a href="#m2-overflow">Overflow en breder maken</a>. De gewone load gaat ervan uit dat de waarde signed is en doet sign extension. Met een <b>u</b> van unsigned krijg je zero extension.</p>
      <p>Stel dat vanaf het adres in a0 de bytes F8 FF 34 12 staan.</p>
      ${tabel(['Instructie', 'Leest', 'In t0 staat', 'Dat is'], [['lb', 1, 1], ['lbu', 1, 0], ['lh', 2, 1], ['lhu', 2, 0], ['lw', 4, 1]].map(([k, n, s]) => { const M = [0xF8, 0xFF, 0x34, 0x12]; let w = 0n; for (let i = 0; i < n; i++) w |= BigInt(M[i]) << BigInt(8 * i); const v = s ? BigInt.asIntN(8 * n, w) : w; return [`<code>${k} t0, 0(a0)</code>`, `<code>${M.slice(0, n).map(q => q.toString(16)).join(' ')}</code>`, `<code>${Riscv.hex(v, 16)}</code>`, Riscv.getal(v)]; }))}
      <p>De byte F8 is dus −8 of 248, naargelang de load die je kiest. Bij <code>lw</code> is de hoogste bit van de data 0, en dan geven signed en unsigned hetzelfde. Voor tekst gebruik je <code>lbu</code>, omdat tekens unsigned bytes zijn.</p>
      <p>Bij een store hoef je niet te kiezen. <code>sb</code> schrijft gewoon de laagste byte van het register weg en laat de andere vallen.</p>
      <p>Tot slot een voorbeeld waarin alles samenkomt. In t0 staat 0x123456F8, en a0 bevat een geldig adres.</p>
      ${code('sw  t0, 0(a0)    # in het geheugen: f8 56 34 12\nlb  t1, 0(a0)    # byte f8, signed: -8\nlbu t2, 0(a0)    # byte f8, unsigned: 248\nlb  t3, 3(a0)    # byte 12: 18')}
      <p>De laatste load leest op offset 3 de <b>hoogste</b> byte van het word, omdat RISC-V little-endian is. Nu je losse waarden kan laden, is een hele rij waarden de volgende stap.</p>`);
    kern(root, ['RISC-V is <b>little-endian</b>: de minst belangrijke byte staat op het laagste adres.', 'Je merkt de bytevolgorde enkel als je met een andere grootte leest of data uitwisselt.', '<code>lb</code>, <code>lh</code> en <code>lw</code> doen sign extension, <code>lbu</code>, <code>lhu</code> en <code>lwu</code> zero extension.', 'Stores hebben geen unsigned versie.']);
  },
});

deel(2, 'arrays', 'Arrays', {
  lead: 'In Python vraag je met <code>a[2]</code> het derde element van een lijst. Het geheugen kent enkel adressen, dus in assembly moet je zelf uitrekenen waar dat element staat.',
  bron: 'Opname 02 Les 2, 39:25–44:37 · slides 2, p. 27–28 · boek §2.3',
  bouw(root) {
    const P = '.data\na: .word 10, 20, 30, 40\n.text\nmain:\n  la   a0, a\n  li   a1, 3        # i = 3\n  slli t0, a1, 2    # t0 = i * 4\n  add  t0, a0, t0   # t0 = adres van a[i]\n  lw   t1, 0(t0)    # t1 = a[i]', M = '.data\nm: .word 1, 2, 3, 4\n   .word 5, 6, 7, 8\n.text\nmain:\n  la   a0, m\n  li   a1, 1        # i = 1\n  li   a2, 2        # j = 2\n  slli t0, a1, 4    # i * 16: naar rij i\n  add  t0, a0, t0   # het begin van rij i\n  slli t1, a2, 2    # j * 4\n  add  t0, t0, t1   # adres van m[i][j]\n  lw   t2, 0(t0)    # m[i][j]';
    tekst(root, `<p>Een <b>array</b> is een rij elementen van dezelfde soort. In het geheugen staan ze vlak na elkaar, zonder gaten. Voor vier words ziet dat er zo uit, met bovenaan de afstand tot het begin.</p>
      ${strook([['10', 4, '', 'a[0]'], ['20', 4, '', 'a[1]'], ['30', 4, 'groen', 'a[2]'], ['40', 4, '', 'a[3]']], { U: 24, adres: a => `+${a}`, aria: 'Array van vier words' })}
      <p>Elk word is 4 bytes groot, dus element 2 begint 2 · 4 = 8 bytes na het begin. Voor elke array geldt dezelfde formule.</p>
      <p class="formule">adres van a[i] = beginadres + i · grootte van een element</p>
      <p>Begint de array op 0x2000, dan staat a[2] op 0x2008. Bij doublewords van 8 bytes zou a[2] op 0x2010 staan, bij bytes op 0x2002. Je ziet ook waarom men vanaf 0 telt, want a[0] staat precies op het beginadres. Wie dat ene adres kent, kan aan elk element, en daarom stelt men een array voor door haar beginadres.</p>
      <p>De klassieke fout is 1 optellen om bij het volgende word te komen. Python en C houden rekening met de grootte van een element, maar in assembly doe je dat zelf.</p>
      <h2>Als je de index kent</h2>
      <p>Weet je bij het schrijven al welk element je nodig hebt, dan reken je de offset vooraf uit. Neem <code>a[5] = h + a[3]</code>, met het beginadres in a0 en h in a1. Element 3 staat 12 bytes ver en element 5 staat 20 bytes ver.</p>
      ${code('lw  t0, 12(a0)    # a[3]\nadd t0, a1, t0    # h + a[3]\nsw  t0, 20(a0)    # a[5]')}
      <h2>Als de index in een register staat</h2>
      <p>Vaak ken je de index niet vooraf, bijvoorbeeld omdat hij in een lus verandert. Een offset moet een constante zijn, dus <code>lw t1, a1(a0)</code> bestaat niet. Je berekent het adres dan zelf. Vermenigvuldigen met 4 doe je door twee plaatsen naar links te schuiven.</p>
      ${code(P)}
      ${verloop(P, ['a0', 'a1', 't0', 't1'])}
      <p>Met <code>.word 10, 20, 30, 40</code> zet je vier words na elkaar klaar. Wil je enkel plaats reserveren, dan schrijf je <code>.zero 16</code>. Dat zijn 16 bytes met waarde 0, genoeg voor vier words.</p>
      <h2>Rijen en kolommen</h2>
      <p>De formule werkt voor elementen van elke grootte. Is een element zelf een array, dan heb je een matrix. Meestal staan haar rijen na elkaar in het geheugen, zoals je bij <a href="#m2-bits">row-major order</a> zag. Hier is m een matrix van 2 rijen en 4 kolommen, met words als elementen.</p>
      ${matrixfiguur([[1, 2, 3, 4], [5, 6, 7, 8]], [1, 2])}
      <p>Een rij telt 4 words, dus 16 bytes. Om bij m[1][2] te komen, sla je eerst één rij over en dan twee words. Dat is 1 · 16 + 2 · 4 = 24 bytes na het begin. In assembly doe je de formule twee keer, een keer voor de rij en een keer voor de kolom.</p>
      ${code(M)}
      <p>Na de eerste drie instructies staat het beginadres 0x20000 in a0, 1 in a1 en 2 in a2. Daarna verloopt het zo.</p>
      ${verloop(M.replace('  slli t0', 'reken:\n  slli t0'), ['t0', 't1', 't2'], { van: 'reken' })}
      <p>Vermenigvuldigen met 16 is vier plaatsen naar links schuiven, want 2⁴ = 16.</p>
      <p>Sommige computers eisen dat een word op een veelvoud van 4 begint, een <b>alignment restriction</b>. RISC-V eist dat niet, al is uitgelijnde data meestal wel sneller.</p>
      <p>Om alle elementen te doorlopen, wil je dezelfde instructies telkens opnieuw uitvoeren. Daarvoor moet het programma kunnen springen.</p>`);
    kern(root, ['De elementen van een array staan vlak na elkaar. Het beginadres stelt de array voor.', 'Adres van a[i] = beginadres + i · <b>grootte van een element</b>.', 'Vaste index: zet de offset in de instructie. Index in een register: <code>slli</code>, <code>add</code>, dan <code>lw</code>.', 'Adres van m[i][j] = beginadres + i · <b>grootte van een rij</b> + j · grootte van een element.']);
  },
});
