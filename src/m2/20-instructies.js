/* Module 2 · registers en rekeninstructies */
deel(2, 'toestand', 'Registers en geheugen', {
  lead: 'Als een programma loopt, verandert er bij elke stap iets in de computer. Bij RISC-V zijn er maar enkele plaatsen waar dat kan, en die leer je hier kennen.',
  bron: 'Opnames 02 Les 1, 16:27–24:39 en 02 Les 3, 10:49–26:00 · slides 2, p. 12–14 en 16 · boek §2.3 en §2.8',
  bouw(root) {
    tekst(root, `<p>Je kan een computer zien als een machine die telkens in een bepaalde <b>toestand</b> is. Elke instructie verandert een klein stukje daarvan, en zo gaat hij stap voor stap van een begintoestand naar een toestand waarin het antwoord klaarstaat. Bij RISC-V bestaat de toestand uit 32 registers, het geheugen en de program counter.</p>
      <h2>De registers</h2>
      <p>Een <b>register</b> is een kleine opslagplaats in de processor zelf. Er zijn er 32, van <code>x0</code> tot <code>x31</code>, en samen vormen ze de <b>register file</b>. Je kan ze vergelijken met variabelen, met dat verschil dat het aantal en de namen vastliggen. Rekenen kan enkel met getallen die in een register staan.</p>
      <p>Register <code>x0</code> is bijzonder. Er staat altijd 0 in, en wat je erin schrijft, verdwijnt. Dat lijkt nutteloos, maar straks zie je dat het heel wat instructies uitspaart. De andere registers hebben bij de start geen vaste waarde. Zet er dus altijd zelf iets in voor je ze gebruikt.</p>
      <p>Naast hun nummer hebben registers een naam die zegt waarvoor ze dienen. In code gebruik je bijna altijd die naam.</p>
      ${tabel(['Naam', 'Register', 'Waarvoor'], [['<code>zero</code>', 'x0', 'altijd 0'], ['<code>ra</code>', 'x1', 'return address: waar een functie naartoe terugkeert'], ['<code>sp</code>', 'x2', 'stack pointer'], ['<code>gp</code>, <code>tp</code>', 'x3, x4', 'global pointer en thread pointer'], ['<code>t0</code>–<code>t6</code>', 'x5–x7, x28–x31', 'tijdelijke waarden'], ['<code>s0</code>–<code>s11</code>', 'x8, x9, x18–x27', 'waarden die bewaard moeten blijven (s0 heet ook fp)'], ['<code>a0</code>–<code>a7</code>', 'x10–x17', 'argumenten van een functie, met het resultaat in a0 en eventueel a1']])}
      <p>Deze namen horen bij een afspraak, de <b>Application Binary Interface</b> (ABI). De hardware controleert ze niet, maar zonder zo’n afspraak zouden functies van verschillende makers niet kunnen samenwerken. Voorlopig volstaan de t- en a-registers. De rest heb je nodig bij <a href="#m2-functies">Functies oproepen</a>.</p>
      <h2>32 of 64 bits</h2>
      <p>Hoe breed een register is, hangt af van de versie van RISC-V. Bij <b>RV32I</b> zijn het 32 bits, bij <b>RV64I</b> 64. Die breedte heet het <b>machine word</b>. Let op de verwarring. Een gewoon word is in RISC-V altijd 32 bits, ook op een machine van 64 bits. De slides en het boek gebruiken RV32I voor kleine voorbeelden. De oefeningen en de voorbeelden op deze site zijn voor RV64I. Je herkent het in een <b>debugger</b>, een programma waarmee je een ander programma stap voor stap bekijkt. Toont die 16 hexadecimale cijfers per register, dan heb je een machine van 64 bits.</p>
      <h2>Het geheugen</h2>
      <p>Met 32 registers van 4 bytes kan je maar 128 bytes bewaren. Al de rest staat in het <b>geheugen</b>, de lange rij bytes met elk een adres. Een adres is even breed als een register. Met 32 bits kan je dus 2${hoog(32)} bytes aanduiden, of 4 GiB. Voor een gewone laptop is dat al te weinig, en daarom gebruikt men nu 64 bits. Zoveel geheugen, 2${hoog(64)} bytes, bestaat in geen enkele computer.</p>
      <p>De meeste adressen horen dus nergens bij, en daarom noemen de slides het geheugen een <b>partial map</b> van adressen naar bytes. Gebruik je een adres dat niet bestaat, bijvoorbeeld 0, dan stopt het programma met een fout, een <b>fault</b>. Soms hoort een adres niet bij geheugen maar bij een toestel, zoals een sensor die je uitleest alsof het een byte is.</p>
      <p>Waarom maakt men niet gewoon meer registers? Omdat een kleine verzameling sneller is dan een grote, een principe dat het boek <i>smaller is faster</i> noemt. Volgens cijfers uit het boek duurt een register lezen ongeveer 0,25 ns en het geheugen lezen 50 ns, 200 keer langer. Heeft een programma meer variabelen dan registers, dan zet de compiler de minst gebruikte in het geheugen. Dat heet <b>spilling</b>.</p>
      <h2>De program counter</h2>
      <p>Een programma is een genummerde lijst instructies die normaal na elkaar worden uitgevoerd. De <b>program counter</b> (PC) is een apart register met het adres van de instructie die aan de beurt is.</p>
      <p>Er zijn drie soorten instructies om die toestand te veranderen. <b>Computation instructions</b> rekenen met registers, <b>data transfer instructions</b> kopiëren tussen registers en geheugen, en <b>branch instructions</b> veranderen de program counter. We bekijken ze in die volgorde.</p>
      <p>Alles samen ziet de toestand er zo uit. De pijlen zijn de data transfer instructions.</p>
      ${tekening(420, 200, 'Links de processor met de program counter en de registers x0 tot x31, rechts het geheugen met een adres per byte. Instructies kopiëren in beide richtingen.',
        doos(4, 4, 176, 192, '', 'leeg') + label(92, 20, 'processor', 'vet') + label(18, 47, 'PC', 'links') + doos(60, 34, 106, 26, '0x10000', 'geel', '', 'c')
        + ['x0', 'x1', 'x2', '…', 'x31'].map((r, i) => label(18, 82 + i * 24, r, 'links c') + (r === '…' ? '' : doos(60, 70 + i * 24, 106, 24, i ? '' : '0', 'blauw', '', 'c'))).join('')
        + label(352, 20, 'geheugen', 'vet') + ['0', '1', '2', '3', '…'].map((r, i) => (r === '…' ? label(352, 48 + i * 28, '…') : label(292, 48 + i * 28, r, 'rechts c') + doos(300, 34 + i * 28, 104, 28, '1 byte', 'groen', '', 'as'))).join('')
        + pijl([[272, 96], [184, 96]]) + label(228, 82, 'kopiëren', 'as') + pijl([[184, 122], [272, 122]]))}`);
    kern(root, ['De toestand bestaat uit <b>32 registers</b>, het <b>geheugen</b> en de <b>PC</b>.', 'Rekenen kan enkel met registers. <code>x0</code> is altijd 0.', 'Een word is altijd 32 bits. Een register is 32 bits op RV32 en 64 bits op RV64.', 'Niet elk adres bestaat. Een ongeldig adres geeft een fault.']);
  },
});

deel(2, 'rekenen', 'Rekenen met registers', {
  lead: 'In Python schrijf je <code>f = (g + h) - (i + 3)</code> in één regel, maar een processor doet per instructie maar één bewerking. Je moet zo’n berekening dus opsplitsen in kleine stappen.',
  bron: 'Opname 02 Les 1, 37:33–48:23 · slides 2, p. 16–18 · boek §2.2 en §2.3',
  bouw(root) {
    tekst(root, `<p>De eenvoudigste instructie telt twee registers op en zet de som in een derde.</p>
      ${code('add t0, a0, a1    # t0 = a0 + a1')}
      <p>De bestemming staat vooraan en heet <b>rd</b> (register destination). Daarna komen de twee bronnen, <b>rs1</b> en <b>rs2</b> (register source). Wat na <code>#</code> staat, is commentaar. Aftrekken gaat net zo met <code>sub</code>, en dan telt de volgorde. Zo berekent <code>sub t0, a0, a1</code> het verschil a0 − a1. De bronnen veranderen niet, tenzij je ze zelf ook als bestemming kiest.</p>
      <p>Elke rekeninstructie heeft precies drie operanden. Dat lijkt streng, maar een schakeling voor een vast aantal is veel eenvoudiger te bouwen. Het boek noemt dat <i>simplicity favors regularity</i>.</p>
      <h2>Rekenen met een constante</h2>
      <p>Vaak is een van de twee getallen een vaste waarde, zoals bij ‘tel er 1 bij op’. Dan gebruik je <code>addi</code> (add immediate).</p>
      ${code('addi t0, t0, 1    # t0 = t0 + 1')}
      <p>Een constante die in de instructie zelf zit, heet een <b>immediate</b>. De processor hoeft ze niet eerst op te halen, en dat scheelt, want meer dan de helft van de rekeninstructies in echte programma’s gebruikt er een. Een immediate krijgt wel maar 12 bits en is signed. Ze gaat dus van −2048 tot 2047. Een instructie <code>subi</code> bestaat niet, want 5 aftrekken is hetzelfde als −5 optellen.</p>
      <h2>Een langere uitdrukking</h2>
      <p>Voor f = (g + h) − (i + 3) werk je zoals op papier, eerst de haakjes, dan het verschil. Spreek vooraf af waar alles staat. Wij kiezen g, h en i in a0, a1 en a2, gebruiken t0 en t1 voor de tussenresultaten en zetten f in a0.</p>
      ${code('add  t0, a0, a1    # t0 = g + h\naddi t1, a2, 3     # t1 = i + 3\nsub  a0, t0, t1    # f = t0 - t1')}
      <p>Met g = 10, h = 7 en i = 2 verloopt dat zo. Vet is wat de instructie veranderde.</p>
      ${verloop('add  t0, a0, a1\naddi t1, a2, 3\nsub  a0, t0, t1', ['a0', 'a1', 'a2', 't0', 't1'], { start: { a0: 10, a1: 7, a2: 2 } })}
      <p>De oude waarde van g is nu weg, want een register onthoudt niet wat er vroeger in stond. Heb je g later nog nodig, dan kies je voor f een ander register.</p>
      <p>Soms spaar je een instructie uit door even na te denken. Voor a = b − c + 2 · d hoef je niet te vermenigvuldigen, want 2 · d is d + d. Met b, c en d in a0, a1 en a2 krijg je deze instructies.</p>
      ${code('sub a0, a0, a1    # b - c\nadd t0, a2, a2    # 2 * d\nadd a0, a0, t0    # b - c + 2 * d')}
      <h2>Kortere namen</h2>
      <p>Hoe zet je het getal 5 in een register? Daar bestaat geen instructie voor, en dat hoeft ook niet. Je telt 5 op bij het register dat altijd 0 is, dus met <code>addi t0, zero, 5</code>. Omdat je dat zo vaak nodig hebt, mag je het korter schrijven als <code>li t0, 5</code> (load immediate).</p>
      <p>Zo’n kortere schrijfwijze heet een <b>pseudo-instruction</b>. De processor kent ze niet. De <b>assembler</b>, het programma dat assembly in bits omzet, vervangt ze door de echte instructie. Deze vier steunen allemaal op het register <code>zero</code>.</p>
      ${tabel(['Je schrijft', 'De assembler maakt', 'Betekenis'], [['<code>li t0, 5</code>', '<code>addi t0, zero, 5</code>', 'zet 5 in t0'], ['<code>mv t0, a1</code>', '<code>addi t0, a1, 0</code>', 'kopieer a1 naar t0'], ['<code>neg t0, a1</code>', '<code>sub t0, zero, a1</code>', 'zet −a1 in t0'], ['<code>nop</code>', '<code>addi zero, zero, 0</code>', 'doe niets']])}
      <p>Bij al deze instructies lees je een register als één getal. Je kan het ook zien als een rij losse bits.</p>`);
    kern(root, ['Vorm: <code>bewerking rd, rs1, rs2</code>, met de bestemming vooraan.', 'Een lange uitdrukking splits je in stappen, met tussenresultaten in t-registers.', 'Een <b>immediate</b> is een constante in de instructie, van −2048 tot 2047.', '<code>li</code>, <code>mv</code>, <code>neg</code> en <code>nop</code> zijn pseudo-instructions: de assembler vervangt ze.']);
  },
});

deel(2, 'bitwise', 'Werken met losse bits', {
  lead: 'Soms stelt een register geen getal voor, maar een rij losse schakelaars die elk aan of uit staan. Hier leer je hoe je er één omzet zonder de andere te veranderen.',
  bron: 'Opname 02 Les 1, 1:11:23–1:22:52 · slides 2, p. 17 en 22–23 · boek §2.6',
  bouw(root) {
    const D = 0b10101100, M = 0b00001111, rij = (n, v) => [n, bits8(v)];
    tekst(root, `<p>Denk aan de rechten van een bestand, namelijk lezen, schrijven en uitvoeren. Elk recht is ja of nee, dus drie bits volstaan. Met 101 mag je lezen en uitvoeren, maar niet schrijven. Zo passen er acht ja-neevragen in één byte. Je moet dan wel één bit kunnen bekijken of veranderen zonder de rest te raken.</p>
      <h2>and, or en xor</h2>
      <p>Daarvoor dienen de logische instructies. Ze behandelen elke plaats apart, dus een bit heeft geen invloed op haar buren. Bij <code>and</code> is het resultaat 1 als <b>beide</b> bits 1 zijn, bij <code>or</code> als <b>minstens één</b> bit 1 is, en bij <code>xor</code> (exclusive or) als de bits <b>verschillen</b>. Met een constante schrijf je <code>andi</code>, <code>ori</code> en <code>xori</code>.</p>
      ${tabel(null, [rij('Data', D), rij('Patroon', M), rij('<code>and</code>', D & M), rij('<code>or</code>', D | M), rij('<code>xor</code>', D ^ M)])}
      <p>Bekijk het tweede patroon als een sjabloon dat zegt wat er met elke databit moet gebeuren. Zo’n sjabloon heet een <b>masker</b>. Rechts staan vier enen, en daar zie je de drie effecten. De bewerking <code>and</code> laat de databits staan, <code>or</code> zet ze op 1 en <code>xor</code> draait ze om. Links staan nullen. Daar maakt <code>and</code> alles 0, terwijl <code>or</code> en <code>xor</code> niets veranderen.</p>
      <p>Zo kan je één bit veranderen. Bit 3 van a0 zet je <b>aan</b> met <code>ori a0, a0, 0b1000</code>. Om bit 0 <b>uit</b> te zetten heb je een masker nodig met overal een 1, behalve op plaats 0. Omdat −1 uit enkel enen bestaat, is dat −2, en de instructie wordt <code>andi a0, a0, -2</code>. Dat werkt in een register van 64 bits, omdat de immediate met sign extension breder wordt gemaakt.</p>
      <p>Een instructie die alle bits omdraait (NOT) bestaat niet. Je gebruikt <code>xori t0, t0, -1</code>, want een xor met 1 draait een bit om.</p>
      <h2>Bits verschuiven</h2>
      <p>Je kan alle bits ook samen opschuiven. <code>slli t0, a0, 2</code> (shift left logical immediate) schuift a0 twee plaatsen naar links en vult rechts aan met nullen. Van 0000 0110 maakt dat 0001 1000, dus van 6 wordt het 24.</p>
      ${tekening(400, 128, 'De acht bits schuiven twee plaatsen naar links. Rechts komen er twee nullen bij.', [...'00000110'].map((b, i) => doos(24 + i * 44, 4, 40, 32, b, b === '1' ? 'blauw' : '', '', 'c') + (i > 1 ? pijl([[44 + i * 44, 38], [44 + (i - 2) * 44, 88]]) : '')).join('') + [...'00011000'].map((b, i) => doos(24 + i * 44, 90, 40, 32, b, i > 5 ? 'groen' : b === '1' ? 'blauw' : '', '', 'c')).join('') + label(332, 76, 'nieuwe nullen', 'as g'))}
      <p> Elke plaats naar links verdubbelt de waarde, zoals een nul achter een decimaal getal maal tien doet. <b>Schuiven over n plaatsen naar links is dus maal 2ⁿ.</b></p>
      <p>Naar rechts schuiven is het omgekeerde, delen door 2ⁿ. De bits die rechts wegvallen, ben je kwijt, dus wordt er naar beneden afgerond. Het getal 15 één plaats naar rechts geeft 7. Links ontstaat er plaats, en wat je daar zet, hangt weer af van hoe je het getal leest. Schuif de byte 1111 1000 maar eens twee plaatsen op.</p>
      ${tabel(['Instructie', 'Links komt', 'Resultaat', 'Dat is'], [['<code>srli</code> (logical)', 'altijd 0', bits8(0xF8 >> 2), '248 / 4 = 62, juist voor unsigned'], ['<code>srai</code> (arithmetic)', 'de sign bit', bits8(-8 >> 2), '−8 / 4 = −2, juist voor signed']])}
      <p>Voor een signed getal moet je de sign bit dus herhalen, anders wordt een negatief getal opeens positief. Bij schuiven naar links speelt dat niet, en daarom bestaat daar maar één versie. Staat het aantal plaatsen in een register, dan gebruik je <code>sll</code>, <code>srl</code> en <code>sra</code>.</p>
      <h2>Een stuk uit een register lezen</h2>
      <p>Schuiven en maskeren samen lossen een probleem op dat vaak terugkomt. In één word zitten dikwijls meerdere kleine getallen naast elkaar, elk in een <b>veld</b> van enkele bits. Stel dat a0 ${bits8(D)} bevat en dat je bits 5 tot 2 wil. Je schuift het veld eerst helemaal naar rechts en wist daarna wat er links nog staat.</p>
      ${code('srli t0, a0, 2        # bit 2 komt op plaats 0\nandi t0, t0, 0b1111   # hou vier bits over')}
      <p>Na de eerste instructie staat er ${bits8(D >> 2)}, na de tweede ${bits8(D >> 2 & 15)}. Het veld bevat dus ${D >> 2 & 15}. Dezelfde techniek heb je nodig om de bits van een instructie te ontleden.</p>
      <p>Je zag nu drie manieren om een register te lezen, als unsigned getal, als signed getal en als losse bits. Het register weet zelf niet welke de juiste is, dat bepaalt de instructie. Tot hier stonden de waarden wel al klaar in registers. Meestal moeten ze eerst uit het geheugen komen.</p>`);
    kern(root, ['<b>and</b> kiest bits uit, <b>or</b> zet bits op 1, <b>xor</b> draait bits om. Een masker wijst aan welke.', 'NOT schrijf je als <code>xori rd, rs, -1</code>.', 'Schuiven over n plaatsen is maal 2ⁿ (links) of delen door 2ⁿ (rechts).', 'Naar rechts: <b>logical</b> vult aan met nullen (unsigned), <b>arithmetic</b> met de sign bit (signed).', 'Een veld lezen: eerst schuiven, dan maskeren.']);
  },
});
