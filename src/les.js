/* Bouwstenen van het handboek: elke module bestaat uit delen die je na elkaar leest. */
const lesNaam = l => COURSE.find(c => c[0] === l)[2], delenVan = l => opgaven.filter(o => o.zitting === l);
/* Eén deel van een module. bron = plaats in de slides en het boek. bouw(root) geeft een stopfunctie of een lijst ervan terug.
   De delen krijgen hun nummer in de volgorde waarin ze staan. */
function deel(les, id, titel, { lead, bron, bouw }) {
  const sleutel = `${les < 7 ? `m${les}` : les === 7 ? 'examen' : 'sim'}-${id}`, nr = delenVan(les).length + 1;
  registerOpgave({
    id: sleutel, zitting: les, nr, titel,
    tabs: [{
      id: 'uitleg', titel: 'Uitleg', bouw(root) {
        const i = opgaven.findIndex(o => o.id === sleutel);
        root.classList.add('handboek');
        add(root, `<header class="begin"><p class="zacht">${lesNaam(les)} · deel ${nr} van ${delenVan(les).length}${bron ? ` · ${bron}` : ''}</p><p class="lead">${lead}</p></header>`);
        const stop = [bouw(root)].flat();
        const knop = (o, kant) => o ? `<a class="${kant}" href="#${o.id}"><small>${kant === 'vorige' ? 'Vorige' : 'Volgende'}${o.zitting === les ? '' : ` · ${lesNaam(o.zitting).toLowerCase()}`}</small><b>${o.titel}</b></a>` : '<span></span>';
        add(root, `<nav class="blader" aria-label="Vorig en volgend deel">${knop(opgaven[i - 1], 'vorige')}${knop(opgaven[i + 1], 'volgende')}</nav>`);
        return () => stop.forEach(f => f?.());
      },
    }],
  });
}
/* Lopende tekst, zonder kaart */
const tekst = (root, html) => add(root, `<section class="prose">${html}</section>`);
/* Kader voor een definitie, voorbeeld of waarschuwing. soort: '' | 'let' */
const kader = (naam, html, soort = '') => `<div class="kader ${soort}"><b>${naam}</b>${html}</div>`;
/* Kaart met een figuur of demo, met een korte opdracht erboven */
const demo = (root, titel, html = '') => add(root, `<section class="vak"><h2>${titel}</h2>${html}</section>`);
/* Eén controlevraag. opties: [[tekst, uitleg]] */
const check = (root, v, opties, juist, uitleg) => quiz(root, 'Even controleren', [{ v, opties, juist, uitleg }]);
/* Waar of onwaar. lijst: [[bewering, waar?, uitleg]] */
const waarOnwaar = (root, lijst) => quiz(root, 'Waar of onwaar?', lijst.map(([v, w, uitleg]) => ({ v, juist: w ? 0 : 1, uitleg, opties: [['Waar'], ['Onwaar']] })));
