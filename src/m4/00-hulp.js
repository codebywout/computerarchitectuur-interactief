/* Module 4 · vaste figuren van schakelingen. Een dikke blauwe draad is 1, een grijze is 0. */
const circuit = (b, h, aria, inhoud) => tekening(b, h, aria, inhoud).replace('beeld teken', 'beeld teken circuit');
const knoop = (...p) => p.map(([x, y]) => `<circle class="knoopje" cx="${x}" cy="${y}" r="3.5"/>`).join('');
/* Mux als trapezium van 26 breed; de uitgang zit rechts in het midden, de stuuringang onderaan op x + 13 */
const mux = (x, y, h) => `<path class="vol" d="M${x} ${y}l26 14v${h - 28}l-26 14z"/>`;
/* Flip-flop: d links en q rechts op y + 18, de klok (driehoekje) links op y + 52 */
const flipflop = (x, y, d = 'd', q = 'q') => `<rect class="blauw" x="${x}" y="${y}" width="60" height="66" rx="3"/>${label(x + 8, y + 18, d, 'links c')}${label(x + 52, y + 18, q, 'rechts c')}<path d="M${x} ${y + 45}l11 7l-11 7"/>`;
const waarheid = (kop, rijen, merk = () => false) => tabel(kop, rijen, { cls: 'waarheid', rij: i => merk(i) ? 'hier' : '' });
const bin = (v, n) => (v < 0 ? v + 2 ** n : v).toString(2).padStart(n, '0').slice(-n);
/* Alle rijen van een truth table met n ingangen */
const rijen = n => Array.from({ length: 2 ** n }, (_, i) => [...bin(i, n)].map(Number));

/* De NOT-poort met zijn twee transistoren, voor A = 0 en A = 1 */
const notfiguur = () => circuit(420, 208, 'Is A 0, dan is de pMOS gesloten en hangt Y aan de hoge spanning. Is A 1, dan is de nMOS gesloten en hangt Y aan de lage spanning.', [0, 1].map(A => {
  const x = 110 + A * 210, y = 1 - A, S = (t, dicht, aan) => draad(dicht ? `M${x} ${t}V${t + 40}` : `M${x} ${t + 40}L${x + 20} ${t + 8}`, aan);
  return label(x, 10, 'hoog (1)', 'as') + draad(`M${x} 20V44`, 1) + S(44, !A, y) + draad(`M${x} 84V124M${x} 104H${x + 36}`, y) + S(124, A, 0) + draad(`M${x} 164V186`, 0) + label(x, 198, 'laag (0)', 'as')
    + [44, 84, 124, 164].map(t => knoop([x, t])).join('') + label(x - 12, 56, 'pMOS', 'rechts as') + label(x - 12, 72, A ? 'open' : 'gesloten', 'rechts as') + label(x - 12, 136, 'nMOS', 'rechts as') + label(x - 12, 152, A ? 'gesloten' : 'open', 'rechts as')
    + label(x - 100, 104, `A = ${A}`, 'links c vet') + label(x + 42, 104, `Y = ${y}`, 'links c vet');
}).join(''));
/* De NAND-poort met vier transistoren, voor A = 1 en B = 0 */
const nandtransistoren = () => { const S = (x, t, dicht, aan) => draad(dicht ? `M${x} ${t}V${t + 40}` : `M${x} ${t + 40}L${x + 20} ${t + 8}`, aan) + knoop([x, t], [x, t + 40]), T = (x, y, n, o, k) => label(x, y, n, `${k} as`) + label(x, y + 16, o, `${k} as`);
  return circuit(420, 256, 'NAND met A = 1 en B = 0. Bovenaan staan twee pMOS naast elkaar. Die van B is gesloten en verbindt Y met de hoge spanning. Onderaan staan twee nMOS na elkaar. Die van B is open, dus is er geen weg naar de lage spanning.',
    label(220, 10, 'hoog (1)', 'as') + draad('M220 20V32M150 44V32H290V44', 1) + S(150, 44, 0, 0) + S(290, 44, 1, 1) + draad('M150 84V104H290V84M220 104V124M290 104H346', 1) + S(220, 124, 1, 1) + draad('M220 164V178', 1) + S(220, 178, 0, 0) + draad('M220 218V234', 0) + label(220, 246, 'laag (0)', 'as')
    + knoop([220, 104], [290, 104]) + T(138, 56, 'pMOS van A', 'open', 'rechts') + T(302, 56, 'pMOS van B', 'gesloten', 'links') + T(208, 136, 'nMOS van A', 'gesloten', 'rechts') + T(208, 190, 'nMOS van B', 'open', 'rechts') + label(4, 166, 'A = 1', 'links c vet') + label(4, 184, 'B = 0', 'links c vet') + label(352, 104, 'Y = 1', 'links c vet')); };
/* De zes poorten met hun symbool */
const poortfiguur = () => circuit(400, 150, 'De symbolen van AND, OR, XOR, NAND, NOR en NOT. NAND, NOR en NOT hebben een bolletje aan de uitgang.', ['AND', 'OR', 'XOR', 'NAND', 'NOR', 'NOT'].map((p, i) => {
  const x = 30 + i % 3 * 132, y = 24 + (i > 2) * 76, d = { OR: 5, NOR: 5, XOR: 5 }[p] || 0;
  return (p === 'NOT' ? draad(`M${x} ${y}H${x + 24}`) : draad(`M${x} ${y - 9}H${x + 24 + d - (p === 'XOR') * 10}M${x} ${y + 9}H${x + 24 + d - (p === 'XOR') * 10}`)) + poort(p, x + 24, y) + label(x + 44, y + 34, p, 'vet');
}).join(''));
/* XOR uit vier NAND-poorten, met A = 1 en B = 0 */
function xorfiguur(A = 1, B = 0) {
  const n = POORT.NAND, w1 = n(A, B), w2 = n(A, w1), w3 = n(w1, B), Y = n(w2, w3);
  return circuit(420, 182, `Vier NAND-poorten met A = ${A} en B = ${B}. Dan is w1 = ${w1}, w2 = ${w2}, w3 = ${w3} en Y = ${Y}.`, draad('M48 35H214M74 35V81H96', A) + draad('M48 145H214M74 145V99H96', B) + draad('M148 90H176V53H214M176 90V127H214', w1) + draad('M266 44H290V81H318', w2) + draad('M266 136H290V99H318', w3)
    + knoop([74, 35], [74, 145], [176, 90]) + poort('NAND', 96, 90, w1) + poort('NAND', 214, 44, w2) + poort('NAND', 214, 136, w3) + poort('NAND', 318, 90, Y)
    + label(42, 35, `A = ${A}`, 'rechts c') + label(42, 145, `B = ${B}`, 'rechts c') + label(376, 90, `Y = ${Y}`, 'links c') + label(160, 77, 'w1', 'c as') + label(278, 31, 'w2', 'c as') + label(278, 151, 'w3', 'c as'));
}
/* Drie mintermen in een OR */
const mintermfiguur = m => circuit(360, 192, `Drie AND-poorten voor ${m.join(', ')}, verbonden met een OR`, m.map((t, i) => { const y = 36 + i * 60; return label(92, y, t, 'rechts c') + draad(`M100 ${y - 12}H124M100 ${y}H124M100 ${y + 12}H124`) + poort('AND', 124, y); }).join('')
  + draad('M176 36H218V87H249M176 96H249M176 156H218V105H249') + poort('OR', 246, 96) + label(306, 96, 'Y', 'links c'));
/* NOT, AND en OR met enkel NAND-poorten */
const nandfiguur = () => { const not = (n, y) => label(66, y, n, 'rechts c') + draad(`M74 ${y}H96M96 ${y - 9}V${y + 9}M96 ${y - 9}H116M96 ${y + 9}H116`) + knoop([96, y]) + poort('NAND', 116, y);
  return circuit(340, 244, 'NOT is één NAND met twee keer dezelfde ingang. AND is een NAND met een NOT erachter. OR is een NAND van A′ en B′.', label(4, 28, 'NOT', 'links vet') + not('A', 28) + label(176, 28, 'A′', 'links c')
    + label(4, 100, 'AND', 'links vet') + label(66, 91, 'A', 'rechts c') + label(66, 109, 'B', 'rechts c') + draad('M74 91H116M74 109H116') + poort('NAND', 116, 100) + draad('M168 100H190M190 91V109M190 91H210M190 109H210') + knoop([190, 100]) + poort('NAND', 210, 100) + label(270, 100, 'A · B', 'links c')
    + label(4, 192, 'OR', 'links vet') + not('A', 164) + not('B', 220) + draad('M168 164H188V183H210M168 220H188V201H210') + poort('NAND', 210, 192) + label(270, 192, 'A + B', 'links c')); };
/* Binnenkant van een mux: sel kiest welke AND open staat */
function muxfiguur(i0 = 1, i1 = 0, sel = 0) {
  const n = 1 - sel, a = i0 & n, b = i1 & sel, o = a | b;
  return circuit(400, 194, `Mux met i0 = ${i0}, i1 = ${i1} en sel = ${sel}. De bovenste AND laat i0 door, de onderste blijft 0. De uitgang o is ${o}.`, draad('M68 105H190', i1) + draad('M68 170H96M82 170V123H190', sel) + draad('M148 170H164V53H190', n) + draad('M68 35H190', i0) + draad('M242 44H262V70H285', a) + draad('M242 114H262V88H285', b)
    + knoop([82, 170]) + poort('NOT', 96, 170, n) + poort('AND', 190, 44, a) + poort('AND', 190, 114, b) + poort('OR', 280, 79, o) + label(62, 35, `i0 = ${i0}`, 'rechts c') + label(62, 105, `i1 = ${i1}`, 'rechts c') + label(62, 170, `sel = ${sel}`, 'rechts c') + label(338, 79, `o = ${o}`, 'links c'));
}
/* Decoder met drie ingangen */
const decoderfiguur = v => circuit(340, 236, `Decoder met ingang ${bin(v, 3)}. Enkel uitgang o${v} is 1.`, `<rect class="vol" x="104" y="4" width="96" height="228" rx="3"/>` + label(152, 118, 'decoder')
  + [2, 1, 0].map((k, i) => { const b = v >> k & 1, y = 68 + i * 50; return draad(`M70 ${y}H104`, b) + label(64, y, `i${k} = ${b}`, 'rechts c'); }).join('') + Array.from({ length: 8 }, (_, i) => { const y = 20 + i * 28, b = +(i === v); return draad(`M200 ${y}H240`, b) + label(248, y, `o${i} = ${b}`, `links c ${b ? 'naam' : ''}`); }).join(''));
/* Optellen van twee getallen van vier bits, kolom per kolom */
/* c0 is de eerste CarryIn; acc komt achter de naam van b, bijvoorbeeld als b omgekeerd is */
function optelfiguur(a, b, c0 = 0, acc = '') {
  let c = c0, s = '', som = 0;
  for (let i = 0; i < 4; i++) { const x = 330 - i * 92, p = a >> i & 1, q = b >> i & 1, r = p ^ q ^ c, u = p & q | p & c | q & c; som |= r << i;
    if (!i) s += pijl([[418, 82], [394, 82]], c0 ? 'b' : '') + label(408, 68, c0, c0 ? 'c b' : 'c');
    s += doos(x, 58, 62, 46, '+', 'blauw') + label(x + 16, 10, `a${i}`, 'as c') + label(x + 46, 10, `b${i}${acc}`, 'as c') + label(x + 16, 28, p, 'c') + label(x + 46, 28, q, 'c') + pijl([[x + 16, 38], [x + 16, 57]]) + pijl([[x + 46, 38], [x + 46, 57]]) + pijl([[x + 31, 105], [x + 31, 126]]) + label(x + 31, 138, r, 'c vet') + label(x + 31, 156, `s${i}`, 'as c') + pijl([[x - 1, 82], [x - 28, 82]], u ? 'b' : '') + label(x - 14, 68, u, u ? 'c b' : 'c'); c = u; }
  return tekening(420, 166, `${bin(a, 4)} + ${bin(b, 4)}${c0 ? ' + 1' : ''} in vier kolommen. De som is ${bin(som, 4)}, of ${som}.`, s);
}
/* ALU van 1 bit: alles wordt berekend, de mux kiest */
function alufiguur(a, b, c, op) {
  const R = [a & b, a | b, a ^ b ^ c], u = a & b | a & c | b & c;
  return circuit(420, 230, `ALU van 1 bit met a = ${a}, b = ${b} en CarryIn = ${c}. AND geeft ${R[0]}, OR geeft ${R[1]} en de som is ${R[2]}. Operation ${op} kiest ${R[op]}.`, draad('M58 27H150M84 27V144H150M84 83H155', a) + draad('M58 45H150M104 45V160H150M104 101H155', b) + draad('M72 176H150', c) + draad('M202 36H262', R[0]) + draad('M202 92H262', R[1]) + draad('M202 160H262', R[2]) + draad('M176 188V206', u) + draad('M288 98H326', R[op]) + draad('M275 173V194', 0)
    + knoop([84, 27], [84, 83], [104, 45], [104, 101]) + poort('AND', 150, 36, R[0]) + poort('OR', 150, 92, R[1]) + `<rect class="vol" x="150" y="132" width="52" height="56" rx="3"/>` + label(176, 160, '+') + mux(262, 16, 164) + label(273, 36, '0', 'as') + label(273, 92, '1', 'as') + label(273, 160, '2', 'as')
    + label(52, 27, `a = ${a}`, 'rechts c') + label(52, 45, `b = ${b}`, 'rechts c') + label(4, 176, `CarryIn = ${c}`, 'links as') + label(170, 218, `CarryOut = ${u}`, 'as') + label(294, 206, `Operation = ${op}`, 'as') + label(332, 98, `Result = ${R[op]}`, 'links as vet'));
}
/* ALU van 1 bit die a en b ook kan omkeren */
function alufiguur2(a, b, c, op, ai, bn) {
  const p = a ^ ai, q = b ^ bn, R = [p & q, p | q, p ^ q ^ c], u = p & q | p & c | q & c;
  const keer = (y, n, v, k, s, uit) => label(4, y, `${n} = ${v}`, 'links c') + draad(`M46 ${y}H112M56 ${y}V${y + 30}H62`, v) + knoop([56, y]) + poort('NOT', 60, y + 30, 1 - v) + mux(112, y - 14, 58) + label(121, y, '0', 'as') + label(121, y + 30, '1', 'as') + draad(`M125 ${y + 37}V${y + 48}`, k) + label(125, y + 58, `${s} = ${k}`, 'as');
  return circuit(430, 240, `ALU van 1 bit met a = ${a}, b = ${b}, Ainvert = ${ai}, Bnegate = ${bn} en CarryIn = ${c}. De som is ${R[2]} en CarryOut is ${u}.`, keer(40, 'a', a, ai, 'Ainvert') + keer(140, 'b', b, bn, 'Bnegate') + draad('M138 55H172M216 27H172V144H216M172 83H221', p) + draad('M138 155H190M216 45H190V160H216M190 101H221', q)
    + draad('M226 188V206', c) + draad('M256 188V220', u) + draad('M268 36H312', R[0]) + draad('M268 92H312', R[1]) + draad('M268 160H312', R[2]) + draad('M325 173V192', 0) + draad('M338 98H352', R[op]) + knoop([172, 55], [172, 83], [190, 101], [190, 155]) + poort('AND', 216, 36, R[0]) + poort('OR', 216, 92, R[1]) + `<rect class="vol" x="216" y="132" width="52" height="56" rx="3"/>` + label(242, 160, '+') + mux(312, 16, 164)
    + label(323, 36, '0', 'as') + label(323, 92, '1', 'as') + label(323, 160, '2', 'as') + label(232, 216, `CarryIn = ${c}`, 'rechts as') + label(246, 232, `CarryOut = ${u}`, 'links as') + label(336, 204, `Operation = ${op}`, 'links as') + label(356, 98, `Result = ${R[op]}`, 'links as vet'));
}
/* Een PLA: links de termen, rechts de uitgangen. Een stip is een aansluiting. termen: [[naam, ingangen, uitgangen]] */
const plafiguur = (IN, termen, UIT) => { const X = i => 40 + i * 40, U = i => 300 + i * 60, Y = i => 46 + i * 40, onder = Y(termen.length - 1) + 24;
  return tekening(420, onder + 56, `Rooster met de termen ${termen.map(t => t[0]).join(', ')}. ${UIT.map((n, i) => `${n} is ${termen.filter(t => t[2].includes(i)).map(t => t[0]).join(' of ')}`).join('. ')}.`, IN.map((n, i) => label(X(i), 10, n, 'c') + `<path d="M${X(i)} 20V${onder}"/>`).join('') + UIT.map((n, i) => `<path d="M${U(i)} 28V${onder}"/>` + doos(U(i) - 22, onder, 44, 24, 'OR', 'groen') + pijl([[U(i), onder + 25], [U(i), onder + 40]]) + label(U(i), onder + 49, n, 'c')).join('')
    + termen.map(([n, p, q], i) => `<path d="M24 ${Y(i)}H150M250 ${Y(i)}H${U(UIT.length - 1) + 20}"/>` + doos(150, Y(i) - 14, 100, 28, n, 'blauw', '', 'c') + [...p.map(X), ...q.map(U)].map(x => `<circle class="stipje" cx="${x}" cy="${Y(i)}" r="4.5"/>`).join('')).join('') + label(80, onder + 12, 'ingangen', 'as') + label(200, onder + 12, 'AND-termen', 'as')); };
/* Rond de flank moet d stilstaan */
const setupfiguur = () => tekening(420, 150, 'De ingang d verandert ruim voor de flank en pas een tijd erna. Tijdens de setup time voor de flank en de hold time erna staat d stil.', doos(150, 66, 80, 56, '', 'geel') + doos(230, 66, 36, 56, '', 'groen') + `<path class="stip" d="M230 16V126"/>` + label(230, 8, 'flank', 'as')
  + label(50, 38, 'clk', 'rechts c') + `<path class="b" d="M60 50H230V26H350V50H410"/>` + label(50, 94, 'd', 'rechts c') + `<path class="b" d="M60 82H104L112 108H308L316 82H410"/>` + label(190, 138, 'setup time', 'as') + label(232, 138, 'hold time', 'links as') + label(108, 138, 'd wisselt', 'as') + label(330, 138, 'd wisselt', 'as'));
/* Het symbool van de volledige ALU */
const alusymbool = () => tekening(400, 158, 'Symbool van de ALU: ingangen A en B van 32 bits, stuursignaal ALUControl van 2 bits en uitgang Result van 32 bits', `<path class="vol" d="M150 6L236 36V96L150 126V80L166 66L150 52Z"/>` + label(204, 66, 'ALU', 'vet')
  + [[90, 28, 150, 'A'], [90, 104, 150, 'B'], [236, 66, 296, '']].map(([x, y, z, n]) => `<path d="M${x} ${y}H${z}M${x + 26} ${y + 6}l8 -12"/>` + label(x + 30, y - 14, '32', 'as') + (n ? label(x - 8, y, n, 'rechts c') : '')).join('') + label(302, 66, 'Result', 'links c') + `<path d="M196 142V110M190 130l12 -7"/>` + label(212, 128, '2', 'as') + label(196, 150, 'ALUControl', 'c as'));
/* Een mux met vier ingangen uit drie kleine */
const mux4figuur = () => circuit(400, 200, 'Mux m0 kiest tussen i0 en i1, mux m1 tussen i2 en i3, allebei met s0. Mux m2 kiest met s1 tussen hun uitgangen w0 en w1.', [['m0', 0, 'i0', 'i1'], ['m1', 90, 'i2', 'i3']].map(([n, y, p, q]) => draad(`M60 ${y + 22}H100M60 ${y + 58}H100M113 ${y + 73}V${y + 82}`) + mux(100, y + 4, 76) + label(54, y + 22, p, 'rechts c') + label(54, y + 58, q, 'rechts c') + label(136, y + 16, n, 'links c vet') + label(119, y + 84, 's0', 'links c as')).join('')
  + draad('M126 42H190V70H240M126 132H190V106H240M266 88H310M253 119V134') + mux(240, 50, 76) + label(214, 58, 'w0', 'c as') + label(214, 120, 'w1', 'c as') + label(276, 60, 'm2', 'links c vet') + label(259, 140, 's1', 'links c as') + label(316, 88, 'o', 'links c'));
/* {d[3:0], d[7:4]}: enkel draden */
const wisselfiguur = d => { const w = [...d.slice(4), ...d.slice(0, 4)]; return tekening(400, 142, `De twee helften van ${d} wisselen van plaats: ${w.join('')}`, [...d].map((b, i) => { const x = 24 + i * 44, z = 24 + (i + 4) % 8 * 44, k = i < 4 ? 'blauw' : 'groen'; return label(x + 20, 8, 7 - i, 'as c') + doos(x, 20, 40, 30, b, k, '', 'c') + pijl([[x + 20, 52], [z + 20, 106]], i < 4 ? 'b' : 'g') + doos(z, 108, 40, 30, b, k, '', 'c'); }).join('')); };
/* Acht bits tellen: na elkaar of als een boom */
const telfiguur = () => { const P = (x, y, k) => doos(x, y, 28, 26, '+', k); let s = label(4, 10, 'Met een lus: 7 optellingen na elkaar', 'links vet');
  for (let i = 0; i < 7; i++) { const x = 44 + i * 50; s += P(x, 54, 'blauw') + label(x + 14, 30, `x${i + 1}`, 'c as') + pijl([[x + 14, 38], [x + 14, 53]]) + pijl([[i ? x - 22 : x - 20, 67], [x - 1, 67]]); }
  s += label(12, 67, 'x0', 'c as') + pijl([[372, 67], [392, 67]]) + label(4, 108, 'Als een boom: 3 optellingen na elkaar', 'links vet');
  for (let i = 0; i < 4; i++) { const y = 128 + i * 38; s += P(84, y, 'groen') + label(42, y + 5, `x${2 * i}`, 'c as') + label(42, y + 21, `x${2 * i + 1}`, 'c as') + pijl([[54, y + 5], [83, y + 8]]) + pijl([[54, y + 21], [83, y + 18]]) + pijl([[113, y + 13], [189, y + (i % 2 ? -1 : 28)]]) + label(134, y + (i % 2 ? 20 : 6), `p${i}`, 'c as'); }
  for (let i = 0; i < 2; i++) { const y = 147 + i * 76; s += P(190, y, 'groen') + pijl([[219, y + 13], [295, i ? 206 : 193]]) + label(246, y + (i ? 14 : 12), `q${i}`, 'c as'); }
  return tekening(400, 276, 'Met een lus staan er zeven optellers na elkaar. Als een boom staan er vier, dan twee, dan één.', s + P(296, 187, 'groen') + pijl([[325, 200], [360, 200]])); };

/* Flip-flop met een NOT van q terug naar d */
const wisselaar = () => circuit(310, 124, 'De uitgang q loopt via een NOT-poort terug naar de ingang d van dezelfde flip-flop', draad('M210 48H266M240 48V10H20V48H50') + draad('M102 48H150M118 82H150') + knoop([240, 48]) + poort('NOT', 50, 48) + flipflop(150, 30) + label(272, 48, 'q', 'links c') + label(112, 82, 'clk', 'rechts c'));
/* Algemene vorm van een synchronous circuit */
const kringfiguur = (reg, log, aria) => tekening(420, 130, aria, doos(10, 10, 160, 50, 'register', 'blauw', reg) + doos(240, 10, 170, 50, 'combinational logic', '', log) + pijl([[172, 35], [238, 35]]) + label(204, 23, 'nu', 'as') + pijl([[325, 62], [325, 96], [120, 96], [120, 62]]) + label(222, 110, 'straks', 'as') + pijl([[50, 108], [50, 62]]) + label(50, 118, 'clk', 'c as'));
/* S-R latch uit twee NOR-poorten */
function srfiguur(S, R, Q) {
  const N = 1 - Q; return circuit(370, 192, `S-R latch met S = ${S}, R = ${R}, Q = ${Q} en Q′ = ${N}`, draad('M58 41H174', R) + draad('M58 169H174', S) + draad('M222 50H300M262 50V88L140 122V151H174', Q) + draad('M222 160H300M242 160V122L140 88V59H174', N) + knoop([262, 50], [242, 160]) + poort('NOR', 170, 50, Q) + poort('NOR', 170, 160, N)
    + label(52, 41, `R = ${R}`, 'rechts c') + label(52, 169, `S = ${S}`, 'rechts c') + label(306, 50, `Q = ${Q}`, 'links c') + label(306, 160, `Q′ = ${N}`, 'links c'));
}
/* D latch: D en C maken samen S en R */
function dfiguur(D, C) {
  const r = C & (1 - D), s = C & D; return circuit(390, 160, `D latch met D = ${D} en C = ${C}. Dan is S = ${s} en R = ${r}.`, draad('M58 129H150M70 129V31H80', D) + draad('M132 31H150', 1 - D) + draad('M58 80H116M116 80V49H150M116 80V111H150', C) + draad('M202 40H240', r) + draad('M202 120H240', s) + draad('M324 40H346', D) + knoop([70, 129], [116, 80])
    + poort('NOT', 80, 31, 1 - D) + poort('AND', 150, 40, r) + poort('AND', 150, 120, s) + `<rect class="vol" x="240" y="16" width="84" height="128" rx="3"/>` + label(282, 80, 'S-R latch', 'as') + label(248, 40, 'R', 'links c') + label(248, 120, 'S', 'links c') + label(316, 40, 'Q', 'rechts c') + label(52, 129, `D = ${D}`, 'rechts c') + label(52, 80, `C = ${C}`, 'rechts c') + label(350, 40, D, 'links c'));
}
/* Twee latches na elkaar */
const paarfiguur = () => circuit(400, 156, 'Twee D latches na elkaar. De eerste krijgt de klok zelf, de tweede de omgekeerde klok.', draad('M40 40H100M186 40H246M332 40H360M40 130H143V92M143 130H180M232 130H289V92') + knoop([143, 130]) + poort('NOT', 180, 130) + [[100, 1], [246, 2]].map(([x, n]) => `<rect class="blauw" x="${x}" y="16" width="86" height="76" rx="3"/>` + label(x + 43, 58, `latch ${n}`) + label(x + 8, 40, 'D', 'links c as') + label(x + 78, 40, 'Q', 'rechts c as') + label(x + 43, 82, 'C', 'c as')).join('') + label(34, 40, 'D', 'rechts c') + label(34, 130, 'clk', 'rechts c') + label(366, 40, 'Q', 'links c'));
/* Flip-flop met enable en reset: twee muxen ervoor */
const enfiguur = () => circuit(390, 172, 'Een eerste mux kiest met en tussen de oude q en d. Een tweede mux kiest met rst tussen die waarde en 0. De uitkomst gaat naar de flip-flop.', draad('M296 96H356M326 96V10H40V56H76M46 94H76M102 75H156M146 117H156M182 96H236M89 103V124M169 124V144M214 130H236') + knoop([326, 96]) + mux(76, 40, 70) + mux(156, 61, 70) + flipflop(236, 78)
  + label(40, 94, 'd', 'rechts c') + label(140, 117, '0', 'rechts c') + label(89, 134, 'en', 'c') + label(169, 156, 'rst', 'c') + label(208, 130, 'clk', 'rechts c') + label(362, 96, 'q', 'links c') + [[84, 56, 0], [84, 94, 1], [164, 77, 0], [164, 116, 1]].map(([x, y, t]) => label(x, y, t, 'as')).join(''));
/* Teller: een register en +1 */
const tellerfiguur = () => tekening(380, 142, 'De waarde count uit het register gaat door een schakeling die er 1 bij telt, en komt bij de volgende flank terug in het register', doos(50, 56, 64, 42, '+ 1') + doos(170, 46, 104, 62, 'register', 'blauw', '4 bits') + pijl([[115, 77], [169, 77]]) + `<path d="M274 77H300"/>` + pijl([[300, 77], [326, 77]]) + label(332, 77, 'count', 'links c') + pijl([[300, 77], [300, 18], [22, 18], [22, 77], [49, 77]]) + pijl([[222, 132], [222, 109]]) + label(230, 130, 'clk', 'links c as'));
/* De vermenigvuldiger: datapath en control */
const maalfiguur = () => tekening(420, 212, 'Datapath van de vermenigvuldiger. De multiplicand gaat naar de opteller, die hem bij het product telt. Control leest de rechtse bit van de multiplier en stuurt de drie registers.', doos(10, 8, 200, 38, 'multiplicand', 'blauw') + doos(76, 84, 68, 36, '+') + doos(10, 158, 200, 40, 'product', 'blauw') + doos(280, 8, 136, 38, 'multiplier', 'blauw') + doos(286, 150, 124, 48, 'control', 'geel')
  + pijl([[110, 47], [110, 83]]) + pijl([[110, 121], [110, 157]]) + pijl([[211, 168], [234, 168], [234, 102], [145, 102]]) + pijl([[334, 47], [334, 149]], 'b') + label(329, 98, 'test', 'rechts as b') + pijl([[285, 188], [212, 188]], 'g') + label(250, 201, 'write', 'as g') + pijl([[300, 149], [300, 74], [244, 74], [244, 27], [211, 27]], 'g') + label(272, 64, 'shiftleft', 'as g') + pijl([[352, 149], [352, 47]], 'g') + label(358, 98, 'shiftright', 'links as g'));
