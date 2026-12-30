const { chromium } = require('playwright-core'), path = require('url').pathToFileURL(require('path').join(__dirname, '../dist/index.html')).href, shots = (process.argv[2] || '').split(',').filter(Boolean);
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); let n = 0;
  for (const [w, h, dark] of [[1280, 850, 0], [390, 844, 1], [320, 640, 0], [844, 390, 0]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, colorScheme: dark ? 'dark' : 'light' }); let hier = '';
    p.on('pageerror', e => { n++; console.log('FOUT', w, hier, e.message, (e.stack || '').split('\n')[1]); }); p.on('console', m => m.type() === 'error' && (n++, console.log('CONSOLE', w, hier, m.text())));
    await p.goto(path); const ids = await p.evaluate(() => opgaven.map(o => o.id)); if (w === 1280) console.log(ids.length, 'delen');
    for (const id of ids) {
      hier = id; await p.evaluate(i => { location.hash = i; }, id); await p.waitForTimeout(25);
      const r = await p.evaluate(() => { const a = document.querySelector('#app'), out = []; if (a.scrollWidth > a.clientWidth + 1) out.push('breed ' + (a.scrollWidth - a.clientWidth)); const br = a.getBoundingClientRect().right;
        for (const e of a.querySelectorAll('*')) { if (e.closest('.schuif,.code,svg,.codeblok,.uitvoer,textarea') && !e.matches('.schuif,.code')) continue; const q = e.getBoundingClientRect(); if (q.width && q.right > br + 1) { out.push('steekt uit: ' + e.tagName + '.' + e.className); break; } }
        const t = a.textContent.replace(/undefined behavior/g, ''); for (const x of ['undefined', 'NaN ', '[object', 'Infinity', '${']) if (t.includes(x)) out.push('tekst: ' + x + ' … ' + t.substr(Math.max(0, t.indexOf(x) - 40), 80));
        return out; });
      r.forEach(x => { n++; console.log(w, id, x); });
      if (w === 1280 || w === 390) { // alles aanklikken
        await p.evaluate(() => { document.querySelectorAll('#app .speler').forEach(s => { const i = s.querySelector('input'); for (let k = 0; k <= +i.max; k++) { i.value = k; i.dispatchEvent(new Event('input')); } }); document.querySelectorAll('#app .seg button,#app .bits button,#app [data-j],#app [data-g],#app [data-verder],#app [data-st],#app [data-px],#app td button').forEach(x => x.click()); document.querySelectorAll('#app [data-in]').forEach(x => x.dispatchEvent(new MouseEvent('click', { bubbles: true }))); });
        const t = await p.evaluate(() => { const t = document.querySelector('#app').textContent.replace(/undefined behavior/g, ''); return ['undefined', '[object', 'NaN '].filter(x => t.includes(x)).join(); }); if (t) { n++; console.log(w, id, 'na klikken:', t); }
      }
    }
    for (const s of shots) { const [id, st] = s.split('@'); if (w > 1280 || w === 320 || w === 844) continue; await p.evaluate(() => { location.hash = 'm1-begrip'; }); await p.waitForTimeout(30); await p.evaluate(i => { location.hash = i; }, id); await p.waitForTimeout(150); if (st) await p.evaluate(k => document.querySelectorAll('#app .speler input').forEach(i => { i.value = Math.min(k, i.max); i.dispatchEvent(new Event('input')); }), +st);
      const H = await p.evaluate(() => document.querySelector('.blad').scrollHeight); await p.setViewportSize({ width: w, height: Math.min(H + 130, 5200) }); await p.waitForTimeout(80); await p.screenshot({ path: `${require('os').tmpdir()}/${id}-${w}.png` }); await p.setViewportSize({ width: w, height: h }); }
    await p.close();
  }
  process.exitCode = n ? 1 : 0; console.log(n ? `${n} problemen` : 'alles in orde'); await b.close();
})();
