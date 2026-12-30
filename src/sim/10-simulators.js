/* Simulators: eigen code, eigen pipeline, eigen cache */
const VB_ASM = {
  som: ['Som van een array', '.data\narr: .word 5, -3, 8, -1\n\n.text\nmain:\n  la   a0, arr\n  li   a1, 4          # aantal\n  li   t1, 0          # som\nlus:\n  beqz a1, einde\n  lw   t0, 0(a0)\n  add  t1, t1, t0\n  addi a0, a0, 4\n  addi a1, a1, -1\n  j    lus\neinde:\n  mv   a0, t1'],
  hallo: ['Tekst tonen', '.data\ntekst: .string "Hallo, RISC-V!\\n"\n\n.text\nmain:\n  li   a0, 1          # standaarduitvoer\n  la   a1, tekst\n  li   a2, 15         # aantal bytes\n  li   a7, 64         # write\n  ecall\n  li   a0, 0\n  li   a7, 93         # exit\n  ecall'],
  fact: ['Recursie: fact(5)', '.text\nmain:\n  li   a0, 5\n  addi sp, sp, -16\n  sd   ra, 8(sp)\n  call fact\n  ld   ra, 8(sp)\n  addi sp, sp, 16\n  ret\n\nfact:\n  addi sp, sp, -16\n  sd   ra, 8(sp)\n  sd   s0, 0(sp)\n  mv   s0, a0\n  li   a0, 1\n  beqz s0, klaar\n  addi a0, s0, -1\n  call fact\n  mul  a0, a0, s0\nklaar:\n  ld   ra, 8(sp)\n  ld   s0, 0(sp)\n  addi sp, sp, 16\n  ret'],
  leeg: ['Leeg', '.data\n\n.text\nmain:\n  '],
};
deel(8, 'riscv', 'RISC-V-simulator', {
  lead: 'Hier schrijf je zelf een programma in assembly en voer je het <b>stap voor stap</b> uit, zodat je ziet wat elke instructie verandert.',
  bouw(root) {
    const d = demo(root, 'Programma', `<div class="velder"><label>Voorbeeld<select data-vb>${Object.entries(VB_ASM).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select></label><label>Architectuur<select data-x><option value="64">RV64IM</option><option value="32">RV32IM</option></select></label></div><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Assemblycode"></textarea>
      <div class="rij" style="margin:12px 0"><button type="button" class="p" data-s>Stap</button><button type="button" data-l>Voer alles uit</button><button type="button" data-o>Begin opnieuw</button></div><div class="bericht" aria-live="polite"></div>`);
    const v = add(d, '<div class="draai"><div data-code></div><div class="toestand"><div><p class="codetitel">Uitvoer</p><pre class="uitvoer"></pre></div><div data-r></div><div data-m></div></div></div>');
    const veld = $('textarea', d), xs = $('[data-x]', d), b = $('.bericht', d); let p, m;
    const meldt = (t, s = '') => { b.className = `bericht ${s}`; b.innerHTML = `<div>${t}</div>`; };
    const toon = r => {
      $('[data-code]', v).innerHTML = code(p.bron, { merk: r ? [r.i.regel] : [] }); $('.uitvoer', v).textContent = m.uit || ' ';
      const R = [1, 2, 8, 9, 10, 11, 12, 13, 17, 5, 6, 7, 28, 29], extra = Array.from({ length: 31 }, (_, i) => i + 1).filter(i => !R.includes(i) && m.x[i]); const alle = [...R, ...extra], helft = Math.ceil(alle.length / 2);
      $('[data-r]', v).innerHTML = `<p class="codetitel">Registers · PC = ${Riscv.hex(m.pc, 5)}</p><div class="stukken">${regTabel(m.x, alle.slice(0, helft), { nieuw: r?.rd })}${regTabel(m.x, alle.slice(helft), { nieuw: r?.rd })}</div>`;
      const w = p.xlen / 8, sp = Number(m.x[2]), n = Math.min(12, (Riscv.STAPEL - sp) / w), dn = Math.min(16, Math.ceil((p.eindeData - Riscv.DATA) / 4)), z = [];
      if (dn > 0) z.push({ naam: 'Data (words)', adres: Riscv.DATA, n: dn, maat: 4 }); if (n > 0 && Number.isInteger(n)) z.push({ naam: 'Stack', adres: sp, n, maat: w, stapel: true, omlaag: true });
      $('[data-m]', v).innerHTML = z.length ? `<div class="stukken">${geheugen(p, m, z, r || {})}</div>` : '';
    };
    const klaarTekst = () => `Het programma is klaar na ${aantal(m.stappen, 'instructie', 'instructies')}.${m.uitgang !== undefined ? ` Status ${m.uitgang}.` : ''} a0 = ${Riscv.getal(m.x[10])}.`;
    const mis = e => { meldt(`${e.regel !== undefined ? `Regel ${e.regel + 1}: ` : ''}${e instanceof RangeError ? 'Dit getal is te groot.' : e.message}`, 'laat'); };
    const knoppen = aan => { $('[data-s]', d).disabled = $('[data-l]', d).disabled = !aan; };
    const begin = () => { try { p = Riscv.assembleer(veld.value, +xs.value); m = Riscv.machine(p); toon(null); meldt(p.instr.length ? `Klaar om te starten: ${aantal(p.instr.length, 'instructie', 'instructies')} in het geheugen.` : 'Schrijf eerst een instructie.'); knoppen(p.instr.length > 0); } catch (e) { mis(e); knoppen(false); } };
    const stap = () => { const voor = [...m.x]; try { const r = m.stap(); if (r) { toon(r); meldt(`${Riscv.vertel(r, voor, m, p.xlen)}${m.klaar ? ` ${klaarTekst()}` : ''}`, m.klaar ? 'goed' : ''); } if (m.klaar) knoppen(false); } catch (e) { mis(e); knoppen(false); } };
    const alles = () => { let r, n = 0; try { while (!m.klaar && n++ < 200000) r = m.stap() || r; toon(r); if (m.klaar) meldt(klaarTekst(), 'goed'); else meldt('Gestopt na 200 000 instructies. Zit er een oneindige lus in je code?', 'laat'); } catch (e) { toon(r); mis(e); } knoppen(false); };
    $('[data-vb]', d).addEventListener('change', e => { veld.value = VB_ASM[e.target.value][1]; if (e.target.value === 'fact') xs.value = '64'; begin(); }); xs.addEventListener('change', begin); veld.addEventListener('input', begin);
    $('[data-s]', d).addEventListener('click', stap); $('[data-l]', d).addEventListener('click', alles); $('[data-o]', d).addEventListener('click', begin);
    veld.value = VB_ASM.som[1]; begin();
    tekst(root, `<h2>Wat kan de simulator?</h2><ul><li>Alle instructies uit module 2, met de M-extensie. Geen floating point.</li><li>De pseudo-instructions en directives van de cheat sheet.</li><li>De system calls write (64) en exit (93), en <code>call malloc</code> en <code>call free</code>.</li><li>Code begint op 0x10000, data op 0x20000. De stack begint op 0x80000.</li></ul><p>Het programma begint bij <code>main</code> en stopt bij <code>exit</code>, bij <code>ret</code> uit main, of na de laatste instructie.</p>`);
  },
});

deel(8, 'pipeline', 'Pipeline-simulator', {
  lead: 'Typ enkele instructies, en het <b>pipeline-diagram</b> toont in welke stage elke instructie per cyclus zit. Vergelijk het resultaat met en zonder forwarding.',
  bouw(root) {
    const d = demo(root, 'Instructies', '<p>Gebruik rekeninstructies, loads en stores. Een branch wordt behandeld als niet genomen, en vergelijkt zijn registers in ID.</p><textarea style="min-height:150px" spellcheck="false" autocapitalize="off" aria-label="Instructies"></textarea><div class="rij" style="margin:12px 0"></div><div data-u></div>'), veld = $('textarea', d); let fw = 'ja';
    veld.value = 'lw  x5, 0(x10)\nadd x6, x5, x7\nsub x8, x6, x5\nsw  x8, 4(x10)\nor  x9, x8, x6';
    const vers = () => {
      try {
        const p = Riscv.assembleer(veld.value.replace(/^(\s*b\w+\s+[^#\n]*,\s*)([A-Za-z_]\w*|\d+)\s*(#.*)?$/gm, '$1__hier') + '\n__hier:'), I = p.instr; if (!I.length) throw new Error('Typ minstens één instructie.'); if (I.length > 16) throw new Error('Gebruik hoogstens 16 instructies.');
        if (I.some(i => ['J', 'E'].includes(i.fmt) || i.naam === 'jalr')) throw new Error('Jumps en ecall worden hier niet ondersteund.');
        const pl = Pijp.plan(I, fw === 'ja'), n = Pijp.cycli(pl), u = Pijp.uitlegVan(pl); $('[data-u]', d).innerHTML = `${Pijp.tabelVan(pl)}<p style="margin-top:12px"><b>${n} cycli</b> voor ${aantal(I.length, 'instructie', 'instructies')}: CPI ${komma(n / I.length, 2)}.</p>${u.length ? `<ul>${u.map(t => `<li>${t}</li>`).join('')}</ul>` : '<p>Er zijn geen data hazards.</p>'}`;
      } catch (e) { $('[data-u]', d).innerHTML = `<div class="bericht laat">${e.regel !== undefined ? `Regel ${e.regel + 1}: ` : ''}${e.message}</div>`; }
    };
    keuze($('.rij', d), 'Forwarding', [['ja', 'Met forwarding'], ['nee', 'Zonder forwarding']], 'ja', v => { fw = v; vers(); }); veld.addEventListener('input', vers);
  },
});

deel(8, 'cache', 'Cache-simulator', {
  lead: 'Kies een cache en een rij adressen, en volg bij <b>elke toegang</b> of het een hit of een miss is.',
  bouw(root) {
    const keus = (k, l, o, w) => `<label>${l}<select data-k="${k}">${o.map(v => `<option${v === w ? ' selected' : ''}>${v}</option>`).join('')}</select></label>`;
    const d = demo(root, 'Instellingen', `<div class="velder">${keus('blokken', 'Aantal blocks', [2, 4, 8, 16], 8)}${keus('ways', 'Ways', [1, 2, 4, 8, 16], 2)}${keus('woorden', 'Words per block', [1, 2, 4, 8], 4)}<label class="lang">Byteadressen<input type="text" data-a value="52, 2, 95, 54, 5, 6, 55, 87, 94, 15, 68" inputmode="text" autocomplete="off"></label></div><div class="rij" style="margin-bottom:12px"><button type="button" data-w>Willekeurige oefening</button></div><div data-u></div>`), u = $('[data-u]', d); let stop;
    const vers = () => {
      stop?.(); stop = null; u.innerHTML = '';
      const o = Object.fromEntries([...d.querySelectorAll('[data-k]')].map(x => [x.dataset.k, +x.value])), a = $('[data-a]', d).value.split(/[\s,;]+/).filter(Boolean).map(Number);
      const f = o.ways > o.blokken ? 'Er zijn meer ways dan blocks.' : !a.length ? 'Typ minstens één adres.' : a.some(x => !Number.isInteger(x) || x < 0 || x >= 2 ** 32) ? 'Gebruik gehele getallen vanaf 0, gescheiden door komma’s. Hexadecimaal mag met 0x.' : a.length > 40 ? 'Gebruik hoogstens 40 adressen.' : '';
      if (f) { u.innerHTML = `<div class="bericht laat">${f}</div>`; return; }
      const c = { sets: o.blokken / o.ways, ways: o.ways, woorden: o.woorden }, r = Cache.loop(c, a), b = Cache.bits(o), gezien = new Set(), vol = Cache.loop({ sets: 1, ways: o.blokken, woorden: o.woorden }, a, true), soort = r.map((s, i) => { const n = !gezien.has(s.blok); gezien.add(s.blok); return s.raak ? '' : n ? 'compulsory' : vol[i].raak ? 'conflict' : 'capacity'; });
      add(u, `<p>${aantal(c.sets, 'set', 'sets')}. Tag ${b.tag}, index ${b.n} en offset ${b.off} bits. Totale grootte: ${duizend(`${b.tot}`)} bits.</p>`);
      const h = add(u, '<div></div>'); stop = Cache.demoVan(h, c, a, { uitleg: (s, i) => `Adres ${s.adres}: block ${s.blok}, set ${s.index}, tag ${s.tag}, offset ${s.offset}. ${s.raak ? '<b>Hit.</b>' : `<b>Miss</b> (${soort[i]}).${s.verdrongen ? ` Vervangt het block met tag ${s.verdrongen.tag}.` : ''}`}` });
      add(u, `<p style="margin-top:12px"><b>${Cache.missen(r)} misses</b> op ${a.length} toegangen: miss rate ${komma(Cache.missen(r) / a.length * 100, 1)} %.</p>`);
    };
    d.addEventListener('change', vers);
    $('[data-w]', d).addEventListener('click', () => { const kern = Array.from({ length: 4 }, () => Math.floor(Math.random() * 200)); $('[data-a]', d).value = Array.from({ length: 10 }, () => Math.random() < .55 ? kern[Math.floor(Math.random() * 4)] + Math.floor(Math.random() * 4) : Math.floor(Math.random() * 200)).join(', '); vers(); });
    vers(); return () => stop?.();
  },
});
