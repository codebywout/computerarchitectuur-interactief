/* Module 5 · aanvullingen uit het boek */
deel(5, 'aanvulling', 'Wachttijden, namen en energie', {
  lead: 'Je zou een processor kunnen bouwen die tien instructies per cyclus start, maar in de praktijk levert dat weinig op.',
  bron: 'Aanvulling uit het boek §4.6, §4.9 en §4.11',
  nietles: 'Dit onderdeel komt uit het boek. Enkel dat afhankelijkheden het parallellisme beperken, staat ook op de slides (5, p. 96).',
  bouw(root) {
    tekst(root, `<p>Dat komt doordat instructies op elkaar moeten wachten. Bovendien kost al die hardware energie. Het boek geeft daar enkele begrippen bij die in de les niet aan bod kwamen.</p>
      <h2>Hoe lang duurt wachten?</h2>
      <p>Met <b>latency</b> bedoelt men hoe lang iets onderweg is, in cycli. Een instructie heeft in onze pipeline een latency van vijf cycli. De <b>use latency</b> van een load is het aantal cycli dat ertussen moet zitten voor een instructie de waarde zonder stall kan gebruiken. In onze pipeline is dat er één.</p>
      <p>Ook een juist voorspelde branch kost nog tijd. De voorspeller zegt óf hij springt, maar niet waarheen, en het doel uitrekenen duurt een cyclus. Een <b>branch target buffer</b> onthoudt daarom de doeladressen van vroegere branches. IF kan dan meteen op de juiste plaats verder. Neem de laatste branch van de <a href="#m5-programma">Fibonacci-lus</a>. Die staat op adres 64 en springt altijd naar 40. De buffer bewaart dus bij adres 64 het doel 40. Haalt IF de volgende keer adres 64 op, dan weet hij al dat daarna adres 40 komt.</p>
      <h2>Echt afhankelijk of toevallig dezelfde naam?</h2>
      <p>Zodra instructies elkaar voorbijsteken, moet je ook opletten met wie een register overschrijft. Er zijn drie gevallen.</p>
      ${tabel(['Soort', 'Voorbeeld'], [['<b>True dependence</b>: de tweede leest wat de eerste schrijft', '<code>add t0, t1, t2</code><br><code>sub t3, t0, t4</code>'], ['<b>Antidependence</b>: de tweede schrijft wat de eerste leest', '<code>sub t3, t0, t4</code><br><code>add t0, t1, t2</code>'], ['<b>Output dependence</b>: beide schrijven hetzelfde', '<code>add t0, t1, t2</code><br><code>lw t0, 0(a0)</code>']])}
      <p>Enkel bij de eerste stroomt er een waarde van de ene naar de andere. De twee andere heten <b>name dependences</b>. De instructies gebruiken toevallig dezelfde naam. Schrijft de tweede naar een ander register, en lezen de instructies erna dat ook, dan is het probleem weg. Dat is precies wat register renaming doet.</p>
      ${naast('lw  t0, 0(a0)\nadd t1, t0, t2\nlw  t0, 4(a0)\nadd t3, t0, t2', 'lw  t0, 0(a0)\nadd t1, t0, t2\nlw  t4, 4(a0)\nadd t3, t4, t2', 'Zelfde naam', 'Andere naam')}
      <p>In de eerste versie gebruiken de twee paren allebei t0. De tweede <code>lw</code> mag de eerste <code>add</code> niet voorbijsteken, want dan leest die de verkeerde waarde. Toch heeft het tweede paar niets van het eerste nodig. In de tweede versie gaat die waarde naar t4. Nu mogen de twee paren in om het even welke volgorde, of tegelijk. Binnen elk paar moet de <code>add</code> nog altijd op zijn <code>lw</code> wachten.</p>
      <p>In onze pipeline geven name dependences nooit problemen. Alles loopt er in volgorde, en schrijft pas in de laatste stage.</p>
      <h2>Waarom laat je het niet aan de compiler over?</h2>
      <p>Omdat de compiler niet alles weet. Hoe lang een load duurt, en of een branch springt, blijkt pas tijdens het uitvoeren. Bovendien heeft elke processor een andere pipeline. Kiest de hardware zelf de volgorde, dan loopt een oud programma ook vlot op een nieuwe processor.</p>
      <p>Toch is er een grens. Echte afhankelijkheden blijven bestaan, hoeveel hardware je ook toevoegt. Weinig programma’s halen lang meer dan twee instructies per cyclus.</p>
      <h2>Energie</h2>
      <p>Diepe pipelines, multiple issue en speculation vragen veel vermogen. Fout gespeculeerd werk is bovendien verspild. Sinds de power wall uit module 1 kiest men daarom vaker voor meerdere eenvoudige cores. Samen doen die meer werk per joule.</p>
      <p>Eén ding namen we de hele tijd aan, namelijk dat het geheugen binnen één cyclus antwoordt. In werkelijkheid duurt dat veel langer. In module 6 zie je hoe caches dat opvangen.</p>`);
    kern(root, ['<b>Latency</b> is hoe lang iets onderweg is. De <b>use latency</b> van een load is hier één cyclus.', 'Een <b>branch target buffer</b> onthoudt waar een branch naartoe springt.', '<b>Name dependences</b> verdwijnen als je andere registers kiest, <b>true dependences</b> niet.']);
  },
});
