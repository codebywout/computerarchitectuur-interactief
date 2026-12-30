/* Module 3 · vaste figuren */
const punt = (x, y) => `<path class="punt" d="M${x} ${y}l-9 -5v10z"/>`;
/* Linked list: elk element is een waarde en een pointer naar het volgende */
function lijst(waarden) {
  const B = 128, b = 66 + waarden.length * B + 20;
  return `<div class="schuif"><svg class="beeld strook wijs" style="max-width:${b * 1.1}px;--min:${b - 4}px" viewBox="0 0 ${b} 72" role="img" aria-label="Lijst met ${waarden.join(', dan ')}, en op het einde 0"><text class="links" x="4" y="27">list</text><path d="M36 27H58"/>${punt(66, 27)}${waarden.map((w, i) => { const x = 66 + i * B; return `<rect x="${x}" y="10" width="46" height="34"/><text x="${x + 23}" y="27">${w}</text><text class="as" x="${x + 23}" y="58">value</text><rect class="groen" x="${x + 46}" y="10" width="42" height="34"/><text class="as" x="${x + 67}" y="58">next</text><path d="M${x + 67} 27H${x + B - 8}"/>${punt(x + B, 27)}`; }).join('')}<text x="${b - 12}" y="27">0</text></svg></div>`;
}
/* Een pointer p en de variabele waar hij naar wijst */
const wijzer = (adres, waarde) => `<svg class="beeld strook wijs" style="max-width:330px" viewBox="0 0 300 76" role="img" aria-label="p bevat ${adres}, het adres van v. In v staat ${waarde}."><rect class="groen" x="30" y="20" width="80" height="34"/><text x="70" y="37">${adres}</text><text class="as" x="70" y="67">p</text><path d="M110 37H182"/>${punt(190, 37)}<text class="as" x="190" y="10">${adres}</text><rect x="190" y="20" width="80" height="34"/><text x="230" y="37">${waarde}</text><text class="as" x="230" y="67">v</text></svg>`;
/* Stack, hoge adressen bovenaan. vakken: [[tekst, uitleg rechts, klasse]]; wijzers: { rand: naam }, rand 0 is de bovenste lijn */
function stapel(vakken, wijzers, aria) {
  const H = 34, h = vakken.length * H + 24;
  return `<svg class="beeld strook wijs" style="max-width:420px" viewBox="0 0 400 ${h}" role="img" aria-label="${aria}">${vakken.map(([t, u, c = ''], i) => `<rect class="${c}" x="90" y="${12 + i * H}" width="160" height="${H}"/><text x="170" y="${12 + (i + .5) * H}">${t}</text>${u ? `<text class="links as" x="262" y="${12 + (i + .5) * H}">${u}</text>` : ''}`).join('')}${Object.entries(wijzers).map(([r, n]) => `<text class="rechts" x="56" y="${12 + r * H}">${n}</text><path d="M62 ${12 + r * H}H82"/>${punt(90, 12 + r * H)}`).join('')}</svg>`;
}
