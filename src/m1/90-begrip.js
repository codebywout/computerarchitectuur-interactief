/* Module 1 · herhaling */
deel(1, 'begrip', 'Begrip toetsen', {
  lead: 'Met deze vragen ga je na of je module 1 zonder hulp kan uitleggen. Beantwoord elke vraag eerst zelf, en klik ze pas daarna open.',
  bron: 'Herhaling van module 1',
  bouw(root) {
    vragen(root, 'Computers en hun onderdelen', [
      ['Op welke drie ideeën steunt de informatierevolutie?', '<p>Bijna alle informatie kan je als bits voorstellen, één machine kan in principe elk programma uitvoeren, en één netwerk verbindt al die machines.</p>'],
      ['Een muziekspeler uit 1980 kan je de weg niet wijzen. Je smartphone wel, zodra je een app installeert. Waarom?', '<p>Een smartphone is een universele computer. De hardware blijft gelijk en het programma bepaalt wat hij doet. De muziekspeler is voor één taak gebouwd.</p>'],
      [`Een thermostaat bevat een computer. Welke soort is dat, en wat telt daar het meest? ${NIET}`, '<p>Een embedded computer. Hij hoeft maar net snel genoeg te zijn, maar moet goedkoop, zuinig en betrouwbaar zijn.</p>'],
      ['Noem de vijf onderdelen van een computer. Welke twee vormen de processor?', '<p>Input, output, memory, datapath en control. Datapath en control vormen samen de processor.</p>'],
      ['Je typt een tekst en de stroom valt uit voor je bewaart. Waarom ben je hem kwijt?', '<p>Hij stond enkel in primary memory, en dat is volatile. Bewaren betekent kopiëren naar secondary memory.</p>'],
      [`Hoeveel bytes telt een beeld van 1920 bij 1080 pixels met 24 bits per pixel? ${NIET}`, `<p>24 bits is 3 bytes, dus 1920 × 1080 × 3 = 6 220 800 bytes, ongeveer ${komma(1920 * 1080 * 3 / 1e6, 1)} MB.</p>`],
    ]);
    vragen(root, 'Lagen', [
      ['Waarom bekijk je een computer in lagen?', '<p>Hij is te ingewikkeld om in één keer te begrijpen. Elke laag verbergt de details van de laag eronder, zodat je enkel hoeft te kennen wat voor jouw doel telt.</p>'],
      ['Waarom zit er een ISA tussen C en de schakeling?', '<p>Een schakeling die rechtstreeks C uitvoert, is te moeilijk om te bouwen. De instructies van een ISA zijn eenvoudig genoeg. De compiler vertaalt C naar die instructies.</p>'],
      ['Op welke laag bestaat het type <code>int</code>?', '<p>In de programmeertaal C. In de ISA zijn er enkel registers en geheugen met bits, en in de schakeling enkel draden met een hoge of lage spanning.</p>'],
      ['Wat doet een compiler, en wat doet een assembler?', '<p>De compiler vertaalt een high-level language naar assembly. De assembler vertaalt assembly naar machine language, dus naar bits.</p>'],
      ['Je vervangt je processor door een snellere met dezelfde ISA. Moet je je programma’s opnieuw compileren?', '<p>Nee. De instructies en hun gedrag blijven gelijk. Enkel de implementatie is anders, en dus de snelheid.</p>'],
      ['Je wil een C-programma van RISC-V naar x86 verhuizen. Wat heb je nodig?', '<p>Een compiler voor x86. De ISA is anders, dus de instructies en hun bits ook. De C-code kan je meestal houden.</p>'],
    ]);
    vragen(root, 'Technologie', [
      ['Waarom blijft kennis over computerarchitectuur nuttig, terwijl computers zo snel veranderen?', '<p>De structuur van een computer en de abstractielagen zijn al tientallen jaren stabiel. De winst komt vooral van de technologie eronder, dus van kleinere, goedkopere en snellere transistoren.</p>'],
      ['Het aantal transistoren verdubbelt elke twee jaar. Hoeveel keer meer zijn het er na 10 jaar?', '<p>Er passen 5 verdubbelingen in 10 jaar, dus 2⁵ = 32 keer meer.</p>'],
      [`Een wafer kost € 1000 en telt 100 dies met een yield van 50%. Wat kost een goede die? En als er maar 50 dies op passen, met een yield van 25%? ${NIET}`, '<p>Eerst zijn er 100 × 0,5 = 50 goede dies van elk 1000 / 50 = € 20. Daarna zijn er 50 × 0,25 = 12,5 goede dies van elk 1000 / 12,5 = € 80. De die is dubbel zo groot, maar kost vier keer zoveel.</p>'],
      [`De spanning van een chip daalt met 10%, en de rest blijft gelijk. Hoeveel dynamisch vermogen blijft er over? ${NIET}`, '<p>De spanning telt in het kwadraat: 0,9² = 0,81. Er blijft 81% over.</p>'],
      ['Waarom heeft je laptop meerdere cores?', '<p>Door de power wall kan de klok nauwelijks nog sneller, want de warmte raakt niet weg. Daarom zet men meer processoren op één chip.</p>'],
    ]);
    vragen(root, 'Performance berekenen', [
      ['Je vervangt één processor door vier gelijke, die elk een andere taak uitvoeren. Wat verbetert er zeker?', '<p>De throughput. Eén taak loopt nog altijd op één processor en duurt even lang.</p>'],
      ['Een programma voert 3 miljard instructies uit met CPI 1,5 op 3 GHz. Wat is de CPU time?', '<p>3 · 10⁹ × 1,5 / (3 · 10⁹) = 1,5 s.</p>'],
      ['Computer A heeft een clock cycle time van 250 ps en CPI 2, computer B 500 ps en CPI 1,2. Een picoseconde (ps) is een duizendste van een nanoseconde. De ISA en het programma zijn dezelfde. Welke is sneller?', '<p>Per instructie heeft A 2 × 250 = 500 ps nodig en B 1,2 × 500 = 600 ps. A is 600 / 500 = 1,2 keer zo snel.</p>'],
      ['Een programma duurt 15 s. Met een nieuwe compiler zijn er 0,6 keer zoveel instructies, maar de CPI wordt 1,1 keer zo groot. Hoe lang duurt het nu?', '<p>15 × 0,6 × 1,1 = 9,9 s.</p>'],
      [`Een programma duurt 60 s, waarvan 45 s in één functie. Je maakt die functie 3 keer zo snel. Hoeveel win je? ${NIET}`, '<p>45 / 3 + 15 = 30 s. Het geheel is dus 60 / 30 = 2 keer zo snel.</p>'],
      [`Een programma besteedt 70% van zijn tijd aan deel X en 10% aan deel Y. Wat helpt het meest: X dubbel zo snel maken, of Y 100 keer zo snel? ${NIET}`, '<p>X. Van 100 s blijft dan 35 + 30 = 65 s over. Met Y blijft er 0,1 + 90 = 90,1 s over.</p>'],
      [`Waarom is MIPS geen goede maat? ${NIET}`, '<p>Het houdt geen rekening met het aantal instructies dat een programma nodig heeft. Een computer met meer MIPS kan dus later klaar zijn.</p>'],
    ]);
    vragen(root, 'Definities zoals op het examen', [
      ['Instruction Set Architecture (ISA)', '<p>De ISA is de abstracte interface tussen de hardware en de laagste software. Ze omvat alles wat je moet weten om een correct programma in machine language te schrijven: de instructies en hun codering, de registers, en de toegang tot het geheugen en tot input en output. Ze zegt wat een instructie doet, niet hoe de processor dat uitvoert. Dat laatste is de implementatie. Daardoor kunnen processoren met een verschillende kost en snelheid dezelfde programma’s uitvoeren. RISC-V en x86 zijn voorbeelden.</p>'],
      ['Clock cycles per instruction (CPI)', '<p>CPI is het gemiddelde aantal clock cycles dat een instructie van een programma nodig heeft. Je berekent ze als het totale aantal cycli gedeeld door de instruction count. Het is een gemiddelde, omdat verschillende soorten instructies een verschillend aantal cycli kosten. CPI hangt dus af van de instruction mix, en ook van de processor en het geheugen. Samen met de instruction count en de clock cycle time bepaalt ze de CPU time. Een lagere CPI is enkel beter als de andere factoren gelijk blijven.</p>'],
      [`Amdahl’s Law ${NIET}`, '<p>Deze wet zegt dat de winst van een verbetering begrensd is door het deel van de tijd waarin je die verbetering gebruikt. De nieuwe tijd is de tijd van het verbeterde deel gedeeld door de verbetering, plus de tijd van de rest. Zelfs als het verbeterde deel geen tijd meer kost, blijft de rest over. Daarom verbeter je best wat het meeste tijd kost. De wet verklaart ook waarom meer processoren een programma niet onbeperkt versnellen.</p>'],
      ['Power wall', '<p>De power wall is de praktische grens aan het vermogen van een chip, want meer warmte kan je met betaalbare koeling niet afvoeren. Het dynamische vermogen is evenredig met de capacitive load, het kwadraat van de spanning en de frequentie. Lang kon de frequentie stijgen omdat de spanning daalde. Verder dalen lukt nauwelijks, omdat transistoren dan te veel lekken. Daardoor bleef de clock rate steken, en gingen fabrikanten over op meerdere cores per chip.</p>'],
    ], 'Schrijf zelf eerst ongeveer zes regels. De antwoorden zijn voorbeelden van deze site, geen officiële modeloplossingen.');
    kern(root, [
      'CPU time = <b>instruction count × CPI × clock cycle time</b>. Eén factor alleen zegt niets.',
      '<b>Execution time</b> is de tijd voor één taak. <b>Throughput</b> is het aantal taken per tijdseenheid.',
      'De <b>ISA</b> zegt wat instructies doen, de <b>implementatie</b> hoe een processor ze uitvoert.',
      '<b>Amdahl</b>: het deel dat je niet versnelt, begrenst de winst.',
    ]);
  },
});
