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
/* Van bronbestanden tot een programma in het geheugen */
const toolchainfiguur = () => tekening(430, 316, 'main.c en list.c gaan elk apart door de compiler en de assembler. De linker voegt de object modules en een bibliotheek samen tot een executable. De loader zet die in het geheugen.',
  [['main', 4], ['list', 150]].map(([n, x]) => ['.c', '.s', '.o'].map((e, i) => doos(x, 4 + i * 66, 120, 32, n + e, ['blauw', '', 'groen'][i], '', 'c') + pijl([[x + 60, 38 + i * 66], [x + 60, 68 + i * 66 + (i === 2 ? 4 : 0)]])).join('')).join('')
  + doos(296, 136, 120, 32, 'lib.a', 'groen', '', 'c') + pijl([[356, 170], [356, 204]])
  + label(284, 53, 'compiler, per bestand', 'links as vet') + label(284, 119, 'assembler, per bestand', 'links as vet')
  + doos(4, 206, 412, 32, 'linker', 'geel', '', 'vet') + pijl([[64, 240], [64, 272]]) + doos(4, 274, 120, 34, 'executable', 'groen') + pijl([[126, 291], [286, 291]]) + label(206, 280, 'loader', 'as vet') + doos(288, 274, 128, 34, 'geheugen', 'blauw'));
/* De sjablonen waarmee de compiler if en while vertaalt */
const sjablonen = () => tekening(430, 208, 'Links de if: test het omgekeerde en spring naar het else-deel, anders het then-deel en een sprong naar het einde. Rechts de while: spring naar de test onderaan, die terugspringt naar het blok zolang de voorwaarde klopt.',
  label(70, 10, 'if', 'vet') + [['voorwaarde onwaar?', 'geel'], ['then-deel', 'blauw'], ['j l_end', ''], ['else-deel', 'groen'], ['wat volgt', '']].map(([t, k], i) => doos(4, 22 + i * 36, 136, 36, t, k, '', t[0] === 'j' ? 'c' : 'as')).join('')
  + pijl([[142, 40], [178, 40], [178, 148], [142, 148]], 'g') + label(184, 58, 'ja', 'links as g') + pijl([[142, 112], [160, 112], [160, 184], [142, 184]], 'b')
  + label(308, 10, 'while', 'vet') + [['j l_cond', ''], ['het blok', 'blauw'], ['voorwaarde waar?', 'geel'], ['wat volgt', '']].map(([t, k], i) => doos(240, 22 + i * 36, 136, 36, t, k, '', t[0] === 'j' ? 'c' : 'as')).join('')
  + pijl([[238, 40], [222, 40], [222, 112], [238, 112]], 'b') + pijl([[378, 112], [396, 112], [396, 76], [378, 76]], 'g') + label(402, 94, 'ja', 'links as g'));
/* Layout door de linker: de secties van twee modules in één executable */
const layoutfiguur = () => tekening(420, 214, 'De text van main.o en f.o komt achter elkaar vanaf 0x10000. Hun data komt achter elkaar vanaf 0x20000.',
  [['main.o', 4, 'blauw'], ['f.o', 112, 'groen']].map(([n, y, k]) => label(56, y + 8, n, 'c vet') + doos(4, y + 20, 104, 36, '.text', k, '', 'c') + doos(4, y + 56, 104, 26, '.data', k, '', 'c')).join('')
  + label(282, 12, 'executable', 'vet') + [['.text van main.o', 'blauw', 24, '0x10000'], ['.text van f.o', 'groen', 54, '0x10018'], ['.data van main.o', 'blauw', 138, '0x20000'], ['.data van f.o', 'groen', 168, '']].map(([t, k, y, a]) => doos(212, y, 140, 30, t, k, '', 'as') + (a ? label(358, y + 6, a, 'c as links') : '')).join('')
  + `<path class="stip" d="M282 88V134"/>` + pijl([[110, 39], [210, 39]], 'b') + pijl([[110, 150], [160, 150], [160, 69], [210, 69]], 'g'));
/* Waar call main en main terechtkomen, voor de twee volgordes */
const volgordefiguur = () => tekening(430, 202, 'Staat de library vooraan, dan springt call main op 0x10000 twaalf bytes vooruit naar 0x1000c. Staat main vooraan, dan springt call main op 0x10038 zesenvijftig bytes terug naar 0x10000.',
  [[60, 'library vooraan', [['call main', 28, 'geel'], ['li, ecall', 28, 'geel'], ['main', 110, 'blauw']], ['0x10000', '', '0x1000c'], 0, 2, '+12'], [282, 'main vooraan', [['main', 110, 'blauw'], ['call main', 28, 'geel'], ['li, ecall', 28, 'geel']], ['0x10000', '0x10038', ''], 1, 0, '−56']].map(([x, titel, l, adr, van, naar, t]) => { let y = 26; const Y = [], s = l.map(([n, h, k], i) => { Y.push(y); const r = doos(x, y, 100, h, n, k, '', 'c as') + (adr[i] ? label(x - 4, y + 8, adr[i], 'c as rechts') : ''); y += h; return r; }).join(''); const p = Y[van] + 14, q = Y[naar] + 8; return label(x + 50, 10, titel, 'vet') + s + pijl([[x + 102, p], [x + 116, p], [x + 116, q], [x + 102, q]], 'r') + label(x + 120, (p + q) / 2, t, 'links as r'); }).join(''));
/* Twee programma's in het geheugen, met static en met dynamic linking */
const linkfiguur = () => tekening(420, 178, 'Bij static linking heeft elk van de twee programma’s een eigen kopie van libc. Bij dynamic linking delen ze één kopie.',
  label(100, 10, 'static', 'vet') + [['programma 1', 4], ['programma 2', 104]].map(([t, x]) => doos(x, 24, 92, 40, t, 'blauw', '', 'as') + doos(x, 64, 92, 60, 'libc', 'groen', '', 'c')).join('') + label(100, 142, 'twee kopieën', 'as grijs')
  + label(316, 10, 'dynamic', 'vet') + [['programma 1', 220], ['programma 2', 320]].map(([t, x]) => doos(x, 24, 92, 40, t, 'blauw', '', 'as') + pijl([[x + 46, 66], [x + (x < 300 ? 72 : 20), 92]])).join('') + doos(262, 94, 108, 60, 'libc.so', 'groen', '', 'c') + label(316, 168, 'één kopie', 'as grijs'));
