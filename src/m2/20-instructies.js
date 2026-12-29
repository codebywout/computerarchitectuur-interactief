/* Module 2 · registers en rekeninstructies */
/* De 32 registers met hun ABI-naam, gekleurd per rol */
function registerkaart() {
  const namen = 'zero ra sp gp tp t0 t1 t2 s0 s1 a0 a1 a2 a3 a4 a5 a6 a7 s2 s3 s4 s5 s6 s7 s8 s9 s10 s11 t3 t4 t5 t6'.split(' ');
  const rol = n => /^a\d/.test(n) ? 'a' : /^t\d/.test(n) ? 't' : /^s\d/.test(n) ? 's' : '';
  const uitleg = [['', '<code>zero</code> altijd 0 · <code>ra</code> return address: waar je na een functie verdergaat · <code>sp</code> stack pointer · <code>gp</code>, <code>tp</code> global en thread pointer'], ['a', '<code>a0</code>–<code>a7</code> arguments van een functie; het resultaat komt in a0'], ['t', '<code>t0</code>–<code>t6</code> temporaries: tijdelijke waarden'], ['s', '<code>s0</code>–<code>s11</code> saved: een functie moet ze bewaren; s0 heet ook <code>fp</code>, frame pointer']];
  return `<div class="regkaart">${namen.map((n, i) => `<div class="rol-${rol(n)}"><small>x${i}</small><b>${n}</b></div>`).join('')}</div><ul class="reguitleg">${uitleg.map(([r, t]) => `<li class="rol-${r}">${t}</li>`).join('')}</ul>`;
}
deel(2, 'toestand', 'Registers en geheugen', {
  lead: 'Een programma verandert dingen. <b>Welke dingen</b> zijn er in een RISC-V-computer om te veranderen?',
  bron: 'Les 2 en 3 · slides 2 · boek §2.3',
  bouw(root) {
    tekst(root, `<p>Instructies veranderen iets, en voor je ze leert moet je weten wat er te veranderen valt. Vergelijk het met een bordspel: op elk moment staan de stukken op een bepaalde plaats, dat is de <b>toestand</b>, en elke zet maakt er een nieuwe toestand van. Een computer werkt net zo. Zijn toestand bestaat uit bits, elk bewaard als een hoge of lage spanning, en bij elke stap voert hij één instructie uit die een klein deel van die bits verandert.</p>
      <p>Programmeren op dit niveau is ervoor zorgen dat het antwoord op het einde ergens in de toestand staat. In RISC-V heeft die toestand drie onderdelen: de registers, het geheugen en de program counter.</p>
      <p>Een <b>register</b> is een klein vakje in de processor zelf dat één getal bewaart. Er zijn er 32, met de namen <code>x0</code> tot <code>x31</code>, en je kan ze zien als 32 variabelen. Rekenen kan <b>enkel</b> met waarden die in registers staan. Eén register is bijzonder: <code>x0</code> bevat altijd 0, en schrijf je er iets in, dan gebeurt er niets.</p>
      <p>32 registers van 8 bytes zijn samen maar 256 bytes, veel te weinig voor een foto. Al de rest staat daarom in het <b>geheugen</b>, de lange rij bytes met adressen. Niet elk adres bestaat echt: met adressen van 64 bits zou je 2${hoog(64)} bytes kunnen aanduiden, en zoveel geheugen heeft geen enkele computer. Het geheugen koppelt dus maar aan een deel van de adressen een byte. Gebruik je een adres waar niets zit, zoals adres 0, dan stopt het programma met een <b>fault</b>. Het derde onderdeel, de <b>Program Counter</b> (PC), bevat het adres van de instructie die aan de beurt is.</p>
      <h2>Waarom maar 32 registers?</h2>
      <p>Als rekenen toch daar moet gebeuren, waarom dan niet veel meer registers? Vergelijk ze met het geheugen (cijfers uit 2020):</p>
      <div class="opslag">
        <b>Registers, in de processor</b><span></span><b>Geheugen (DRAM)</b>
        <div class="vakjes" aria-hidden="true">${'<i></i>'.repeat(32)}</div><span class="weg"><span>← laden</span><span>bewaren →</span></span><div class="rijen" aria-hidden="true"></div>
        <p><em>32</em> registers</p><span></span><p><em>miljarden</em> bytes</p>
        <p><em>0,25 ns</em> per toegang</p><span></span><p><em>50 ns</em> per toegang<small>200 keer trager</small></p>
        <p><em>0,1 pJ</em> per toegang</p><span></span><p><em>1000 pJ</em> per toegang<small>10 000 keer meer</small></p>
      </div>
      <p>Registers zijn snel juist <b>omdat</b> er zo weinig zijn, want in een grote verzameling moeten signalen verder reizen. Bovendien zou je met meer registers meer bits nodig hebben om er in een instructie één aan te duiden. De ontwerpers volgden hier het principe <i>smaller is faster</i>, kleiner is sneller. Heeft een programma meer variabelen dan er registers zijn, dan zet de compiler de minst gebruikte in het geheugen, wat <b>spilling</b> heet.</p>
      <h2>32 of 64 bits</h2>
      <p>RISC-V bestaat in twee breedtes die je moet kennen. Ze verschillen in de lengte van een register en van een adres:</p>
      <div class="breedtes">
        <b>RV32I</b><div><span style="width:50%">32 bits</span><small>adressen voor 2${hoog(32)} bytes = 4 GiB · kleine voorbeelden en het boek</small></div>
        <b>RV64I</b><div><span>64 bits</span><small>adressen voor 2${hoog(64)} bytes · de oefeningen en deze site</small></div>
      </div>
      <p>4 GiB is weinig voor een moderne computer, en daarom zijn laptops en telefoons 64-bitmachines. De breedte van een register heet de <b>machine word</b>. Verwar die niet met een word: een word is in RISC-V altijd 32 bits, terwijl de machine word 32 bits is op RV32 en 64 bits op RV64.</p>
      <h2>De namen van de registers</h2>
      <p>In code schrijf je zelden <code>x10</code>, je schrijft <code>a0</code>. Elk register heeft een tweede naam die zegt waarvoor men het gebruikt. Die afspraken staan in de <b>Application Binary Interface</b> (ABI).</p>
      ${registerkaart()}
      <p>De hardware controleert die rollen niet, behalve bij x0, en voor de processor zijn x5 en x10 gelijkwaardig. Toch heb je de afspraken nodig, omdat functies van verschillende makers anders niet samenwerken. In de eerste oefeningen gebruik je best enkel de t- en a-registers.</p>
      <p>De toestand is geen abstract idee, je kan ze bekijken. In de ontwikkelomgeving van het vak, en ook in de <a href="#sim-riscv">simulator</a> op deze site, voer je een programma stap voor stap uit en zie je na elke instructie wat er in de registers en het geheugen staat. Nu je de toestand kent, kunnen we haar gaan veranderen.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Wat doet add x0, x5, x6?', juist: 0, uitleg: 'De som wordt berekend, maar x0 negeert alles wat je erin schrijft.', opties: [['Niets zichtbaars'], ['x0 krijgt de som van x5 en x6', 'x0 is altijd 0.'], ['Het geeft een fout', 'De instructie is geldig.']] },
      { v: 'Een debugger toont voor elk register 16 hexadecimale cijfers. Welke machine is dit?', juist: 1, uitleg: '16 cijfers van 4 bits zijn 64 bits.', opties: [['RV32', 'Dan zou je 8 cijfers zien.'], ['RV64'], ['Dat kan je niet weten']] },
      { v: 'Wat staat er in t0 voor je programma iets in t0 schreef?', juist: 2, uitleg: 'De beginwaarden zijn niet vastgelegd, behalve die van x0. Zet dus altijd zelf een waarde klaar. De simulator op deze site begint met 0.', opties: [['Altijd 0'], ['Het adres van het programma'], ['Iets willekeurigs']] },
    ]);
    kern(root, ['De toestand van RISC-V bestaat uit <b>32 registers</b>, het <b>geheugen</b> en de <b>PC</b>.', 'Rekenen kan enkel met registers. Ze zijn snel omdat er weinig zijn.', '<code>x0</code> is altijd 0.', 'Een word is altijd 32 bits. De registerbreedte is 32 bits op RV32 en 64 op RV64.', 'De <b>ABI</b> geeft elk register een naam en een rol. Dat is een afspraak, geen hardware.']);
  },
});

deel(2, 'rekenen', 'Rekenen met registers', {
  lead: 'In Python schrijf je <code>f = (g + h) - (i + 3)</code> in één keer. Een processor kan per instructie maar <b>één</b> bewerking doen.',
  bron: 'Les 2 · slides 2 · boek §2.2 en §2.3',
  bouw(root) {
    const stop = [];
    tekst(root, `<p>Er zijn drie soorten instructies: <b>computation instructions</b> rekenen met registers, <b>data transfer instructions</b> kopiëren tussen registers en geheugen, en <b>branch instructions</b> bepalen waar het programma verdergaat. We beginnen met rekenen, waar een optelling er zo uitziet:</p>
      ${code('add t0, a0, a1    # t0 = a0 + a1')}
      <p>De <b>bestemming</b> staat vooraan en heet <b>rd</b> (register destination), daarna volgen de twee bronnen <b>rs1</b> en <b>rs2</b> (register source). Alles na <code>#</code> is commentaar voor de lezer. Een rekeninstructie heeft altijd precies drie operanden, dus vier getallen in één keer optellen bestaat niet. Dat lijkt streng, maar een schakeling voor een vast aantal is veel eenvoudiger. Het boek noemt dit principe <i>simplicity favors regularity</i>: regelmaat houdt de hardware eenvoudig.</p>
      <p>Vaak is een van de twee getallen een constante, en daarvoor is er een tweede vorm:</p>
      ${code('addi t0, t0, 1    # t0 = t0 + 1')}
      <p>De 1 staat hier in de instructie zelf en heet een <b>immediate</b>. Je hoeft ze niet eerst uit het geheugen te halen, en omdat meer dan de helft van de rekeninstructies in echte programma’s een constante gebruikt, levert dat veel op. Een immediate heeft wel maar 12 bits en is signed, dus ze gaat van <b>−2048 tot 2047</b>. Daarom bestaat er ook geen <code>subi</code>: wil je 5 aftrekken, dan tel je −5 op.</p>
      <p>Omdat een instructie maar één bewerking doet, moet je een langere uitdrukking opsplitsen. Neem <code>f = (g + h) − (i + 3)</code>. Je doet wat je op papier ook zou doen, eerst de haakjes, en de tussenresultaten hou je bij in t-registers. Eerst kies je welk register bij welke variabele hoort:</p>
      ${tabel(['Variabele', 'g', 'h', 'i', 'eerste haakje', 'tweede haakje', 'f'], [['<b>Register</b>', 'a0', 'a1', 'a2', 't0', 't1', 'a0']])}`);
    stop.push(programma(root, 'Voer de drie instructies uit', { bron: 'add  t0, a0, a1    # t0 = g + h\naddi t1, a2, 3     # t1 = i + 3\nsub  a0, t0, t1    # f = t0 - t1', start: { a0: 10, a1: 7, a2: 2 }, regs: ['a0', 'a1', 'a2', 't0', 't1'] }, 'Voorspel telkens welk register verandert, en druk dan op Volgende.'));
    tekst(root, `<p>Op het einde staat f in a0, en de oude waarde van g is daarmee weg. Dat mag, omdat we g niet meer nodig hebben, maar onthoud dat een register niets bijhoudt van wat er vroeger in stond.</p>`);
    uitgewerkt(root, 'Vertaal a = b − c + 2·d', 'b staat in a0, c in a1 en d in a2. Zet a in a0. Er is geen vermenigvuldiging nodig.', ['Splits op: eerst b − c, dan 2·d, dan de som.', '2·d is hetzelfde als d + d.', code('sub a0, a0, a1    # b - c\nadd t0, a2, a2    # 2 * d\nadd a0, a0, t0'), 'Drie bewerkingen, dus drie instructies.']);
    tekst(root, `<p>Nu zie je ook waarom het handig is dat <code>x0</code> altijd 0 bevat: met die vaste 0 heb je voor allerlei eenvoudige opdrachten geen aparte instructie nodig.</p>
      ${tabel(['Je wil', 'Je schrijft', 'Kortere naam'], [['5 in t0 zetten', '<code>addi t0, zero, 5</code>', '<code>li t0, 5</code> (load immediate)'], ['a1 naar t0 kopiëren', '<code>addi t0, a1, 0</code>', '<code>mv t0, a1</code> (move)'], ['het teken van t0 omkeren', '<code>sub t0, zero, t0</code>', '<code>neg t0, t0</code>'], ['niets doen', '<code>addi zero, zero, 0</code>', '<code>nop</code> (no operation)']])}
      <p>De kortere namen heten <b>pseudo-instructions</b>. Je mag ze schrijven, maar de processor kent ze niet: de <b>assembler</b>, het programma dat assembly in bits omzet, vervangt ze door de echte instructie. Optellen en aftrekken bekijken een register als één getal. Soms wil je net elke bit apart behandelen.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Hoeveel instructies zijn er minstens nodig voor a = b + c + d + e?', juist: 1, uitleg: 'Er zijn drie optellingen, en elke instructie doet er één.', opties: [['1'], ['3'], ['4', 'Er zijn vier getallen, maar drie optellingen.']] },
      { v: 'Waarom werkt addi t0, t0, 5000 niet?', juist: 1, uitleg: 'Een signed immediate van 12 bits gaat tot 2047.', opties: [['Een immediate moet even zijn'], ['5000 past niet in 12 bits'], ['t0 mag niet bron en bestemming zijn', 'Dat mag wel. Het register wordt eerst gelezen en dan geschreven.']] },
      { v: 't0 is 4 en t1 is 9. Wat doet sub t0, t0, t1?', juist: 0, uitleg: 't0 = 4 − 9 = −5. De volgorde van de bronnen telt.', opties: [['t0 wordt −5'], ['t0 wordt 5', 'Het is rs1 − rs2.'], ['t1 wordt −5', 'De bestemming staat vooraan.']] },
    ]);
    kern(root, ['Vorm: <code>bewerking rd, rs1, rs2</code>. De <b>bestemming staat vooraan</b>.', 'Een instructie doet één bewerking. Een lange uitdrukking splits je op met t-registers.', 'Een <b>immediate</b> is een constante in de instructie zelf, van −2048 tot 2047.', '<code>li</code>, <code>mv</code>, <code>neg</code> en <code>nop</code> zijn pseudo-instructions.']);
    return stop;
  },
});

deel(2, 'bitwise', 'Werken met losse bits', {
  lead: 'Een register kan ook 64 <b>aparte schakelaars</b> zijn. Hoe zet je er één aan, zonder de andere te raken?',
  bron: 'Les 2 · slides 2 · boek §2.6',
  bouw(root) {
    tekst(root, `<p>Neem de rechten van een bestand: lezen, schrijven en uitvoeren. Elk recht is ja of nee, dus drie bits volstaan, en 101 betekent dan dat je mag lezen en uitvoeren maar niet schrijven. Zo passen er acht ja-neevragen in één byte, op voorwaarde dat je één bit kan bekijken of veranderen zonder de andere te raken.</p>
      <p>Daarvoor zijn er <b>logische instructies</b>. Die behandelen elke bitplaats apart, zonder overdracht zoals bij optellen. Elk bestaat ook in een vorm met een immediate (<code>andi</code>, <code>ori</code>, <code>xori</code>):</p>
      ${tabel(['Instructie', 'De resultaatbit is 1 als…'], [['<code>and</code>, <code>andi</code>', '<b>beide</b> bits 1 zijn'], ['<code>or</code>, <code>ori</code>', '<b>minstens één</b> bit 1 is'], ['<code>xor</code>, <code>xori</code>', 'de bits <b>verschillen</b>']])}
      <p>In de praktijk is de ene operand je data en de andere een patroon dat je zelf kiest om bits aan te wijzen. Probeer uit wat zo’n patroon met de data doet.</p>`);
    const d = demo(root, 'Combineer data met een masker', '<p>Bovenaan staat de data, daaronder het masker. Klik op de bits.</p>');
    add(d, '<p class="codetitel">Data</p>'); let v1 = 0b10101100, v2 = 0b00001111, klaar = false, toon = null;
    const vers = () => { if (!klaar) return; const B = v => `<code>${perVier(tweeB(v, 8))}</code>`; toon(tabel(['Bewerking', 'Resultaat', 'Wat doet een 1 in het masker?', 'Wat doet een 0?'], [['<code>and</code>', B(v1 & v2), 'laat de databit staan', 'maakt de bit 0'], ['<code>or</code>', B(v1 | v2), 'maakt de bit 1', 'laat de databit staan'], ['<code>xor</code>', B(v1 ^ v2), 'draait de databit om', 'laat de databit staan']])); };
    bitveld(d, 8, v1, v => { v1 = v; vers(); }); add(d, '<p class="codetitel">Masker</p>'); bitveld(d, 8, v2, v => { v2 = v; vers(); }); toon = vulvak(d); klaar = true; vers();
    tekst(root, `<p>Een patroon dat je zo gebruikt, heet een <b>masker</b>. Met <code>and</code> kiest het bits uit, want waar het 0 is, wordt het resultaat 0, en waar het 1 is, blijft de data staan. Een aparte instructie om alle bits om te draaien (NOT) heb je niet nodig: <code>xori t0, t0, -1</code> doet het, omdat −1 een rij van alleen enen is en xor met 1 elke bit omdraait.</p>
      <p>Naast combineren kan je bits ook verschuiven. Schuif alle bits van 6 = 0110 één plaats naar links en je krijgt 1100 = 12. Elke bit is nu twee keer zoveel waard, dus <b>links schuiven over n plaatsen is maal 2ⁿ</b>, zoals een nul achter een decimaal getal maal 10 betekent. Naar rechts schuiven is delen door 2ⁿ, waarbij de bits die rechts wegvallen verloren zijn. Alleen moet er dan links iets bijkomen, en wat dat is, hangt af van hoe je het getal leest:</p>
      ${tabel(['Instructie', 'Wat komt erbij?', 'Klopt voor'], [['<code>sll</code>, <code>slli</code> (shift left logical)', 'rechts: nullen', 'signed en unsigned'], ['<code>srl</code>, <code>srli</code> (shift right <b>logical</b>)', 'links: nullen', 'unsigned'], ['<code>sra</code>, <code>srai</code> (shift right <b>arithmetic</b>)', 'links: kopieën van de hoogste bit', 'signed']])}`);
    const e = demo(root, 'Schuiven op 8 bits', '<p>Kies een getal en het aantal plaatsen. Probeer ook een negatief getal.</p>'), toonE = vulvak(e);
    regelaars(e, [['x', 'Getal (signed)', -128, 127, 1, -24], ['n', 'Plaatsen', 0, 7, 1, 2]], v => {
      const u = v.x & 255, L = u << v.n & 255, R = u >> v.n, A = v.x >> v.n, g = q => signedVan(q, 8), m = 2 ** v.n, W = (q, ok) => `${komma(q)} ${ok ? '<span class="ja">juist</span>' : '<span class="nee">niet juist</span>'}`;
      toonE(tabel(['', 'Bits', 'Signed waarde'], [['Begin', `<code>${perVier(tweeB(u, 8))}</code>`, komma(v.x)], [`<code>slli</code>: maal ${m}`, `<code>${perVier(tweeB(L, 8))}</code>`, W(g(L), g(L) === v.x * m)], [`<code>srli</code>: gedeeld door ${m}`, `<code>${perVier(tweeB(R, 8))}</code>`, W(g(R), g(R) === Math.floor(v.x / m))], [`<code>srai</code>: gedeeld door ${m}`, `<code>${perVier(tweeB(A & 255, 8))}</code>`, W(A, true)]]));
    }, 0);
    tekst(root, `<p>Komt een deling niet uit, dan rondt schuiven naar beneden af: 15 over 1 plaats geeft 7. Bij links schuiven kan er overflow zijn, zoals bij elke vermenigvuldiging. Schuiven en maskeren samen lost ook een veelvoorkomend probleem op. Vaak zitten er meerdere kleine getallen in één word, elk in een <b>veld</b> van een paar bits. Zo’n veld lees je uit door het eerst naar rechts te schuiven en dan de rest met een masker te verbergen.</p>`);
    uitgewerkt(root, 'Lees bits 5 tot 2', `In a0 staat ${perVier(tweeB(0b10101100, 8))}. Welk getal staat er in bits 5, 4, 3 en 2?`, ['Schuif 2 plaatsen naar rechts, zodat bit 2 op plaats 0 komt: <code>srli t0, a0, 2</code>.', `Nu staat er <code>${perVier(tweeB(0b10101100 >> 2, 8))}</code>. Links staan nog bits die je niet wil.`, 'Het veld heeft 4 bits. Neem als masker vier enen: <code>andi t0, t0, 0b1111</code>.', `Resultaat: <code>${tweeB(0b10101100 >> 2 & 15, 4)}</code> = <b>${0b10101100 >> 2 & 15}</b>.`]);
    uitgewerkt(root, 'Zet bit 3 aan en bit 0 uit', 'Verander in a0 geen enkele andere bit.', ['Aanzetten doe je met or en een 1 op die plaats: <code>ori a0, a0, 0b1000</code>.', 'Uitzetten doe je met and en een 0 op die plaats, en overal elders een 1.', 'Alleen enen is −1, en bit 0 daarvan uit is −2: <code>andi a0, a0, -2</code>.', 'Dat werkt omdat een immediate met sign extension breder wordt gemaakt.']);
    quiz(root, 'Even controleren', [
      { v: 'Welke instructie vermenigvuldigt a0 met 8?', juist: 0, uitleg: '8 = 2³, dus schuif 3 plaatsen naar links.', opties: [['slli a0, a0, 3'], ['slli a0, a0, 8', 'Dat is maal 2⁸ = 256.'], ['srli a0, a0, 3', 'Dat is delen door 8.']] },
      { v: 'Welke instructie houdt enkel de laagste byte van t0 over?', juist: 0, uitleg: '0xff heeft enkel enen in de laagste 8 bits.', opties: [['andi t0, t0, 0xff'], ['ori t0, t0, 0xff', 'Dat zet die 8 bits net allemaal op 1.'], ['srli t0, t0, 8', 'Dat gooit de laagste byte weg.']] },
      { v: 't0 is −8. Wat geeft srai t0, t0, 1?', juist: 1, uitleg: 'De tekenbit wordt herhaald, dus −8 / 2 = −4.', opties: [['Een heel groot positief getal', 'Dat geeft srli.'], ['−4'], ['4']] },
    ]);
    kern(root, ['<b>and</b> kiest bits, <b>or</b> zet bits op 1, <b>xor</b> draait bits om.', 'NOT is <code>xori rd, rs, -1</code>.', 'Links schuiven over n plaatsen is <b>maal 2ⁿ</b>. Rechts schuiven is delen door 2ⁿ.', 'Rechts: <b>logical</b> vult aan met 0 (unsigned), <b>arithmetic</b> herhaalt de tekenbit (signed).', 'Een veld uitlezen: eerst schuiven, dan <code>and</code> met een masker.']);
  },
});
