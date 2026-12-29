/* Gedeelde bouwstenen: tabellen, vragen, schuifregelaars en grafieken. */
const komma = (v, n = 3) => { const r = Math.round(v * 10 ** n) / 10 ** n; return (r || 0).toString().replace('.', ',').replace('-', '−'); };
const duizend = t => t.replace(/^(\d{2,3})(\d{3})(?=,|$)/, '$1 $2');
const frac = (a, b) => `<span class="frac"><span>${a}</span><span>${b}</span></span>`;
/* breuk als tekst, vereenvoudigd: 0.75 → 3/4 */
const alsBreuk = (v, max = 60) => { for (let n = 1; n <= max; n++) { const t = Math.round(v * n); if (Math.abs(v * n - t) < 1e-9) return n === 1 ? `${t}` : `${t}/${n}`.replace('-', '−'); } return komma(v); };
/* maakt een element klikbaar: spring in een stapblad naar stap n */
const naarStap = n => n === null ? '' : ` data-stap="${n}" tabindex="0"`;
const tabel = (kop, rijen, { cls = '', rij = () => '', stap = () => null } = {}) => `<div class="schuif"><table class="${cls}">${kop ? `<tr>${kop.map(k => `<th scope="col">${k}</th>`).join('')}</tr>` : ''}${rijen.map((r, i) => `<tr class="${rij(i)}"${naarStap(stap(i))}>${r.map(c => Array.isArray(c) ? `<td class="${c[1]}">${c[0]}</td>` : `<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`;
const vak = (root, titel, html) => add(root, `<section class="vak">${titel ? `<h2>${titel}</h2>` : ''}${html}</section>`);

/* Vragen met een uitklapbaar antwoord */
const vragen = (root, titel, lijst, intro = '') => vak(root, titel, `${intro ? `<p>${intro}</p>` : ''}${lijst.map(([v, a]) => `<details><summary>${v}</summary><div class="antwoord">${a}</div></details>`).join('')}`);

/* Kaart met keuzeknoppen en meteen feedback. items: [{ v, opties: [[tekst, uitleg]], juist }] */
function quiz(root, titel, items, intro = '') {
  const el = vak(root, '', `${spelkop(titel, `<span class="zacht" data-score${items.length < 2 ? ' hidden' : ''}>0 van ${items.length} juist</span>`)}${intro ? `<p>${intro}</p>` : ''}${items.map((q, i) => `<div class="vraagje" data-q="${i}"><p><b>${q.v}</b></p><div class="rij">${q.opties.map((o, j) => `<button type="button" data-j="${j}">${o[0]}</button>`).join('')}</div><div class="bericht onzicht" role="status"></div></div>`).join('')}`);
  const antwoord = (q, j) => `<div><b>${j === q.juist ? 'Juist.' : 'Niet juist.'}</b> ${q.opties[j][1] || q.uitleg || ''}</div>`;
  const meldingen = [...el.querySelectorAll('.vraagje .bericht')], was = () => meldingen.map(b => b.innerHTML);
  let stand;
  Vast.plan({ anker: el, n: Math.max(...items.map(q => q.opties.length)), doe: k => { stand ??= was(); items.forEach((q, i) => { meldingen[i].innerHTML = antwoord(q, Math.min(k, q.opties.length - 1)); }); }, herstel: () => { stand.forEach((t, i) => { meldingen[i].innerHTML = t; }); stand = null; } });
  el.addEventListener('click', e => {
    const k = e.target.closest('[data-j]'); if (!k) return;
    const w = k.closest('[data-q]'), q = items[w.dataset.q], j = +k.dataset.j, ok = j === q.juist, b = $('.bericht', w);
    w.querySelectorAll('[data-j]').forEach(x => { x.className = x === k ? (ok ? 'juist' : 'fout') : ''; });
    b.className = `bericht ${ok ? 'goed' : 'laat'}`; b.innerHTML = antwoord(q, j);
    $('[data-score]', el).textContent = `${el.querySelectorAll('.juist').length} van ${items.length} juist`;
  });
  return el;
}
/* Schuifregelaars. defs: [[sleutel, label, min, max, stap, begin]]; geeft { v, zet } en roept toon(v) op bij elke wijziging. */
function regelaars(root, defs, toon, n = 2) {
  const v = {}, el = add(root, `<div class="regelaars ruim">${defs.map(([k, l, a, b, s, w]) => { v[k] = w; return `<label for="r-${k}">${l}</label><input id="r-${k}" type="range" min="${a}" max="${b}" step="${s}" value="${w}" data-k="${k}"><output>${duizend(komma(w, n))}</output>`; }).join('')}</div>`);
  const vers = () => el.querySelectorAll('input').forEach(x => { x.nextElementSibling.textContent = duizend(komma(v[x.dataset.k], n)); });
  el.addEventListener('input', e => { v[e.target.dataset.k] = +e.target.value; vers(); toon(v); });
  /* Meet elke schuif apart, en laagste, midden en hoogste samen */
  const standen = defs.flatMap(([k, , a, b, s]) => { const n = Math.min(24, Math.round((b - a) / s)); return Array.from({ length: n + 1 }, (_, i) => ({ [k]: a + Math.round((b - a) * i / n / s) * s })); });
  if (defs.length > 1) for (let i = 0; i < 3 ** Math.min(defs.length, 3); i++) standen.push(Object.fromEntries(defs.slice(0, 3).map(([k, , a, b, s], j) => [k, a + Math.round((b - a) * (Math.floor(i / 3 ** j) % 3) / 2 / s) * s])));
  let eigen;
  Vast.plan({ anker: el, n: standen.length, doe: i => { eigen ??= { ...v }; Object.assign(v, eigen, standen[i]); toon(v); }, herstel: () => { Object.assign(v, eigen); eigen = null; toon(v); } });
  return { v, el, zet(w) { Object.assign(v, w); el.querySelectorAll('input').forEach(x => { x.value = v[x.dataset.k]; }); vers(); toon(v); } };
}
/* Knoppen met vaste waarden voor schuifregelaars; de knop die overeenkomt, licht op. lijst: [[tekst, { sleutel: waarde }]] */
function voorbeelden(root, r, lijst) {
  const el = add(root, `<div class="rij" style="margin-top:10px">${lijst.map(([t], i) => `<button type="button" data-i="${i}">${t}</button>`).join('')}</div>`);
  const vers = () => el.querySelectorAll('button').forEach((b, i) => { b.className = Object.entries(lijst[i][1]).every(([k, w]) => Math.abs(r.v[k] - w) < 1e-9) ? 'gekozen' : ''; });
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { r.zet(lijst[b.dataset.i][1]); vers(); } });
  r.el.addEventListener('input', vers); vers();
}
/* Horizontale balken voor kansen. rijen: [[label, waarde 0..1, tekst, klasse]] */
const kansbalken = r => `<div class="balken kans">${r.map(([l, v, t, c]) => `<span>${l}</span><span class="spoor"><i class="${c || ''}" style="width:${Math.max(0, Math.min(1, v)) * 100}%"></i></span><b>${t ?? komma(v)}</b>`).join('')}</div>`;

/* Punten en assen: zet gegevens om naar beeldpunten. */
const schaal = (a, b, p, q) => v => p + (v - a) / (b - a) * (q - p);
/* Lijngrafiek: reeksen [[klasse, [[x, y], …]]] */
function lijnSvg(reeksen, { x: [xa, xb], y: [ya, yb], b = 460, h = 220, xt = [], yt = [], xl = '', yl = '', extra = () => '', aria = 'Grafiek' }) {
  const X = schaal(xa, xb, 48, b - 14), Y = schaal(ya, yb, h - 36, 14);
  return `<svg class="beeld grafiek" style="max-width:${b * 1.2}px" viewBox="0 0 ${b} ${h}" role="img" aria-label="${aria}">${yt.map(t => `<path class="hulp" d="M48 ${Y(t)}H${b - 14}"/><text class="as" x="42" y="${Y(t)}" style="text-anchor:end">${komma(t)}</text>`).join('')}<path class="aslijn" d="M48 14V${h - 36}H${b - 14}"/>${xt.map(t => `<text class="as" x="${X(t)}" y="${h - 24}">${komma(t)}</text>`).join('')}${xl ? `<text class="as" x="${(48 + b) / 2}" y="${h - 7}">${xl}</text>` : ''}${yl ? `<text class="as" x="52" y="8" style="text-anchor:start">${yl}</text>` : ''}${reeksen.map(([c, p]) => `<path class="curve ${c}" d="M${p.map(([u, v]) => `${X(u).toFixed(1)} ${Y(Math.max(ya, Math.min(yb, v))).toFixed(1)}`).join('L')}"/>`).join('')}${extra(X, Y)}</svg>`;
}
