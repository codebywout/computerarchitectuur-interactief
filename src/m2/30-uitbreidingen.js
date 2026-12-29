/* Module 2 · uitbreidingen, floating point en machine code */
deel(2, 'extensies', 'Uitbreidingen en directives', {
  lead: 'RISC-V is <b>modulair</b>: een kleine basis, met uitbreidingen naar keuze.',
  bron: 'Slides 2 · boek §2.11 en §2.20',
  bouw(root) {
    tekst(root, `<h2>De architecture string</h2>
      <p><code>RV64IMFD</code> beschrijft een processor in één woord: basis RV64I, plus de uitbreidingen M, F en D.</p>
      ${tabel(['Basis', 'Registerbreedte', 'Aantal registers'], [['RV32I', '32 bits', 32], ['RV64I', '64 bits', 32], ['RV128I', '128 bits', 32], ['RV32E', '32 bits', 16]])}
      ${tabel(['Letter', 'Voegt toe'], [['<b>M</b>', 'vermenigvuldigen en delen van gehele getallen'], ['<b>A</b>', 'atomic operations'], ['<b>F</b>', 'floating point, single precision (32 bits)'], ['<b>D</b>', 'floating point, double precision (64 bits)'], ['<b>C</b>', 'compressed: korte instructies van 16 bits']])}
      <h2>Vermenigvuldigen en delen</h2>
      <p>De basis kent geen vermenigvuldiging. De M-extensie wel: <code>mul</code>, <code>div</code> en <code>rem</code> (de rest). Een product van twee getallen van 64 bits kan 128 bits lang zijn. <code>mul</code> geeft enkel de laagste helft en negeert overflow. <code>mulh</code> geeft de hoogste helft. <code>divu</code> en <code>remu</code> werken met unsigned getallen.</p>
      <h2>Atomic operations</h2>
      <p>Stel dat twee processoren tegelijk 1 optellen bij dezelfde plaats in het geheugen. Beide lezen 5, en beide schrijven 6. Eén optelling is verloren. De instructies van de A-extensie lezen en schrijven als één geheel, zodat er niets tussen kan komen. Daarmee kunnen processoren met gedeeld geheugen afspraken maken (<b>synchronization</b>).</p>
      <h2>Directives</h2>
      <p>Een assemblybestand bevat naast instructies ook <b>directives</b>: opdrachten voor de assembler zelf. Ze beginnen met een punt.</p>
      ${tabel(['Directive', 'Betekenis'], [['<code>.text</code>', 'wat volgt, is code'], ['<code>.data</code>', 'wat volgt, is data'], ['<code>.global naam</code>', 'maak dit label zichtbaar voor andere bestanden'], ['<code>.word</code>, <code>.half</code>, <code>.byte</code>', 'bewaar getallen van 4, 2 of 1 bytes'], ['<code>.zero n</code>', 'reserveer n bytes met waarde 0'], ['<code>.string "s"</code>', 'bewaar tekst met een 0 op het einde'], ['<code>.align n</code>', 'begin op een veelvoud van 2ⁿ bytes'], ['<code>.equ naam, v</code>', 'geef de constante v een naam']])}`);
    check(root, 'Kan een RV32I-processor vermenigvuldigen?', [['Ja, met mul', 'mul hoort bij de M-extensie.'], ['Enkel met software: optellen en schuiven', ''], ['Nee, onmogelijk', '']], 1, 'Zonder M is er geen mul, maar een programma kan het product zelf opbouwen.');
  },
});

deel(2, 'floats', 'Floating point', {
  lead: 'Een <b>floating-point</b> getal is een binaire vorm van de wetenschappelijke notatie, zoals 1,5 · 2³.',
  bron: 'Slides 2 · boek §3.5',
  bouw(root) {
    tekst(root, `<h2>Waarom niet gewoon gehele getallen?</h2>
      <p>Met 32 bits en gehele getallen kan je 0,5 niet voorstellen, en 10¹² ook niet. De standaard <b>IEEE 754</b> lost beide op. De prijs is dat je vaak moet afronden.</p>
      <h2>Bits na de komma</h2>
      <p>Links van de komma zijn bits 1, 2, 4, … waard. Rechts zijn ze ½, ¼, ⅛, … waard. Dus 101,11 = 4 + 1 + ½ + ¼ = 5,75. Een getal als 0,1 heeft binair oneindig veel cijfers en moet je dus afronden.</p>
      <h2>Drie velden</h2>
      <p class="formule">waarde = (−1)<sup>s</sup> · M · 2<sup>E</sup></p>
      <ul><li><b>s</b> is het teken: 0 is positief, 1 is negatief.</li><li><b>M</b> is de <b>significand</b>, een binair kommagetal.</li><li><b>E</b> is de <b>exponent</b>.</li></ul>
      <p>In het geheugen staan drie velden: <b>s</b>, <b>exp</b> en <b>frac</b>.</p>
      ${tabel(['Formaat', 's', 'exp', 'frac', 'Bias'], [['single (float)', 1, 8, 23, 127], ['double', 1, 11, 52, 1023], ['demo hieronder', 1, 4, 3, 7]])}
      ${kader('Normalized: exp is niet 0 en niet vol enen', '<p>E = exp − bias, met bias = 2<sup>k−1</sup> − 1 en k het aantal bits van exp.<br>M = 1,frac. De 1 voor de komma staat niet in het geheugen, want die is altijd dezelfde.</p>')}
      ${kader('Denormalized: exp is 0', '<p>E = 1 − bias en M = 0,frac. Zo kan je 0 voorstellen, en getallen heel dicht bij 0.</p>')}
      ${kader('Speciaal: exp is vol enen', '<p>frac = 0 is oneindig (∞), al de rest is NaN: “not a number”, bijvoorbeeld 0/0.</p>')}`);
    const d = demo(root, 'Een getal van 8 bits', '<p>Klik op de bits. Rood onderstreept is s, groen is exp, blauw is frac. De bias is 7.</p>');
    const uit = document.createElement('div');
    const lees = v => {
      const s = v >> 7, e = v >> 3 & 15, f = v & 7, t = s ? '−' : '+', fb = tweeB(f, 3);
      if (e === 15) return [s, e, f, 'speciaal', '–', '–', f ? 'NaN' : `${t}∞`];
      const n = e > 0, E = n ? e - 7 : -6, M = (n ? 1 : 0) + f / 8; return [s, e, f, n ? 'normalized' : 'denormalized', n ? `${e} − 7 = ${komma(E)}` : `1 − 7 = −6`, `${n ? 1 : 0},${fb} = ${komma(M)}`, `${s ? '−' : ''}${komma(M)} · 2<sup>${komma(E)}</sup> = <b>${s && !e && !f ? '−0' : komma((s ? -1 : 1) * M * 2 ** E, 9)}</b>`];
    };
    const b = bitveld(d, 8, 0b01000110, v => { const [, , , soort, E, M, w] = lees(v); uit.innerHTML = tabel(null, [['Soort', soort], ['E', E], ['M', M], ['Waarde', w]]); }, { klasse: i => i === 7 ? 's-teken' : i > 2 ? 's-exp' : 's-frac', kop: i => i === 7 ? 's' : i > 2 ? 'exp' : 'frac' });
    d.append(uit);
    const r = add(d, `<div class="rij" style="margin-top:12px">${[['1', 0b00111000], ['Kleinste normalized', 0b00001000], ['Grootste denormalized', 0b00000111], ['Grootste', 0b01110111], ['∞', 0b01111000]].map(([t, v]) => `<button type="button" data-v="${v}">${t}</button>`).join('')}</div>`);
    r.addEventListener('click', e => { const k = e.target.closest('button'); if (k) b.zet(+k.dataset.v); });
    tekst(root, `<p>Vergelijk “kleinste normalized” (8/512) met “grootste denormalized” (7/512). Ze sluiten netjes op elkaar aan. Dat komt doordat denormalized getallen E = 1 − bias gebruiken, dezelfde exponent als exp = 1.</p>
      <h2>Van getal naar bits</h2>
      <p>Zet 5,75 om naar single precision:</p>
      <ol><li>Schrijf binair: 5,75 = 101,11.</li><li>Verschuif de komma tot er één 1 voor staat: 1,0111 · 2². Dus E = 2.</li><li>exp = 2 + 127 = 129 = 1000 0001.</li><li>frac = 0111, aangevuld met nullen tot 23 bits. Het teken is 0.</li></ol>
      <p>Resultaat: <code>0 10000001 01110000000000000000000</code> = <code>0x${(() => { const q = new DataView(new ArrayBuffer(4)); q.setFloat32(0, 5.75); return q.getUint32(0).toString(16); })()}</code>.</p>
      <h2>In RISC-V</h2>
      <p>De extensies F en D voegen 32 aparte registers toe, <code>f0</code> tot <code>f31</code>, en eigen instructies. De letter achter de punt kiest de precisie: <code>.s</code> is single, <code>.d</code> is double.</p>
      ${tabel(['Soort', 'Voorbeelden', 'Let op'], [['Rekenen', '<code>fadd.s</code>, <code>fsub.s</code>, <code>fmul.s</code>, <code>fdiv.s</code>, <code>fsqrt.s</code>', 'enkel f-registers'], ['Vergelijken', '<code>feq.s</code>, <code>flt.s</code>, <code>fle.s</code>', 'het resultaat (0 of 1) komt in een gewoon register'], ['Geheugen', '<code>flw</code>, <code>fld</code>, <code>fsw</code>, <code>fsd</code>', 'het adres komt uit een gewoon register']])}
      <p>Rekenen met floating point kan overflow geven (te groot), underflow (te dicht bij 0) en afrondingsfouten.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'In het formaat van 8 bits: wat is 0 1000 100?', juist: 0, uitleg: 'E = 8 − 7 = 1, M = 1,100 = 1,5. Dus 1,5 · 2 = 3.', opties: [['3'], ['1', 'Je vergat de verborgen 1.'], ['1,5', 'Je vergat de exponent.']] },
      { v: 'Waarom slaat men de 1 voor de komma niet op?', juist: 1, uitleg: 'Bij normalized getallen is ze altijd 1. Zo win je een bit precisie.', opties: [['Ze is te groot voor frac'], ['Ze is altijd 1'], ['Ze zit in exp']] },
    ]);
  },
});

deel(2, 'machinecode', 'Machine code', {
  lead: 'Ook een instructie is een rij bits: precies <b>32</b> per instructie.',
  bron: 'Slides 2 · boek §2.5 en §2.10',
  bouw(root) {
    const w = (n, o) => Riscv.codeer({ naam: n, ...o });
    tekst(root, `<p>Neem <code>add x9, x20, x21</code>. De bits zijn verdeeld in <b>velden</b>:</p>${velden('R', w('add', { rd: 9, rs1: 20, rs2: 21 }))}
      <ul><li><b>opcode</b>: de soort instructie. Ze bepaalt ook hoe je de andere bits moet lezen.</li><li><b>rd, rs1, rs2</b>: nummers van registers, elk 5 bits, want 2⁵ = 32.</li><li><b>funct3, funct7</b>: kiezen de precieze bewerking. add en sub hebben dezelfde opcode en funct3, maar een andere funct7.</li></ul>
      <h2>Zes formaten</h2>
      <p>Niet elke instructie heeft dezelfde onderdelen nodig. Een store heeft geen rd, een <code>addi</code> geen rs2. Daarom bestaan er verschillende <b>instruction formats</b>:</p>
      ${[['R', 'rekenen met registers: add, sub, and, sll'], ['I', 'immediates en loads: addi, lw, jalr'], ['S', 'stores: sw, sd'], ['B', 'branches: beq, blt (ook SB genoemd)'], ['U', 'lui en auipc'], ['J', 'jal (ook UJ genoemd)']].map(([f, t]) => `<h3>${f}-type: ${t}</h3>${velden(f)}`).join('')}
      <p>Bekijk de kolommen: rs1, rs2 en rd staan altijd op dezelfde plaats. De hardware kan de registers dus al lezen voor ze weet welke instructie het is. Daarom is de immediate bij S en B in stukken geknipt.</p>
      ${kader('Ontwerpprincipes', '<p><b>Simplicity favors regularity</b>: alle instructies zijn even lang en lijken op elkaar. <b>Smaller is faster</b>: er zijn maar 32 registers. <b>Good design demands good compromises</b>: er zijn een paar formaten in plaats van één, zodat alles in 32 bits past.</p>')}`);
    const d = demo(root, 'Zet een instructie om', '<p>Typ een instructie, of kies een voorbeeld.</p><div class="velder"><label class="lang">Instructie<input type="text" value="lw t0, 8(a0)" spellcheck="false" autocapitalize="off" autocomplete="off"></label></div>');
    const r = add(d, `<div class="rij" style="margin-bottom:12px">${['add x9, x20, x21', 'addi a0, a0, -1', 'sw t0, 12(sp)', 'beq a0, zero, 12', 'lui t0, 0x12345', 'jal ra, 2048'].map(t => `<button type="button">${t}</button>`).join('')}</div>`), uit = add(d, '<div style="min-height:150px" aria-live="polite"></div>'), veld = $('input', d);
    const vers = () => {
      try {
        const m = veld.value.trim().match(/^(b\w+|jal)\s+(.*),\s*(-?\d+)$/), p = m && Riscv.I[m[1]] ? null : Riscv.assembleer(veld.value).instr[0];
        let i = p; if (m && !p) { const a = m[2].split(','); const imm = +m[3]; if (imm % 2) throw new Error('Een sprong kan enkel naar een even afstand.'); if (Math.abs(imm) > (m[1] === 'jal' ? 1048574 : 4094)) throw new Error('Die afstand past niet in de immediate.'); i = m[1] === 'jal' ? { naam: 'jal', fmt: 'J', rd: Riscv.reg(a[0]), imm } : { naam: m[1], fmt: 'B', rs1: Riscv.reg(a[0]), rs2: Riscv.reg(a[1]), imm }; i.woord = Riscv.codeer(i); }
        if (!i) throw new Error('Typ een instructie.'); if (!VELDEN[i.fmt]) throw new Error('Deze instructie heeft geen velden om te tonen.');
        uit.innerHTML = `${velden(i.fmt, i.woord)}<p><b>${i.fmt}-type.</b> Als woord: <code>${Riscv.hex(i.woord)}</code>. ${i.imm !== undefined ? `De immediate is ${Riscv.getal(i.imm)}${i.fmt === 'B' || i.fmt === 'J' ? '. Bit 0 is altijd 0 en staat dus niet in de instructie' : ''}.` : ''}</p>`;
      } catch (e) { uit.innerHTML = `<div class="bericht laat">${e.message}</div>`; }
    };
    veld.addEventListener('input', vers); r.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { veld.value = b.textContent; vers(); } }); vers();
    tekst(root, `<h2>Grote getallen</h2>
      <p>Een I-type heeft maar 12 bits voor de immediate. RISC-V lost dat op twee manieren op:</p>
      <ul><li><b>Branches zijn PC-relative.</b> De immediate is de afstand tot de PC. Ze is altijd even, dus bit 0 hoeft er niet bij. Met 12 bits kom je zo 4 KiB ver in beide richtingen.</li>
      <li><b>Twee instructies samen maken 32 bits.</b> <code>lui</code> zet de hoogste 20 bits, <code>addi</code> de laagste 12. <code>auipc</code> doet hetzelfde als lui, maar telt er de PC bij op. Samen met <code>jalr</code> springt het naar elk adres binnen 32 bits van de PC.</li></ul>
      ${code('li t0, 0x12345678    # wordt:\nlui  t0, 0x12345\naddi t0, t0, 0x678')}
      ${kader('Let op bij lui en addi', '<p>addi doet sign extension. Is bit 11 van het getal 1, dan telt addi een negatief getal op. Voor 0x12345FFF moet lui dus 0x12346 laden, en trekt addi er 1 af. De assembler regelt dat.</p>', 'let')}
      <h2>Pseudo-instructions</h2>
      <p>Sommige instructies bestaan enkel in assembly. De assembler vervangt ze door één of twee <b>core instructions</b>:</p>
      ${tabel(['Pseudo-instruction', 'Wordt', 'Betekenis'], [['<code>nop</code>', '<code>addi zero, zero, 0</code>', 'doe niets'], ['<code>li rd, 5</code>', '<code>addi rd, zero, 5</code>', 'klein getal laden'], ['<code>la rd, symbool</code>', '<code>lui</code> + <code>addi</code>', 'adres laden'], ['<code>mv rd, rs</code>', '<code>addi rd, rs, 0</code>', 'kopiëren'], ['<code>beqz rs, L</code>', '<code>beq rs, zero, L</code>', 'spring als 0'], ['<code>blez rs, L</code>', '<code>bge zero, rs, L</code>', 'spring als ≤ 0'], ['<code>j L</code>', '<code>jal zero, L</code>', 'spring altijd'], ['<code>call f</code>', '<code>jal ra, f</code>', 'roep functie op'], ['<code>ret</code>', '<code>jalr zero, 0(ra)</code>', 'keer terug']])}`);
    quiz(root, 'Even controleren', [
      { v: 'Waarom heeft een store geen rd-veld?', juist: 0, uitleg: 'Een store schrijft naar het geheugen, niet naar een register.', opties: [['Een store schrijft geen register'], ['Er is geen plaats voor'], ['rd staat in funct3']] },
      { v: 'Hoeveel instructies zijn er nodig voor li t0, 100000?', juist: 1, uitleg: '100 000 past niet in 12 bits, dus lui en addi.', opties: [['1'], ['2'], ['3']] },
    ]);
  },
});

deel(2, 'storedprogram', 'De stored-program computer', {
  lead: 'Programma’s staan in hetzelfde geheugen als data. De processor herhaalt eindeloos <b>drie stappen</b>.',
  bron: 'Slides 2 · boek §2.5',
  bouw(root) {
    const P = Riscv.assembleer('li a1, 4\nli a2, 5\nadd a0, a1, a2\nret');
    tekst(root, `<p>Omdat een instructie een word is, kan je ze bewaren zoals elk ander getal. Een boekhoudprogramma, een compiler en een tekst staan allemaal in hetzelfde geheugen. Laad je een ander programma, dan doet dezelfde machine iets anders.</p>
      ${kader('Fundamentele lus', '<ol><li><b>Fetch</b>: haal het word op dat op het adres in de PC staat.</li><li><b>Decode</b>: lees dat word als instructie.</li><li><b>Execute</b>: voer de instructie uit. Pas registers, geheugen en PC aan.</li></ol>')}`);
    const el = demo(root, 'Fetch, decode, execute'), balk = add(el, '<div></div>'), v = add(el, '<div class="toestand" style="margin-top:12px"><div class="bericht" aria-live="polite"></div><div data-m></div></div>');
    const m = Riscv.machine(P), st = [];
    for (const i of P.instr) {
      const voor = [...m.x], tab = f => `${tabel(['Adres', 'Word in het geheugen', 'Als instructie'], P.instr.map(q => [`<code>${Riscv.hex(q.adres, 5)}</code>${q === i ? ' ← PC' : ''}`, `<code>${Riscv.hex(q.woord)}</code>`, q === i && f === 0 ? '?' : `<code>${q.tekst}</code>`]), { rij: k => P.instr[k] === i ? 'hier' : '' })}`;
      const r0 = regTabel(m.x, [10, 11, 12]);
      st.push([`<b>Fetch.</b> De PC is ${Riscv.hex(i.adres, 5)}. Haal het word op dat adres op: ${Riscv.hex(i.woord)}.`, tab(0) + r0]);
      st.push([`<b>Decode.</b> De opcode is ${bitsVan(i.woord, 6, 0)}, dus dit is een ${i.fmt}-type: <code>${i.tekst}</code>.`, tab(1) + r0]);
      const r = m.stap(); st.push([`<b>Execute.</b> ${Riscv.vertel(r, voor, m, 64)}${m.klaar ? '' : ` De PC wordt ${Riscv.hex(m.pc, 5)}.`}`, tab(1) + regTabel(m.x, [10, 11, 12], { nieuw: r.rd })]);
    }
    const stop = speler(balk, st.length, i => { $('.bericht', v).innerHTML = `<div>${st[i][0]}</div>`; $('[data-m]', v).innerHTML = st[i][1]; });
    check(root, 'Hoe weet de processor of een word een getal of een instructie is?', [['Dat staat in een extra bit', ''], ['Dat weet hij niet: wat hij via de PC ophaalt, behandelt hij als instructie', ''], ['Instructies staan altijd op een even adres', '']], 1, 'De betekenis volgt uit het gebruik.');
    return stop;
  },
});

deel(2, 'begrip', 'Begrip toetsen', {
  lead: 'Op ISA-niveau is alles binaire data: getallen, tekst en ook de instructies zelf.',
  bron: 'Module 2 herhaald',
  bouw(root) {
    waarOnwaar(root, [
      ['Een word is in RISC-V altijd 32 bits, ook op RV64.', 1, 'De machine word is op RV64 wel 64 bits.'],
      ['Er bestaan aparte instructies add en addu voor signed en unsigned.', 0, 'Dankzij two’s complement volstaat één add.'],
      ['lbu en lb geven hetzelfde resultaat als de byte kleiner is dan 128.', 1, 'De hoogste bit is dan 0, dus beide vullen aan met nullen.'],
      ['Een branch bevat het volledige adres van zijn doel.', 0, 'Hij bevat de afstand tot de PC.'],
      ['Een pseudo-instruction voert de processor rechtstreeks uit.', 0, 'De assembler vervangt ze eerst door core instructions.'],
      ['Elk geheel getal van 32 bits kan je exact als single-precision float voorstellen.', 0, 'De significand heeft maar 24 bits. Grote getallen moet je afronden.'],
      ['Het laagste adres bevat in RISC-V de minst belangrijke byte.', 1, 'RISC-V is little-endian.'],
    ]);
    vragen(root, 'Schrijf zelf assembly', [
      ['Zet de absolute waarde van a0 in a0.', code('  bge  a0, zero, klaar\n  neg  a0, a0          # sub a0, zero, a0\nklaar:')],
      ['a0 bevat het adres van een array van words, a1 een index i. Verwissel a[i] en a[i+1].', code('  slli t0, a1, 2\n  add  t0, a0, t0     # adres van a[i]\n  lw   t1, 0(t0)\n  lw   t2, 4(t0)\n  sw   t2, 0(t0)\n  sw   t1, 4(t0)')],
      ['Tel hoeveel bits in a0 op 1 staan.', code('  li   t0, 0\nlus:\n  beqz a0, klaar\n  andi t1, a0, 1\n  add  t0, t0, t1\n  srli a0, a0, 1\n  j    lus\nklaar:\n  mv   a0, t0')],
    ], 'Probeer het eerst op papier. Je kan je antwoord testen in de <a href="#sim-riscv">RISC-V-simulator</a>.');
  },
});
