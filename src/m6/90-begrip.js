/* Module 6 · herhaling */
deel(6, 'begrip', 'Begrip toetsen', {
  lead: 'Met deze vragen ga je na of je module 6 zonder hulp kan uitleggen. Beantwoord elke vraag eerst zelf, en klik ze pas daarna open.',
  bron: 'Herhaling van module 6',
  bouw(root) {
    const b = Cache.bits({ blokken: 256, woorden: 8 }), W = 0x1A4, A = [0, 20, 64, 4, 136, 68, 16], r = soorten({ sets: 4, ways: 1, woorden: 4 }, A), t = soorten({ sets: 2, ways: 2, woorden: 4 }, A);
    const spoor = l => tabel(['Adres', 'Block', l === t ? 'Set' : 'Index', 'Tag', '', 'Soort'], l.map(s => [s.adres, s.blok, s.index, s.tag, uitkomst(s), s.soort]), { cls: 'waarheid smal' }), miss = l => l.filter(s => !s.raak).length;
    vragen(root, 'Hoe een cache werkt', [
      ['Wat is het verschil tussen temporal en spatial locality? Geef van elk een voorbeeld.', '<p>Temporal: hetzelfde adres komt snel terug, zoals de instructies van een lus. Spatial: een adres in de buurt komt snel, zoals het volgende element van een array.</p>'],
      ['Waarom bewaart de cache een tag, maar geen index?', '<p>Op één plaats kunnen veel blocks horen, en de tag zegt welk er staat. De index is voor al die blocks gelijk, want hij is het nummer van de plaats.</p>'],
      ['Waarvoor dient de valid bit?', '<p>Na het opstarten staan er willekeurige bits in de cache. De valid bit zegt of de tag en de data van een plaats iets betekenen.</p>'],
      ['Je verdubbelt het aantal plaatsen van een direct-mapped cache. Wat gebeurt er met de tag?', '<p>Hij wordt 1 bit korter. De index krijgt een bit extra, en de offset verandert niet.</p>'],
      ['Een block telt 32 bytes. Hoeveel bits telt de offset?', '<p>5, want 2<sup>5</sup> = 32.</p>'],
      ['Verlaagt een grotere block size altijd de miss rate?', '<p>Nee. Bij dezelfde cachegrootte zijn er dan minder plaatsen. Worden het er te weinig, dan verdringen de blocks elkaar.</p>'],
      ['Een lus telt 1000 keer 1 op bij een variabele in het geheugen. Hoeveel writes naar het hoofdgeheugen zijn er bij write-through? En bij write-back?', '<p>1000 bij write-through. Bij write-back maar 1, als het block bij een eviction teruggeschreven wordt. We nemen aan dat het tijdens de lus in de cache blijft.</p>'],
      ['Kan een load bij write-back een write naar het hoofdgeheugen veroorzaken?', '<p>Ja. Is de load een miss en was het block dat weg moet gewijzigd, dan moet dat eerst teruggeschreven worden.</p>'],
    ]);
    vragen(root, 'Associativity en performance', [
      ['Een cache heeft 64 blocks en is 4-way. Hoeveel sets zijn er? En hoeveel indexbits?', '<p>64 / 4 = 16 sets, dus 4 indexbits.</p>'],
      ['Hoeveel indexbits heeft een fully associative cache?', '<p>Geen. Er is maar één set, dus er valt niets te kiezen. Alles behalve de offset is tag.</p>'],
      ['Heeft LRU nut in een direct-mapped cache?', '<p>Nee. Er is maar één plaats waar het block mag staan, dus staat vast wat weg moet.</p>'],
      ['Een programma heeft CPI 2 zonder misses, 1 toegang per instructie, 2% misses en een miss penalty van 100 cycli. Hoeveel sneller loopt het met een cache die nooit mist?', `<p>Er komen 0,02 × 100 = 2 cycli per instructie bij. De CPI is dus 4, en zonder misses 2. Het loopt dus 2 keer zo snel.</p>`],
      ['Waarom is L1 klein en L2 groot?', '<p>L1 wordt bij elke toegang gebruikt en moet een korte hit time hebben. L2 moet zo weinig mogelijk missen, want daarna komt het trage hoofdgeheugen.</p>'],
      ['Waarom is een blocked algorithm sneller, als het evenveel vermenigvuldigt?', '<p>Het gebruikt data opnieuw voor ze uit de cache verdwijnt. Dat is betere temporal locality, en dus zijn er minder misses.</p>'],
      ['Een cache mist vaak, maar een even grote fully associative cache bijna nooit. Wat raad je aan?', '<p>Meer ways. De misses zijn vooral conflict misses, want de cache is groot genoeg.</p>'],
    ]);
    vragen(root, 'Reken zelf', [
      ['Een direct-mapped cache bevat 8 KiB data, met blocks van 8 words. Adressen tellen 32 bits. Hoeveel bits heeft de cache in totaal?', `<p>Een block telt 32 bytes, dus er zijn 8192 / 32 = 256 blocks. De offset telt 5 bits, de index 8 en de tag 32 − 8 − 5 = ${b.tag}.</p><p>De data van een block telt 32 × 8 = 256 bits. Toevallig is dat evenveel als het aantal blocks. Met de tag en de valid bit erbij krijg je per block 256 + ${b.tag} + 1 = ${b.perBlok} bits. Voor de hele cache is dat 256 × ${b.perBlok} = ${getal(b.tot)} bits.</p>`],
      [`In welke set hoort adres ${W} bij een 2-way cache met 16 blocks van 16 bytes?`, `<p>Block: ${W} / 16 = ${Math.floor(W / 16)}, naar beneden afgerond. Er zijn 16 / 2 = 8 sets. ${Math.floor(W / 16)} mod 8 = ${Math.floor(W / 16) % 8}, dus set ${Math.floor(W / 16) % 8}. De tag is ${Math.floor(W / 128)}.</p>`],
      [`Een direct-mapped cache heeft 4 plaatsen, met blocks van 16 bytes. Ze is eerst leeg. De processor leest de adressen ${A.join(', ')}. Welke zijn een hit, en van welke soort is elke miss?`, `${spoor(r)}<p>Er zijn ${miss(r)} misses. Blocks 0, 4 en 8 horen allemaal op plaats 0 en verdringen elkaar, terwijl plaats 2 en 3 leeg blijven.</p>`],
      ['Dezelfde adressen, maar nu is de cache 2-way met LRU en nog altijd even groot. Wat verandert er?', `${spoor(t)}<p>Er zijn 2 sets, en nu ${miss(t)} misses. Blocks 0 en 4 passen samen in set 0, dus is adres 4 een hit. Block 8 gooit daarna block 4 eruit, en daarom blijft adres 68 een miss.</p>`],
    ], 'Meer oefenen kan met de <a href="#sim-cache">cache-simulator</a>.');
  },
});
