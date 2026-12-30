/* Gedeelde bouwstenen: tabellen en vragen. */
const komma = (v, n = 3) => { const r = Math.round(v * 10 ** n) / 10 ** n; return (r || 0).toString().replace('.', ',').replace('-', '−'); };
const duizend = t => t.replace(/^(\d{2,3})(\d{3})(?=,|$)/, '$1 $2');
const frac = (a, b) => `<span class="frac"><span>${a}</span><span>${b}</span></span>`;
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
