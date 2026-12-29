/* Module 5 · single-cycle processor */
deel(5, 'onderdelen', 'De onderdelen', {
  lead: 'We bouwen een kleine RISC-V-processor die <b>elke klokcyclus één instructie</b> uitvoert.',
  bron: 'Slides 5 · boek §4.1–4.3',
  bouw(root) {
    tekst(root, `<h2>Vereenvoudigingen</h2>
      <ul><li>Hij kent enkel <code>lw</code>, <code>sw</code>, <code>add</code>, <code>sub</code>, <code>and</code>, <code>or</code> en <code>beq</code>.</li><li>Er zijn twee aparte geheugens: één voor instructies en één voor data.</li><li>Elke instructie duurt precies één cyclus.</li></ul>
      <h2>Wat heeft een instructie nodig?</h2>
      <p>Elke instructie begint hetzelfde: haal ze op met de PC en lees een of twee registers. Daarna gebruiken ze bijna allemaal de ALU: rekeninstructies voor het resultaat, <code>lw</code> en <code>sw</code> voor het adres, en <code>beq</code> om te vergelijken.</p>
      ${kader('Datapath en control', '<p>Het <b>datapath</b> bestaat uit de onderdelen die data bewaren of verwerken, en de verbindingen ertussen. De <b>control</b> stuurt het datapath: ze stelt voor elke instructie de muxen, de ALU en de schrijfsignalen in.</p>')}
      ${tabel(['Onderdeel', 'Soort', 'Wat het doet'], [
        ['<b>PC</b>', 'register', 'bewaart het adres van de huidige instructie; krijgt op elke flank een nieuwe waarde'],
        ['<b>Instruction memory</b>', 'gedraagt zich combinational', 'geeft het word op adres PC'],
        ['<b>Adders</b>', 'combinational', 'een voor PC + 4, een voor het doel van een branch'],
        ['<b>Register file</b>', 'lezen combinational, schrijven op de flank', 'leest twee registers en schrijft er één als RegWrite = 1'],
        ['<b>ALU</b>', 'combinational', 'berekent; isZero is 1 als het resultaat 0 is'],
        ['<b>Data memory</b>', 'lezen combinational, schrijven op de flank', 'leest op een adres, en schrijft als MemWrite = 1'],
        ['<b>Imm Gen</b>', 'combinational', 'haalt de immediate uit de instructie en doet sign extension']])}
      <h2>In SystemVerilog</h2>
      ${naast('module PC(input logic clk, rst,\n  input  logic [31:0] inPC,\n  output logic [31:0] outPC);\n  always_ff @(posedge clk)\n    if (rst) outPC <= 0;\n    else     outPC <= inPC;\nendmodule', "module Alu(...);\n  always_comb\n    case (aluControl)\n      4'b0000: aluOut = op1 & op2;\n      4'b0001: aluOut = op1 | op2;\n      4'b0010: aluOut = op1 + op2;\n      4'b0110: aluOut = op1 - op2;\n      default: aluOut = 32'b0;\n    endcase\n  assign isZero = aluOut == 0;\nendmodule", 'Program Counter', 'ALU')}
      <p>In het instruction memory staat <code>ROM[a &gt;&gt; 2]</code>. Een adres telt bytes, de tabel telt words van 4 bytes. Delen door 4 is 2 plaatsen naar rechts schuiven.</p>
      <p>De register file geeft 0 terug als je x0 leest, wat er ook in werd geschreven.</p>
      <h2>De Imm Gen</h2>
      <p>De immediate zit bij elk formaat op een andere plaats. De Imm Gen kiest op basis van de opcode. Bij een S-type plakt hij bit 31–25 en bit 11–7 aan elkaar. Bij een B-type voegt hij achteraan een 0 toe. Het teken staat altijd in bit 31, dus sign extension kan meteen.</p>`);
    check(root, 'Waarom moeten instructies en data hier in aparte geheugens zitten?', [['Instructies zijn groter dan data', ''], ['Een lw leest in dezelfde cyclus een instructie én data', ''], ['Anders kan je geen branches uitvoeren', '']], 1, 'Een geheugen met één leespoort kan maar één adres per cyclus lezen.');
  },
});

deel(5, 'datapath', 'Het datapath in werking', {
  lead: 'Elke soort instructie gebruikt een ander <b>deel</b> van dezelfde schakeling.',
  bron: 'Slides 5 · boek §4.3–4.4',
  bouw(root) {
    const V = {
      R: { t: 'add x9, x20, x21', uit: 'x20 = 10 en x21 = 3', w: { pc4: 44, rs1: 'x20', rs2: 'x21', rd: 'x9', a: 10, b: 3, alu2: 3, alu: 13, wb: 13, npc: 44 }, s: ['<b>Fetch.</b> De PC is 40. Het instruction memory geeft de instructie. Een adder berekent ondertussen PC + 4 = 44.', '<b>Registers lezen.</b> De velden rs1 en rs2 kiezen x20 en x21. Hun waarden zijn 10 en 3.', '<b>ALU.</b> ALUSrc = 0, dus de tweede operand komt uit een register. 10 + 3 = 13.', '<b>Schrijven.</b> memToReg = 0, dus het ALU-resultaat gaat naar x9. Op de volgende flank wordt x9 = 13 en PC = 44.'] },
      lw: { t: 'lw x9, 8(x20)', uit: 'x20 = 100 en op adres 108 staat 42', w: { pc4: 44, rs1: 'x20', rd: 'x9', a: 100, imm: 8, alu2: 8, alu: 108, mem: 42, wb: 42, npc: 44 }, s: ['<b>Fetch.</b> Haal de instructie op adres 40 op en bereken PC + 4.', '<b>Decode.</b> Lees x20 = 100. De Imm Gen haalt 8 uit de instructie.', '<b>ALU.</b> ALUSrc = 1, dus de tweede operand is de immediate. Het adres is 100 + 8 = 108.', '<b>Geheugen.</b> Het data memory geeft de waarde op adres 108: 42.', '<b>Schrijven.</b> memToReg = 1, dus de waarde uit het geheugen gaat naar x9.'] },
      sw: { t: 'sw x9, 8(x20)', uit: 'x20 = 100 en x9 = 7', w: { pc4: 44, rs1: 'x20', rs2: 'x9', a: 100, b: 7, wd: 7, imm: 8, alu2: 8, alu: 108, npc: 44 }, s: ['<b>Fetch.</b> Haal de instructie op adres 40 op en bereken PC + 4.', '<b>Decode.</b> Lees x20 = 100 en x9 = 7. De Imm Gen geeft 8.', '<b>ALU.</b> ALUSrc = 1. Het adres is 100 + 8 = 108.', '<b>Geheugen.</b> MemWrite = 1, dus op de flank komt 7 op adres 108. RegWrite = 0: er wordt geen register geschreven.'] },
      beq: { t: 'beq x20, x21, 16', uit: 'x20 = 7 en x21 = 7', w: { rs1: 'x20', rs2: 'x21', a: 7, b: 7, alu2: 7, imm: 16, npc: 56 }, s: ['<b>Fetch.</b> Haal de instructie op adres 40 op.', '<b>Decode.</b> Lees x20 = 7 en x21 = 7. De Imm Gen geeft de afstand 16.', '<b>ALU.</b> De ALU berekent 7 − 7 = 0, dus isZero = 1. De tweede adder berekent het doel: 40 + 16 = 56.', '<b>Kiezen.</b> Branch = 1 en isZero = 1, dus PCSrc = 1. De PC wordt 56. Er wordt niets geschreven.'] },
    };
    const FASE = { R: [['pc', 'instr', 'pcadd', 'vier', 'pc4', 'op'], ['rs1', 'rs2', 'rd', 'a', 'b', 'funct'], ['alu2', 'alu'], ['aluwb', 'wb', 'npc']], lw: [['pc', 'instr', 'pcadd', 'vier', 'pc4', 'op'], ['rs1', 'rd', 'inimm', 'a', 'imm', 'funct'], ['alu2', 'alu'], ['mem'], ['wb', 'npc']], sw: [['pc', 'instr', 'pcadd', 'vier', 'pc4', 'op'], ['rs1', 'rs2', 'inimm', 'a', 'b', 'imm', 'funct'], ['alu2', 'alu'], ['wd', 'bmem', 'npc']], beq: [['pc', 'instr', 'op'], ['rs1', 'rs2', 'inimm', 'a', 'b', 'imm', 'funct'], ['alu2', 'nul', 'pcbr', 'immbr', 'br'], ['sel', 'npc']] };
    tekst(root, '<p>Kies een instructie en volg ze door het datapath. Elke stap toont wat erbij komt. In werkelijkheid gebeurt alles binnen één cyclus: de signalen lopen vanzelf door de combinational logic.</p>');
    const d = demo(root, 'Volg een instructie'), k = add(d, '<div style="margin-bottom:12px"></div>'), houder = add(d, '<div></div>'); let stop;
    keuze(k, 'Instructie', Object.entries(V).map(([s, o]) => [s, o.t]), 'R', s => {
      stop?.(); houder.innerHTML = ''; const o = V[s], balk = add(houder, '<div></div>'), z = add(houder, '<div class="toestand" style="margin-top:12px"><div class="bericht" aria-live="polite"></div><div data-f></div></div>');
      stop = speler(balk, o.s.length, i => {
        $('.bericht', z).innerHTML = `<div>${i ? '' : `Vooraf: PC = 40, ${o.uit}. `}${o.s[i]}</div>`;
        const ctl = { ...Datapath.CTL[s], PCSrc: s === 'beq' ? 1 : 0 };
        $('[data-f]', z).innerHTML = Datapath.teken({ aan: new Set(FASE[s].slice(0, i + 1).flat()), w: o.w, ctl: i ? ctl : {}, aria: `Datapath tijdens ${o.t}` });
      }, 4500);
    });
    tekst(root, `<p>De twee grote muxen rechts en in het midden beslissen dus veel. De ALUSrc-mux kiest tussen register en immediate. De memToReg-mux kiest tussen ALU en geheugen.</p>
      <h2>Alles rekent altijd</h2><p>Ook onderdelen die een instructie niet nodig heeft, berekenen iets. Bij een <code>add</code> berekent de tweede adder toch een doeladres. Dat is niet erg: een mux negeert het. Enkel de <b>schrijfsignalen</b> RegWrite en MemWrite moeten juist staan, want schrijven kan je niet ongedaan maken.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Wat doet de ALU bij een sw?', juist: 1, uitleg: 'Adres = register + immediate.', opties: [['Niets'], ['Het adres berekenen'], ['De te bewaren waarde berekenen', 'Die komt rechtstreeks uit de register file.']] },
      { v: 'Waarom vermenigvuldigt niemand de offset van beq met 2 in dit datapath?', juist: 0, uitleg: 'In de cursus plakt de Imm Gen de 0 er al achter.', opties: [['De Imm Gen voegt bit 0 al toe'], ['De offset telt words'], ['De ALU doet het']] },
    ]);
    return () => stop?.();
  },
});

deel(5, 'control', 'Control', {
  lead: 'De control leest de <b>opcode</b> en stelt daarmee het hele datapath in.',
  bron: 'Slides 5 · boek §4.4',
  bouw(root) {
    const C = Datapath.CTL, r = (n, o, k) => [`<b>${n}</b>`, `<code>${o}</code>`, `<code>${C[k].ALUOp}</code>`, C[k].RegWrite, C[k].ALUSrc, ['R', 'lw'].includes(k) ? C[k].memToReg : `${C[k].memToReg} (–)`, C[k].Branch, C[k].MemWrite];
    tekst(root, `<h2>De stuursignalen</h2>
      ${tabel(['Signaal', 'Als het 0 is', 'Als het 1 is'], [['<b>RegWrite</b>', 'geen register schrijven', 'schrijf rd'], ['<b>ALUSrc</b>', 'tweede operand uit een register', 'tweede operand is de immediate'], ['<b>MemWrite</b>', 'niets bewaren', 'schrijf in het data memory'], ['<b>memToReg</b>', 'ALU-resultaat naar rd', 'waarde uit het geheugen naar rd'], ['<b>Branch</b>', 'geen branch', 'wel een branch'], ['<b>PCSrc</b>', 'PC wordt PC + 4', 'PC wordt het doel van de branch']])}
      <p>PCSrc komt niet rechtstreeks van de control. Het is <code>Branch &amp; isZero</code>: spring enkel als het een branch is én de registers gelijk zijn.</p>
      <h2>Per soort instructie</h2>
      ${tabel(['', 'Opcode', 'ALUOp', 'RegWrite', 'ALUSrc', 'memToReg', 'Branch', 'MemWrite'], [r('R-type', '0110011', 'R'), r('lw', '0000011', 'lw'), r('sw', '0100011', 'sw'), r('beq', '1100011', 'beq')])}
      <p>Een streepje betekent dat de waarde niet uitmaakt: er wordt toch geen register geschreven.</p>
      <h2>De ALU in twee stappen</h2>
      <p>De opcode alleen volstaat niet voor de ALU, want add, sub, and en or hebben dezelfde. Daarom werkt men in twee niveaus. De control geeft een grove code van 2 bits, <b>ALUOp</b>. De <b>ALU control</b> combineert die met funct3 en bit 30 (uit funct7):</p>
      ${tabel(['ALUOp', 'Betekenis', 'bit 30', 'funct3', 'ALU doet', 'aluControl'], [['00', 'lw of sw', '–', '–', 'optellen', '0010'], ['01', 'beq', '–', '–', 'aftrekken', '0110'], ['10', 'R-type: add', 0, '000', 'optellen', '0010'], ['10', 'R-type: sub', 1, '000', 'aftrekken', '0110'], ['10', 'R-type: and', 0, '111', 'AND', '0000'], ['10', 'R-type: or', 0, '110', 'OR', '0001']])}`);
    const q = [['ALUSrc', 'lw x5, 0(x6)', 'lw'], ['RegWrite', 'sw x5, 0(x6)', 'sw'], ['memToReg', 'and x5, x6, x7', 'R'], ['MemWrite', 'beq x5, x6, L', 'beq'], ['ALUSrc', 'beq x5, x6, L', 'beq']];
    quiz(root, 'Stel het signaal in', q.map(([s, t, k]) => ({ v: `${s} bij ${t}?`, juist: C[k][s], uitleg: { ALUSrclw: 'Het adres is register + immediate.', RegWritesw: 'Een store schrijft geen register.', memToRegR: 'Het resultaat komt van de ALU.', MemWritebeq: 'Een branch schrijft niets.', ALUSrcbeq: 'De ALU vergelijkt twee registers.' }[s + k], opties: [['0'], ['1']] })));
    tekst(root, `<h2>Een instructie toevoegen</h2>
      <p>Wat is er nodig voor <code>addi</code>? Het datapath kan alles al: een register lezen, de immediate kiezen, optellen en schrijven. Je hoeft enkel:</p>
      <ul><li>in de Imm Gen de opcode 0010011 als I-type te behandelen;</li><li>in de control een rij toe te voegen: ALUOp = 00 (optellen), RegWrite = 1, ALUSrc = 1, en de rest 0.</li></ul>
      <p>Voor <code>jal</code> is er nieuwe hardware nodig: rd moet PC + 4 kunnen krijgen, dus de laatste mux krijgt een extra ingang. De Imm Gen moet het J-type kennen, en PCSrc moet ook 1 worden bij een jump.</p>
      ${kader('Onbekende instructies', '<p>Voor een onbekende opcode zet de control alle signalen op 0. Er wordt dan niets geschreven en de PC gaat naar PC + 4. De processor slaat de instructie dus stil over. Een echte processor geeft een exception.</p>', 'let')}
      <h2>Waarom gebruikt men dit niet echt?</h2>
      <p>De klokcyclus moet lang genoeg zijn voor de traagste instructie. Stel: geheugen en ALU 200 ps, registers 100 ps.</p>
      ${tabel(['Instructie', 'Instr. mem.', 'Reg. lezen', 'ALU', 'Data mem.', 'Reg. schrijven', 'Totaal'], [['lw', 200, 100, 200, 200, 100, '<b>800 ps</b>'], ['sw', 200, 100, 200, 200, '', '700 ps'], ['R-type', 200, 100, 200, '', 100, '600 ps'], ['beq', 200, 100, 200, '', '', '500 ps']])}
      <p>Elke cyclus duurt 800 ps, ook voor een <code>beq</code> die na 500 ps klaar is. De CPI is wel perfect 1, maar de klok is traag. Pipelining lost dat op.</p>`);
  },
});
