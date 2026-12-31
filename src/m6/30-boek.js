/* Module 6 · aanvullingen uit het boek */
deel(6, 'amat', 'Gemiddelde toegangstijd en geheugenchips', {
  lead: 'Een grotere cache mist minder vaak, maar elke hit duurt langer. Om te weten of dat de moeite loont, heb je één getal nodig waarin beide meetellen.',
  bron: 'Aanvulling uit het boek §5.2, §5.3 en §5.4',
  nietles: 'Dit onderdeel komt uit het boek. De les vermeldt enkel dat er aparte caches voor instructies en data bestaan (06 Les 1, 47:29).',
  bouw(root) {
    const amat = (h, m, p) => komma(h + m * p, 2), rij = p => [`${p} cycli`, `1 + 0,05 × ${p} = <b>${amat(1, .05, p)}</b>`, `2 + 0,03 × ${p} = <b>${amat(2, .03, p)}</b>`];
    tekst(root, `<p>Dat getal is de <b>average memory access time</b>, kortweg <b>AMAT</b>. Het zegt hoe lang een toegang gemiddeld duurt.</p>
      <p class="formule">AMAT = hit time + miss rate × miss penalty</p>
      <p>Vergelijk een kleine en een grote cache. De kleine antwoordt in 1 cyclus en mist 5%. De grote heeft 2 cycli nodig en mist 3%.</p>
      ${tabel(['Miss penalty', 'Klein', 'Groot'], [rij(20), rij(100)])}
      <p>Bij de hit time tel je dus altijd de hele toegang, en bij een miss komt de miss penalty erbovenop. Bij een lage miss penalty wint de kleine cache, bij een hoge de grote. Het antwoord hangt dus af van wat erachter zit. Met een L2 daalt de miss penalty van L1. Daarom mag L1 klein blijven.</p>
      <h2>Aparte caches voor instructies en data</h2>
      <p>Op niveau L1 heeft bijna elke processor twee caches, een voor instructies en een voor data. Dat heet een <b>split cache</b>. Eén gedeelde cache mist iets minder, omdat beide de plaats vrij kunnen verdelen. In het voorbeeld van het boek is dat 3,18% tegenover 3,24%.</p>
      <p>Toch wint de split cache. De processor kan in dezelfde cyclus een instructie ophalen én data lezen. Zonder dat krijg je de structural hazard uit module 5.</p>
      <h2>Miss rate van L2</h2>
      <p>In het <a href="#m6-multilevel">voorbeeld met L2</a> misten er 20 instructies op 1000 in L1, en 5 daarvan ook in L2. L2 krijgt er dus maar 20 te zien. Haar <b>local miss rate</b> is 5 op 20, of ${5 / 20 * 100}%. De <b>global miss rate</b> is 5 op 1000, of ${komma(5 / 10, 1)}%. Enkel die laatste zegt hoe vaak je naar het hoofdgeheugen moet.</p>
      <p>Met de local miss rate bereken je ook de AMAT van twee niveaus. Neem een L1 die in 1 cyclus antwoordt en 2% mist. L2 heeft 20 cycli nodig, mist 25% van wat er aankomt, en het hoofdgeheugen kost 400 cycli. Begin achteraan. Een miss in L1 wacht altijd op L2, en in 25% van de gevallen ook nog op het hoofdgeheugen.</p>
      <p class="formule">miss penalty van L1 = 20 + 0,25 × 400 = ${20 + .25 * 400}<br>AMAT = 1 + 0,02 × ${20 + .25 * 400} = ${komma(1 + .02 * 120)}</p>
      <p>Zonder L2 zou elke miss 400 cycli kosten, en dan is de AMAT 1 + 0,02 × 400 = ${1 + .02 * 400} cycli.</p>
      <h2>Een miss bij het schrijven</h2>
      <p>Wat als een store schrijft naar een block dat niet in de cache zit? Met <b>write allocate</b> haal je het block eerst op, en schrijf je dan in de cache. Met <b>no write allocate</b> schrijf je enkel in het hoofdgeheugen. Dat is handig als een programma een groot stuk geheugen op nul zet, want dan is ophalen verloren moeite. Doet een programma op één adres eerst een <code>sw</code> en dan een <code>lw</code>, dan is write allocate beter. De <code>lw</code> is dan een hit, terwijl hij zonder write allocate opnieuw mist.</p>
      <h2>Vroeger verder werken</h2>
      <p>Een groot block komt word per word binnen. Met <b>early restart</b> werkt de processor verder zodra het gevraagde word er is. Hij wacht dan niet op de rest van het block. Telt een block 16 words en vraagt hij het derde, dan kan hij verder na 3 words in plaats van na 16.</p>
      <h2>Hoe de geheugens werken</h2>
      <p><b>SRAM</b> heeft 6 tot 8 transistoren per bit. Zolang er stroom is, blijft de waarde staan. <b>DRAM</b> heeft er maar één, en bewaart de bit als lading op een condensator, een onderdeel dat even elektrische lading kan vasthouden. Daardoor passen er veel meer bits op een chip. De lading lekt weg, dus moet elke rij geregeld opnieuw geschreven worden. Dat heet <b>refresh</b>.</p>
      <p>DRAM leest een hele rij tegelijk in een buffer. De volgende words uit die rij komen dan snel. Dat past goed bij grote blocks. <b>DDR</b>, double data rate, stuurt bovendien data op beide flanken van de klok.</p>
      <p><b>Flash</b> slijt door te schrijven. Een controller verdeelt de writes daarom over het hele geheugen, en dat heet <b>wear leveling</b>.</p>
      <p>Een <b>magnetische schijf</b> moet bewegen. Eerst gaat de leeskop naar het juiste spoor (<b>seek</b>). Dan wacht hij tot de juiste plek voorbij draait (<b>rotational latency</b>), en pas dan leest hij. Bij 5400 toeren per minuut duurt een toer 60 / 5400 seconden, of ${komma(60 / 5400 * 1000, 1)} ms. Gemiddeld wacht je een halve toer, dus ${komma(30 / 5400 * 1000, 1)} ms. In die tijd voert een processor miljoenen instructies uit.</p>`);
    kern(root, ['<b>AMAT</b> = hit time + miss rate × miss penalty.', 'Een <b>split cache</b> kan een instructie en data in dezelfde cyclus leveren.', 'De <b>local miss rate</b> telt enkel de toegangen die L2 bereiken, de <b>global miss rate</b> alle toegangen.', '<b>Write allocate</b> haalt een block bij een write miss eerst op. <b>No write allocate</b> doet dat niet.', 'DRAM heeft <b>refresh</b> nodig, SRAM niet.']);
  },
});
