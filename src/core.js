/* Geraamte van de site: menu met modules, navigatie op de hash (#m2-bits). */
const COURSE = [
  [1, 'Inleiding', 'Module 1'], [2, 'Instruction Set Architectures', 'Module 2'], [3, 'System software', 'Module 3'],
  [4, 'Synchronous digital hardware', 'Module 4'], [5, 'Processor implementation', 'Module 5'], [6, 'The memory hierarchy', 'Module 6'],
  [7, 'Voorbeeldvragen en begrippen', 'Examen'], [8, 'Zelf uitproberen', 'Simulators'],
];
const $ = (s, r = document) => r.querySelector(s);
const add = (root, html) => { root.insertAdjacentHTML('beforeend', html); return root.lastElementChild; };
const ico = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONEN[n]}"/></svg>`;

/* { id, zitting, nr, titel, tabs: [{ id, titel, bouw(root) }] }
   bouw mag een functie teruggeven die bij het verlaten van het tabblad loopt (timers stoppen). */
const opgaven = [];
const registerOpgave = o => { opgaven.push(o); opgaven.sort((a, b) => a.zitting - b.zitting || a.nr - b.nr); };

/* Staan er meerdere stappenbalken op de pagina, dan gaan de pijltjestoetsen naar de demo in het midden van het scherm, of anders de dichtste */
const dichtste = () => { const ver = x => { const r = (x.closest('.speelgroep') || x).getBoundingClientRect(), m = innerHeight / 2; return Math.max(r.top - m, m - r.bottom, 0); }; return [...document.querySelectorAll('.speler')].sort((a, b) => ver(a) - ver(b))[0]; };

/* Stappenbediening: vorige, volgende, afspelen, schuifbalk en pijltjestoetsen.
   Alles wat bij de aanroep na de balk staat, is de demo. Samen vormen ze een groep, zodat de balk bovenaan blijft staan zolang je de demo ziet.
   toon(i) tekent stap i. meet = hoeveel stappen we vooraf meten; 1 volstaat als de demo een vaste hoogte heeft.
   Geeft een functie terug die alles stopt. */
function speler(root, aantal, toon, tempo = 2600, meet = aantal) {
  const max = aantal - 1;
  if (root.nextElementSibling && !root.parentElement.matches('.speelgroep')) {
    const groep = document.createElement('div'); groep.className = 'speelgroep'; root.before(groep);
    for (let e = root; e;) { const na = e.nextElementSibling; groep.append(e); e = na; }
  }
  root.classList.add('speelplek');
  const punten = max < 21 ? Array.from({ length: aantal }, (_, k) => `<i style="left:${k / (max || 1) * 100}%"></i>`).join('') : '';
  const sp = add(root, `<section class="vak speler" aria-label="Stappen"><button type="button" class="rond" data-d="-1" aria-label="Vorige stap" title="Vorige stap (←)">${ico('links')}</button><button type="button" class="p" data-d="1" title="Volgende stap (→)">Volgende${ico('rechts')}</button><button type="button" class="rond speel"></button><div class="spoorweg"><span aria-hidden="true">${punten}</span><input type="range" min="0" max="${max}" value="0" aria-label="Stap"></div><output></output></section>`);
  const schuif = $('input', sp), speel = $('.speel', sp), weg = $('.spoorweg', sp), stippen = [...weg.querySelectorAll('i')];
  const knop = (icoon, naam) => { speel.innerHTML = ico(icoon); speel.title = naam; speel.setAttribute('aria-label', naam); };
  const rust = () => i === max && max ? knop('opnieuw', 'Speel opnieuw af') : knop('speel', 'Speel af');
  const stand = n => `<b>${n}</b> / ${aantal}`;
  let i = 0, timer = 0;
  const zet = n => {
    i = Math.max(0, Math.min(max, n));
    schuif.value = i; schuif.setAttribute('aria-valuetext', `stap ${i + 1} van ${aantal}`);
    $('output', sp).innerHTML = stand(i + 1);
    weg.style.setProperty('--v', max ? i / max : 1); stippen.forEach((p, k) => p.classList.toggle('af', k <= i));
    $('[data-d="-1"]', sp).disabled = i === 0; $('[data-d="1"]', sp).disabled = i === max;
    if (!timer) rust();
    toon(i);
  };
  const pauze = () => { clearInterval(timer); timer = 0; sp.classList.remove('loopt'); rust(); };
  speel.addEventListener('click', () => {
    if (timer) return pauze();
    if (i === max) zet(0);
    knop('pauze', 'Pauze'); sp.classList.add('loopt');
    timer = setInterval(() => { zet(i + 1); if (i === max) pauze(); }, tempo);
  });
  sp.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) { pauze(); zet(i + +b.dataset.d); } });
  schuif.addEventListener('input', () => { pauze(); zet(+schuif.value); });
  const toets = e => {
    if (e.target.matches?.('input,select') || e.ctrlKey || e.altKey || e.metaKey) return;
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (d && sp === dichtste()) { e.preventDefault(); pauze(); zet(i + d); }
  };
  addEventListener('keydown', toets);
  pauze(); zet(0);
  const uitvoer = $('output', sp);
  Vast.plan({ anker: sp, n: meet, doe: toon, herstel: () => { uitvoer.style.minWidth = ''; uitvoer.innerHTML = stand(aantal); uitvoer.style.minWidth = `${Math.ceil(uitvoer.getBoundingClientRect().width)}px`; zet(i); } });
  const uit = () => { clearInterval(timer); removeEventListener('keydown', toets); };
  uit.naar = n => { pauze(); zet(n); };
  return uit;
}

/* Keuzeknoppen naast elkaar. opties: [[waarde, tekst], …] */
/* Bouwstenen voor een spel: kop, voet met Terug / Opnieuw / Toon oplossing, melding met statusregel, en toetsenbord. */
const spelkop = (titel = 'Probeer het zelf', rechts = '') => `<div class="rij spelkop"><h2>${titel}</h2>${rechts}</div>`;
const spelvoet = ({ terug = true, los = true, extra = '' } = {}) => `<div class="rij spelvoet">${terug ? '<button type="button" data-terug>Terug</button>' : ''}<button type="button" data-opnieuw>Opnieuw</button>${extra}${los ? '<button type="button" data-los></button>' : ''}</div>`;
const losKnop = (el, speelt = false) => { $('[data-los]', el).innerHTML = speelt ? `${ico('pauze')}Stop` : `${ico('speel')}Toon oplossing`; };
const meld = (el, soort, tekst, links = '', rechts = '') => {
  const b = $('.bericht', el); b.className = `bericht ${soort}`;
  b.innerHTML = `<div>${tekst}</div>${links || rechts ? `<div class="rij zacht stand"><span>${links}</span><span>${rechts}</span></div>` : ''}`;
};
const aantal = (n, een, meer) => `${n} ${n === 1 ? een : meer}`;
const opToets = (el, kiezer, f) => el.addEventListener('keydown', e => { const g = e.target.closest?.(kiezer); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); f(g); } });
function keuze(root, label, opties, begin, kies) {
  const el = add(root, `<div class="seg" role="group" aria-label="${label}">${opties.map(([v, t]) => `<button type="button" data-v="${v}">${t}</button>`).join('')}</div>`);
  let nu = begin;
  const zet = v => { nu = v; el.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(v))); kies(v); };
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (b) zet(b.dataset.v); });
  zet(begin);
  Vast.plan({ anker: el, keuze: true, n: opties.length, doe: k => kies(String(opties[k][0])), herstel: () => kies(nu) });
}
/* Een chip als logo */
const MERK = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="6" fill="#0f6cbd"/><path d="M12 5v4m4-4v4m4-4v4m-8 14v4m4-4v4m4-4v4M5 12h4m-4 4h4m-4 4h4m14-8h4m-4 4h4m-4 4h4" stroke="#fff" stroke-width="2"/><rect x="9" y="9" width="14" height="14" rx="2" fill="#fff"/><rect x="13" y="13" width="6" height="6" rx="1" fill="#0f6cbd"/></svg>';

const App = {
  init() {
    const menu = $('#menu'), knop = $('#menuknop'), doek = $('#doek');
    this.menu = open => { menu.classList.toggle('open', open); doek.hidden = !open; knop.setAttribute('aria-expanded', open); };
    knop.innerHTML = ico('menu');
    knop.addEventListener('click', () => this.menu(!menu.classList.contains('open')));
    doek.addEventListener('click', () => this.menu(false));
    menu.addEventListener('click', e => { if (e.target.closest('a')) this.menu(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape') this.menu(false); });
    $('.skip').addEventListener('click', e => { e.preventDefault(); $('#app').focus(); });
    Zoekbalk.init();
    addEventListener('hashchange', () => this.toon());
    this.toon();
  },
  /* Vinkje bij elk deel dat klaar is, en per module hoeveel */
  voortgang() {
    document.querySelectorAll('#menu a[data-d]').forEach(a => { const k = Klaar.is(a.hash.slice(1)); $('.nr', a).innerHTML = k ? `${ico('klaar')}<span class="onzichtbaar">klaar</span>` : a.dataset.d; });
    document.querySelectorAll('#menu [data-m]').forEach(s => { const l = opgaven.filter(o => o.zitting === +s.dataset.m), k = l.filter(o => Klaar.is(o.id)).length; s.textContent = k ? `${k} / ${l.length}` : ''; s.title = `${k} van ${l.length} delen klaar`; });
  },
  toon() {
    const menu = $('#menu');
    const [oid, tid] = location.hash.slice(1).split('/');
    const o = opgaven.find(x => x.id === oid) || opgaven[0], tab = o.tabs.find(t => t.id === tid) || o.tabs[0];
    this.opruimen?.(); this.hier = `${o.id}/${tab.id}`;
    document.title = `${o.titel} · Computerarchitectuur`;
    $('#titel').textContent = o.titel;
    $('#menu').innerHTML = `<a class="merk" href="#${opgaven[0].id}">${MERK}<span><b>CA interactief</b>Computerarchitectuur</span></a>`
      + COURSE.filter(([n]) => opgaven.some(x => x.zitting === n)).map(([n, t, naam]) => `${n === 1 ? '<p>Leerstof</p>' : n === 7 ? '<p>Oefenen</p>' : ''}<details${n === o.zitting ? ' open' : ''}><summary><b>${naam}<span data-m="${n}"></span></b>${t}</summary>` + opgaven.filter(x => x.zitting === n).map(x => `<a href="#${x.id}" data-d="${n <= 6 ? `${n}.${x.nr}` : x.nr}"${x === o ? ' aria-current="page"' : ''}><span class="nr">${n <= 6 ? `${n}.${x.nr}` : x.nr}</span>${x.titel}</a>`).join('') + '</details>').join('');
    this.voortgang();
    menu.querySelector('details[open]')?.scrollIntoView({ block: 'nearest' });
    const app = $('#app');
    app.innerHTML = '<div class="blad"></div>'; app.scrollTop = 0;
    Vast.nieuw();
    this.opruimen = tab.bouw(app.firstElementChild);
    Vast.nu();
    Zoekbalk.land();
  },
};
