/* Module 5 · single-cycle processor */
deel(5, 'onderdelen', 'Van instructie naar circuit', {
  lead: 'Een processor voert een programma instructie per instructie uit. We bekijken eerst wat er bij één instructie moet gebeuren, en welke onderdelen daarvoor nodig zijn.',
  bron: 'Opname 05 Les 1, 0:04–28:41 en 32:19–33:43 · slides 5, p. 3–8 · boek §4.1–4.2',
  bouw(root) {
    const { add, lw } = VOLG;
    tekst(root, `<p>De processor leest de toestand van nu, rekent daarmee, en schrijft op de volgende klokflank de nieuwe toestand weg. Dat is de vorm van elk synchronous circuit uit module 4. Hier is de toestand die van een RISC-V-programma, en het rekenwerk is één instructie.</p>
      <p>Neem <code>${add.t}</code>. Iets moet die 32 bits uit het geheugen halen en de registers x7 en x11 lezen. Een ALU telt de twee waarden op, en de som moet naar x3. De bouwstenen heb je al. We moeten ze enkel nog verbinden. Daarmee sluit de toren van lagen uit module 1, van C naar machine code, en van machine code naar transistoren.</p>
      <h2>Wat deze processor kan</h2>
      <p>We houden het klein. Onze processor kent zeven instructies: <code>lw</code>, <code>sw</code>, <code>add</code>, <code>sub</code>, <code>and</code>, <code>or</code> en <code>beq</code>. Van elke soort is er dus een voorbeeld, en de andere instructies zijn varianten daarop.</p>
      <p>Verder krijgen instructies en data elk hun eigen geheugen. En elke instructie duurt precies één klokcyclus. Zo’n processor heet <b>single-cycle</b>. Dat maakt het circuit eenvoudig, maar ook traag.</p>
      <h2>Waar zit de toestand?</h2>
      <p>Een RISC-V-programma heeft drie dingen die het onthoudt. Dat zijn de registers x0 tot x31, de program counter en het geheugen. In het circuit zijn dat drie onderdelen met een klok: de <b>register file</b>, de <b>PC</b> en het <b>data memory</b>. De rest is combinational logic.</p>
      ${tekening(420, 130, 'De PC, de registers en het data memory geven de toestand van nu aan de combinational logic. Die berekent de volgende toestand, en die gaat op de flank terug.', doos(10, 10, 160, 50, 'PC, registers', 'blauw', 'en data memory') + doos(240, 10, 170, 50, 'combinational logic', '', 'voer één instructie uit') + pijl([[172, 35], [238, 35]]) + label(204, 23, 'nu', 'as') + pijl([[325, 62], [325, 96], [120, 96], [120, 62]]) + label(222, 112, 'na de flank', 'as'))}
      <p>De onderdelen en de draden ertussen vormen samen het <b>datapath</b>, de weg die de data aflegt. Hieronder staat dat van onze processor. Elke lijn is een bundel draden, meestal 32. Een stip toont waar draden verbonden zijn. Kruisen ze zonder stip, dan hebben ze niets met elkaar te maken. De blokken met schuine zijden en de cijfers 0 en 1 zijn muxen.</p>
      ${padfiguur()}
      <p>Je hoeft dit nog niet te overzien. We volgen eerst twee instructies.</p>
      <h2>Een optelling</h2>
      <p>De instructie <code>${add.t}</code> staat op adres ${add.pc}, en x7 bevat ${add.a} en x11 bevat ${add.b}. Begin links bij de PC, en volg de blauwe lijnen.</p>
      ${padfiguur(add)}
      <p>De PC geeft ${add.pc} aan het instruction memory, en daar komen de 32 bits van de instructie uit. In die bits zitten de nummers 7, 11 en 3. De register file krijgt ze binnen en toont meteen wat er in x7 en x11 zit. De ALU maakt de som, ${add.alu}. Die loopt onderaan terug naar de register file.</p>
      <p>Bovenaan telt een optelling ondertussen 4 bij de PC, want de volgende instructie staat 4 bytes verder. Dan tikt de klok. Op dat ene moment wordt x3 gelijk aan ${add.wb} en de PC gelijk aan ${add.npc}.</p>
      <h2>Een load</h2>
      <p>Op adres ${lw.pc} staat <code>${lw.t}</code>. Die leest het geheugen op 16 bytes voorbij het adres in x3. Dezelfde onderdelen doen nu iets anders.</p>
      ${padfiguur(lw)}
      <p>De ALU telt x3 niet op bij een register, maar bij het getal 16 uit de instructie zelf. De som ${lw.alu} is een adres, en gaat naar het data memory. Daar staat ${lw.mem}. Die waarde loopt terug naar de register file, en op de flank komt ze in x6.</p>
      <h2>Waarom is dat traag?</h2>
      <p>De klok mag pas tikken als alle signalen aangekomen zijn. Bij een <code>lw</code> moet alles na elkaar gebeuren: instructie ophalen, register lezen, optellen, geheugen lezen, terug naar de register file. De cyclus moet lang genoeg zijn voor die langste weg. Ook een <code>beq</code> die sneller klaar is, moet dan wachten. In de tweede helft van deze module lossen we dat op.</p>`);
    kern(root, ['De toestand van de processor zit in de <b>PC</b>, de <b>register file</b> en het <b>data memory</b>. De rest is combinational.', 'Het <b>datapath</b> is het geheel van onderdelen en draden waar de data door loopt.', 'Een <b>single-cycle</b> processor voert per klokcyclus één instructie uit.', 'De traagste instructie, <code>lw</code>, bepaalt hoe lang een cyclus duurt.']);
  },
});

deel(5, 'bouwstenen', 'De onderdelen in SystemVerilog', {
  lead: 'Elk blok uit de vorige figuur kan je beschrijven in SystemVerilog, met wat je in module 4 leerde. Geen enkel blok heeft meer dan twintig regels nodig.',
  bron: 'Opname 05 Les 1, 33:43–47:42 · slides 5, p. 9–14 · boek §4.2–4.3',
  bouw(root) {
    tekst(root, `<p>Het is de bedoeling dat je elke regel begrijpt, dus we overlopen ze allemaal.</p>
      <h2>De PC</h2>
      <p>De PC is een register van 32 bits met een reset. <code>outPC</code> is het adres van de instructie van nu, <code>inPC</code> dat van de volgende. Bij een reset begint het programma op adres 0.</p>
      ${code('module PC(\n  input  logic clk, rst,\n  input  logic [31:0] inPC,\n  output logic [31:0] outPC\n);\n  always_ff @(posedge clk)\n    if (rst) outPC <= 0;\n    else     outPC <= inPC;\nendmodule')}
      <h2>Het instruction memory en de adders</h2>
      <p>Uit het <b>instruction memory</b> wordt enkel gelezen. Hetzelfde adres geeft dus altijd dezelfde instructie, en daarom is het combinational. </p>
      ${code('module IMemory(\n  input  logic [31:0] a,\n  output logic [31:0] rd\n);\n  logic [31:0] ROM[0:31];\n  assign rd = ROM[a >> 2];\nendmodule')}
      <p><code>ROM</code> is een tabel van 32 words. Een adres telt bytes, maar de tabel telt words van 4 bytes. Daarom deelt <code>a >> 2</code> het adres door 4. Adres 8 is dus <code>ROM[2]</code>, de derde instructie.</p>
      ${woordfiguur(8, [[0, 'instructie op 0'], [1, 'instructie op 4'], [2, 'instructie op 8'], [3, 'instructie op 12']], 2, 'ROM', 'Het adres 8 gaat door a >> 2 en wordt 2. ROM[2] bevat de instructie op adres 8, en die komt op rd.')}
      <p>Links van de tabel staat de plaats, erin het adres in bytes. De tabel gaat verder tot plaats 31. <code>rd</code> staat hier voor read data, dus voor wat er gelezen wordt.</p>
      <p>Een <b>adder</b> telt twee getallen op. Daar gebruiken we er twee van, allebei om de volgende PC te berekenen.</p>
      ${code('module Adder(\n  input  logic [31:0] a, b,\n  output logic [31:0] y\n);\n  assign y = a + b;\nendmodule')}
      <p>Zolang er niet gesprongen wordt, vormen de PC en de eerste adder samen een teller.</p>
      ${pcfiguur()}
      <p>De PC toont nu 8, en de adder maakt er meteen 12 van. Toch blijft <code>outPC</code> 8 tot de volgende flank. Dan pas neemt de PC de 12 over, en wordt de volgende instructie opgehaald.</p>
      <h2>De register file</h2>
      <p>De register file leest twee registers en schrijft er hoogstens één. Je geeft hem drie nummers van 5 bits. <code>ra1</code> en <code>ra2</code> zeggen wat je wil lezen, en <code>rd1</code> en <code>rd2</code> tonen meteen de inhoud. <code>wa3</code> zegt waar <code>wd3</code> naartoe moet. In die namen staat r voor read, w voor write, a voor address en d voor data. <code>rd1</code> is dus een gelezen waarde, en heeft niets te maken met het veld rd van een instructie.</p>
      <p>Een <code>sw</code> of <code>beq</code> schrijft geen register. Daarom gebeurt het schrijven enkel als het signaal <code>RegWrite</code> 1 is.</p>
      ${code("module RegisterFile(\n  input  logic clk, rst, RegWrite,\n  input  logic [4:0] ra1, ra2, wa3,\n  input  logic [31:0] wd3,\n  output logic [31:0] rd1, rd2\n);\n  logic [31:0] rf[31:0];\n  always_ff @(posedge clk)\n    if (rst)\n      for (int v = 0; v < 32; v++)\n        rf[v] <= 0;\n    else if (RegWrite) rf[wa3] <= wd3;\n  assign rd1 = (ra1 != 5'b0) ? rf[ra1]\n                             : 32'b0;\n  assign rd2 = (ra2 != 5'b0) ? rf[ra2]\n                             : 32'b0;\nendmodule")}
      <p>De eerste helft beschrijft het schrijven, op de flank. Bij een reset worden alle 32 registers 0. De lus is hier enkel een korte manier om 32 toekenningen op te schrijven, en ze gebeuren allemaal op dezelfde flank. De laatste regels beschrijven het lezen, en dat hangt niet van de klok af. Vraag je register 0, dan krijg je altijd 0, wat er ook in geschreven werd.</p>
      <p>Dit gebeurt er bij <code>add x3, x7, x11</code>. Blauw is lezen, groen is schrijven. De andere registers staan er niet bij.</p>
      ${registerfiguur()}
      <h2>De ALU</h2>
      <p>De ALU kan vier bewerkingen uitvoeren. Welke het wordt, zegt <code>aluControl</code>, met dezelfde codes als in module 4. Er is één extra uitgang. <code>isZero</code> is 1 als het resultaat 0 is. Daarmee test <code>beq</code> of twee registers gelijk zijn. Trek ze af en kijk of er 0 uitkomt.</p>
      ${alufiguur()}
      <p>Hier zijn beide registers 8. De code 0110 betekent aftrekken, dus is het resultaat 0 en <code>isZero</code> 1.</p>
      ${code("module Alu(\n  input  logic [3:0] aluControl,\n  input  logic [31:0] op1, op2,\n  output logic [31:0] aluOut,\n  output logic isZero\n);\n  always_comb\n    case (aluControl)\n      4'b0000: aluOut = op1 & op2;\n      4'b0001: aluOut = op1 | op2;\n      4'b0010: aluOut = op1 + op2;\n      4'b0110: aluOut = op1 - op2;\n      default: aluOut = 32'b0;\n    endcase\n  assign isZero = aluOut == 0;\nendmodule")}
      <h2>Het data memory</h2>
      <p>Het data memory lijkt op de register file, maar heeft één adres voor lezen en schrijven. Het leest altijd, en schrijft enkel als <code>MemWrite</code> 1 is. Er is geen reset. Na het opstarten weet je dus niet wat erin zit.</p>
      ${code('module DataMemory(\n  input  logic clk, MemWrite,\n  input  logic [31:0] a, wd,\n  output logic [31:0] rd\n);\n  logic [31:0] RAM[0:255];\n  always_ff @(posedge clk)\n    if (MemWrite) RAM[a >> 2] <= wd;\n  assign rd = RAM[a >> 2];\nendmodule')}
      <p>Ook hier staat <code>a >> 2</code>, om dezelfde reden als bij het instruction memory. Een byte apart lezen kan dus niet, maar dat heeft enkel <code>lb</code> nodig en die ondersteunen we niet.</p>
      <p>Stel dat een <code>sw</code> het getal ${VOLG.sw.b} bewaart op adres ${VOLG.sw.alu}.</p>
      ${woordfiguur(VOLG.sw.alu, [-4, 0, 4].map(d => [(VOLG.sw.alu + d) / 4, `word op ${VOLG.sw.alu + d}`]), 1, 'RAM', `Adres ${VOLG.sw.alu} wordt plaats ${VOLG.sw.alu / 4}. Omdat MemWrite 1 is, komt ${VOLG.sw.b} daar op de flank terecht.`, { schrijf: VOLG.sw.b })}
      <p>Het adres kiest plaats ${VOLG.sw.alu / 4}. Op de flank komt de ${VOLG.sw.b} daar terecht, volgens de groene pijl. Tot dan staat op <code>rd</code> nog de oude waarde.</p>
      <p>Eén blok uit de figuur ontbreekt nog, de Imm Gen.</p>`);
    kern(root, ['De <b>PC</b> is een register dat bij een reset 0 wordt.', 'De <b>register file</b> leest twee registers tegelijk en schrijft er één op de flank, als <code>RegWrite</code> 1 is.', 'Het <b>data memory</b> schrijft enkel als <code>MemWrite</code> 1 is.', '<code>a >> 2</code> maakt van een adres in bytes een plaats in een tabel van words.', '<code>isZero</code> is 1 als het resultaat van de ALU 0 is.']);
  },
});

deel(5, 'immgen', 'Getallen uit de instructie halen', {
  lead: 'In <code>lw x6, 16(x3)</code> zit het getal 16 in de instructie zelf. De processor moet het daar uithalen, en er een getal van 32 bits van maken voor hij ermee kan rekenen.',
  bron: 'Opname 05 Les 1, 47:42–55:18 en 1:18:34–1:21:01 · slides 5, p. 15–16 en 26 · boek §4.3–4.4',
  bouw(root) {
    const w = t => bit5(instr5(t)[0].woord >>> 0, 32), lwN = instr5('lw x6, -4(x3)')[0].woord >>> 0, sw = w(VOLG.sw.t), q = (b, ...n) => { let i = 0; return n.map(k => `<code>${b.slice(i, i += k)}</code>`); };
    tekst(root, `<p>In module 2 zag je dat elke instructie 32 bits telt, verdeeld in velden. De nummers van de registers staan daar altijd op dezelfde plaats, met rs1 in bits 19 tot 15, rs2 in bits 24 tot 20 en rd in bits 11 tot 7. Om ze te lezen, leid je gewoon die vijf draden af naar de register file.</p>
      <p>Onze processor gebruikt vier formaten. De rekeninstructies zijn van het R-type, <code>lw</code> is een I-type en <code>sw</code> een S-type. <code>beq</code> heeft het formaat dat in module 2 B-type heette. De slides en het boek noemen het <b>SB</b>, en die naam gebruiken we hier ook.</p>
      ${formaten([['R', 'R'], ['I', 'I'], ['S', 'S'], ['SB', 'B']])}
      <p>Bovenaan staan de nummers van de bits. De blauwe velden, rs1 en rs2, blijven op hun plaats. Enkel de immediate, in het geel, ziet er telkens anders uit.</p>
      <p>Hier zijn de echte bits van <code>${VOLG.add.t}</code>, en daaronder die van <code>${VOLG.sw.t}</code>.</p>
      ${velden('R', instr5(VOLG.add.t)[0].woord)}
      ${velden('S', instr5(VOLG.sw.t)[0].woord)}
      <p>In bits 19 tot 15 staat rs1, dus 7 bij de <code>add</code> en 3 bij de <code>sw</code>. In bits 24 tot 20 staat rs2, dus 11 en 6. De <code>add</code> heeft in bits 11 tot 7 zijn rd, namelijk 3. De <code>sw</code> heeft geen rd, en gebruikt die plaats voor een stuk van zijn getal 20.</p>
      <p>Die vaste plaatsen zijn een bewuste keuze. De processor kan de registers al lezen voor hij weet over welke instructie het gaat. Een <code>lw</code> heeft geen rs2, en leest dan een register dat hij niet nodig heeft. Dat kost geen tijd, wel een beetje energie.</p>
      <h2>Bits verzamelen en verlengen</h2>
      <p>Voor de immediate, het getal in de instructie, is het lastiger. De bits staan bij elk formaat op een andere plaats. En het zijn er maar 12, terwijl de ALU er 32 verwacht. Daarvoor dient de <b>Imm Gen</b>, voluit immediate generation.</p>
      <p>Bij <code>lw</code> staat de immediate volledig vooraan. Neem <code>lw x6, -4(x3)</code>. De twaalf bits schuiven naar achteren, en de linkse bit wordt herhaald tot er 32 staan. Dat is de sign extension uit module 2. Zo blijft −4 ook in 32 bits −4.</p>
      ${immfiguur(lwN)}
      <p>In SystemVerilog plakken accolades bits aan elkaar, en <code>{21{x}}</code> herhaalt x 21 keer. De code schrijft het teken 21 keer en daarna bits 30 tot 20. Dat is hetzelfde als in de figuur, want bit 31 is zelf het teken.</p>
      ${code("module ImmGen(\n  input  logic [31:0] i,\n  output logic [31:0] imm\n);\n  logic [31:0] I_imm, S_imm, SB_imm;\n  assign I_imm  = {{21{i[31]}},\n                   i[30:20]};\n  assign S_imm  = {{21{i[31]}},\n                   i[30:25], i[11:7]};\n  assign SB_imm = {{20{i[31]}}, i[7],\n                   i[30:25], i[11:8],\n                   1'b0};\n  always_comb\n    case (i[6:0])\n      7'b0000011: imm = I_imm;   // lw\n      7'b0100011: imm = S_imm;   // sw\n      7'b1100011: imm = SB_imm;  // beq\n      default:    imm = 0;\n    endcase\nendmodule")}
      <p>Er worden dus drie versies tegelijk gemaakt. De opcode, bits 6 tot 0, kiest de juiste. Bij een <code>sw</code> komt het getal uit twee stukken. Dat zijn de twee gele velden in de figuur hierboven. Daar vormen ${q(sw, 7)[0]} en <code>${sw.slice(20, 25)}</code> samen ${parseInt(sw.slice(0, 7) + sw.slice(20, 25), 2)}.</p>
      <p>Bij een <code>beq</code> komt er achteraan nog een 0 bij. Een sprong is altijd een even aantal bytes, dus die laatste bit staat niet in de instructie.</p>
      <p>Neem een <code>beq</code> die 12 bytes terugspringt. De tabel toont de bits uit die instructie, in de volgorde waarin de Imm Gen ze aan elkaar plakt.</p>
      ${tabel(['Stuk in de code', 'Bits', 'Wat is het?'], [['<code>{20{i[31]}}</code>', '20 keer 1', 'het teken'], ['<code>i[7]</code>', '1', 'bit 11'], ['<code>i[30:25]</code>', '111111', 'bit 10 tot 5'], ['<code>i[11:8]</code>', '1010', 'bit 4 tot 1'], ["<code>1'b0</code>", '0', 'bit 0']])}
      <p>Samen zijn dat 20 + 1 + 6 + 4 + 1 = 32 bits. Achteraan staat 11110100 en ervoor enkel enen, en dat is −12 in two’s complement.</p>
      <p>Door die vreemde volgorde staan de meeste bits op dezelfde plaats als bij <code>sw</code>. Dat spaart muxen uit. Het formaat van <code>jal</code>, dat <b>UJ</b> heet, is om dezelfde reden zo ingedeeld.</p>`);
    kern(root, ['rs1, rs2 en rd staan altijd op dezelfde bits, dus kan je registers lezen zonder de instructie te kennen.', 'De <b>Imm Gen</b> zoekt de bits van de immediate bij elkaar en maakt er 32 bits van met sign extension.', 'De opcode bepaalt het formaat, en dus welke bits hij neemt.']);
  },
});

deel(5, 'datapath', 'Vier soorten instructies', {
  lead: 'Een load leest het geheugen, een store schrijft erin en een branch past de PC aan. Toch heb je niet voor elke soort instructie een apart circuit nodig.',
  bron: 'Opname 05 Les 1, 18:07–20:34 en 26:42–31:53 · slides 5, p. 6–7 en 16 · boek §4.3–4.4',
  bouw(root) {
    const { add, lw, sw, beq } = VOLG;
    tekst(root, `<p>Met drie muxen kan hetzelfde circuit ze allemaal uitvoeren. Een mux staat overal waar een waarde van twee kanten kan komen. We volgen een klein programma met één instructie van elke soort.</p>
      ${code(`16  lus: add x3, x7, x11\n20       lw  x6, 16(x3)\n24       sw  x6, 20(x3)\n28       beq x11, x12, lus`)}
      <p>Links staan de adressen. x7 is ${VOORAF.x7}, en x11 en x12 zijn allebei ${VOORAF.x11}. De eerste twee instructies volgde je al. Daarna is x3 gelijk aan ${add.wb} en x6 gelijk aan ${lw.wb}.</p>
      <h2>Een store</h2>
      <p>Bij <code>${sw.t}</code> berekent de ALU opnieuw een adres, ${sw.a} + ${sw.imm} = ${sw.alu}. Er worden nu wel twee registers gelezen, want x6 bevat de waarde die bewaard moet worden.</p>
      ${padfiguur(sw)}
      <p>De ${sw.b} uit x6 gaat niet naar de ALU, maar rechtstreeks naar het data memory. Op de flank komt ze op adres ${sw.alu}. De weg terug naar de register file is grijs, want een store schrijft geen register.</p>
      <h2>Een branch</h2>
      <p>In machine code staat bij <code>beq x11, x12, lus</code> geen adres, maar een afstand. Van ${beq.pc} naar ${beq.doel} is dat ${min(beq.imm)}. De processor heeft nu twee berekeningen nodig: zijn de registers gelijk, en waar ligt het doel?</p>
      ${padfiguur(beq)}
      <p>De ALU trekt x12 van x11 af. Er komt ${beq.alu} uit, dus ze zijn gelijk. De optelling bovenaan rechts berekent ondertussen het doel, ${beq.pc} − ${-beq.imm} = ${beq.doel}. De bovenste mux laat dat doel door in plaats van PC + 4. Op de flank wordt de PC ${beq.doel}, en de lus begint opnieuw.</p>
      <h2>De drie muxen</h2>
      <p>Dit zijn de drie keuzes naast elkaar. In elke figuur zag je de gekozen ingang vet.</p>
      ${tabel(['Mux', 'Ingang 0', 'Ingang 1'], [['voor de ALU', 'register rs2', 'immediate'], ['voor rd', 'uitkomst van de ALU', 'waarde uit het geheugen'], ['voor de PC', 'PC + 4', 'doel van de branch']])}
      <p>De grijze delen staan niet stil. Ook bij de <code>add</code> berekent de optelling rechtsboven een doel, en het data memory leest een waarde. Een mux laat die gewoon niet door. Omdat alles tegelijk gebeurt, kost het geen tijd.</p>
      <p>Enkel bij schrijven is dat anders. Een <code>add</code> die per ongeluk ook het geheugen schrijft, maakt data stuk. De signalen <code>RegWrite</code> en <code>MemWrite</code> moeten dus altijd juist staan. Wie zorgt daarvoor?</p>`);
    kern(root, ['Waar een waarde van twee kanten kan komen, staat een <b>mux</b>.', 'Bij <code>lw</code> en <code>sw</code> berekent de ALU een adres, bij <code>beq</code> een verschil.', 'Een tweede optelling berekent het doel van een branch: PC + immediate.', 'Onnodig rekenwerk mag, onnodig schrijven niet.']);
  },
});

deel(5, 'control', 'Control', {
  lead: 'In het datapath staan muxen die telkens de juiste kant moeten kiezen. Welke kant dat is, hangt af van de instructie die uitgevoerd wordt.',
  bron: 'Opname 05 Les 1, 28:41–32:19 en 1:14:00–1:16:02 · slides 5, p. 18 en 22–23 · boek §4.4',
  bouw(root) {
    const C = Datapath.CTL, S = ['ALUSrc', 'memToReg', 'RegWrite', 'MemWrite', 'Branch', 'ALUOp'];
    tekst(root, `<p>Naast het datapath staat een tweede circuit, de <b>control</b>. Het krijgt de opcode binnen en geeft voor elke keuze een bit terug. Het heeft geen geheugen, en is dus gewoon een grote truth table.</p>
      <p>Hier is <code>${VOLG.lw.t}</code> nog eens, nu met de namen van die signalen.</p>
      ${padfiguur(VOLG.lw, { namen: true })}
      <p><code>ALUSrc</code> is 1, dus de ALU krijgt de immediate. <code>memToReg</code> is 1, dus de waarde uit het geheugen gaat naar rd. <code>RegWrite</code> is 1, want x6 moet geschreven worden. <code>MemWrite</code> is 0, want het geheugen mag niet veranderen. <code>PCSrc</code> is 0, dus de PC wordt PC + 4.</p>
      <h2>De tabel</h2>
      <p>Diezelfde vragen kan je voor elke soort instructie beantwoorden. De vier rekeninstructies zijn van het R-type en hebben allemaal dezelfde opcode.</p>
      ${tabel(['', 'R-type', '<code>lw</code>', '<code>sw</code>', '<code>beq</code>'], S.map(s => [`<code>${s}</code>`, ...['R', 'lw', 'sw', 'beq'].map(k => C[k][s])]), { cls: 'waarheid smal' })}
      <p>Bij <code>sw</code> en <code>beq</code> maakt <code>memToReg</code> eigenlijk niet uit, want er wordt geen register geschreven. <code>ALUOp</code> zegt waarvoor de ALU dient, en komt in het volgende deel.</p>
      <p>Er staat <code>Branch</code> in de tabel, en niet <code>PCSrc</code>. De opcode zegt enkel dat het een branch is. Of hij springt, hangt ook van de registers af. De processor springt als beide waar zijn, dus <code>PCSrc</code> is <code>Branch</code> AND <code>isZero</code>.</p>
      <h2>In code</h2>
      <p>De control is een <code>case</code> met één geval per kolom van de tabel. Een <code>case</code> kan maar één toekenning per geval bevatten, tenzij je er <code>begin</code> en <code>end</code> rond zet.</p>
      ${code("module Control(\n  input  logic [6:0] opcode,\n  output logic [1:0] ALUOp,\n  output logic RegWrite, ALUSrc, memToReg,\n               Branch, MemWrite\n);\n  always_comb\n    case (opcode)\n      7'b0110011: begin  // R-type\n        ALUOp = 2'b10; RegWrite = 1;\n        ALUSrc = 0; memToReg = 0;\n        Branch = 0; MemWrite = 0;\n      end\n      7'b0000011: begin  // lw\n        ALUOp = 2'b00; RegWrite = 1;\n        ALUSrc = 1; memToReg = 1;\n        Branch = 0; MemWrite = 0;\n      end\n      7'b0100011: begin  // sw\n        ALUOp = 2'b00; RegWrite = 0;\n        ALUSrc = 1; memToReg = 0;\n        Branch = 0; MemWrite = 1;\n      end\n      7'b1100011: begin  // beq\n        ALUOp = 2'b01; RegWrite = 0;\n        ALUSrc = 0; memToReg = 0;\n        Branch = 1; MemWrite = 0;\n      end\n      default: begin\n        ALUOp = 2'b00; RegWrite = 0;\n        ALUSrc = 0; memToReg = 0;\n        Branch = 0; MemWrite = 0;\n      end\n    endcase\nendmodule")}
      <p>Het laatste geval vangt elke opcode op die de processor niet kent. Alles staat dan op 0, zodat er niets geschreven wordt. Wat dat voor een programma betekent, onderzoek je in het huiswerk.</p>
      <p>Het boek tekent nog een signaal <code>MemRead</code>. Ons data memory leest altijd, dus hebben we dat hier niet nodig.</p>`);
    kern(root, ['De <b>control</b> is combinational logic: opcode erin, stuursignalen eruit.', '<code>ALUSrc</code>, <code>memToReg</code> en <code>PCSrc</code> sturen een mux. <code>RegWrite</code> en <code>MemWrite</code> laten schrijven toe.', '<code>PCSrc</code> is <code>Branch</code> AND <code>isZero</code>.']);
  },
});

deel(5, 'alucontrol', 'De ALU instellen', {
  lead: 'De instructies <code>add</code> en <code>sub</code> hebben dezelfde opcode, en toch moet de ALU bij de ene optellen en bij de andere aftrekken. Ze heeft dus ook andere bits van de instructie nodig.',
  bron: 'Opname 05 Les 1, 1:06:38–1:14:00 · slides 5, p. 18–21 · boek §4.4',
  bouw(root) {
    tekst(root, `<p>In module 2 zag je dat funct3 en funct7 de precieze bewerking kiezen. De control zou dus al die bits kunnen bekijken, maar dan wordt haar truth table groot. Daarom doet men het in twee stappen.</p>
      <h2>Eerst: waarvoor dient de ALU?</h2>
      <p>De ALU wordt voor drie dingen gebruikt, en welk van de drie het is, zie je al aan de opcode. De control geeft dat door met twee bits, <b>ALUOp</b>.</p>
      ${tabel(['ALUOp', 'Waarvoor?', 'Dus'], [['<code>00</code>', 'een adres berekenen (<code>lw</code>, <code>sw</code>)', 'altijd optellen'], ['<code>01</code>', 'twee registers vergelijken (<code>beq</code>)', 'altijd aftrekken'], ['<code>10</code>', 'een R-type uitvoeren', 'kijk naar funct3 en funct7']])}
      <h2>Dan: welke bewerking?</h2>
      <p>Een klein circuit, de <b>ALU control</b>, zet dat om in de vier bits die de ALU verwacht. Van funct7 volstaat één bit, bit 30, want de andere zijn bij deze vier instructies altijd 0.</p>
      ${tabel(['', 'ALUOp', 'bit 30', 'funct3', 'ALU doet', 'code'], [['<code>lw</code>, <code>sw</code>', '00', 'X', 'XXX', '+', '0010'], ['<code>beq</code>', '01', 'X', 'XXX', '−', '0110'], ['<code>add</code>', 10, 0, '000', '+', '0010'], ['<code>sub</code>', 10, 1, '000', '−', '0110'], ['<code>and</code>', 10, 0, '111', 'AND', '0000'], ['<code>or</code>', 10, 0, '110', 'OR', '0001']], { cls: 'waarheid smal' })}
      <p>Een X wil zeggen dat de bit niet uitmaakt, een don’t care. Bij een <code>lw</code> staan er op die plaatsen bits van de immediate. De ALU control mag er dan niet naar kijken.</p>
      <p>Neem <code>${VOLG.add.t}</code>. De opcode is die van een R-type, dus ALUOp is 10. Bit 30 is 0 en funct3 is 000. Dat is de derde rij, en de ALU krijgt 0010, dus optellen. Bij een <code>sub</code> verandert enkel bit 30, en dat maakt er 0110 van. De figuur toont de twee stappen voor de <code>add</code>.</p>
      ${alustapfiguur()}
      <h2>In code</h2>
      <p>In een <code>casez</code> betekent <code>?</code> hetzelfde als de X in de tabel. De zes regels zijn dus gewoon de zes rijen. Eerst komen de twee bits van ALUOp, dan bit 30 en dan funct3. De <code>default</code> vangt alle andere combinaties op. De code 1111 kent onze ALU niet, en ze geeft dan gewoon 0.</p>
      ${code("module AluControl(\n  input  logic [3:0] in, // 30, 14, 13, 12\n  input  logic [1:0] ALUOp,\n  output logic [3:0] aluControl\n);\n  always_comb\n    casez ({ALUOp, in})\n      6'b00????: aluControl = 4'b0010;\n      6'b01????: aluControl = 4'b0110;\n      6'b100000: aluControl = 4'b0010;\n      6'b101000: aluControl = 4'b0110;\n      6'b100111: aluControl = 4'b0000;\n      6'b100110: aluControl = 4'b0001;\n      default:   aluControl = 4'b1111;\n    endcase\nendmodule")}
      <p>De splitsing is een keuze, geen noodzaak. De grote control kijkt zo enkel naar 7 bits, en de ALU control enkel naar 6.</p>`);
    kern(root, ['<b>ALUOp</b> zegt waarvoor de ALU dient: 00 een adres, 01 een vergelijking, 10 een R-type.', 'De <b>ALU control</b> kiest de bewerking uit ALUOp, bit 30 en funct3.', '<code>add</code> en <code>sub</code> verschillen enkel in bit 30.']);
  },
});

deel(5, 'cpu', 'De volledige processor', {
  lead: 'Alle onderdelen van de processor zijn nu beschreven. We moeten ze enkel nog met elkaar verbinden, en dat is minder werk dan je zou denken.',
  bron: 'Opname 05 Les 1, 1:16:02–1:18:06 · slides 5, p. 24–25 · boek §4.4',
  bouw(root) {
    tekst(root, `<p>Een veertigtal regels volstaat. De module <code>CPU</code> bevat bijna geen nieuwe logica. Ze geeft elke draad uit de figuur een naam, beschrijft de drie muxen, en plaatst dan elk onderdeel één keer.</p>
      ${code("module CPU(\n  input  logic clk, rst,\n  output logic done\n);\n  logic RegWrite, isZero, ALUSrc;\n  logic memToReg, Branch, MemWrite, PCSrc;\n  logic [1:0] ALUOp;\n  logic [3:0] aluCntrl;\n  logic [4:0] ra1, ra2, wa3;\n  logic [31:0] outPC, instruction;\n  logic [31:0] ALUout, memOut, rd1, rd2;\n  logic [31:0] branchPC, normalPC;\n  logic [31:0] newPC, imm, wd3, alu2;\n\n  // stoppen en springen\n  assign done  = instruction == 32'h33;\n  assign PCSrc = Branch & isZero;\n\n  // de drie muxen\n  assign newPC = PCSrc ? branchPC\n                       : normalPC;\n  assign wd3   = memToReg ? memOut\n                          : ALUout;\n  assign alu2  = ALUSrc ? imm : rd2;\n\n  // de velden van de instructie\n  assign ra1 = instruction[19:15];\n  assign ra2 = instruction[24:20];\n  assign wa3 = instruction[11:7];\n\n  PC PC(clk, rst, newPC, outPC);\n  Adder Add4(4, outPC, normalPC);\n  Adder PCAdd(imm, outPC, branchPC);\n  IMemory IMemory(outPC, instruction);\n  RegisterFile Registers(clk, rst,\n    RegWrite, ra1, ra2, wa3, wd3,\n    rd1, rd2);\n  Control Control(instruction[6:0],\n    ALUOp, RegWrite, ALUSrc, memToReg,\n    Branch, MemWrite);\n  AluControl AluControl({instruction[30],\n    instruction[14:12]}, ALUOp, aluCntrl);\n  ImmGen ImmGen(instruction, imm);\n  Alu Alu(aluCntrl, rd1, alu2, ALUout,\n    isZero);\n  DataMemory DataMemory(clk, MemWrite,\n    ALUout, rd2, memOut);\nendmodule")}
      <p>Leg de code naast de figuur van het datapath. De mux voor de PC is de regel met <code>newPC</code>. De lijn van de ALU naar het data memory is de naam <code>ALUout</code>, die bij beide modules staat. Een draad die in twee modules dezelfde naam krijgt, verbindt ze.</p>
      <p>In <code>PC PC(clk, rst, newPC, outPC)</code> staat twee keer PC. Het eerste woord is de naam van de module, het tweede de naam van dit ene exemplaar. Bij de twee adders zie je het verschil beter, want die heten <code>Add4</code> en <code>PCAdd</code>.</p>
      <p>In ‘<a href="#m5-speler">De processor in werking</a>’ zie je elke regel van deze code aan het werk, naast de figuur.</p>
      <p>De volgorde van de regels speelt geen rol. Alles werkt tegelijk, en enkel de PC, de register file en het data memory wachten op de klok.</p>
      <h2>Stoppen</h2>
      <p>Een echte processor stopt nooit. Hij geeft aan het einde van een programma de controle terug aan het besturingssysteem. Dat hebben we hier niet, dus is er een afspraak. De instructie <code>add x0, x0, x0</code> doet niets nuttigs. Al haar velden zijn 0, behalve de opcode 0110011, en dus is haar code <code>33</code> in hexadecimaal. Komt die langs, dan wordt <code>done</code> 1 en stopt de simulatie.</p>
      <h2>Een instructie toevoegen</h2>
      <p>Stel dat we ook <code>bne</code> willen, die springt als twee registers verschillen. Je loopt dan altijd dezelfde vragen af.</p>
      <p>Welke velden heeft ze? <code>bne</code> heeft hetzelfde formaat en dezelfde opcode als <code>beq</code>. De Imm Gen en de control werken dus al. Enkel funct3 verschilt, met 000 bij <code>beq</code> en 001 bij <code>bne</code>. Dat ene verschil zit in bit 12.</p>
      <p>Wat moet er anders gaan? Enkel de beslissing. Bij <code>beq</code> springen we als <code>isZero</code> 1 is, bij <code>bne</code> als het 0 is. Een XOR met 0 laat een bit zoals hij is, en een XOR met 1 keert hem om. Met een XOR met bit 12 wordt <code>isZero</code> dus enkel bij <code>bne</code> omgekeerd.</p>
      ${code('assign PCSrc = Branch\n  & (isZero ^ instruction[12]);')}
      ${tekening(430, 118, 'Een XOR van isZero en bit 12, en daarna een AND met Branch. Met isZero = 0, bit 12 = 1 en Branch = 1 wordt PCSrc 1.', draad('M156 31H187', 0) + draad('M156 49H187', 1) + draad('M242 40H262V62H290', 1) + draad('M156 98H262V80H290', 1) + poort('XOR', 192, 40, 1) + poort('AND', 290, 71, 1) + label(150, 31, 'isZero = 0', 'rechts c') + label(150, 49, 'bit 12 = 1', 'rechts c') + label(150, 98, 'Branch = 1', 'rechts c') + label(348, 71, 'PCSrc = 1', 'links c')).replace('beeld teken', 'beeld teken circuit')}
      <p>De figuur toont een <code>bne</code> met twee verschillende registers. Het verschil is niet 0, dus is <code>isZero</code> 0. De XOR keert dat om, en de processor springt. Zo gaat het in de vier gevallen.</p>
      ${tabel(['', 'Registers', '<code>isZero</code>', 'bit 12', 'Springt?'], [['beq', 0], ['bne', 1]].flatMap(([n, b]) => [1, 0].map(z => [`<code>${n}</code>`, z ? 'gelijk' : 'verschillend', z, b, z ^ b ? 'ja' : 'nee'])), { cls: 'smal' })}
      <p>Eén poort erbij, en de processor kent een achtste instructie. Een instructie die een waarde ergens anders vandaan haalt, vraagt meer. Dan moet er een ingang bij op een mux, en een signaal om die te kiezen.</p>`);
    kern(root, ['De module <code>CPU</code> plaatst elk onderdeel en verbindt ze met draden. De muxen zijn drie <code>assign</code>-regels.', '<code>add x0, x0, x0</code> zet <code>done</code> op 1. Dat is een afspraak van deze cursus.', 'Bij een nieuwe instructie vraag je: welke velden, waar komt elke waarde vandaan, en welk signaal kiest dat?']);
  },
});

deel(5, 'programma', 'Een programma uitvoeren', {
  lead: 'Onze processor kent maar zeven instructies. Dat is genoeg voor een nuttig programma, al moet je soms een omweg nemen.',
  bron: 'Opname 05 Les 1, 1:21:01–1:41:52 · slides 5, p. 28–30 · boek §4.4',
  bouw(root) {
    const P = [['lw   x1, 0(x3)', '1'], ['add  x2, x1, x1', '2'], ['add  x4, x2, x2', '4'], ['add  x8, x4, x4', '8'], ['add  x16, x8, x8', '16'], ['add  x31, x16, x16', '32'], ['add  x31, x31, x3', 'eindadres'], ['add  x5, x3, x4', 'plaats: 4'], ['add  x6, x1, x0', '1'], ['add  x7, x1, x0', '1'], ['add  x9, x7, x6', 'loop: som'], ['add  x6, x7, x0', 'schuif op'], ['add  x7, x9, x0', 'schuif op'], ['sw   x9, 0(x5)', 'bewaar'], ['add  x5, x5, x4', 'plaats + 4'], ['beq  x31, x5, exit', 'klaar?'], ['beq  x0, x0, loop', 'nog eens'], ['add  x0, x0, x0', 'exit: stop']];
    /* Voer het uit: x[] en m{} zoals op onze processor. Onthoud elke ronde en elke cyclus. */
    const x = Array(32).fill(0), m = { 0: 1 }, R = [], S = [], g = t => +t.slice(1); let pc = 0;
    for (let n = 0; n < 200; n++) {
      const [naam, a, b, c] = P[pc / 4][0].split(/[\s,()]+/); let nieuw = pc + 4; S.push([pc, naam === 'add' || naam === 'lw' ? 1 : 0, naam === 'sw' ? 1 : 0]);
      if (pc === 68) break;
      if (naam === 'add') x[g(a)] = g(a) ? x[g(b)] + x[g(c)] : 0; else if (naam === 'lw') x[g(a)] = m[x[g(c)] + +b];
      else if (naam === 'sw') { m[x[g(c)] + +b] = x[g(a)]; R.push([R.length + 1, x[g(a)], x[g(c)]]); } else if (x[g(a)] === x[g(b)]) nieuw = c === 'exit' ? 68 : 40;
      if (pc === 56) R.at(-1).push(x[6], x[7], x[5]); pc = nieuw;
    }
    const eerste = S.findIndex(s => s[0] === 40), W = S.slice(eerste, eerste + 8);
    tekst(root, `<p>Dit programma uit de les berekent de rij van Fibonacci. Elk getal daarin is de som van de twee vorige, dus 1, 1, 2, 3, 5, enzovoort. De getallen vanaf 2 komen in het data memory op de adressen 4 tot 28.</p>
      <h2>Eerst de constanten</h2>
      <p>Er is geen <code>addi</code>. Een getal als 4 kan je dus niet rechtstreeks in een register zetten. Met <code>add</code> alleen raak je na een reset ook niet ver, want alle registers zijn 0 en 0 + 0 blijft 0. Daarom staat er vooraf een 1 in het data memory, op adres 0. Het programma laadt die en verdubbelt ze telkens.</p>
      ${code(P.slice(0, 10).map(([t, c], k) => `${String(k * 4).padStart(2)}  ${t.padEnd(19)}# ${c}`).join('\n'), { titel: 'Constanten klaarzetten' })}
      <p>Links staat het adres van elke instructie, rechts wat er in het register komt. x3 is 0, het begin van het data memory. x31 is het adres waar we stoppen, 32. x5 is de plaats voor het volgende getal. x6 en x7 zijn de twee vorige getallen uit de rij.</p>
      <h2>Dan de lus</h2>
      <p>Elke ronde maakt de som, schuift de twee vorige getallen op, en bewaart de som. De pijlen tonen de twee sprongen.</p>
      ${sprongkaart(P.slice(10).map(([t], k) => [40 + 4 * k, t.replace(/\s+/g, ' ')]), [{ van: 5, naar: 7, uit: 34, t: 'x5 is 32', l: 15 }, { van: 6, naar: 0, uit: 62, t: 'altijd', k: 'b', l: -30 }], 'De beq op adres 60 springt naar 68 als x5 gelijk is aan 32. De beq op adres 64 springt altijd terug naar 40.')}
      <p>De tweede <code>beq</code> vergelijkt x0 met zichzelf. Dat is altijd gelijk, dus die springt altijd. Zo maak je een sprong zonder voorwaarde. Na elke ronde staan de registers zo:</p>
      ${tabel(['Ronde', 'som', 'op adres', 'x6', 'x7', 'x5'], R, { cls: 'waarheid smal' })}
      <p>Na ronde ${R.length} is x5 gelijk aan ${R.at(-1)[5]}. De eerste <code>beq</code> springt dan naar adres 68, en <code>done</code> wordt 1. In totaal waren dat ${S.length} klokcycli, want elke instructie duurt er één.</p>
      <h2>Kijken in de signalen</h2>
      <p>Een circuit doet niets vanzelf. In het huiswerk laat een klein Python-programma, de <b>driver</b>, de klok tikken. Het laadt eerst de twee geheugens en geeft een reset. Daarna tikt het door tot <code>done</code> 1 is. Je krijgt dan een waveform met alle signalen. Dit is de eerste ronde van de lus.</p>
      ${golf([{ naam: 'clk', klok: true }, { naam: 'PC', bus: W.map(s => s[0]), na: true }, { naam: 'RegWrite', bit: W.map(s => s[1]), na: true, cls: 'uit' }, { naam: 'MemWrite', bit: W.map(s => s[2]), na: true, cls: 'uit' }], { n: 8, B: 41, aria: 'De PC loopt van 40 tot 64 en springt dan terug naar 40. MemWrite is enkel 1 op adres 52.' })}
      <p>De PC telt telkens 4 op en springt na 64 terug naar 40. <code>MemWrite</code> is enkel 1 op adres 52, bij de <code>sw</code>. Bij de twee branches zijn beide signalen 0. Werkt een processor niet, dan zoek je op die manier de eerste cyclus waarin een signaal verkeerd staat.</p>`);
    kern(root, ['Onze processor heeft evenveel klokcycli nodig als er instructies uitgevoerd worden.', '<code>beq x0, x0, …</code> springt altijd.', 'De <b>driver</b> laadt de geheugens, geeft een reset en laat de klok tikken tot <code>done</code> 1 is.', 'In de <b>waveform</b> volg je per cyclus de PC en elk signaal.']);
  },
});
