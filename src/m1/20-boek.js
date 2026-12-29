/* Module 1 · aanvullingen uit het boek */
deel(1, 'computer', 'Onderdelen, ideeën en chips', {
  lead: 'Elke computer heeft dezelfde <b>vijf onderdelen</b>, en dezelfde ideeën maken hem snel.',
  bron: 'Aanvulling uit het boek §1.2, §1.4 en §1.5',
  bouw(root) {
    tekst(root, `<h2>Vijf onderdelen</h2>
      ${tabel(['Onderdeel', 'Taak'], [['<b>Input</b>', 'data binnenbrengen, bijvoorbeeld een toetsenbord'], ['<b>Output</b>', 'resultaten tonen, bijvoorbeeld een scherm'], ['<b>Memory</b>', 'programma’s en data bewaren terwijl ze gebruikt worden'], ['<b>Datapath</b>', 'berekeningen uitvoeren'], ['<b>Control</b>', 'zeggen wat datapath, geheugen, input en output moeten doen, volgens de instructies']])}
      <p>Datapath en control samen heten de <b>processor</b>. Module 5 gaat over die twee.</p>
      <p>Het hoofdgeheugen (DRAM) is <b>volatile</b>: zonder stroom verdwijnt de inhoud. Daarom is er ook <b>nonvolatile</b> opslag, zoals flash of een magnetische schijf. Die bewaart data ook zonder stroom.</p>
      <h2>Zeven grote ideeën</h2>
      ${tabel(['Idee', 'Waar je het terugziet'], [['Abstraction', 'de <a href="#m1-lagen">lagen</a> van C tot schakeling'], ['Make the common case fast', 'kleine constanten zitten in de instructie zelf'], ['Parallelism', 'multi-core, en meerdere instructies per cyclus'], ['Pipelining', 'module 5'], ['Prediction', 'branch prediction, en caches'], ['Hierarchy of memories', 'module 6'], ['Dependability via redundancy', 'een reserveonderdeel neemt over als er iets stukgaat']])}
      <h2>Hoe maakt men een chip?</h2>
      ${keten([['Silicium', 'cilinder'], ['Wafer', 'dunne schijf'], ['Dies', 'losse chips'], ['Testen', 'slechte weg'], ['Package', 'klaar']])}
      <p>Eén klein foutje in de <b>wafer</b> maakt de <b>die</b> op die plaats onbruikbaar. De <b>yield</b> is het deel van de dies dat goed is.</p>
      <p class="formule">kost per die = kost per wafer / (dies per wafer × yield)</p>
      <p>Is een die groter, dan passen er minder op een wafer én is de kans op een foutje per die groter. De kost stijgt dus sneller dan de oppervlakte.</p>`);
    check(root, 'Een wafer kost 1000 euro, er passen 100 dies op, en de yield is 50 %. Wat kost één goede die?', [['10 euro', 'Dan tel je de slechte dies ook mee.'], ['20 euro', ''], ['5 euro', '']], 1, '1000 / (100 · 0,5) = 20.');
  },
});

deel(1, 'amdahl', 'Vergelijken, vermogen en Amdahl', {
  lead: 'Maak je één deel sneller, dan beperkt <b>de rest</b> de winst.',
  bron: 'Aanvulling uit het boek §1.6, §1.7 en §1.11',
  bouw(root) {
    tekst(root, `<h2>Hoeveel keer sneller?</h2>
      <p class="formule">performance = 1 / execution time &nbsp;&nbsp; performance<sub>A</sub> / performance<sub>B</sub> = tijd<sub>B</sub> / tijd<sub>A</sub></p>
      <p>A doet er 10 s over en B 15 s. Dan is A 15 / 10 = 1,5 keer sneller dan B.</p>
      <h2>CPI met soorten instructies</h2>
      <p>Niet elke soort instructie duurt even lang. Stel dat soort X 1 cyclus kost, Y 2 en Z 3. Een compiler kan kiezen:</p>
      ${tabel(['', 'X', 'Y', 'Z', 'Instructies', 'Cycli', 'CPI'], [['Versie 1', 2, 1, 2], ['Versie 2', 4, 1, 1]].map(([n, x, y, z]) => { const i = x + y + z, c = x + 2 * y + 3 * z; return [n, x, y, z, i, c, komma(c / i, 2)]; }))}
      <p>Versie 2 voert één instructie meer uit, maar is toch sneller: 9 cycli tegen 10.</p>
      <h2>De wet van Amdahl</h2>
      <p>Een programma duurt 100 s, waarvan 80 s vermenigvuldigen. Je maakt vermenigvuldigen n keer sneller. De andere 20 s blijven.</p>
      ${kader('Amdahl’s Law', '<p>nieuwe tijd = (tijd die verbetert) / n + (tijd die gelijk blijft)</p>')}`);
    const d = demo(root, 'Hoeveel win je?', '<p>Het programma duurt eerst 100 s.</p>');
    regelaars(d, [['f', 'Deel dat verbetert (%)', 0, 100, 5, 80], ['n', 'Hoeveel keer sneller', 1, 100, 1, 4]], v => {
      const t = v.f / v.n + 100 - v.f; let u = $('[data-u]', d); u ??= add(d, '<div data-u style="margin-top:12px"></div>');
      u.innerHTML = `${kansbalken([['Eerst', 1, '100 s'], ['Nu', t / 100, `${komma(t, 1)} s`]])}<p style="margin-top:12px">${v.f} / ${v.n} + ${100 - v.f} = ${komma(t, 1)} s. Het programma is <b>${komma(100 / t, 2)} keer</b> sneller. ${v.f < 100 ? `Meer dan ${komma(100 / (100 - v.f), 2)} keer kan nooit.` : 'Alles verbetert, dus de winst is volledig.'}</p>`;
    }, 0);
    tekst(root, `<p>Vijf keer sneller lukt dus niet als je enkel die 80 % verbetert. Dan zou 80 / n gelijk moeten zijn aan 0. Verbeter daarom eerst wat het meeste tijd kost: <b>make the common case fast</b>.</p>
      <h2>Vermogen</h2>
      <p class="formule">vermogen ∝ ½ · capacitive load · spanning² · frequentie</p>
      <p>Een nieuwe processor heeft 85 % van de capacitive load, en ook spanning en frequentie dalen tot 85 %. Het vermogen wordt 0,85 · 0,85² · 0,85 = 0,85⁴ ≈ ${komma(.85 ** 4, 2)} keer het oude. Vroeger verlaagde men zo de spanning. Dat kan niet veel verder meer, want dan lekken de transistoren te veel stroom.</p>
      ${kader('MIPS is geen goede maat', '<p>MIPS is het aantal miljoen instructies per seconde. Het zegt niet hoeveel werk een instructie doet, het verschilt per programma, en een hoger getal kan zelfs bij een trager programma horen. Enkel de tijd telt.</p>', 'let')}`);
    quiz(root, 'Even controleren', [
      { v: 'De helft van een programma wordt 10 keer sneller. Hoeveel sneller is het geheel?', juist: 0, uitleg: '50 / 10 + 50 = 55 s in plaats van 100 s.', opties: [['1,82 keer'], ['5 keer'], ['10 keer']] },
      { v: 'Een processor van 4 GHz met CPI 2 voert hoeveel MIPS uit?', juist: 1, uitleg: 'clock rate / (CPI · 10⁶) = 4·10⁹ / (2·10⁶) = 2000.', opties: [['8000'], ['2000'], ['500']] },
    ]);
  },
});
