/* Plant instructies in een pipeline met vijf fasen en tekent het diagram.
   Een register wordt in de eerste helft van een cyclus geschreven en in de tweede helft gelezen. */
const Pijp = (() => {
  const FASEN = ['IF', 'ID', 'EX', 'MEM', 'WB'];
  const leest = i => ({ R: [i.rs1, i.rs2], I: [i.rs1], S: [i.rs1, i.rs2], B: [i.rs1, i.rs2] })[i.fmt] || [];
  const isLoad = i => i.fmt === 'I' && i.naam[0] === 'l', isBranch = i => i.fmt === 'B';
  /* Geeft per instructie { id, ex, … } en de reden van elke stall. forward: met of zonder forwarding unit.
     Een branch vergelijkt zijn registers in ID. */
  function plan(instr, forward) {
    const uit = [];
    instr.forEach((i, k) => {
      const v = uit[k - 1], IF = v ? v.start : 1, vroegstID = v ? v.EX : 2; let ID = vroegstID, door = null; const fw = [];
      for (const r of new Set(leest(i))) {
        if (!r) continue;
        const p = uit.findLastIndex(q => q.i.rd === r && !['S', 'B'].includes(q.i.fmt)); if (p < 0) continue;
        const b = uit[p], klaar = isLoad(b.i) ? b.MEM : b.EX;
        const nodig = !forward ? b.WB : isBranch(i) ? klaar + 1 : klaar; // ID mag ten vroegste in deze cyclus eindigen
        if (nodig > ID) { ID = nodig; door = { r, p, load: isLoad(b.i) }; }
      }
      const o = { i, IF, start: vroegstID, ID, EX: ID + 1, MEM: ID + 2, WB: ID + 3, stalls: ID - vroegstID, door, fw };
      if (forward && !isBranch(i)) for (const r of new Set(leest(i))) { if (!r) continue; const p = uit.findLastIndex(q => q.i.rd === r && !['S', 'B'].includes(q.i.fmt)); if (p < 0) continue; const b = uit[p]; if (o.EX === b.MEM && !isLoad(b.i)) fw.push({ r, p, van: 'EX/MEM' }); else if (o.EX === b.WB) fw.push({ r, p, van: 'MEM/WB' }); }
      uit.push(o);
    });
    return uit;
  }
  const cycli = pl => pl.length ? pl.at(-1).WB : 0;
  /* Tabel: rijen = instructies, kolommen = klokcycli. tot = laatste zichtbare cyclus */
  function tabelVan(pl, { tot = 99, markeer = true, minst = 0 } = {}) {
    const n = Math.max(cycli(pl), minst);
    return `<div class="schuif"><table class="pijp"><tr><th scope="col">Instructie</th>${Array.from({ length: n }, (_, c) => `<th scope="col" class="${c + 1 === tot ? 'nu' : ''}">${c + 1}</th>`).join('')}</tr>${pl.map((o, k) => {
      const volgendeID = o.ID, cel = c => {
        if (c > tot) return '<td></td>';
        const f = c === o.IF ? 'IF' : c > o.IF && c < o.start ? 'wachtIF' : c >= o.start && c < volgendeID ? 'stall' : c === o.ID ? 'ID' : c === o.EX ? 'EX' : c === o.MEM ? 'MEM' : c === o.WB ? 'WB' : '';
        if (!f) return '<td></td>';
        if (f === 'wachtIF') return '<td><span class="fase f-wacht">IF</span></td>';
        if (f === 'stall') return '<td><span class="fase f-stall" title="stall">ID</span></td>';
        return `<td><span class="fase f-${f} ${markeer && f === 'EX' && o.fw.length ? 'krijgt' : ''}">${f}</span></td>`;
      };
      return `<tr><th scope="row"><code>${o.i.tekst.replace(/\s+/g, ' ')}</code></th>${Array.from({ length: n }, (_, c) => cel(c + 1)).join('')}</tr>`;
    }).join('')}</table></div>`;
  }
  const naam = r => `x${r}`;
  const uitlegVan = pl => pl.flatMap((o, k) => [
    ...(o.stalls ? [`<b>${o.i.tekst}</b> wacht ${aantal(o.stalls, 'cyclus', 'cycli')} op <code>${naam(o.door.r)}</code> van <code>${pl[o.door.p].i.tekst}</code>${o.door.load ? ', want een load kent de waarde pas na MEM' : ''}.`] : []),
    ...o.fw.map(f => `<b>${o.i.tekst}</b> krijgt <code>${naam(f.r)}</code> via forwarding uit ${f.van}.`),
  ]);
  return { FASEN, plan, cycli, tabelVan, uitlegVan };
})();
