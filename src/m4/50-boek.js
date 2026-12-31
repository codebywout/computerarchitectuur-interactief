/* Module 4 · aanvullingen uit het boek */
/* Kleine register file met vier registers: schrijven in register s, lezen uit register l */
const filefiguur = (s, l) => circuit(420, 226, `Vier registers. De decoder kiest register ${s} om te schrijven, de mux kiest register ${l} om te lezen.`, `<rect class="vol" x="30" y="6" width="64" height="176" rx="3"/>` + label(62, 94, 'decoder', 'as') + draad('M112 211V37', 1) + [0, 1, 2, 3].map(i => { const y = 28 + i * 44, w = +(i === s);
  return draad(`M94 ${y - 9}H128`, w) + draad(`M112 ${y + 9}H128`, 1) + knoop([112, y + 9]) + poort('AND', 128, y, w) + `<rect class="${w ? 'blauw' : 'vol'}" x="180" y="${y - 16}" width="92" height="32" rx="3"/>` + label(226, y, `register ${i}`, 'as') + draad(`M272 ${y}H318`, i === l); }).join('')
  + mux(318, 6, 176) + draad('M344 94H366', 1) + label(370, 94, 'waarde', 'links as') + draad('M62 194V182M331 194V176') + label(62, 206, 'schrijf in', 'as') + label(62, 220, `${s} = ${bin(s, 2)}`, 'as c') + label(118, 212, 'RegWrite = 1', 'links as') + label(331, 206, 'lees uit', 'as') + label(331, 220, `${l} = ${bin(l, 2)}`, 'as c'));

deel(4, 'delen', 'Delen in stappen', {
  lead: 'Vermenigvuldigen doe je door te schuiven en op te tellen. Delen werkt bijna op dezelfde manier, maar dan met aftrekken.',
  bron: 'Aanvulling uit het boek §3.3 en §3.4',
  nietles: 'Dit onderdeel staat enkel in het boek. De zuinigere vermenigvuldiger maak je wel in het <a href="#m4-huiswerk">huiswerk</a>.',
  bouw(root) {
    const A = 7, B = 2, N = 4, R = []; let d = B << N, r = A, q = 0;
    const Z = []; { let p = 5; const h = x => `<code>${bin(x, 8).replace(/(....)/, '$1 ')}</code>`; Z.push(['begin', '', '', h(p)]); for (let i = 1; i <= 4; i++) { const t = p & 1; if (t) p += 6 << 4; const s = p; p >>= 1; Z.push([i, t, h(s), h(p)]); } }
    for (let i = 1; i <= N + 1; i++) { const v = r - d; R.push([i, d, `${r} − ${d} = ${komma(v)}`, v < 0 ? 0 : 1]); if (v >= 0) r = v; R.at(-1).push(r); q = q << 1 | (v >= 0); d >>= 1; }
    tekst(root, `<p>Je kent het van de staartdeling. Je kijkt telkens of de deler erin past, en als dat zo is, trek je hem af. Het getal dat je deelt heet het <b>dividend</b>, de deler de <b>divisor</b>. Je krijgt een <b>quotient</b> en een rest, de <b>remainder</b>.</p>
      <p class="formule">dividend = quotient × divisor + remainder</p>
      <p>Op papier gaat 7 gedeeld door 2 binair zo. Per kolom past de divisor er één keer in of niet, dus elk cijfer van het quotient is 0 of 1.</p>
      ${code('      0 1 1   // quotient: 3\n    -------\n10 /  1 1 1   // dividend: 7\n    - 1 0     // 10 past in 11\n      ---\n        1 1   // 1 over, volgende 1\n      - 1 0   // 10 past opnieuw\n        ---\n          1   // remainder: 1')}
      <p>Een circuit ziet niet in één oogopslag of de divisor past. Het probeert gewoon. Het trekt hem af, en kijkt of het resultaat negatief is. Zo ja, dan paste hij niet, en telt het hem er weer bij op. De volgende bit van het quotient is dan 0. Anders is die bit 1. Daarna schuift de divisor een plaats naar rechts.</p>
      <p>We delen ${A} door ${B} met getallen van 4 bits. De divisor begint 4 plaatsen naar links, dus als ${B} × 16 = ${B << N}. De remainder begint als ${A}.</p>
      ${tabel(['Ronde', 'Divisor', 'Probeer', 'Bit', 'Rest'], R)}
      <p>In de eerste drie rondes past de divisor niet. In ronde 4 is hij 4, en blijft er 3 over. In ronde 5 is hij 2, en blijft er 1 over. De bits onder elkaar geven ${bin(q, 5)}, dus ${A} gedeeld door ${B} is ${q}, met rest ${r}. Bij n bits zijn er n + 1 rondes, één meer dan bij vermenigvuldigen.</p>
      <h2>Met een minteken</h2>
      <p>Bij negatieve getallen deel je eerst zonder teken. Daarna zet je de tekens goed. Het quotient is negatief als dividend en divisor een verschillend teken hebben. De rest krijgt het teken van het dividend.</p>
      ${tabel(['Deling', 'Quotient', 'Rest'], [[7, 2], [-7, 2], [7, -2], [-7, -2]].map(([x, y]) => [`${komma(x)} / ${komma(y)}`, komma(Math.trunc(x / y)), komma(x % y)]))}
      <p>Dat verschilt van Python, waar <code>-7 // 2</code> gelijk is aan −4 en <code>-7 % 2</code> aan 1.</p>
      <h2>De instructies van RISC-V</h2>
      ${tabel(['Instructie', 'Geeft'], [['<code>mul</code>', 'de onderste helft van het product'], ['<code>mulh</code>', 'de bovenste helft, twee signed getallen'], ['<code>mulhu</code>', 'de bovenste helft, twee unsigned getallen'], ['<code>mulhsu</code>', 'de bovenste helft, één signed en één unsigned'], ['<code>div</code>, <code>divu</code>', 'het quotient, signed of unsigned'], ['<code>rem</code>, <code>remu</code>', 'de rest, signed of unsigned']])}
      <p>Het product van twee registers is dubbel zo breed als een register, en daarom zijn er twee instructies voor nodig. Met de bovenste helft zie je ook of het product in één register past. Bij een deling door 0 geeft RISC-V geen fout. Het programma moet dat zelf nakijken.</p>
      <h2>Zuiniger en sneller</h2>
      <p>De <a href="#m4-vermenigvuldiger">vermenigvuldiger</a> kan met minder hardware. In plaats van de multiplicand naar links schuif je het product naar rechts. De multiplicand blijft dan staan, en je telt hem altijd bij de linkse helft van het product op. Daarvoor volstaat een opteller van 32 bits in plaats van 64.</p>
      <p>De rechtse helft van het productregister is in het begin nog leeg, en daar zet je de multiplier. Bij elke ronde schuift er rechts een gebruikte bit van de multiplier uit, en komt er links een plaats vrij voor het product. Een apart register voor de multiplier is niet meer nodig.</p>
      <p>Hier is opnieuw 6 × 5, met getallen van 4 bits. Links begint het product op 0000 en rechts staat de multiplier 0101. Is de rechtse bit 1, dan komt de multiplicand 0110 bij de linkse helft. Daarna schuift alles een plaats naar rechts.</p>
      ${tabel(['Ronde', 'Bit', 'Na optellen', 'Na schuiven'], Z, { cls: 'smal' })}
      <p>In ronde 1 is de rechtse bit 1, en wordt de linkse helft 0110. In ronde 2 is hij 0, en wordt er enkel geschoven. In ronde 3 is hij weer 1, en geeft 0001 + 0110 links 0111. Na vier rondes is de multiplier volledig weggeschoven. Er staat dan 00011110, of 30.</p>
      <p>Een optelling van 32 bits kan een carry geven, en ook die moet mee naar rechts schuiven. Het productregister krijgt daarom één bit extra, en telt er dus 65. Met bijna dezelfde hardware kan je ook delen.</p>
      <p>Het kan ook sneller, met meer hardware. Je maakt alle 32 tussenproducten tegelijk, en telt ze twee per twee op. Dat is dezelfde boom als bij de population count. Er staan dan maar log₂(32) = 5 optellers na elkaar.</p>
      <p>Bij delen lukt dat niet. Je weet pas of je mag aftrekken als de vorige ronde klaar is. Snelle delers voorspellen daarom enkele bits van het quotient tegelijk, en verbeteren een foute gok in een latere stap.</p>`);
    kern(root, ['Delen is proberen af te trekken. Wordt het negatief, dan herstel je en is de bit 0.', 'De rest krijgt het teken van het dividend.', 'Vermenigvuldigen kan met een boom van optellers. Bij delen wacht elke stap op de vorige.']);
  },
});

deel(4, 'structuur', 'Vaste structuren en een volledige ALU', {
  lead: 'Voor elke truth table kan je een circuit bouwen, maar telkens een nieuw ontwerp maken is veel werk. Daarom bestaan er vaste structuren die je enkel nog moet invullen.',
  bron: 'Aanvulling uit het boek §A.3 en §A.5',
  nietles: 'Dit onderdeel staat enkel in het boek. Aftrekken en de test op nul maak je wel in het <a href="#m4-huiswerk">huiswerk</a>.',
  bouw(root) {
    const a = 7, b = 6;
    tekst(root, `<p>De formule met mintermen heeft altijd dezelfde vorm, met een aantal AND-termen, verbonden met OR. Dat heet een <b>sum of products</b>. Er zijn dus maar twee lagen poorten nodig, buiten het omkeren van de ingangen. Zoiets kan je als een vast rooster op een chip zetten.</p>
      <p>Een <b>PLA</b> (programmable logic array) is zo’n rooster. De eerste laag maakt de termen, de tweede combineert ze per uitgang. Enkel rijen met een 1 kosten iets, en een term die twee uitgangen nodig hebben, maak je maar één keer.</p>
      <p>Neem opnieuw het lampje uit <a href="#m4-combinational">Van truth table naar circuit</a>, met Y = A&nbsp;·&nbsp;B + A&nbsp;·&nbsp;C. We voegen een tweede uitgang toe, Z = A&nbsp;·&nbsp;C + B&nbsp;·&nbsp;C. Elke stip in de figuur is een aansluiting.</p>
      ${plafiguur(['A', 'B', 'C'], [['A · B', [0, 1], [0]], ['A · C', [0, 2], [0, 1]], ['B · C', [1, 2], [1]]], ['Y', 'Z'])}
      <p>Lees de middelste rij. Links zijn A en C aangesloten, dus is dat de term A&nbsp;·&nbsp;C. Rechts gaat hij naar Y en ook naar Z. In de twee formules staan samen vier termen, maar drie rijen volstaan.</p>
      <p>Een <b>ROM</b> (read-only memory) pakt het anders aan. Ze bewaart gewoon de hele truth table. De ingangen vormen het adres, en op dat adres staan de uitgangen. Met 10 ingangen en 4 uitgangen zijn dat 2¹⁰ × 4 = ${duizend(`${2 ** 10 * 4}`)} bits. Elke ingang erbij verdubbelt dat. Voor Y en Z van daarnet zijn het 2³ × 2 = 16 bits. Op adres 101 staan bijvoorbeeld een 1 voor Y en een 1 voor Z. Een ROM is dus vaak groter, maar bij een andere functie verander je enkel de inhoud.</p>
      <h2>Als het niet uitmaakt</h2>
      <p>Soms maakt een waarde in de truth table niet uit. Je schrijft dan een X, een <b>don’t care</b>. Bij een uitgang mag je dan zelf 0 of 1 kiezen. Bij een ingang betekent het dat de uitgang er niet van afhangt, en vervangt één rij er twee. Bij een mux met sel = 0 doet i1 er bijvoorbeeld niet toe.</p>
      ${waarheid(['sel', 'i1', 'i0', 'o'], [[0, 'X', 0, 0], [0, 'X', 1, 1], [1, 0, 'X', 0], [1, 1, 'X', 1]])}
      <p>Zo worden acht rijen er vier. De tool gebruikt die vrijheid om een kleiner circuit te vinden. Verwar deze X niet met de X in een simulatie, want die betekent ‘onbekend’.</p>
      <h2>De ALU afwerken</h2>
      <p>Onze ALU kende AND, OR en optellen. Voor aftrekken komt er één stuursignaal bij, <b>Bnegate</b>. Is het 1, dan worden alle bits van b omgekeerd en is de eerste CarryIn 1. Zo wordt ${a} − ${b} in 4 bits:</p>
      <p class="formule">${bin(a, 4)} + ${bin(~b & 15, 4)} + 1 = ${bin(a + (~b & 15) + 1, 5)}</p>
      <p>De bits van ${b} zijn ${bin(b, 4)}, en omgekeerd is dat ${bin(~b & 15, 4)}. De vijfde bit van de som valt weg, en er blijft ${bin(a - b, 4)} over, dus ${a - b}. De figuur toont wat er bij bit 0 van die aftrekking gebeurt. Daar is a gelijk aan ${a & 1} en b gelijk aan ${b & 1}. Voor a en voor b staat er nu een mux, die de bit zelf of het omgekeerde doorlaat.</p>
      ${alufiguur2(a & 1, b & 1, 1, 2, 0, 1)}
      <p>Bnegate is 1, dus gaat het omgekeerde van b naar de poorten. De adder telt 1 + 1 + 1 op. Dat geeft Result 1 en CarryOut 1, en die laatste gaat naar bit 1. Met diezelfde aftrekking kan je ook vergelijken:</p>
      <ul><li>Voor <code>beq</code> kijk je of a − b gelijk is aan 0. De ALU krijgt een uitgang <b>Zero</b>, een NOR van alle bits van het resultaat. Die is enkel 1 als alle bits 0 zijn.</li><li>De instructie <code>slt</code> (set less than) zet een register op 1 als a kleiner is dan b, en anders op 0. De ALU kijkt daarvoor naar de tekenbit van a − b. Is die 1, dan is het verschil negatief, en is a dus kleiner. Bij een overflow is de tekenbit fout, en is een correctie nodig.</li></ul>
      <p>Neem <code>slt</code> met a = 5 en b = 7. De ALU berekent ${bin(5, 4)} + ${bin(~7 & 15, 4)} + 1 = ${bin(5 + (~7 & 15) + 1, 4)}. De tekenbit is 1, dus komt er 1 in het register. Met a = −7 en b = 2 loopt het in 4 bits fout. Het verschil −9 past er niet in en wordt ${bin(-9 & 15, 4)}. De tekenbit is dan 0, hoewel −7 kleiner is dan 2.</p>
      <p>Het laatste signaal, <b>Ainvert</b>, keert a om. Samen met Bnegate krijg je NOR, want a′&nbsp;·&nbsp;b′ is (a + b)′. Dat is weer De Morgan. De vier stuurbits samen vormen de ALU control.</p>
      ${tabel(['Code', 'Ainvert', 'Bnegate', 'Operation', 'Doet'], [['0000', 0, 0, '00', 'AND'], ['0001', 0, 0, '01', 'OR'], ['0010', 0, 0, '10', 'optellen'], ['0110', 0, 1, '10', 'aftrekken'], ['0111', 0, 1, '11', 'slt'], ['1100', 1, 1, '00', 'NOR']], { cls: 'smal' })}
      <p>De eerste vier codes staan in een tabel van het boek, en kom je in module 5 weer tegen. De laatste twee volgen uit de opbouw van de ALU. Bij <code>slt</code> is Operation 11, en dat kiest een vierde ingang van de mux, waar het antwoord van de vergelijking binnenkomt. Die ingang staat niet in onze figuur.</p>
      <p>Eén zwakte blijft. De carry moet van bit 0 door alle 32 adders tot bij bit 31. Dat heet <b>ripple carry</b>, en het maakt dit het traagste pad van de ALU. Snellere optellers berekenen de carries vooraf.</p>`);
    kern(root, ['Een <b>PLA</b> maakt enkel de termen die nodig zijn, een <b>ROM</b> bewaart alle rijen.', 'Een <b>don’t care</b> geeft de tool vrijheid om het circuit kleiner te maken.', 'Met <b>Bnegate</b> trekt de ALU af. <b>Zero</b> zegt of het resultaat 0 is.']);
  },
});

deel(4, 'timing', 'Setup time en de register file', {
  lead: 'Een flip-flop neemt zijn ingang over op de klokflank. Verandert die ingang net op dat moment, dan kan het misgaan.',
  bron: 'Aanvulling uit het boek §A.7 en §A.8',
  nietles: 'Dit onderdeel staat enkel in het boek.',
  bouw(root) {
    tekst(root, `<p>Bij zo’n verandering vlak op de flank ligt niet vast of hij de oude of de nieuwe waarde bewaart. Hij kan zelfs even tussen 0 en 1 blijven hangen, en dat heet metastable. De ingang moet daarom al even stilstaan voor de flank. Die tijd heet de <b>setup time</b>. Ook net na de flank moet hij nog even stil blijven. Dat is de <b>hold time</b>, die meestal 0 of heel klein is.</p>
      ${setupfiguur()}
      <p>In het gele en het groene stuk mag <code>d</code> niet veranderen. Hier wisselt hij ruim ervoor en ruim erna, dus neemt de flip-flop zeker een 0 over.</p>
      <p>De klokcyclus moet dus iets langer zijn dan het traagste pad. Stel dat dat pad 900 ps duurt, en de setup time 100 ps is. Een picoseconde (ps) is een duizendste van een nanoseconde. Een cyclus duurt dan minstens 900 + 100 = 1000 ps, of 1 ns. De klok tikt hoogstens een miljard keer per seconde, en dat is 1 GHz.</p>
      <h2>Alles samen: de register file</h2>
      <p>Met de onderdelen van deze module bouw je de registers van een processor. Bij RISC-V moet je per cyclus twee registers kunnen lezen en één schrijven. In de figuur staan er maar vier registers en één uitgang. We schrijven in register 2 en lezen register 1.</p>
      ${filefiguur(2, 1)}
      <p>Links staat het schrijven. De decoder krijgt het nummer 2 en zet enkel die draad op 1. De AND-poorten laten dat door als <code>RegWrite</code> 1 is. Zo krijgt één register het signaal om iets nieuws over te nemen. De nieuwe waarde zelf ligt bij alle registers klaar, maar de andere negeren ze. Bij een instructie die geen register schrijft, is RegWrite 0, en verandert er niets.</p>
      <p>Rechts staat het lezen. Een mux krijgt het nummer 1 en laat de inhoud van dat register door. Dat gaat zonder klok. Zo’n uitgang heet een <b>read port</b>. De echte register file heeft er twee, en dus twee muxen die elk uit 32 registers kiezen.</p>
      <h2>Lezen en schrijven tegelijk</h2>
      <p>Lees je een register in dezelfde cyclus waarin je het schrijft, dan krijg je de oude waarde. De nieuwe staat er pas na de flank. Voor een instructie zoals <code>addi t0, t0, 1</code> is dat net wat je wil. De ALU rekent de hele cyclus met de oude t0, en op het einde komt de nieuwe erin. In <a href="#m5-diagrammen">module 5</a> maken we voor de pipeline een andere afspraak.</p>
      <p>Registers, een ALU, muxen en een klok, meer heb je niet nodig om een processor te bouwen.</p>`);
    kern(root, ['De ingang van een flip-flop moet stilstaan tijdens de <b>setup time</b> en de <b>hold time</b>.', 'Een cyclus duurt minstens het traagste pad plus de setup time.', 'In een <b>register file</b> kiest een decoder waar je schrijft, en een mux wat je leest.']);
  },
});
