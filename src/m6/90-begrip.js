/* Module 6 · herhaling */
deel(6, 'begrip', 'Begrip toetsen', {
  lead: 'Dankzij locality lijkt een klein snel geheugen en een groot traag geheugen samen op één groot en snel geheugen.',
  bron: 'Module 6 herhaald',
  bouw(root) {
    waarOnwaar(root, [
      ['Een grotere block size verlaagt altijd de miss rate.', 0, 'Zijn er te weinig blocks, dan verdringen ze elkaar en stijgt de miss rate.'],
      ['Bij write-back kan een read miss een write naar het geheugen veroorzaken.', 1, 'Als het vervangen block gewijzigd was, moet het eerst teruggeschreven worden.'],
      ['Meer associativity bij dezelfde cachegrootte geeft een langere tag.', 1, 'Minder sets, dus een kortere index.'],
      ['LRU heeft ook nut in een direct-mapped cache.', 0, 'Er is maar één plaats, dus geen keuze.'],
      ['L1 is meestal groter dan L2.', 0, 'L1 is klein om snel te zijn.'],
      ['Een lus van 10 instructies heeft temporal én spatial locality.', 1, 'De instructies staan naast elkaar en worden telkens herhaald.'],
    ]);
    const b = Cache.bits({ blokken: 256, woorden: 8 });
    vragen(root, 'Reken zelf', [
      ['Een direct-mapped cache bevat 8 KiB data met blocks van 8 words. Adressen zijn 32 bits. Hoeveel bits heeft de cache in totaal nodig?', `Een block is 32 bytes, dus er zijn 8192 / 32 = 256 blocks. Offset 5 bits, index 8 bits, tag 32 − 8 − 5 = ${b.tag} bits. Per block 256 + ${b.tag} + 1 = ${b.perBlok} bits. Totaal 256 × ${b.perBlok} = ${duizend(`${b.tot}`)} bits.`],
      ['In welke set komt byteadres 0x1A4 bij een 2-way cache met 16 blocks van 16 bytes?', '0x1A4 = 420. Block = 420 / 16 = 26 (naar beneden). Er zijn 16 / 2 = 8 sets. 26 mod 8 = 2, met tag 3.'],
    ], 'Maak zelf nieuwe oefeningen met de <a href="#sim-cache">cache-simulator</a>.');
    kern(root, [
      '<b>Temporal locality</b>: hetzelfde adres komt snel terug. <b>Spatial locality</b>: adressen in de buurt ook.',
      'Een adres bestaat uit <b>tag</b>, <b>index</b> en <b>block offset</b>. De index kiest de set, de tag zegt welk block er staat.',
      'Meer <b>associativity</b> geeft minder conflict misses, maar vraagt meer vergelijkingen.',
      '<b>Write-through</b> schrijft elke store ook naar het geheugen. <b>Write-back</b> doet dat pas als het block vervangen wordt.',
      '<b>AMAT</b> = hit time + miss rate × miss penalty.',
    ]);
  },
});
