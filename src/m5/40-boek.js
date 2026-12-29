/* Module 5 · aanvullingen uit het boek */
deel(5, 'aanvulling', 'Latency, name dependences en energie', {
  lead: 'Enkele <b>begrippen</b> uit het boek die de vorige delen afronden.',
  bron: 'Aanvulling uit het boek §4.6, §4.9 en §4.11',
  bouw(root) {
    tekst(root, `<p>Pipelining verhoogt de throughput, maar een instructie is er niet sneller door klaar. De tijd die ze onderweg is, uitgedrukt in stages, heet de <b>latency</b> van de pipeline. Men gebruikt het woord ook voor de afstand tussen twee instructies. De <b>use latency</b> is het aantal cycli dat je na een load moet wachten voor een instructie het resultaat zonder stall kan gebruiken. In onze pipeline is dat één.</p>
      <p>Een branch predictor zegt óf een branch springt, maar niet waarheen, en het doeladres uitrekenen kost ook tijd. Een <b>branch target buffer</b> onthoudt daarom de doeladressen van vroegere branches. Is de voorspelling juist, dan gaat er geen enkele cyclus verloren.</p>
      <h2>Echte en valse afhankelijkheden</h2>
      <p>Zodra instructies niet meer in volgorde worden uitgevoerd, is niet alleen belangrijk wie een waarde doorgeeft aan wie, maar ook wie een register overschrijft.</p>
      ${tabel(['Soort', 'Voorbeeld', 'Op te lossen met andere registers?'], [['<b>True dependence</b> (read after write)', '<code>add t0, …</code> en dan <code>sub t1, t0, …</code>', 'nee, er stroomt echt data'], ['<b>Antidependence</b> (write after read)', '<code>sub t1, t0, …</code> en dan <code>add t0, …</code>', 'ja'], ['<b>Output dependence</b> (write after write)', '<code>add t0, …</code> en dan <code>lw t0, …</code>', 'ja']])}
      <p>De laatste twee heten <b>name dependences</b>: de instructies gebruiken toevallig dezelfde naam, maar geven niets door. In onze pipeline geven ze geen problemen, omdat alle instructies in volgorde lopen en pas in de laatste stage schrijven. Bij out-of-order execution wel, en register renaming haalt ze weg.</p>
      <h2>Waarom niet alles aan de compiler overlaten?</h2>
      <p>De compiler kan instructies herschikken, maar niet alles weten. Of een waarde snel of traag uit het geheugen komt (module 6), blijkt pas tijdens het uitvoeren, en hoe een branch uitvalt ook. Bovendien zijn de pipelines van elke processor anders. Schikt de hardware de instructies zelf, dan loopt een oud programma ook goed op een nieuwe processor zonder opnieuw te compileren. Al blijft er een grens: hangen instructies echt van elkaar af, dan moeten ze wachten, hoeveel hardware je ook toevoegt. Weinig programma’s halen blijvend meer dan twee instructies per cyclus.</p>
      <h2>Energie</h2>
      <p>Diepe pipelines, multiple issue en speculation kosten veel vermogen, en fout gespeculeerd werk is verspild. Sinds de power wall (module 1) kiest men daarom vaak voor meerdere, eenvoudigere cores: die leveren meer rekenwerk per joule. Eén ding namen we steeds aan, namelijk dat het geheugen binnen een cyclus antwoordt, en daarover gaat module 6.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'lw t0, 0(a0) · add t1, t0, t2 · lw t0, 4(a0). Welke afhankelijkheid is er tussen de add en de tweede lw?', juist: 1, uitleg: 'De add leest t0, daarna schrijft de lw t0.', opties: [['True dependence'], ['Antidependence'], ['Geen']] },
      { v: 'Kan forwarding een antidependence oplossen?', juist: 1, uitleg: 'Er is geen waarde om door te geven. Een ander register kiezen helpt wel.', opties: [['Ja'], ['Nee']] },
    ]);
  },
});
