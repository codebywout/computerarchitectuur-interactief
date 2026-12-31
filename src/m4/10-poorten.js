/* Module 4 · poorten en combinational logic */
deel(4, 'poorten', 'Schakelaars en poorten', {
  lead: 'Een processor bestaat uit miljarden schakelaars die enkel aan of uit kunnen staan. Verbind je er enkele op de juiste manier, dan krijg je een schakeling die kan rekenen.',
  bron: 'Opname 04 Les 1, 0:00–20:24 · slides 4, p. 3–10 · boek §A.1–A.2',
  bouw(root) {
    const P = ['AND', 'OR', 'XOR', 'NAND', 'NOR'];
    tekst(root, `<p>In module 3 werd een C-programma een rij bits in het geheugen. Nu bouwen we de machine die zulke bits uitvoert, van onder naar boven. We beginnen bij de elektronica, want bijna elke computer van vandaag is een elektronische schakeling.</p>
      <p>Een <b>elektronisch circuit</b> bestaat uit onderdelen die met draden verbonden zijn. Zet je op zo’n draad een spanning, dan kan er stroom vloeien. In een <b>digitaal circuit</b> mogen er op elke draad maar twee spanningen staan, bijvoorbeeld 0 en 5 volt. De lage noemen we 0 en de hoge 1. Een draad draagt dan precies één bit.</p>
      <p>Die afspraak maakt een circuit bestand tegen storing. Meet een onderdeel 4,5 volt, dan moet dat 5 volt geweest zijn, en geeft het gewoon een 1 door. Bij een versterker voor muziek kan dat niet. Daar heeft elke spanning een betekenis, en wordt de storing mee versterkt. Zo’n circuit heet <b>analog</b>. Omdat fouten zich niet opstapelen, kan een digitaal circuit miljarden onderdelen tellen.</p>
      <h2>Een schakelaar die je met spanning bedient</h2>
      <p>Voor een hele processor volstaan twee soorten onderdelen, de <b>CMOS-transistoren</b> nMOS en pMOS. Je mag elk ervan zien als een schakelaar. Je bedient hem niet met je vinger, maar met de spanning op een aparte draad, de stuurdraad. Een gesloten schakelaar verbindt zijn twee uiteinden, een open schakelaar niet.</p>
      ${tabel(['Transistor', 'Stuurdraad is 0', 'Stuurdraad is 1'], [['nMOS', 'open', 'gesloten'], ['pMOS', 'gesloten', 'open']])}
      <p>Zet nu een pMOS boven een nMOS, tussen de hoge en de lage spanning. Stuur ze allebei met dezelfde draad A. Tussen de twee vertrekt een draad Y.</p>
      ${notfiguur()}
      <p>Links is A gelijk aan 0. De pMOS is gesloten en verbindt Y met de hoge spanning, dus Y is 1. Rechts is A gelijk aan 1. Nu verbindt de nMOS Y met de lage spanning, en is Y 0. Y is dus altijd het omgekeerde van A.</p>
      <h2>Poorten</h2>
      <p>Een klein circuit dat één logische bewerking uitvoert, heet een <b>logic gate</b> of poort. Wat je net zag, is de NOT-poort. Een <b>NAND</b> heeft twee ingangen en geeft enkel 0 als ze allebei 1 zijn. Je maakt hem met vier transistoren. Onderaan staan twee nMOS na elkaar, zodat Y enkel aan de lage spanning hangt als ze allebei gesloten zijn. Bovenaan staan twee pMOS naast elkaar. Is minstens één ingang 0, dan verbindt een van die twee Y met de hoge spanning. Hieronder is A gelijk aan 1 en B gelijk aan 0.</p>
      ${nandtransistoren()}
      <p>De pMOS van B krijgt een 0 en is gesloten, dus hangt Y aan de hoge spanning. De nMOS van B is open, en daardoor is de weg naar beneden onderbroken. Pas als A en B allebei 1 zijn, gaan de twee pMOS open en de twee nMOS dicht. Dan is Y 0.</p>
      <p>Een gewone AND geeft enkel 1 als beide ingangen 1 zijn, en is dus het omgekeerde. Je maakt hem met een NAND en een NOT erachter. Dat kost zes transistoren in plaats van vier.</p>
      <p>Vanaf nu vergeten we de transistoren. Ze zijn er nog, maar we tekenen enkel een symbool. De ingangen staan links, de uitgang rechts. Een bolletje betekent dat de uitkomst omgekeerd wordt.</p>
      ${poortfiguur()}
      <p>Een <b>truth table</b> geeft bij elke combinatie van ingangen de uitgang. Met twee ingangen A en B zijn er vier combinaties.</p>
      ${waarheid(['A', 'B', ...P], rijen(2).map(r => [...r, ...P.map(p => POORT[p](...r))]))}
      <p>AND geeft 1 als beide ingangen 1 zijn, OR als er minstens één 1 is, en XOR als er precies één 1 is. NAND en NOR zijn het omgekeerde van AND en OR. In formules schrijf je A&nbsp;·&nbsp;B voor AND, A + B voor OR, A ⊕ B voor XOR en A′ voor NOT. De slides en het boek zetten voor NOT een streep boven de letter.</p>
      <p>De plus betekent hier dus niet ‘optellen’. Zijn A en B allebei 1, dan is A + B gewoon 1, want een draad kan geen 2 dragen. Net als bij maal en plus gaat de AND voor op de OR, zodat A&nbsp;·&nbsp;B + C hetzelfde is als (A&nbsp;·&nbsp;B) + C.</p>
      <p>Een poort mag ook meer ingangen hebben. Een AND met vier ingangen geeft enkel 1 als ze alle vier 1 zijn.</p>`);
    kern(root, ['In een digitaal circuit staat op elke draad een 0 of een 1.', 'Een transistor is een schakelaar die je met een spanning bedient. nMOS sluit bij 1, pMOS bij 0.', 'Een <b>poort</b> voert één logische bewerking uit. Een <b>truth table</b> beschrijft wat ze doet.']);
  },
});

deel(4, 'circuits', 'Van poorten naar circuits', {
  lead: 'Eén poort doet maar een heel eenvoudige bewerking. Een circuit van enkele poorten kan al iets wat geen van die poorten apart kan.',
  bron: 'Opname 04 Les 1, 25:47–36:00 · slides 4, p. 11–13 · boek §A.2',
  bouw(root) {
    const n = POORT.NAND;
    tekst(root, `<p>Verbind je de uitgang van een poort met de ingang van een andere, dan krijg je een groter circuit. Hieronder staan vier NAND-poorten. De draden binnenin heten w1, w2 en w3. We zetten A op 1 en B op 0. Een dikke, blauwe draad is 1.</p>
      ${xorfiguur()}
      <p>Volg de poorten van links naar rechts, en onthoud dat een NAND enkel 0 geeft bij twee enen. De eerste krijgt 1 en 0, dus w1 is 1. De bovenste krijgt 1 en 1, dus w2 is 0. De onderste krijgt 1 en 0, dus w3 is 1. De laatste krijgt 0 en 1, en Y is 1.</p>
      <p>Doe je dat voor de vier combinaties, dan krijg je deze tabel.</p>
      ${waarheid(['A', 'B', 'w1', 'w2', 'w3', 'Y'], rijen(2).map(([a, b]) => { const w = n(a, b), x = n(a, w), y = n(w, b); return [a, b, w, x, y, `<b>${n(x, y)}</b>`]; }))}
      <p>Y is 1 als precies één ingang 1 is. Deze vier NAND-poorten vormen dus samen een XOR.</p>
      <h2>Van buiten en van binnen</h2>
      <p>Je kan op twee manieren naar zo’n circuit kijken. Van buiten is het een doos met ingangen en uitgangen. Je wil enkel weten hoe de uitgangen van de ingangen afhangen. Dat heet het gedrag (<b>behavior</b>) of de <b>functional specification</b>. De kolommen A, B en Y volstaan daarvoor.</p>
      <p>Van binnen bestaat het uit kleinere circuits die met draden verbonden zijn. Dat is de <b>structure</b>, zoals in de figuur. Wie een XOR gebruikt, hoeft de structure niet te kennen. Zo vergeet je telkens de laag eronder, eerst de transistoren, nu de poorten. Dat is de abstraction uit module 1.</p>
      <p>Eén ding negeren we voorlopig. Een signaal heeft wat tijd nodig om door een poort te gaan, en hoe groter het circuit, hoe langer het duurt. Bij de klok komt dat terug.</p>`);
    kern(root, ['Een circuit bestaat uit poorten die met draden verbonden zijn.', '<b>Behavior</b> zegt wat een circuit doet, <b>structure</b> zegt waaruit het bestaat.']);
  },
});

deel(4, 'combinational', 'Van truth table naar circuit', {
  lead: 'Van een circuit kan je de truth table opschrijven door alle ingangen te proberen. Een ontwerper doet meestal het omgekeerde. Eerst staat vast wat het circuit moet doen, en daarna zoek je de poorten.',
  bron: 'Opname 04 Les 1, 49:55–1:00:01 · slides 4, p. 17–18 en 27 · boek §A.2–A.3',
  bouw(root) {
    const f = (a, b, c) => a & (b | c), T = rijen(3), term = r => ['A', 'B', 'C'].map((n, i) => r[i] ? n : `${n}′`).join(' · '), M = T.filter(r => f(...r)).map(term);
    tekst(root, `<p>De circuits tot nu toe hebben iets gemeen. Dezelfde ingangen geven altijd dezelfde uitgang, wat er voordien ook gebeurd is. Zo’n circuit zonder geheugen heet <b>combinational</b>. Een truth table beschrijft het dus volledig.</p>
      <p>Neem het waarschuwingslampje in een auto. Het brandt als de motor draait (A = 1) terwijl er een deur open is (B = 1) of een gordel los (C = 1). Met drie ingangen zijn er acht rijen.</p>
      ${waarheid(['A', 'B', 'C', 'Y', 'Term'], T.map(r => [...r, f(...r), f(...r) ? term(r) : '']), i => f(...T[i]))}
      <h2>Een term per rij</h2>
      <p>Zoek de rijen waar Y 1 moet zijn. Schrijf voor elke rij een AND die enkel in die rij 1 geeft. Een AND geeft maar 1 als al zijn ingangen 1 zijn. Staat er in de rij een 0, dan keer je die ingang dus eerst om. De rij 1, 0, 1 wordt zo A&nbsp;·&nbsp;B′&nbsp;·&nbsp;C. Enkel als A 1 is, B 0 en C 1, is dat 1&nbsp;·&nbsp;1&nbsp;·&nbsp;1. Zo’n term heet een <b>minterm</b>. Verbind daarna alle mintermen met een OR.</p>
      <p class="formule">Y = ${M.join(' + ')}</p>
      ${mintermfiguur(M)}
      <p>In de drie rijen is telkens één AND gelijk aan 1, en dan is Y ook 1. In de andere rijen zijn ze alle drie 0. Dat klopt met de tabel.</p>
      <h2>Enkel met NAND</h2>
      <p>Dit recept werkt voor elke tabel. Met AND, OR en NOT kan je dus elk combinational circuit bouwen. Zo’n verzameling poorten heet <b>universal</b>. Zelfs NAND alleen is universal, want je kan er de drie andere mee maken.</p>
      ${nandfiguur()}
      <p>Geef je een NAND twee keer dezelfde A, dan krijgt hij 0 en 0 of 1 en 1. In de truth table staat daar 1 en 0, precies het omgekeerde van A. Met een NOT achter een NAND heb je weer een AND.</p>
      <p>Voor OR draai je de vraag om. A of B is waar, behalve als ze allebei 0 zijn. Ze zijn allebei 0 als A′ en B′ allebei 1 zijn, en net dan geeft een NAND van A′ en B′ een 0. In een formule is A + B dus gelijk aan (A′&nbsp;·&nbsp;B′)′. Dat is een wet van <b>De Morgan</b>.</p>
      <p>AND alleen is niet universal. Zijn alle ingangen 1, dan geeft elke AND een 1, en krijg je nooit een 0. Een NOT kan je er dus niet mee maken.</p>
      <h2>Korter schrijven</h2>
      <p>Het recept geeft een juist circuit, maar zelden het kleinste. Met de regels van de <b>Boolean algebra</b> maak je een formule korter.</p>
      ${tabel(['Regel', 'In woorden'], [['A + A′ = 1', 'A of niet A is altijd waar'], ['A · A′ = 0', 'A en niet A samen kan niet'], ['A · 1 = A', 'een 1 in een AND verandert niets'], ['A + A = A', 'dezelfde term mag je twee keer schrijven'], ['A · (B + C) = A · B + A · C', 'zoals bij gewone getallen'], ['(A + B)′ = A′ · B′', 'De Morgan'], ['(A · B)′ = A′ + B′', 'De Morgan']])}
      <p>De eerste en de laatste term van het lampje verschillen enkel in B. Je zet voorop wat ze gemeen hebben. Tussen de haakjes staat dan B′ + B, en dat is altijd 1.</p>
      <p class="formule">A&nbsp;·&nbsp;B′&nbsp;·&nbsp;C + A&nbsp;·&nbsp;B&nbsp;·&nbsp;C<br>= A&nbsp;·&nbsp;C&nbsp;·&nbsp;(B′ + B)<br>= A&nbsp;·&nbsp;C&nbsp;·&nbsp;1<br>= A&nbsp;·&nbsp;C</p>
      <p>De tweede en de laatste term verschillen enkel in C, en geven op dezelfde manier A&nbsp;·&nbsp;B. De laatste term gebruik je zo twee keer. Dat mag, want volgens de regel A + A = A verandert een dubbele term niets. Er blijft A&nbsp;·&nbsp;B + A&nbsp;·&nbsp;C over, of korter:</p>
      <p class="formule">Y = A&nbsp;·&nbsp;(B + C)</p>
      <p>Dat is net de zin waarmee we begonnen. De motor draait, en er is een deur open of een gordel los. In plaats van drie grote AND-poorten volstaan één AND en één OR. Vandaag zoekt een programma zo’n klein circuit voor je. Dat heet <b>logic synthesis</b>.</p>
      <p>Voor grote circuits is een truth table geen goed begin. Wie twee getallen van 32 bits optelt, heeft 64 ingangen, en dus 2⁶⁴ rijen. Zo’n circuit stel je beter samen uit kleine blokken.</p>`);
    kern(root, ['<b>Combinational</b>: de uitgang hangt enkel af van de ingangen van nu.', 'Schrijf per rij met een 1 een <b>minterm</b> en verbind ze met OR.', 'AND, OR en NOT samen zijn <b>universal</b>. NAND alleen ook.']);
  },
});

deel(4, 'bouwstenen', 'Kiezen met een mux en een decoder', {
  lead: 'Een processor moet voortdurend kiezen, bijvoorbeeld welk register hij leest of welk getal hij optelt. In hardware doe je dat met twee kleine bouwstenen, de mux en de decoder.',
  bron: 'Opname 04 Les 1, 1:00:01–1:11:32 · slides 4, p. 19 en 22 · boek §A.3',
  bouw(root) {
    tekst(root, `<p>In Python kies je tussen twee waarden met <code>i1 if sel else i0</code>. In hardware doet een <b>multiplexer</b> dat, kort mux. Hij heeft twee ingangen, i0 en i1, en een stuuringang sel. Is sel 0, dan komt i0 op de uitgang. Is sel 1, dan komt i1 erop.</p>
      <p>Binnenin werken twee AND-poorten als een deur. Een AND met een 1 op zijn ene ingang laat de andere ingang gewoon door. Met een 0 geeft hij altijd 0. Hieronder is i0 = 1, i1 = 0 en sel = 0.</p>
      ${muxfiguur()}
      <p>Door de NOT krijgt de bovenste AND een 1, en komt i0 erdoor. De onderste krijgt sel zelf, dus een 0, en blijft dicht. De OR voegt de twee samen. Wordt sel 1, dan gaat de onderste deur open en de bovenste dicht. Als formule is dat o = i0&nbsp;·&nbsp;sel′ + i1&nbsp;·&nbsp;sel.</p>
      <p>Een mux kan ook uit meer ingangen kiezen. Voor vier ingangen heb je twee stuurbits nodig, voor acht drie. De ingangen mogen ook breder zijn dan één bit. Zo kan een mux een van vier getallen van 32 bits doorlaten.</p>
      <h2>Eén draad aanwijzen</h2>
      <p>Een <b>decoder</b> doet iets verwants. Hij krijgt een nummer in bits, en zet enkel de uitgang met dat nummer op 1. Met drie ingangen zijn er 2³ = 8 uitgangen. Komt er 101 binnen, dan is dat nummer 5.</p>
      ${decoderfiguur(5)}
      <p>Een processor gebruikt dat om een register aan te wijzen. De instructie bevat het nummer van het register, en de decoder maakt er één draad van die 1 is. Een mux doet het omgekeerde. Hij laat van vele registers één waarde naar buiten.</p>`);
    kern(root, ['Een <b>mux</b> laat één van zijn ingangen door. De stuuringang kiest welke.', 'Een <b>decoder</b> zet precies één uitgang op 1, die met het gevraagde nummer.', 'Met n stuurbits kies je uit 2ⁿ mogelijkheden.']);
  },
});

deel(4, 'alu', 'Optellen en de ALU', {
  lead: 'Voor een optelling van twee getallen van 32 bits is een truth table veel te groot. Daarom splits je het werk op in kolommen, zoals wanneer je op papier optelt.',
  bron: 'Opname 04 Les 1, 1:12:08–1:23:31 · slides 4, p. 23–25 · boek §3.2 en §A.5',
  bouw(root) {
    tekst(root, `<p>Je werkt van rechts naar links, met een overdracht naar de volgende kolom. Per kolom tel je drie bits op, namelijk a, b en de overdracht die binnenkomt. Die laatste heet <b>CarryIn</b>.</p>
      <p>De uitkomst is 0, 1, 2 of 3, en past dus in twee bits. De rechtse bit is de som van deze kolom (<b>Sum</b>). De linkse gaat naar de volgende kolom (<b>CarryOut</b>). Een circuit dat dit doet, heet een <b>1-bit adder</b>. Zijn tabel heeft maar acht rijen.</p>
      ${waarheid(['a', 'b', 'CarryIn', 'CarryOut', 'Sum'], rijen(3).map(r => { const s = r[0] + r[1] + r[2]; return [...r, s >> 1, s & 1]; }))}
      <p>Sum is 1 bij een oneven aantal enen, en CarryOut bij minstens twee enen. In formules:</p>
      <p class="formule">Sum = a ⊕ b ⊕ CarryIn<br>CarryOut = a&nbsp;·&nbsp;b + a&nbsp;·&nbsp;CarryIn + b&nbsp;·&nbsp;CarryIn</p>
      <p>Zet nu vier van die adders naast elkaar, en verbind elke CarryOut met de CarryIn links ervan. Rechts begin je met 0. Zo berekent het circuit 0110 + 0011, of 6 + 3.</p>
      ${optelfiguur(6, 3)}
      <p>In kolom 1 is 1 + 1 gelijk aan 2, dus schrijf je 0 en draag je 1 over. In kolom 2 gebeurt dat opnieuw. De som is 1001, en dat is 9. Met 32 adders tel je getallen van 32 bits op, met enkele honderden poorten in plaats van een tabel met 2⁶⁴ rijen.</p>
      <p>De laatste CarryOut wordt weggegooid. RISC-V meldt het dus niet als de som niet in het register past, zoals je in <a href="#m2-overflow">module 2</a> zag.</p>
      <h2>Eén schakeling voor alle bewerkingen</h2>
      <p>RISC-V moet niet enkel optellen, maar ook AND en OR berekenen. Het circuit dat dat allemaal kan, heet de <b>arithmetic logic unit</b>, kort <b>ALU</b>. Hieronder zie je een ALU van 1 bit. Het stuursignaal Operation kiest de bewerking: 0 voor AND, 1 voor OR en 2 voor optellen. Voor drie mogelijkheden zijn er twee stuurbits nodig, dus op de draden staat 00, 01 of 10. We tellen 1 en 1 op.</p>
      ${alufiguur(1, 1, 0, 2)}
      <p>Merk op dat de ALU altijd de drie uitkomsten berekent. De mux, hier getekend als een trapezium, laat er één door, en de andere twee gaan verloren. Dat lijkt verspilling. In hardware werken alle poorten toch voortdurend, en iets niet uitvoeren zou extra poorten kosten.</p>
      <h2>Van 1 naar 32 bits</h2>
      <p>Voor 32 bits zet je 32 van die ALU’s naast elkaar, met overal hetzelfde stuursignaal. AND en OR werken bit per bit en zijn dan meteen juist. Voor de optelling verbind je de carries, zoals daarnet. De volledige ALU krijgt een eigen symbool. Het schuine streepje met 32 betekent dat er 32 draden naast elkaar lopen.</p>
      ${alusymbool()}
      <p>Aftrekken kan met dezelfde adder. In two’s complement is a − b gelijk aan a + (b met alle bits omgekeerd) + 1. Je keert dus b om en begint rechts met CarryIn 1 in plaats van 0. Neem 6 − 3 in 4 bits. De bits van 3 zijn ${bin(3, 4)}, en omgekeerd is dat ${bin(~3 & 15, 4)}. Boven de kolommen staan die omgekeerde bits als b′.</p>
      ${optelfiguur(6, ~3 & 15, 1, '′')}
      <p>De som is ${bin(6 + (~3 & 15) + 1, 5)}. De voorste 1 is de laatste CarryOut en valt weg. Er blijft ${bin(3, 4)} over, en dat is 3.</p>`);
    kern(root, ['Een <b>1-bit adder</b> telt a, b en CarryIn op en geeft Sum en CarryOut.', 'Verbind je n adders met hun carries, dan tel je n bits op.', 'Aftrekken doe je met dezelfde adders, met b omgekeerd en een eerste CarryIn van 1.', 'Een <b>ALU</b> berekent alles tegelijk, en een mux kiest de uitkomst.']);
  },
});
