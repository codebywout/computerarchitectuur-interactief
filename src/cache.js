/* Cache-simulator: sets × ways, blokken van `woorden` woorden van 4 bytes, LRU. */
const Cache = (() => {
  const log2 = Math.log2;
  /* licht: bewaar de tussentoestanden niet. Geeft per toegang { adres, blok, index, tag, offset, raak, weg (way), verdrongen, na: toestand } */
  function loop({ sets, ways, woorden = 1, perWoord = false }, adressen, licht = false) {
    const c = Array.from({ length: sets }, () => []), bytes = perWoord ? woorden : woorden * 4, uit = [];
    adressen.forEach((adres, t) => {
      const blok = Math.floor(adres / bytes), index = blok % sets, tag = Math.floor(blok / sets), s = c[index]; let w = s.findIndex(x => x?.tag === tag); const raak = w >= 0; let verdrongen = null;
      if (!raak) { if (s.filter(Boolean).length < ways) { w = s.length; } else { w = s.reduce((a, x, i) => x.t < s[a].t ? i : a, 0); verdrongen = s[w]; } s[w] = { tag, blok }; }
      s[w].t = t; uit.push({ adres, blok, index, tag, offset: adres % bytes, raak, weg: w, verdrongen, na: licht ? null : c.map(q => q.map(x => ({ ...x }))) });
    });
    return uit;
  }
  /* Toestand als tabel. inhoud(blok) = tekst van de data */
  function tabelVan({ sets, ways, woorden = 1, perWoord }, na, stap, inhoud) {
    const bytes = perWoord ? woorden : woorden * 4, bits = log2(sets), data = inhoud || (b => bytes > 1 ? `${b * bytes}–${b * bytes + bytes - 1}` : `Mem[${b}]`);
    return `<div class="schuif"><table class="cache"><tr><th scope="col">${ways > 1 ? 'Set' : 'Index'}</th>${Array.from({ length: ways }, (_, w) => `<th scope="col">V</th><th scope="col">Tag</th><th scope="col">Data${ways > 1 ? ` (way ${w})` : ''}</th>`).join('')}</tr>${Array.from({ length: sets }, (_, i) => `<tr><th scope="row">${i}${bits ? ` <small>${i.toString(2).padStart(bits, '0')}</small>` : ''}</th>${Array.from({ length: ways }, (_, w) => { const x = na?.[i]?.[w], k = stap && stap.index === i && stap.weg === w ? stap.raak ? 'raak' : 'mis' : ''; return x ? `<td class="${k}">1</td><td class="${k}">${x.tag}</td><td class="${k}">${data(x.blok)}</td>` : '<td class="zacht">0</td><td></td><td></td>'; }).join('')}</tr>`).join('')}</table></div>`;
  }
  /* Demo die een rij adressen stap voor stap uitvoert. uitleg(stap) geeft de tekst. */
  function demoVan(el, cfg, adressen, { uitleg, inhoud, toonAdres = a => a } = {}) {
    const r = loop(cfg, adressen), balk = add(el, '<div></div>'), v = add(el, '<div class="toestand" style="margin-top:12px"><div class="bericht" aria-live="polite"></div><div class="reeks"></div><div data-t></div></div>');
    return speler(balk, r.length + 1, i => {
      const s = r[i - 1]; $('.bericht', v).innerHTML = `<div>${s ? uitleg(s, i - 1) : 'De cache is leeg: alle valid bits zijn 0.'}</div>`;
      $('.reeks', v).innerHTML = r.map((x, k) => `<span class="${k < i ? x.raak ? 'raak' : 'mis' : ''} ${k === i - 1 ? 'nu' : ''}">${toonAdres(x.adres)}</span>`).join('');
      $('[data-t]', v).innerHTML = tabelVan(cfg, s?.na, s, inhoud);
    });
  }
  const missen = r => r.filter(x => !x.raak).length;
  /* Totale grootte in bits: 2^n blokken, elk data + tag + valid */
  function bits({ blokken, ways = 1, woorden, adres = 32 }) { const sets = blokken / ways, n = log2(sets), off = log2(woorden * 4), tag = adres - n - off, data = woorden * 32; return { sets, n, off, tag, data, perBlok: data + tag + 1, tot: blokken * (data + tag + 1) }; }
  return { loop, demoVan, tabelVan, missen, bits };
})();
