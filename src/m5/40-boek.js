/* Module 5 · aanvullingen uit het boek */
deel(5, 'aanvulling', 'Latency, name dependences en energie', {
  lead: 'Enkele <b>begrippen</b> uit het boek die de vorige delen afronden.',
  bron: 'Aanvulling uit het boek §4.6, §4.9 en §4.11',
  bouw(root) {
    tekst(root, `<h2>Latency</h2>
      ${kader('Latency van een pipeline', '<p>Het aantal stages, of het aantal stages tussen twee instructies tijdens de uitvoering. Pipelining verhoogt de throughput, maar verlaagt de latency niet.</p>')}
      ${kader('Use latency', '<p>Het aantal cycli tussen een load en de eerste instructie die het resultaat zonder stall kan gebruiken. In de pipeline met vijf stages is dat één cyclus.</p>')}
      <p>Start een processor twee instructies per cyclus, dan weegt die ene cyclus zwaarder: je kan dan <b>twee</b> instructies niet gebruiken.</p>
      <h2>Waarheen springt de branch?</h2>
      <p>Een branch predictor zegt óf je springt, maar niet waarheen. Het doeladres berekenen kost ook tijd. Een <b>branch target buffer</b> onthoudt daarom het doeladres van vroegere branches. Is de voorspelling juist, dan verlies je geen enkele cyclus.</p>
      <h2>Echte en valse afhankelijkheden</h2>
      ${tabel(['Soort', 'Voorbeeld', 'Op te lossen met andere registers?'], [['<b>True dependence</b> (read after write)', '<code>add t0, …</code> en dan <code>sub t1, t0, …</code>', 'nee, er stroomt echt data'], ['<b>Antidependence</b> (write after read)', '<code>sub t1, t0, …</code> en dan <code>add t0, …</code>', 'ja'], ['<b>Output dependence</b> (write after write)', '<code>add t0, …</code> en dan <code>lw t0, …</code>', 'ja']])}
      <p>De laatste twee heten <b>name dependences</b>: twee instructies gebruiken toevallig dezelfde naam. In onze pipeline geven ze geen problemen, want alles gebeurt in volgorde. Bij out-of-order execution wel. <b>Register renaming</b> geeft elke waarde een eigen plaats, en dan verdwijnen ze.</p>
      <h2>Waarom niet alles aan de compiler overlaten?</h2>
      <ul><li>Niet elke stall is te voorspellen. Een cache miss zie je pas tijdens de uitvoering.</li><li>De compiler weet niet zeker hoe een branch zal uitvallen.</li><li>Pipelines verschillen per processor. Met dynamic scheduling loopt oude code ook goed op een nieuwe processor, zonder opnieuw te compileren.</li></ul>
      <h2>Energie</h2>
      <p>Diepe pipelines, multiple issue en speculation kosten veel vermogen. Fout gespeculeerd werk is verspild. Sinds de power wall kiest men daarom vaak voor meerdere, eenvoudigere cores: die leveren meer rekenwerk per joule.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'lw t0, 0(a0) · add t1, t0, t2 · lw t0, 4(a0). Welke afhankelijkheid is er tussen de add en de tweede lw?', juist: 1, uitleg: 'De add leest t0, daarna schrijft de lw t0.', opties: [['True dependence'], ['Antidependence'], ['Geen']] },
      { v: 'Kan forwarding een antidependence oplossen?', juist: 1, uitleg: 'Er is geen waarde om door te geven. Een ander register kiezen helpt wel.', opties: [['Ja'], ['Nee']] },
    ]);
  },
});
