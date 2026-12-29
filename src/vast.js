/* Vaste plaats: niets mag verspringen als je een stap, schuif of keuze verandert.
   Elk onderdeel meldt zich met plan({ anker, n, doe, herstel }). We doorlopen dan vóór het tekenen alle n standen,
   en elk blok dat van hoogte verandert, krijgt als minimum de hoogte van zijn grootste stand. */
const Vast = (() => {
  let rij = [], taken = [], gepland = false, geraakt = false, breedte = innerWidth;
  const oud = new Map(); // element → eigen stijl van voor de meting
  const blokken = () => [...$('#app').querySelectorAll('*')].filter(e => e instanceof HTMLElement && !e.closest('table,button,label,.puzzel'));
  const hoog = e => e.getBoundingClientRect().height;
  function meet(t) {
    if (!t.anker.isConnected) return;
    const app = $('#app'), top = app.scrollTop, els = blokken().map(e => [e, hoog(e)]).map(([e, h]) => ({ e, min: h, max: h }));
    for (let k = 0; k < t.n; k++) {
      t.doe(k); if (t.keuze) leeg();
      for (const x of els) if (x.e.isConnected) { const h = hoog(x.e); if (h < x.min) x.min = h; if (h > x.max) x.max = h; }
    }
    t.herstel(); if (t.keuze) leeg();
    for (const { e, min, max } of els) {
      if (!e.isConnected || max - min < 1) continue;
      const s = getComputedStyle(e); if (s.display.startsWith('inline')) continue;
      if (!oud.has(e)) oud.set(e, [e.style.minHeight, e.style.alignContent]);
      e.style.minHeight = `${Math.ceil(max)}px`;
      if (s.display === 'grid' && s.alignContent === 'normal') e.style.alignContent = 'start';
    }
    app.scrollTop = top;
  }
  /* Keuzes eerst: die bouwen hun inhoud opnieuw op, en die meldt zich dan zelf weer aan */
  function leeg() { while (rij.length) { const nu = rij.sort((a, b) => !!b.keuze - !!a.keuze); rij = []; taken.push(...nu); nu.forEach(meet); } }
  function nu() {
    gepland = false; if (!rij.length) return;
    const app = $('#app'); app.classList.add('meten');
    try { leeg(); } finally { app.getBoundingClientRect(); app.classList.remove('meten'); }
    taken = taken.filter(t => t.anker.isConnected);
  }
  /* Andere breedte: opnieuw meten. Keuzes enkel als er nog niets gebeurd is, want die beginnen hun inhoud opnieuw. */
  function her() {
    if (innerWidth === breedte) return; breedte = innerWidth;
    oud.forEach(([h, a], e) => { e.style.minHeight = h; e.style.alignContent = a; }); oud.clear();
    const t = taken.filter(x => x.anker.isConnected); taken = t.filter(x => x.keuze && geraakt); rij = t.filter(x => !x.keuze || !geraakt); nu();
  }
  addEventListener('resize', her);
  /* Een spel kan je niet vooraf doorlopen. Daar geldt: wat gegroeid is, krimpt niet meer, zodat de knoppen niet op en neer springen. */
  const bewaar = (e, h) => { if (!oud.has(e)) oud.set(e, [e.style.minHeight, e.style.alignContent]); e.style.minHeight = `${Math.ceil(h)}px`; if (getComputedStyle(e).display === 'grid' && getComputedStyle(e).alignContent === 'normal') e.style.alignContent = 'start'; };
  let voor = null;
  ['click', 'keydown', 'input'].forEach(s => {
    addEventListener(s, e => { voor = null; const v = e.target.closest?.('#app .spel'); if (!v || e.target.closest('.speler,summary')) return; geraakt = true; voor = [v, ...v.querySelectorAll('*')].filter(x => x instanceof HTMLElement && !x.closest('table,button,label,.puzzel')).map(x => [x, hoog(x)]); }, true);
    addEventListener(s, () => { voor?.forEach(([x, h]) => { if (x.isConnected && h - hoog(x) >= 1 && hoog(x) && !getComputedStyle(x).display.startsWith('inline')) bewaar(x, h); }); voor = null; });
  });
  ['pointerdown', 'keydown'].forEach(s => addEventListener(s, e => { if (e.target.closest?.('#app')) geraakt = true; }, true));
  return {
    plan(t) { rij.push(t); if (!gepland) { gepland = true; queueMicrotask(nu); } }, nu,
    nieuw() { rij = []; taken = []; oud.clear(); geraakt = false; },
    /* Losse schuif: teken() leest zelf de waarde uit het invoerveld */
    schuif(veld, teken) { const a = +veld.min, b = +veld.max, s = +veld.step || 1, n = Math.min(24, Math.round((b - a) / s)); let was; this.plan({ anker: veld, n: n + 1, doe: k => { was ??= veld.value; veld.value = a + Math.round((b - a) * k / n / s) * s; teken(); }, herstel: () => { veld.value = was; was = null; teken(); } }); },
  };
})();
