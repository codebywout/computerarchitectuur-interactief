/* Module 2 · registers en rekeninstructies */
deel(2, 'toestand', 'Registers en geheugen', {
  lead: 'Een programma verandert dingen. <b>Welke dingen</b> zijn er in een RISC-V-computer om te veranderen?',
  bron: 'Les 2 en 3 · slides 2 · boek §2.3',
  bouw(root) {
    tekst(root, `<h2>Een machine die van toestand naar toestand gaat</h2>
      <p>Denk aan een bordspel. Op elk moment staan de stukken op een bepaalde plaats: dat is de <b>toestand</b>. Elke zet maakt daar een nieuwe toestand van. Een computer werkt net zo. De toestand bestaat uit bits, en elke instructie is een zet.</p>
      ${keten([['Begintoestand', 'data klaargezet'], ['Toestand 1', 'na 1 instructie'], ['Toestand 2', 'na 2 instructies'], ['Eindtoestand', 'antwoord staat klaar']])}
      <p>Programmeren op dit niveau betekent dus: zorg dat het antwoord op het einde ergens in de toestand staat. Die toestand heeft drie onderdelen.</p>
      <h2>1. Registers: 32 vakjes in de processor</h2>
      <p>Een <b>register</b> is een klein vakje in de processor zelf. Het bewaart één getal. Je kan de registers zien als 32 variabelen met een vaste naam: <code>x0</code> tot <code>x31</code>. Rekenen kan <b>enkel</b> met waarden in registers.</p>
      <p>Register <code>x0</code> is bijzonder: het bevat altijd 0. Schrijf je er iets in, dan gebeurt er niets. Straks zie je hoe handig een vaste 0 is.</p>
      <h2>2. Geheugen: miljarden bytes</h2>
      <p>32 registers van 8 bytes zijn samen maar 256 bytes. Een foto past daar niet in. Al de rest staat dus in het <b>geheugen</b>: de lange rij bytes met adressen.</p>
      <p>Niet elk adres bestaat echt. Met adressen van 64 bits kan je 2${hoog(64)} bytes aanduiden. Zoveel geheugen heeft geen enkele computer. Gebruik je een adres waar niets zit, zoals adres 0, dan stopt het programma met een <b>fault</b>.</p>
      <h2>3. Program Counter: waar zijn we?</h2>
      <p>De <b>Program Counter (PC)</b> bevat het adres van de instructie die aan de beurt is.</p>
      <h2>Waarom niet meer registers?</h2>
      ${tabel(['', 'Registers', 'Geheugen (DRAM)'], [['Hoeveel?', '32', 'miljarden bytes'], ['Hoe snel? (2020)', 'ongeveer 0,25 ns', 'ongeveer 50 ns: <b>200 keer trager</b>'], ['Energie per toegang', 'ongeveer 0,1 pJ', 'ongeveer 1000 pJ: <b>10 000 keer meer</b>'], ['Mag je ermee rekenen?', 'ja', 'nee, eerst naar een register kopiëren']])}
      <p>Registers zijn snel <b>omdat</b> er zo weinig zijn. In een grote groep moeten signalen verder reizen, en dat kost tijd. Meer registers betekent ook meer bits in elke instructie om er één aan te duiden. Dat is een eerste <b>ontwerpprincipe</b>: <i>smaller is faster</i>, kleiner is sneller.</p>
      <p>Heeft een programma meer variabelen dan registers, dan zet de compiler de minst gebruikte in het geheugen. Dat heet <b>spilling</b>.</p>
      <h2>RV32 of RV64?</h2>
      ${tabel(['', 'RV32I', 'RV64I'], [['Breedte van een register', '32 bits', '64 bits'], ['Breedte van een adres', '32 bits', '64 bits'], ['Aanduidbaar geheugen', `2${hoog(32)} bytes = 4 GiB`, `2${hoog(64)} bytes`], ['Gebruikt voor', 'kleine voorbeelden, en het boek', 'de oefeningen en deze site']])}
      ${kader('Word is niet hetzelfde als machine word', '<p>Een <b>word</b> is in RISC-V altijd 32 bits. De <b>machine word</b> is de breedte van een register: 32 bits op RV32 en 64 bits op RV64.</p>', 'let')}
      <p>4 GiB is weinig voor een moderne computer. Daarom zijn laptops en telefoons 64-bitmachines.</p>
      <h2>Elk register heeft een tweede naam</h2>
      <p>In code schrijf je zelden x10. Je schrijft <code>a0</code>. Die tweede naam zegt waarvoor men het register gebruikt. De afspraken daarover staan in de <b>Application Binary Interface (ABI)</b>.</p>
      ${tabel(['Register', 'ABI-naam', 'Waarvoor?'], [['x0', '<code>zero</code>', 'altijd 0'], ['x1', '<code>ra</code>', '<b>r</b>eturn <b>a</b>ddress: waar je na een functie verdergaat'], ['x2', '<code>sp</code>', '<b>s</b>tack <b>p</b>ointer'], ['x3, x4', '<code>gp</code>, <code>tp</code>', 'global pointer en thread pointer'], ['x5–x7, x28–x31', '<code>t0</code>–<code>t6</code>', '<b>t</b>emporaries: tijdelijke waarden'], ['x8, x9, x18–x27', '<code>s0</code>–<code>s11</code>', '<b>s</b>aved: waarden die een functie moet bewaren. s0 heet ook <code>fp</code>, frame pointer'], ['x10–x17', '<code>a0</code>–<code>a7</code>', '<b>a</b>rguments: argumenten van een functie. Het resultaat komt in a0']])}
      <p>De hardware controleert dit niet, behalve bij x0. Voor de processor zijn x5 en x10 gelijk. Maar functies van verschillende makers werken enkel samen als iedereen de afspraken volgt. Gebruik in de oefeningen de t- en a-registers.</p>`);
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
    tekst(root, `<h2>Eén instructie, drie registers</h2>
      ${code('add t0, a0, a1    # t0 = a0 + a1')}
      <p>Lees dit van links naar rechts: tel op, zet het resultaat in t0, neem de getallen uit a0 en a1. De <b>bestemming</b> staat altijd vooraan. Ze heet <b>rd</b> (register destination). De twee bronnen heten <b>rs1</b> en <b>rs2</b> (register source). Alles na <code>#</code> is commentaar voor de lezer.</p>
      <p>Een rekeninstructie heeft altijd precies drie operanden. Vier getallen in één keer optellen bestaat niet. Dat lijkt streng, maar een schakeling voor een vast aantal is veel eenvoudiger. Dat is een tweede ontwerpprincipe: <i>simplicity favors regularity</i>. Regelmaat houdt de hardware eenvoudig.</p>
      <h2>Een vast getal erbij: addi</h2>
      ${code('addi t0, t0, 1    # t0 = t0 + 1')}
      <p>Het getal 1 staat hier in de instructie zelf. Zo’n constante heet een <b>immediate</b>. Je hoeft ze niet eerst uit het geheugen te halen, dus dat is snel. Meer dan de helft van de rekeninstructies in echte programma’s gebruikt een constante.</p>
      <p>Een immediate heeft maar 12 bits en is signed. Ze gaat dus van <b>−2048 tot 2047</b>. Er is geen <code>subi</code>: wil je 5 aftrekken, dan tel je −5 op.</p>
      <h2>Een uitdrukking opsplitsen</h2>
      <p>Reken <code>f = (g + h) − (i + 3)</code> uit. Doe wat je op papier ook doet: eerst de haakjes, en onthoud de tussenresultaten. Daarvoor dienen de t-registers. Eerst kies je welk register bij welke variabele hoort:</p>
      ${tabel(['Variabele', 'g', 'h', 'i', 'eerste haakje', 'tweede haakje', 'f'], [['<b>Register</b>', 'a0', 'a1', 'a2', 't0', 't1', 'a0']])}`);
    stop.push(programma(root, 'Voer de drie instructies uit', { bron: 'add  t0, a0, a1    # t0 = g + h\naddi t1, a2, 3     # t1 = i + 3\nsub  a0, t0, t1    # f = t0 - t1', start: { a0: 10, a1: 7, a2: 2 }, regs: ['a0', 'a1', 'a2', 't0', 't1'] }, 'Voorspel telkens welk register verandert, en druk dan op Volgende.'));
    tekst(root, `<p>Op het einde staat f in a0. De oude waarde van g is daarmee weg. Dat mag, want we hebben g niet meer nodig. <b>Een register onthoudt niets van vroeger.</b></p>`);
    uitgewerkt(root, 'Vertaal a = b − c + 2·d', 'b staat in a0, c in a1 en d in a2. Zet a in a0. Er is geen vermenigvuldiging nodig.', ['Splits op: eerst b − c, dan 2·d, dan de som.', '2·d is hetzelfde als d + d.', code('sub a0, a0, a1    # b - c\nadd t0, a2, a2    # 2 * d\nadd a0, a0, t0'), 'Drie bewerkingen, dus drie instructies.']);
    tekst(root, `<h2>Waarom een register dat altijd 0 is?</h2>
      <p>Met <code>x0</code> doe je veel met weinig instructies:</p>
      ${tabel(['Je wil', 'Je schrijft', 'Kortere naam'], [['5 in t0 zetten', '<code>addi t0, zero, 5</code>', '<code>li t0, 5</code> (load immediate)'], ['a1 naar t0 kopiëren', '<code>addi t0, a1, 0</code>', '<code>mv t0, a1</code> (move)'], ['het teken van t0 omkeren', '<code>sub t0, zero, t0</code>', '<code>neg t0, t0</code>'], ['niets doen', '<code>addi zero, zero, 0</code>', '<code>nop</code> (no operation)']])}
      <p>De kortere namen heten <b>pseudo-instructions</b>. Je mag ze schrijven, maar de processor kent ze niet. De <b>assembler</b>, het programma dat assembly naar bits omzet, vervangt ze door de echte instructie.</p>`);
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
    tekst(root, `<h2>Voorbeeld: rechten van een bestand</h2>
      <p>Drie rechten passen in drie bits: lezen, schrijven en uitvoeren. 101 betekent dan: lezen mag, schrijven niet, uitvoeren wel. Acht zulke antwoorden passen in één byte. Maar dan moet je wel één bit kunnen bekijken of veranderen.</p>
      <p>Daarvoor zijn er <b>logische instructies</b>. Ze behandelen elke bitplaats apart. Er is geen overdracht zoals bij optellen.</p>
      ${tabel(['Instructie', 'De resultaatbit is 1 als…'], [['<code>and</code>, <code>andi</code>', '<b>beide</b> bits 1 zijn'], ['<code>or</code>, <code>ori</code>', '<b>minstens één</b> bit 1 is'], ['<code>xor</code>, <code>xori</code>', 'de bits <b>verschillen</b>']])}`);
    const d = demo(root, 'Combineer data met een masker', '<p>Bovenaan staat de data, daaronder het masker. Klik op de bits.</p>');
    add(d, '<p class="codetitel">Data</p>'); let v1 = 0b10101100, v2 = 0b00001111, klaar = false, toon = null;
    const vers = () => { if (!klaar) return; const B = v => `<code>${perVier(tweeB(v, 8))}</code>`; toon(tabel(['Bewerking', 'Resultaat', 'Wat doet een 1 in het masker?', 'Wat doet een 0?'], [['<code>and</code>', B(v1 & v2), 'laat de databit staan', 'maakt de bit 0'], ['<code>or</code>', B(v1 | v2), 'maakt de bit 1', 'laat de databit staan'], ['<code>xor</code>', B(v1 ^ v2), 'draait de databit om', 'laat de databit staan']])); };
    bitveld(d, 8, v1, v => { v1 = v; vers(); }); add(d, '<p class="codetitel">Masker</p>'); bitveld(d, 8, v2, v => { v2 = v; vers(); }); toon = vulvak(d); klaar = true; vers();
    tekst(root, `${kader('Masker', '<p>Een patroon dat je met <code>and</code> gebruikt om bits te kiezen. Waar het masker 0 is, wordt het resultaat 0. Waar het 1 is, blijft de data zichtbaar.</p>')}
      <p>Een instructie om alle bits om te draaien (<b>NOT</b>) bestaat niet apart. Doe <code>xori t0, t0, -1</code>. Want −1 is een rij van alleen enen, en xor met 1 draait elke bit om.</p>
      <h2>Schuiven</h2>
      <p>Schuif alle bits van 6 = 0110 één plaats naar links. Je krijgt 1100 = 12. Elke bit is nu twee keer zoveel waard, dus <b>links schuiven over n plaatsen is maal 2ⁿ</b>. Het is hetzelfde als een nul achter een decimaal getal zetten: dat is maal 10.</p>
      <p>Naar rechts schuiven is delen door 2ⁿ. De bits die er rechts af vallen, ben je kwijt. Maar wat komt er links bij? Dat hangt af van hoe je het getal leest:</p>
      ${tabel(['Instructie', 'Wat komt erbij?', 'Klopt voor'], [['<code>sll</code>, <code>slli</code> (shift left logical)', 'rechts: nullen', 'signed en unsigned'], ['<code>srl</code>, <code>srli</code> (shift right <b>logical</b>)', 'links: nullen', 'unsigned'], ['<code>sra</code>, <code>srai</code> (shift right <b>arithmetic</b>)', 'links: kopieën van de hoogste bit', 'signed']])}`);
    const e = demo(root, 'Schuiven op 8 bits', '<p>Kies een getal en het aantal plaatsen. Probeer ook een negatief getal.</p>'), toonE = vulvak(e);
    regelaars(e, [['x', 'Getal (signed)', -128, 127, 1, -24], ['n', 'Plaatsen', 0, 7, 1, 2]], v => {
      const u = v.x & 255, L = u << v.n & 255, R = u >> v.n, A = v.x >> v.n, g = q => signedVan(q, 8), m = 2 ** v.n, W = (q, ok) => `${komma(q)} ${ok ? '<span class="ja">juist</span>' : '<span class="nee">niet juist</span>'}`;
      toonE(tabel(['', 'Bits', 'Signed waarde'], [['Begin', `<code>${perVier(tweeB(u, 8))}</code>`, komma(v.x)], [`<code>slli</code>: maal ${m}`, `<code>${perVier(tweeB(L, 8))}</code>`, W(g(L), g(L) === v.x * m)], [`<code>srli</code>: gedeeld door ${m}`, `<code>${perVier(tweeB(R, 8))}</code>`, W(g(R), g(R) === Math.floor(v.x / m))], [`<code>srai</code>: gedeeld door ${m}`, `<code>${perVier(tweeB(A & 255, 8))}</code>`, W(A, true)]]));
    }, 0);
    tekst(root, `<p>Bij een deling die niet uitkomt, rondt schuiven naar beneden af: 15 schuiven over 1 plaats geeft 7. Bij links schuiven kan er overflow zijn, zoals bij elke vermenigvuldiging.</p>
      <h2>Een stukje uit een word halen</h2>
      <p>Vaak zitten er meerdere kleine getallen in één word. Zo’n stuk heet een <b>veld</b>. Uitlezen doe je in twee stappen: schuif het veld naar rechts, en verberg de rest met een masker.</p>`);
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
