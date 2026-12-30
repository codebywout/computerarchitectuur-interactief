/* Module 2 · hulpjes voor getallen in bits */
const tweeB = (v, n) => BigInt.asUintN(n, BigInt(v)).toString(2).padStart(n, '0');
const signedVan = (v, n) => v >= 2 ** (n - 1) ? v - 2 ** n : v;
const hoog = t => `<sup>${t}</sup>`;
/* Bits in groepen van vier */
const perVier = b => b.replace(/(.{4})(?=.)/g, '$1 ');
const bits8 = v => `<code>${perVier(tweeB(v, 8))}</code>`;
