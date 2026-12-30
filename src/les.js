/* Bouwstenen van het handboek: elke module bestaat uit delen die je na elkaar leest. */
const lesNaam = l => COURSE.find(c => c[0] === l)[2], delenVan = l => opgaven.filter(o => o.zitting === l);
/* Welke delen zijn klaar? Dat staat enkel in deze browser. */
const Klaar = (() => {
  const S = 'ca-klaar'; let set; try { set = new Set(JSON.parse(localStorage.getItem(S)) || []); } catch { set = new Set(); }
  return { is: id => set.has(id), zet(id, aan) { set[aan ? 'add' : 'delete'](id); try { localStorage.setItem(S, JSON.stringify([...set])); } catch { /* opslag geblokkeerd: enkel deze keer */ } App.voortgang(); } };
})();
/* De vraag waarmee elke module begint, met haar plaats in de lagen */
const OPENING = {
  2: [2, 'In C schrijf je <code>a + b</code>. De processor begrijpt geen C. <b>Welke taal begrijpt hij wel?</b>'],
  3: [1, 'Je kent nu RISC-V, de taal van de processor. <b>Hoe wordt een C-programma een lopend programma in het geheugen?</b>'],
  4: [4, 'De instructie <code>add</code> zegt dat twee getallen opgeteld worden. <b>Hoe bouw je een schakeling die dat kan, en die het resultaat onthoudt?</b>'],
  5: [3, 'Je kan nu een ALU en registers bouwen. <b>Hoe verbind je ze tot een machine die elke instructie uitvoert, en hoe maak je die snel?</b>'],
  6: [3, 'De processor is snel, maar het geheugen is traag. <b>Hoe vermijd je dat hij telkens moet wachten?</b>'],
};
const opening = les => OPENING[les] ? `<div class="opening"><p>${OPENING[les][1]}</p><ol aria-label="Plaats in de lagen">${['C', 'Compiler', 'ISA', 'Processor', 'SystemVerilog', 'Technologie'].map((n, i) => `<li${i === OPENING[les][0] ? ' class="nu" aria-current="true"' : ''}>${n}</li>`).join('')}</ol></div>` : '';
/* Eén deel van een module. bron = plaats in de slides en het boek. bouw(root) geeft een stopfunctie of een lijst ervan terug.
   De delen krijgen hun nummer in de volgorde waarin ze staan. */
function deel(les, id, titel, { lead, bron, bouw }) {
  const sleutel = `${les < 7 ? `m${les}` : les === 7 ? 'examen' : 'sim'}-${id}`, nr = delenVan(les).length + 1;
  registerOpgave({
    id: sleutel, zitting: les, nr, titel,
    tabs: [{
      id: 'uitleg', titel: 'Uitleg', bouw(root) {
        const i = opgaven.findIndex(o => o.id === sleutel);
        root.classList.add('handboek', 'boek');
        if (les <= 6) root.classList.add('doorlopend'); // doorlopende tekst, figuren zonder kaart
        add(root, `<header class="begin"><p class="zacht">${les <= 6 ? `Hoofdstuk ${les} · ${COURSE.find(c => c[0] === les)[1]}` : lesNaam(les)}</p><h2 class="kop">${les <= 6 ? `<span>${les}.${nr}</span> ` : ''}${titel}</h2>${bron ? `<p class="zacht bron">${bron}</p>` : ''}<p class="lead">${lead}</p>${nr === 1 ? opening(les) : ''}</header>`);
        const stop = [bouw(root)].flat();
        const knop = (o, kant) => o ? `<a class="${kant}" href="#${o.id}"><small>${kant === 'vorige' ? 'Vorige' : 'Volgende'}${o.zitting === les ? '' : ` · ${lesNaam(o.zitting).toLowerCase()}`}</small><b>${o.titel}</b></a>` : '<span></span>';
        const af = add(root, '<div class="afronden"><button type="button"></button></div>').firstChild, vers = () => { const k = Klaar.is(sleutel); af.innerHTML = k ? `${ico('klaar')}Klaar` : 'Markeer als klaar'; af.setAttribute('aria-pressed', k); };
        af.addEventListener('click', () => { Klaar.zet(sleutel, !Klaar.is(sleutel)); vers(); }); vers();
        const nav = add(root, `<nav class="blader" aria-label="Vorig en volgend deel">${knop(opgaven[i - 1], 'vorige')}${knop(opgaven[i + 1], 'volgende')}</nav>`);
        nav.querySelector('.volgende')?.addEventListener('click', () => Klaar.zet(sleutel, true));
        return () => stop.forEach(f => f?.());
      },
    }],
  });
}
/* Lopende tekst, zonder kaart */
const tekst = (root, html) => add(root, `<section class="prose">${html}</section>`);
/* Kader voor een definitie, voorbeeld of waarschuwing. soort: '' | 'let' */
const kader = (naam, html, soort = '') => `<div class="kader ${soort}"><b>${naam}</b>${html}</div>`;
/* Een huiswerk uit de oefeningenrepository van het vak: wat je maakt en wat je ervoor nodig hebt, zonder oplossingen */
const OEFENINGEN = 'https://gitlab.kuleuven.be/distrinet/education/computer-architecture/computer-architecture-exercises';
function huiswerk(les, id, map, titel, lead, html) {
  deel(les, id, titel, { lead, bron: `Huiswerk ${+map.slice(0, 2)} · oefeningenrepository van het vak`, bouw(root) {
    tekst(root, `${html}
      <p>De opgave staat in de map <a href="${OEFENINGEN}/-/tree/main/${map}">${map}</a>. Je kan ze maken in de <a href="https://oef.ca.cs-edu.be/?folder=/home/ubuntu/computer-architecture-exercises">online omgeving van het vak</a> (aanmelden met je KU Leuven-account), waar alles al klaarstaat. Je kan ze ook <a href="https://codespaces.new/codebywout/computerarchitectuur-interactief">op GitHub in je browser</a> maken. Werk je liever op je eigen computer, neem dan de map <a href="https://github.com/codebywout/computerarchitectuur-interactief/tree/main/huiswerk">huiswerk</a> van deze site, die dezelfde omgeving in Docker start. Controleer je oplossing met de tests:</p>`);
    add(root, `<section class="prose">${code(`/opt/ca-venv/bin/pytest TESTS/${map}`)}<p>De huiswerken tellen niet voor punten, maar de inhoud hoort bij de leerstof van het examen. De map bevat ook modeloplossingen. Kijk daar pas in als je zelf geprobeerd hebt.</p></section>`);
  } });
}
/* De kern van een deel of module: altijd in dezelfde vorm, zodat je ze snel terugvindt */
const kern = (root, punten) => add(root, `<section class="kern"><h2>Te onthouden</h2><ul>${punten.map(p => `<li>${p}</li>`).join('')}</ul></section>`);
/* Kaart met een figuur of demo, met een korte opdracht erboven */
const demo = (root, titel, html = '') => add(root, `<section class="vak"><h2>${titel}</h2>${html}</section>`);
/* Demo die een vak telkens opnieuw vult */
const wissel = (d, label, opties, begin, vul) => { let u; keuze(d, label, opties, begin, v => { u ??= add(d, '<div style="margin-top:12px"></div>'); u.innerHTML = ''; vul(u, String(v)); }); };
/* Eén controlevraag. opties: [[tekst, uitleg]] */
const check = (root, v, opties, juist, uitleg) => quiz(root, 'Even controleren', [{ v, opties, juist, uitleg }]);
/* Waar of onwaar. lijst: [[bewering, waar?, uitleg]] */
const waarOnwaar = (root, lijst) => quiz(root, 'Waar of onwaar?', lijst.map(([v, w, uitleg]) => ({ v, juist: w ? 0 : 1, uitleg, opties: [['Waar'], ['Onwaar']] })));
/* Zet één begrip tegelijk bij de juiste groep. items: [[tekst, groep, uitleg]] */
function sorteer(root, titel, groepen, items, opdracht = 'Kies een laag.') {
  const el = add(root, `<section class="vak sorteer">${spelkop(titel, '<span class="zacht" data-tel></span>')}<p class="kaartje"></p><div class="rij">${groepen.map((g, i) => `<button type="button" data-g="${i}">${g}</button>`).join('')}</div><div class="bericht" role="status"></div><div class="rij"><button type="button" class="p" data-verder>Volgende</button></div></section>`);
  const b = $('.bericht', el), verder = $('[data-verder]', el), knoppen = [...el.querySelectorAll('[data-g]')]; let i, goed, eerst;
  const meldt = (k, t) => { b.className = `bericht ${k}`; b.innerHTML = `<div>${t}</div>`; };
  const uitleg = (it, g) => g === it[1] ? `<b>Juist.</b> ${it[2]}` : `<b>Niet bij ${groepen[g]}.</b> Probeer nog eens.`;
  const toon = () => { eerst = true; $('.kaartje', el).textContent = items[i][0]; $('[data-tel]', el).textContent = `${i + 1} van ${items.length}`; knoppen.forEach(k => { k.className = ''; k.disabled = false; }); verder.disabled = true; verder.textContent = i === items.length - 1 ? 'Toon score' : 'Volgende'; meldt('', opdracht); };
  const begin = () => { i = 0; goed = 0; toon(); };
  el.addEventListener('click', e => {
    const k = e.target.closest('[data-g]');
    if (k) { const g = +k.dataset.g, ok = g === items[i][1]; k.className = ok ? 'juist' : 'fout'; if (ok) { if (eerst) goed++; knoppen.forEach(x => { x.disabled = x !== k; }); verder.disabled = false; } eerst = false; if (ok) $('[data-tel]', el).textContent = `${i + 1} van ${items.length}`; meldt(ok ? 'goed' : 'laat', uitleg(items[i], g)); if (ok) knoppen.forEach(x => { x.disabled = true; }); }
    else if (e.target.closest('[data-verder]')) { if (i === items.length) begin(); else if (++i < items.length) toon(); else { $('.kaartje', el).textContent = `${goed} van ${items.length} meteen juist`; knoppen.forEach(x => { x.className = ''; }); meldt('', goed === items.length ? 'Alles juist bij de eerste poging.' : 'Lees de uitleg hierboven nog eens en probeer opnieuw.'); verder.textContent = 'Opnieuw'; } }
  });
  begin();
  Vast.plan({ anker: el, n: items.length, doe: k => meldt('goed', uitleg(items[k], items[k][1])), herstel: () => meldt('', opdracht) });
  return el;
}

/* Registernamen zoals a0 en t0 staan overal in het codelettertype. In de schreefletter lijkt de nul te veel op een o. */
(() => {
  const reg = /(?<![\p{L}\p{N}_.])(a[0-7]|t[0-6]|s(?:1[01]|\d)|x(?:3[01]|[12]?\d))(?![\p{L}\p{N}_])/u;
  const niet = 'code,pre,svg,textarea,select,.code,.mono,.uitvoer';
  const zet = tekst => {
    const ouder = tekst.parentElement;
    if (!ouder || !reg.test(tekst.data) || ouder.closest(niet)) return;
    const delen = tekst.data.split(new RegExp(reg, 'gu')).map((s, i) => i % 2 ? Object.assign(document.createElement('code'), { textContent: s }) : s);
    /* In een flex- of gridvak zou elk stukje een apart vakje worden. Daar blijft het geheel samen in één span. */
    if (!/flex|grid/.test(getComputedStyle(ouder).display)) return tekst.replaceWith(...delen);
    if (ouder.childNodes.length > 1) return;
    const span = document.createElement('span'); span.append(...delen); tekst.replaceWith(span);
  };
  const loop = el => { if (el.nodeType === 3) return zet(el); const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), l = []; while (w.nextNode()) l.push(w.currentNode); l.forEach(zet); };
  new MutationObserver(m => m.forEach(x => x.addedNodes.forEach(n => n.isConnected && loop(n)))).observe(document.body, { childList: true, subtree: true });
})();
