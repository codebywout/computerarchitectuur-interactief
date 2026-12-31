/* Module 2 · instructies in bits en de stored-program computer */
deel(2, 'machinecode', 'Instructies als bits', {
  lead: 'Een processor kan geen tekst lezen, dus ook niet <code>add x9, x20, x21</code>. Daarom wordt elke instructie eerst omgezet in een rij van 32 bits.',
  bron: 'Opname 02 Les 4, 55:47–1:17:13 · slides 2, p. 64–67 · boek §2.5',
  bouw(root) {
    const w = (n, o) => Riscv.codeer({ naam: n, ...o }), H = v => `<code>${Riscv.hex(v)}</code>`, i120 = tweeB(120, 12);
    tekst(root, `<p>Om deze instructie uit te voeren, moet de processor vier dingen weten: dat het een optelling is, dat de bronnen de registers 20 en 21 zijn, en dat de bestemming register 9 is. Schrijf elk daarvan als een getal en zet die getallen naast elkaar, dan heb je de instructie in bits. Het resultaat heet <b>machine code</b>.</p>
      ${velden('R', w('add', { rd: 9, rs1: 20, rs2: 21 }))}
      <p>Elk stuk is een <b>veld</b>. De velden rd, rs1 en rs2 bevatten registernummers van 5 bits, want 2⁵ = 32. De <b>opcode</b> zegt om welk soort instructie het gaat. <b>funct3</b> en <b>funct7</b> kiezen de precieze bewerking. Zo verschillen <code>add</code> en <code>sub</code> enkel in funct7. Bij add is dat 0000000, bij sub 0100000. Schrijf je een ABI-naam, dan heb je hier het nummer nodig, dus a0 wordt 10.</p>
      <h2>Kiezen is moeilijk</h2>
      <p>Hoe verdeel je 32 bits het best? Het boek geeft drie principes, die elkaar soms tegenspreken. Regelmaat houdt de hardware eenvoudig (<i>simplicity favors regularity</i>), dus wil je dat alle instructies even lang zijn en er hetzelfde uitzien. Kleiner is sneller (<i>smaller is faster</i>), dus wil je korte instructies en weinig registers. Met 128 registers zou elk nummer 7 bits kosten in plaats van 5. En een goed ontwerp vraagt goede compromissen (<i>good design demands good compromises</i>).</p>
      <p>RISC-V maakt alle instructies 32 bits lang, op de C-uitbreiding na, die we niet bestuderen. Eén indeling voor alles lukt echter niet. In <code>addi</code> moet een constante, en in de 5 bits van rs2 past niet meer dan 31. Daarom zijn er enkele indelingen, de <b>instruction formats</b>, die zo veel mogelijk op elkaar lijken. Je telt er vier of zes, naargelang je de twee varianten uit het volgende deel meerekent. De optelling hierboven is een <b>R-type</b>, voor rekenen met drie registers.</p>
      <p>Het <b>I-type</b> dient voor rekenen met een constante en voor loads. De plaats van rs2 en funct7 gaat naar een immediate van 12 bits. Daarom loopt die van −2048 tot 2047.</p>
      ${velden('I')}
      <p>In het gele veld zie je welke bits van de immediate erin zitten. Lees <code>imm[11:0]</code> als ‘bit 11 tot en met bit 0’, dus hier alle twaalf.</p>
      <p>Het <b>S-type</b> dient voor stores. Een store heeft twee bronnen, het adres en de data, maar geen bestemming. Er is dus geen rd nodig, en de immediate is in twee stukken geknipt.</p>
      ${velden('S')}
      <p>Dat knippen lijkt nodeloos ingewikkeld. Toch is er een reden, want zo staan rs1 en rs2 in elk formaat op <b>dezelfde plaats</b>. De hardware kan de registers daardoor al lezen voor ze weet welke instructie het is, en dat wint tijd bij elke instructie. De twee stukken weer samenvoegen kost niets, want dat zijn enkel draden die anders lopen. In module 5 zie je die hardware.</p>
      <h2>Van assembly naar bits</h2>
      <p>Zet <code>sw x9, 120(x10)</code> om, met opcode 0100011 en funct3 010. Een store is een S-type. De data zit in x9, dus rs2 = 01001. Het adres zit in x10, dus rs1 = 01010. De immediate 120 is in twaalf bits ${perVier(i120)}. De hoogste 7 bits daarvan, ${i120.slice(0, 7)}, komen vooraan en de laagste 5, ${i120.slice(7)}, komen op de plaats van rd.</p>
      ${velden('S', w('sw', { rs1: 10, rs2: 9, imm: 120 }))}
      <p>Neem je de bits per vier, dan is dit het word ${H(w('sw', { rs1: 10, rs2: 9, imm: 120 }))}.</p>
      <h2>Van bits naar assembly</h2>
      <p>Omgekeerd begin je bij de opcode, de laagste 7 bits. Die zegt welk formaat het is, en dus waar je moet knippen. De codes hoef je niet van buiten te leren.</p>
      ${tabel(['Opcode', 'Formaat', 'Instructies'], [['0110011', 'R', '<code>add</code>, <code>sub</code>, <code>and</code>, <code>or</code>, <code>xor</code>, <code>sll</code>, <code>slt</code>, …'], ['0010011', 'I', '<code>addi</code>, <code>andi</code>, <code>slli</code>, <code>slti</code>, …'], ['0000011', 'I', 'loads'], ['0100011', 'S', 'stores'], ['1100011', 'B', 'conditional branches'], ['1101111', 'J', '<code>jal</code>'], ['1100111', 'I', '<code>jalr</code>'], ['0110111', 'U', '<code>lui</code>']].map(r => [`<code>${r[0]}</code>`, ...r.slice(1)]))}
      <p>Het boek ontleedt het word <code>0x00578833</code>. Binair eindigt dat op 0110011, dus het is een R-type.</p>
      ${velden('R', 0x00578833)}
      <p>funct7 en funct3 zijn 0, dus de bewerking is <code>add</code>. Verder lees je rd = 16, rs1 = 15 en rs2 = 5. De instructie is <code>add x16, x15, x5</code>.</p>
      <p>De formaten B, J en U uit de tabel ken je nog niet. Ze lossen een probleem op dat de immediate van 12 bits veroorzaakt.</p>`);
    kern(root, ['Elke instructie is 32 bits, verdeeld in velden volgens een <b>instruction format</b>.', '<b>R</b>: drie registers. <b>I</b>: constante van 12 bits, en loads. <b>S</b>: stores.', 'rs1 en rs2 staan altijd op dezelfde plaats, zodat de hardware de registers meteen kan lezen.', 'Bits lezen begint bij de <b>opcode</b>, de laagste 7 bits.']);
  },
});

deel(2, 'sprongen', 'Grote constanten en verre sprongen', {
  lead: 'Elke instructie is 32 bits lang, dus een constante van 32 bits past er nooit volledig in. Hetzelfde probleem krijg je bij een sprong naar een adres dat ver weg ligt.',
  bron: 'Opname 02 Les 4, 1:17:37–1:24:00 en 1:27:00–1:31:00 · slides 2, p. 41 en 68–69 · boek §2.10 en §2.20',
  bouw(root) {
    const P = Riscv.assembleer('lus:\n  bge  t0, t1, klaar\n  addi t0, t0, 1\n  j    lus\nklaar:\n  mv   a0, t0'), laag = 4096 - 0x9A0;
    const VAN = 0x10008, NAAR = 0x412344, H = v => `0x${v.toString(16).toUpperCase()}`;
    tekst(root, `<p>In een instructie moeten namelijk ook nog een opcode en een registernummer staan. Een grote constante zet je daarom in twee keer in een register. <code>lui rd, imm</code> (load upper immediate) zet een getal van 20 bits in de bovenste 20 bits van een word en maakt de onderste 12 bits 0. Die vul je daarna in met <code>addi</code>. Voor <code>lui</code> bestaat het <b>U-type</b>, met veel plaats voor de constante.</p>
      ${velden('U')}
      <p>Vijf hexadecimale cijfers zijn 20 bits en drie cijfers zijn er 12. Je knipt het getal dus na het vijfde cijfer.</p>
      ${naast('li t0, 0x12345678', 'lui  t0, 0x12345\naddi t0, t0, 0x678', 'Jij schrijft', 'De assembler maakt')}
      <p>Er is één valkuil. De immediate van <code>addi</code> is signed, dus als het laatste stuk met een 1 begint, telt <code>addi</code> een negatief getal op. Neem <code>0x00ABC9A0</code>. Het laatste stuk, 0x9A0, begint met 1001, en <code>addi</code> leest het als ${0x9A0} − 4096 = −${laag}. Je komt dan 4096 te laag uit. Dat maak je goed door het eerste stuk met 1 te verhogen, want een 1 in <code>lui</code> is precies 4096 waard.</p>
      ${code(`lui  t0, 0xABD\naddi t0, t0, -${laag}    # 0xABD000 - ${laag} = 0x${(0xABD000 - laag).toString(16).toUpperCase()}`)}
      <h2>Sprongen bewaren een afstand</h2>
      <p>Ook een branch heeft te weinig plaats. Naast de opcode, funct3 en twee registers blijven er 12 bits over, en daar past geen adres in. Bij een if of een lus spring je wel meestal maar enkele instructies ver. Daarom bewaart de instructie niet het doel zelf, maar de <b>afstand</b> vanaf de sprong.</p>
      <p class="formule">doel = PC + afstand</p>
      <p>Dat heet <b>PC-relative addressing</b>. Voor de lus met een teller rekent de assembler de afstanden zo uit.</p>
      ${sprongkaart([['', 'lus:'], ...P.instr.slice(0, 3).map(i => [Riscv.hex(i.adres, 5), i.tekst.replace(/\s+/g, ' ')]), ['', 'klaar:'], ...P.instr.slice(3).map(i => [Riscv.hex(i.adres, 5), i.tekst.replace(/\s+/g, ' ')])], [{ van: 1, naar: 5, uit: 70, t: `+${P.instr[0].imm} bytes`, k: 'b', a: 4 }, { van: 3, naar: 1, uit: 26, t: `−${-P.instr[2].imm}`, k: 'g', b: 12 }], 'De branch op 0x10000 springt 12 bytes vooruit naar 0x1000c. De sprong op 0x10008 gaat 8 bytes terug naar 0x10000.', { b: 410, R: 265 })}
      <p>De eerste sprong gaat drie instructies vooruit, dus 3 · 4 = 12 bytes. De tweede gaat er twee terug, dus −8. Staat het programma op een andere plaats in het geheugen, dan blijven die afstanden kloppen.</p>
      <p>Instructies staan altijd op een even adres. De laatste bit van een afstand is dus altijd 0, en die hoef je niet te bewaren. Zo stellen 12 bits een afstand van 13 bits voor. Conditional branches gebruiken daarvoor het <b>B-type</b>, een variant van S. <code>jal</code> heeft maar één register nodig en gebruikt het <b>J-type</b>, een variant van U.</p>
      ${velden('B')}${velden('J')}
      <p>De bits van de immediate staan door elkaar, opnieuw om de hardware eenvoudig te houden. De streep in <code>imm[12|10:5]</code> betekent ‘en dan’, dus eerst bit 12, dan bit 10 tot en met 5.</p>
      <p>Neem <code>beq a0, zero, klaar</code>, met klaar 12 bytes verder. In dertien bits is 12 gelijk aan 0 0000 0000 1100, met bit 12 links en bit 0 rechts. Enkel bit 3 en bit 2 zijn 1. In het linkse veld komen dus zeven nullen. In <code>imm[4:1|11]</code> komen bit 4 tot en met 1, of 0110, en dan bit 11, een 0. Dat veld is 01100.</p>
      <p> Het boek noemt deze formaten SB en UJ.</p>
      <h2>Verder springen</h2>
      ${tabel(['Instructie', 'Hoe ver vanaf de PC?'], [['conditional branch', 'ongeveer 4 KiB'], ['<code>jal</code>', 'ongeveer 1 MiB'], ['<code>auipc</code> + <code>jalr</code>', 'ongeveer 2 GiB']])}
      <p>Bij de laatste rij hoort een nieuwe instructie. <code>auipc rd, imm</code> (add upper immediate to PC) werkt zoals <code>lui</code>, maar telt er de PC bij op. Met <code>jalr</code> erachter bouw je zo een verre sprong in twee stappen.</p>
      <p>Stel dat je op adres ${H(VAN)} een functie wil oproepen die op ${H(NAAR)} begint. De afstand is ${H(NAAR - VAN)}, en dat is te ver voor <code>jal</code>. De laatste drie cijfers, ${H((NAAR - VAN) & 4095)}, zijn voor <code>jalr</code>. Wat ervoor staat, ${H((NAAR - VAN) >> 12)}, is voor <code>auipc</code>. De voorste bit van ${H((NAAR - VAN) & 4095)} is 0, dus is dat getal positief en hoef je hier niets te verbeteren.</p>
      ${code(`auipc t0, ${H((NAAR - VAN) >> 12)}     # t0 = ${H(VAN + ((NAAR - VAN) >> 12 << 12))}\njalr  ra, ${H((NAAR - VAN) & 4095)}(t0) # naar ${H(NAAR)}`)}
      <p>De eerste instructie telt ${H((NAAR - VAN) >> 12 << 12)} bij de PC op, en in t0 komt dus ${H(VAN + ((NAAR - VAN) >> 12 << 12))}. De tweede telt er ${H((NAAR - VAN) & 4095)} bij op, en springt dus naar ${H(NAAR)}.</p>
      ${extra(`<p>Ligt het doel van een branch verder dan 4 KiB, dan lost de assembler dat op. Hij keert de voorwaarde om en springt over een <code>jal</code>, die wel ver genoeg komt.</p>
      ${naast('  beq t0, zero, L', '  bne t0, zero, verder\n  jal zero, L\nverder:', 'Jij schrijft', 'De assembler maakt')}`)}
      <h2>Core instructions en pseudo-instructions</h2>
      <p>De assembler herschrijft dus heel wat. Wat rechtstreeks in 32 bits past, heet een <b>core instruction</b>. Een pseudo-instruction wordt vervangen door één of twee core instructions. Zo blijft de hardware klein en je code leesbaar. Dit is het overzicht uit de slides.</p>
      ${tabel(['Pseudo-instruction', 'Wordt', 'Betekenis'], [['<code>nop</code>', '<code>addi zero, zero, 0</code>', 'doe niets'], ['<code>li rd, 5</code>', '<code>addi rd, zero, 5</code>', 'kleine constante'], ['<code>li rd, 0x12345678</code>', '<code>lui</code> en <code>addi</code>', 'grote constante'], ['<code>la rd, naam</code>', 'twee instructies', 'adres van een label'], ['<code>mv rd, rs</code>', '<code>addi rd, rs, 0</code>', 'kopieer'], ['<code>beqz rs, L</code>', '<code>beq rs, zero, L</code>', 'spring als 0'], ['<code>bnez rs, L</code>', '<code>bne rs, zero, L</code>', 'spring als niet 0'], ['<code>blez rs, L</code>', '<code>bge zero, rs, L</code>', 'spring als ≤ 0'], ['<code>j L</code>', '<code>jal zero, L</code>', 'spring altijd'], ['<code>jr rs</code>', '<code>jalr zero, 0(rs)</code>', 'spring naar het adres in rs'], ['<code>call f</code>', 'een of twee instructies', 'roep f op'], ['<code>ret</code>', '<code>jalr zero, 0(ra)</code>', 'keer terug']])}
      <p>Je kan dat zelf nakijken. In de ontwikkelomgeving toont de <b>disassembly view</b> het geheugen waar je programma staat, met elk word terug vertaald naar een instructie. Waar jij één <code>li</code> met een grote constante schreef, staan er dan twee. Soms zie je ook instructies van 2 bytes, en dat zijn de korte versies uit de C-uitbreiding.</p>
      ${extra(`<h2>Vier manieren om iets aan te wijzen</h2>
      <p>Je kent nu alle manieren waarop een instructie zegt waar haar operand zit. Ze heten <b>addressing modes</b>.</p>
      ${tabel(['Addressing mode', 'Waar zit de operand?', 'Voorbeeld'], [['<b>Immediate</b>', 'in de instructie zelf', '<code>addi t0, t0, 4</code>'], ['<b>Register</b>', 'in een register', '<code>add t0, t1, t2</code>'], ['<b>Base</b>', 'in het geheugen, op register + constante', '<code>lw t0, 8(a0)</code>'], ['<b>PC-relative</b>', 'op PC + constante', '<code>beq t0, t1, L</code>']])}`)}
      <p>Instructies zijn dus gewoon words, net als getallen. Dat heeft een groot gevolg voor hoe een computer werkt.</p>`);
    kern(root, ['Een constante van 32 bits: <b>lui</b> voor de bovenste 20 bits, <b>addi</b> voor de onderste 12.', 'Begint het onderste stuk met een 1, dan verhoog je het getal van lui met 1.', 'Branches en jal zijn <b>PC-relative</b>: ze bewaren een even afstand in bytes.', 'Een branch komt ongeveer 4 KiB ver, jal ongeveer 1 MiB.', `Vier addressing modes: immediate, register, base en PC-relative. ${NIET}`]);
  },
});

deel(2, 'storedprogram', 'De stored-program computer', {
  lead: 'Een computer is nu een tekstverwerker en een seconde later een schaakspel, zonder dat je iets aan het toestel verandert. Dat kan omdat ook een programma uit bits bestaat.',
  bron: 'Opname 02 Les 4, 50:24–55:47 en 1:24:25–1:26:53 · slides 2, p. 63, 70 en 72 · boek §2.5',
  bouw(root) {
    const P = Riscv.assembleer('addi a1, zero, 4\naddi a2, zero, 5\nadd a0, a1, a2'), m = Riscv.machine(P), doe = P.instr.map(i => { const r = m.stap(); return [`op ${Riscv.hex(i.adres, 5)} staat<br><code>${Riscv.hex(i.woord)}</code>`, `<code style="white-space:normal">${i.tekst}</code>`, `${Riscv.ABI[r.rd]} = ${m.x[r.rd]}<br>PC = ${Riscv.hex(m.pc, 5)}`]; });
    tekst(root, `<p>Een instructie is een word van 32 bits, en een word kan je in het geheugen bewaren. Dat gebeurt ook echt. <b>Programma’s staan in hetzelfde geheugen als data.</b> Zo’n machine heet een <b>stored-program computer</b>. In dat ene geheugen kunnen dus een tekstverwerker, je brief en een schaakspel naast elkaar staan. Wil je dat de machine iets anders doet, dan laat je de PC naar een ander programma wijzen. Aan de hardware verandert er niets.</p>
      ${tekening(420, 186, 'In één geheugen staan een tekstverwerker, een brief, een schaakspel en een spelbord. De PC wijst naar de tekstverwerker en kan ook naar het schaakspel wijzen.',
        label(262, 10, 'geheugen', 'as grijs') + [['tekstverwerker', 'instructies', 'blauw'], ['brief', 'data', 'groen'], ['schaakspel', 'instructies', 'blauw'], ['stand op het bord', 'data', 'groen']].map(([t, o, k], i) => doos(170, 20 + i * 41, 184, 41, t, k, o)).join('')
        + doos(12, 28, 70, 28, 'PC', 'geel') + pijl([[84, 40], [168, 40]]) + `<path class="stip" d="M47 58V122H160"/>` + pijl([[150, 122], [168, 122]]) + label(104, 110, 'of hier', 'as grijs'))}
      <p>Omdat programma’s data zijn, kan een programma ook andere programma’s maken. Een compiler doet dat. Hij leest tekst en schrijft machine code. Je browser doet het zelfs terwijl een webpagina draait. Hij vertaalt JavaScript naar machine code, zet die in het geheugen en springt ernaartoe. Dat heet just-in-time compilatie.</p>
      <p>Een programma kan je bovendien verspreiden als een bestand vol getallen. Dat werkt op elke computer met dezelfde ISA, en heet <b>binary compatibility</b> ${NIET}. Op een computer met een andere ISA betekenen dezelfde bits iets anders.</p>
      <h2>Drie stappen, altijd opnieuw</h2>
      <p>Wat moet de processor dan doen? Hij herhaalt steeds dezelfde drie stappen.</p>
      <ol><li><b>Fetch</b>: haal het word op dat op het adres in de PC staat.</li><li><b>Decode</b>: lees dat word als instructie. Welke is het, en met welke registers?</li><li><b>Execute</b>: voer ze uit, en pas registers, geheugen en PC aan.</li></ol>
      <p>Neem een programma dat 4 en 5 optelt. In assembly schrijf je <code>li a1, 4</code>, <code>li a2, 5</code> en <code>add a0, a1, a2</code>. De processor kent geen <code>li</code>, dus in het geheugen staan twee addi’s. De PC begint op 0x10000. Lees elke rij van links naar rechts.</p>
      ${tabel(['Fetch', 'Decode', 'Execute'], doe)}
      <p>In de laatste kolom gaat de PC telkens 4 verder, want elke instructie is 4 bytes groot. Een sprong past in hetzelfde schema. Die schrijft bij execute gewoon een ander adres in de PC, en de volgende fetch begint daar.</p>
      <p>De processor weet niet of een word als instructie bedoeld is. Wat hij via de PC ophaalt, behandelt hij als instructie. Wijst de PC door een fout naar een array, dan probeert hij de getallen uit te voeren. Dat is hetzelfde idee als aan het begin van deze module, namelijk dat de betekenis van bits volgt uit wat je ermee doet.</p>
      <h2>Waar we nu staan</h2>
      <p>Een schakeling bouwen die Python uitvoert, lijkt onbegonnen werk. Een schakeling die een word ophaalt, enkele formaten herkent en een vijftigtal eenvoudige instructies uitvoert, is wel haalbaar. Die bouw je in module 4 en 5. Hoe je van een taal als C bij deze instructies komt, lees je in module 3.</p>`);
    kern(root, ['<b>Stored program</b>: instructies zijn getallen in hetzelfde geheugen als data.', 'Een ander programma laden maakt van dezelfde machine een ander toestel.', 'De processor herhaalt <b>fetch, decode, execute</b>.', 'Een sprong is niets anders dan een nieuwe waarde in de PC.']);
  },
});
