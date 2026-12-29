/* Module 3 · assembler, linker, loader en echte toolchains */
deel(3, 'assembler', 'De assembler', {
  lead: 'De assembler zet assembly om in machine code, en houdt bij wat hij nog <b>niet</b> weet.',
  bron: 'Slides 3 · boek §2.12',
  bouw(root) {
    const P = Riscv.assembleer('f:\nbeq a0, zero, end\naddi a0, a0, -1\nj f\nend:\nret'), H = P.instr.map(i => Riscv.hex(i.woord)), leeg = Riscv.hex(Riscv.codeer({ naam: 'jal', rd: 0, imm: 0 }));
    tekst(root, `<p>De assembler heeft vier taken:</p><ul><li>pseudo-instructions vervangen;</li><li>instructies omzetten in words;</li><li>globale variabelen omzetten in bytes;</li><li>symbolische namen (labels) verwerken.</li></ul>
      <h2>Het probleem met labels</h2>
      <p>Bij <code>beq a0, zero, end</code> moet de assembler weten waar <code>end</code> staat, maar dat komt pas verder in het bestand. De oplossing is het bestand <b>twee keer</b> lezen.</p>`);
    const el = demo(root, 'Assembleren in twee passes'), balk = add(el, '<div></div>'), v = add(el, '<div class="draai"><div data-c></div><div class="toestand"><div class="bericht" aria-live="polite"></div><div data-m></div></div></div>');
    const src = '.global f\n.text\nf:\n  beq  a0, zero, end\n  addi a0, a0, -1\n  j    f\nend:\n  ret';
    const sym = l => tabel(['Label', 'Sectie', 'Offset', 'Global?'], l, { cls: 'smal' }), S1 = ['<code>f</code>', '.text', 0, 'ja'], S2 = ['<code>end</code>', '.text', 12, 'nee'], F = '<p class="codetitel">Symbol table</p>', O = l => `<p class="codetitel" style="margin-top:12px!important">Machine code</p>${tabel(['Offset', 'Word'], l.map((x, i) => [i * 4, x ? `<code>${x}</code>` : '']), { cls: 'smal' })}`, R = '<p class="codetitel" style="margin-top:12px!important">Relocations</p>' + tabel(['Offset', 'Type', 'Symbool'], [[8, 'R_RISCV_JAL', '<code>f</code>']], { cls: 'smal' });
    const st = [[2, '<b>Pass 1.</b> Tel enkel hoeveel bytes elke regel neemt. Het label f staat op offset 0.', F + sym([S1])], [5, 'Drie instructies van 4 bytes. De teller staat nu op 12.', F + sym([S1])], [6, 'Het label end staat op offset 12. Pass 1 is klaar: alle labels zijn bekend.', F + sym([S1, S2])],
      [3, '<b>Pass 2.</b> Codeer de instructies. De branch staat op offset 0 en end op 12. De afstand is 12 − 0 = 12. Die hangt niet af van waar het bestand in het geheugen komt, dus hij kan nu al ingevuld worden.', F + sym([S1, S2]) + O([H[0]])], [4, 'Een gewone instructie, zonder label.', F + sym([S1, S2]) + O([H[0], H[1]])],
      [5, '<code>j f</code> wordt <code>jal zero, f</code>. Voor sprongen met jal laat deze assembler het veld op 0. Hij noteert een <b>relocation</b>: “linker, vul hier de afstand tot f in”.', F + sym([S1, S2]) + O([H[0], H[1], leeg]) + R], [7, '<code>ret</code> wordt <code>jalr zero, 0(ra)</code>. De object module is klaar.', F + sym([S1, S2]) + O([H[0], H[1], leeg, H[3]]) + R]];
    const stop = speler(balk, st.length, i => { $('[data-c]', v).innerHTML = code(src, { merk: [st[i][0]] }); $('.bericht', v).innerHTML = `<div>${st[i][1]}</div>`; $('[data-m]', v).innerHTML = st[i][2]; }, 4000);
    tekst(root, `${kader('Symbol table', '<p>Een tabel met voor elk label de sectie, de offset en of het global is (zichtbaar voor andere modules).</p>')}
      ${kader('Relocation entry', '<p>Een notitie voor de linker: op deze plaats ontbreekt nog een adres of afstand van dit symbool. De assembler maakt er een als het symbool in een ander bestand staat, of als hij een absoluut adres nodig heeft.</p>')}
      ${kader('Object module', '<p>De output van de assembler: machine code van een deel van een programma. Ze bevat de code (text), de data, de symbol table en de relocations. Je kan ze nog niet uitvoeren.</p>')}
      <p>In de eigen toolchain van de cursus krijgen <code>la</code>, <code>call</code>, <code>j</code>, <code>jal</code> en <code>.word symbool</code> altijd een relocation. Enkel branches vult de assembler zelf in.</p>`);
    check(root, 'Waarom kan de assembler de instructie la a0, g niet afwerken?', [['g is misschien een getal', ''], ['Hij kent het uiteindelijke adres van de sectie .data nog niet', ''], ['la is een pseudo-instruction', 'Dat kan hij wel zelf vervangen.']], 1, 'Hij kent enkel de offset van g binnen zijn eigen module.');
    return stop;
  },
});

deel(3, 'linker', 'De linker', {
  lead: 'De linker geeft alles een <b>definitief adres</b> en vult de open plaatsen in.',
  bron: 'Slides 3 · boek §2.12',
  bouw(root) {
    const M = Riscv.assembleer('main:\naddi sp, sp, -16\nsd ra, 8(sp)\ncall f\nld ra, 8(sp)\naddi sp, sp, 16\nret\nf:\nli a0, 42\nret'), w = M.instr.map(i => Riscv.hex(i.woord)), open = Riscv.hex(Riscv.codeer({ naam: 'jal', rd: 1, imm: 0 }));
    tekst(root, `<p>We linken twee object modules. <code>main.o</code> roept <code>f</code> op, en <code>f.o</code> bevat die functie.</p>
      <ol><li><b>Layout</b>: zet alle .text-secties achter elkaar, en ook alle .data-secties. Zo krijgt elke module een vast beginadres.</li><li><b>Symbol resolution</b>: bereken voor elk global symbool het adres: beginadres van de module + offset.</li><li><b>Relocation</b>: overloop alle relocations en vul het juiste adres of de juiste afstand in.</li></ol>`);
    const el = demo(root, 'Twee modules linken'), balk = add(el, '<div></div>'), v = add(el, '<div class="toestand" style="margin-top:12px"><div class="bericht" aria-live="polite"></div><div data-m></div></div>');
    const rijen = (k, basis) => M.instr.map((i, n) => { const uit = n < 6 ? 'main.o' : 'f.o', off = n < 6 ? n * 4 : (n - 6) * 4; return [basis ? `<code>${Riscv.hex(i.adres, 5)}</code>` : `${uit} + ${off}`, n === 2 && k < 3 ? `<code>${open}</code>` : `<code>${w[n]}</code>`, `<code>${n === 2 ? (k < 3 ? 'jal ra, ?' : `jal ra, ${M.instr[2].imm}`) : i.tekst}</code>`]; });
    const T = (k, b, hier) => tabel([b ? 'Adres' : 'Module + offset', 'Word', 'Instructie'], rijen(k, b), { cls: 'smal', rij: n => hier.includes(n) ? 'hier' : '' });
    const st = [['Dit zijn de twee modules. In main.o staat op offset 8 een open plaats, met een relocation voor f.', T(0, false, [2])], ['<b>Layout.</b> De code begint op 0x10000. main.o neemt 24 bytes (0x18), dus f.o begint op 0x10018.', T(1, true, [6])], ['<b>Symbol resolution.</b> main = 0x10000 + 0 en f = 0x10018 + 0.', T(2, true, [0, 6])], [`<b>Relocation.</b> De sprong staat op 0x10008 en f op 0x10018. De afstand is 0x10018 − 0x10008 = ${M.instr[2].imm}. De linker vult die in.`, T(3, true, [2])]];
    const stop = speler(balk, st.length, i => { $('.bericht', v).innerHTML = `<div>${st[i][0]}</div>`; $('[data-m]', v).innerHTML = st[i][1]; }, 4000);
    tekst(root, `<h2>Soorten relocations</h2>
      ${tabel(['Type', 'Vult in', 'Bij'], [['R_RISCV_HI20', 'hoogste 20 bits van een adres', '<code>lui</code>'], ['R_RISCV_LO12_I', 'laagste 12 bits, I-type', '<code>addi</code>, <code>lw</code>'], ['R_RISCV_LO12_S', 'laagste 12 bits, S-type', '<code>sw</code>, <code>sb</code>'], ['R_RISCV_JAL', 'afstand tot de PC', '<code>jal</code>'], ['R_RISCV_32', 'volledig adres van 32 bits', '<code>.word symbool</code>']])}
      <p>HI20 en LO12 horen samen bij één <code>la</code>. In de toolchain van de cursus begint alle code op 0x10000 en alle data op 0x20000.</p>`);
    check(root, 'Twee modules hebben allebei een lokaal label loop. Is dat een probleem voor de linker?', [['Ja, namen moeten uniek zijn', 'Dat geldt enkel voor global symbolen.'], ['Nee, enkel global labels zijn zichtbaar voor andere modules', '']], 1);
    return stop;
  },
});

deel(3, 'loader', 'De loader', {
  lead: 'De loader zet de executable in het geheugen en geeft ze de <b>controle</b>.',
  bron: 'Slides 3 · boek §2.12',
  bouw(root) {
    tekst(root, `<p>De loader is meestal een deel van het besturingssysteem. Hij doet vier dingen:</p>
      <ol><li>geheugen reserveren voor het programma;</li><li>code en data uit het bestand naar het geheugen kopiëren;</li><li>de stack en de registers klaarzetten;</li><li>naar het beginpunt van het programma springen.</li></ol>
      <h2>De indeling van het geheugen</h2>`);
    add(root, `<section class="vak"><svg class="beeld" style="max-width:520px" viewBox="0 0 520 300" role="img" aria-label="Van hoge naar lage adressen: stack, vrije ruimte, heap, data, text">
      ${[['stack', 'lokale variabelen, return addresses', 20, 50, 'var(--stam-l)', 'var(--stam)'], ['heap', 'malloc', 140, 50, 'var(--goed-l)', 'var(--goed)'], ['data', 'globale variabelen', 190, 44, 'var(--vul)', 'var(--veld-sterk)'], ['text', 'code', 234, 44, 'var(--vul)', 'var(--veld-sterk)']].map(([n, t, y, h, f, s]) => `<rect x="20" y="${y}" width="180" height="${h}" style="fill:${f};stroke:${s}"/><text x="110" y="${y + h / 2}" style="font-weight:600">${n}</text><text x="220" y="${y + h / 2}" style="text-anchor:start">${t}</text>`).join('')}
      <rect x="20" y="70" width="180" height="70" style="fill:none;stroke:var(--veld);stroke-dasharray:4 4"/><path d="M80 74v22m-5-7l5 7 5-7M140 136v-22m-5 7l5-7 5 7" style="fill:none;stroke:var(--veld-sterk);stroke-width:2"/>
      <text class="as" x="110" y="10">hoge adressen</text><text class="as" x="110" y="291">lage adressen</text></svg></section>`);
    tekst(root, `<p>De stack groeit naar beneden en de heap naar boven. Ze delen dus de vrije ruimte ertussen. Zo hoef je vooraf niet te weten welke van de twee het meest nodig heeft.</p>
      ${tabel(['Soort data', 'Waar', 'Bestaat'], [['Globale variabele', 'data', 'zolang het programma loopt'], ['Lokale variabele', 'stack', 'tot de functie eindigt'], ['Blok van malloc', 'heap', 'tot je free oproept']])}`);
    check(root, 'Een functie geeft &x terug, met x een lokale variabele. Waarom is dat fout?', [['x staat in .data', ''], ['Het frame met x is al opgeruimd als de functie terugkeert', ''], ['Je kan geen adres van een int nemen', '']], 1, 'De volgende functieoproep gebruikt dezelfde plaats op de stack.');
  },
});

deel(3, 'didactisch', 'Binnenin een compiler', {
  lead: 'De kleine compiler van de cursus werkt in drie fasen: <b>lexer, parser en code generator</b>.',
  bron: 'Slides 3',
  bouw(root) {
    tekst(root, `${keten([['C-tekst'], ['lexer', '', 'prog'], ['tokens'], ['parser', '', 'prog'], ['AST'], ['code generator', '', 'prog'], ['assembly']])}
      <p>We volgen <code>return 3 * (4 + 5);</code>.</p>
      <h2>1. Lexer</h2>
      <p>De lexer knipt de tekst in <b>tokens</b>: woorden met een soort. Spaties en commentaar vallen weg.</p>
      <p class="formule"><code>RETURN</code> · <code>NUMBER 3</code> · <code>*</code> · <code>(</code> · <code>NUMBER 4</code> · <code>+</code> · <code>NUMBER 5</code> · <code>)</code> · <code>;</code></p>
      <h2>2. Parser</h2>
      <p>De parser herkent de structuur aan de hand van de <b>grammar</b>, de regels van de taal. Het resultaat is een <b>abstract syntax tree</b> (AST). Haakjes zijn niet meer nodig: de vorm van de boom zegt al wat eerst komt.</p>`);
    const K = { m: [150, 30, '*'], d: [70, 100, '3'], p: [230, 100, '+'], v: [170, 170, '4'], f: [290, 170, '5'] };
    const boom = nu => `<svg class="beeld" style="max-width:360px" viewBox="0 0 360 200" role="img" aria-label="Boom met * bovenaan, links 3 en rechts + met 4 en 5">${[['m', 'd'], ['m', 'p'], ['p', 'v'], ['p', 'f']].map(([a, b]) => `<path d="M${K[a][0]} ${K[a][1]}L${K[b][0]} ${K[b][1]}" style="stroke:var(--veld-sterk);stroke-width:1.5"/>`).join('')}${Object.entries(K).map(([k, [x, y, t]]) => `<circle cx="${x}" cy="${y}" r="20" style="fill:${nu === k ? 'var(--merk)' : 'var(--vlak)'};stroke:${nu === k ? 'var(--merk)' : 'var(--veld-sterk)'};stroke-width:1.5"/><text class="${nu === k ? 'wit' : ''}" x="${x}" y="${y}">${t}</text>`).join('')}</svg>`;
    add(root, `<section class="vak">${boom()}</section>`);
    tekst(root, `<p>De grammar heeft één laag per voorrang. Een <code>add</code> bestaat uit <code>mul</code>’s, een <code>mul</code> uit <code>unary</code>’s. Daardoor bindt * sterker dan +. Voor elke regel van de grammar heeft de parser één functie, en die functies roepen elkaar op. Dat heet <b>recursive descent</b>.</p>
      <h2>3. Code generator</h2>
      <p>De code generator loopt over de boom. Voor elke bewerking met twee kanten volgt hij hetzelfde recept:</p>
      <ol><li>Bereken links in t0.</li><li>Zet t0 op de stack (<b>push</b>).</li><li>Bereken rechts in t0.</li><li>Haal links van de stack naar t1 (<b>pop</b>).</li><li>Combineer t1 en t0 in t0.</li></ol>
      <p><b>Waarom de stack?</b> De rechterkant gebruikt zelf ook t0. De stack bewaart het linkerresultaat veilig, hoe diep de uitdrukking ook genest is.</p>`);
    const T = Riscv.STAPEL, stop = programma(root, 'Code voor 3 * (4 + 5)', { xlen: 32, bron: 'main:\n  li   t0, 3         # links van *\n  addi sp, sp, -4\n  sw   t0, 0(sp)     # push 3\n  li   t0, 4         # links van +\n  addi sp, sp, -4\n  sw   t0, 0(sp)     # push 4\n  li   t0, 5         # rechts van +\n  lw   t1, 0(sp)     # pop 4\n  addi sp, sp, 4\n  add  t0, t1, t0    # 4 + 5\n  lw   t1, 0(sp)     # pop 3\n  addi sp, sp, 4\n  mul  t0, t1, t0    # 3 * 9\n  mv   a0, t0', regs: ['sp', 't0', 't1', 'a0'], mem: [{ naam: 'Stack', adres: T - 8, n: 2, maat: 4, stapel: true, omlaag: true }] }, 'Deze compiler maakt code voor RV32. Een push is dus 4 bytes.');
    tekst(root, `<p>Tijdens het genereren controleert de compiler ook de types, en of links van <code>=</code> een lvalue staat.</p>
      <h2>De beperkte C van deze compiler</h2>
      <ul><li>enkel <code>int</code>, <code>char</code> en pointers, geen structs;</li><li>arrays enkel globaal en zonder beginwaarden;</li><li>lokale variabelen bovenaan de functie, zonder beginwaarde;</li><li>enkel de vergelijking <code>&lt;</code>, en geen <code>&amp;&amp;</code>, <code>==</code> of <code>++</code>;</li><li>accolades zijn verplicht bij if, while en for.</li></ul>`);
    check(root, 'Welke fase merkt dat er een haakje ontbreekt?', [['Lexer', 'Elk token apart is geldig.'], ['Parser', ''], ['Code generator', '']], 1, 'De tokens passen niet in de grammar.');
    return stop;
  },
});

deel(3, 'echt', 'Echte toolchains', {
  lead: 'gcc en clang hebben dezelfde opbouw. Ze <b>optimaliseren</b> veel meer, en linken vaak pas bij het starten.',
  bron: 'Slides 3 · boek §2.12',
  bouw(root) {
    tekst(root, `${tabel(['Stap', 'Cursus', 'Echte wereld'], [['Compiler', 'compiler.py', 'gcc, clang'], ['Assembler', 'assembler.py', 'GNU as'], ['Linker', 'linker.py', 'GNU ld, lld'], ['Loader', 'besturingssysteem', 'besturingssysteem en ld.so']])}
      <h2>Optimalisatie</h2>
      <p>De compiler van de cursus maakt voor <code>square</code> een volledig stack frame met 15 instructies. <code>gcc -O2</code> heeft er 2 nodig:</p>
      ${naast('int square(int n) {\n    return n * n;\n}', 'square:\n    mul a0, a0, a0\n    ret', 'C', 'gcc -O2')}
      <ul><li><b>Intermediate representation</b>: de compiler vertaalt eerst naar een tussentaal, waarin optimaliseren makkelijker is.</li><li><b>Register allocation</b>: houd waarden zo veel mogelijk in registers. Enkel als er te weinig registers zijn, gaat een waarde naar het geheugen (<b>spilling</b>).</li><li><b>Optimization passes</b>: constanten vooraf uitrekenen, nutteloze code schrappen, kleine functies invoegen (inlining), lussen herschrijven en instructies herschikken.</li></ul>
      <h2>Static en dynamic linking</h2>
      ${tabel(['', 'Static linking', 'Dynamic linking'], [['Bibliotheek', 'wordt gekopieerd in de executable', 'blijft een apart bestand (shared library, zoals libc.so)'], ['Wanneer', 'bij het linken', 'bij het starten, door de dynamic loader (ld.so)'], ['Grootte', 'groter', 'kleiner, en processen delen één kopie in het geheugen'], ['Fout in de bibliotheek', 'elk programma opnieuw linken', 'enkel de bibliotheek vervangen'], ['Nodig om te starten', 'enkel de executable', 'ook de juiste bibliotheken']])}
      <p>Bij dynamic linking bevat de executable enkel een lijst van de symbolen die ze nodig heeft. Omdat een bibliotheek op elk adres kan terechtkomen, gebruikt ze <b>position-independent code</b>. Verwijzingen lopen via tabellen (PLT en GOT) die de dynamic loader invult.</p>`);
    check(root, 'Er zit een veiligheidsfout in libc. Welke programma’s zijn gerepareerd na het vervangen van libc.so?', [['Alle programma’s', 'Statisch gelinkte programma’s hebben hun eigen kopie.'], ['De dynamisch gelinkte programma’s, zodra ze opnieuw starten', ''], ['Geen', '']], 1);
  },
});

deel(3, 'begrip', 'Begrip toetsen', {
  lead: 'Compiler, assembler, linker en loader: elke stap verlaagt de abstractie een beetje.',
  bron: 'Module 3 herhaald',
  bouw(root) {
    quiz(root, 'Wie doet wat?', [['Vervangt li door lui en addi', 1, ''], ['Beslist of een variabele in een register of op de stack komt', 0, ''], ['Bepaalt het definitieve adres van een globale variabele', 2, ''], ['Kopieert de code van de schijf naar het geheugen', 3, ''], ['Maakt relocation entries', 1, 'De linker verwerkt ze daarna.'], ['Meldt dat een functie nergens gedefinieerd is', 2, 'Enkel de linker ziet alle modules samen.']].map(([v, juist, uitleg]) => ({ v, juist, uitleg: uitleg || `Dat is het werk van de ${['compiler', 'assembler', 'linker', 'loader'][juist]}.`, opties: [['Compiler'], ['Assembler'], ['Linker'], ['Loader']] })));
    waarOnwaar(root, [
      ['s0 is caller-saved.', 0, 's0 is preserved, dus callee-saved.'],
      ['p + 1 verhoogt het adres in p altijd met 1.', 0, 'Het adres stijgt met de grootte van het type.'],
      ['Een object module kan je rechtstreeks uitvoeren.', 0, 'Er kunnen nog adressen ontbreken.'],
      ['Bij dynamic linking deelt een bibliotheek haar code tussen processen.', 1, 'Er staat één kopie in het geheugen.'],
    ]);
    vragen(root, 'Compileer met de hand', [
      [`Vertaal naar RV64. ${code('long max(long a, long b) {\n    if (a < b) return b;\n    return a;\n}')}`, code('max:\n  bge  a0, a1, klaar   # niet a < b\n  mv   a0, a1\nklaar:\n  ret')],
      [`Vertaal naar RV64. Welke registers moet je bewaren? ${code('long g(long x) {\n    return f(x) + x;\n}')}`, `${code('g:\n  addi sp, sp, -16\n  sd   ra, 8(sp)\n  sd   s0, 0(sp)\n  mv   s0, a0        # bewaar x\n  call f\n  add  a0, a0, s0\n  ld   s0, 0(sp)\n  ld   ra, 8(sp)\n  addi sp, sp, 16\n  ret')}<p>ra, want <code>call</code> overschrijft hem. En s0, want die moet voor onze oproeper onveranderd blijven. x moet de oproep van f overleven, dus a0 of een t-register volstaat niet.</p>`],
    ]);
  },
});
