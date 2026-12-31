/* Module 2 · hulpjes voor getallen in bits */
const tweeB = (v, n) => BigInt.asUintN(n, BigInt(v)).toString(2).padStart(n, '0');
const signedVan = (v, n) => v >= 2 ** (n - 1) ? v - 2 ** n : v;
const hoog = t => `<sup>${t}</sup>`;
/* Bits in groepen van vier */
const perVier = b => b.replace(/(.{4})(?=.)/g, '$1 ');
/* Een matrix van twee rijen, en eronder dezelfde elementen na elkaar in het geheugen. hier: [rij, kolom] */
function matrixfiguur(M, [r, k]) {
  const n = M[0].length, G = 52, U = 48, X = j => 116 + j * G, S = i => 18 + i * U, kleur = (i, j) => i === r && j === k ? 'geel' : i ? 'groen' : 'blauw';
  return tekening(420, 206, `Matrix met rijen ${M.map(q => q.join(', ')).join(' en ')}. In het geheugen staat rij 1 vlak na rij 0. Element [${r}][${k}] staat ${4 * (r * n + k)} bytes na het begin.`, M[0].map((_, j) => label(X(j) + G / 2, 10, j, 'as')).join('') + label(104, 10, 'kolom', 'rechts as')
    + M.map((q, i) => label(104, 36 + i * 32, `rij ${i}`, 'rechts as') + q.map((v, j) => doos(X(j), 20 + i * 32, G, 32, v, kleur(i, j), '', 'c')).join('')).join('')
    + label(210, 108, 'in het geheugen', 'as') + M.flat().map((v, i) => label(S(i) + 2, 132, `+${4 * i}`, 'links as') + doos(S(i), 142, U, 32, v, kleur(Math.floor(i / n), i % n), '', 'c')).join('') + label(S(n / 2), 192, 'rij 0', 'as') + label(S(n * 1.5), 192, 'rij 1', 'as'));
}
const bits8 = v => `<code>${perVier(tweeB(v, 8))}</code>`;
