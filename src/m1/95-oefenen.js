/* Module 1 · extra oefeningen met uitgewerkte oplossing */
deel(1, 'oefenen', 'Oefeningen met oplossing', {
  lead: 'Een formule kennen is iets anders dan ze gebruiken. In deze oefeningen reken je in meerdere stappen, en moet je zelf kiezen welke formule past.',
  bron: 'Eigen oefeningen bij module 1',
  bouw(root) {
    const IC = 10, mix = [[.5, 1], [.3, 4], [.2, 2]], cpi = m => m.reduce((s, [f, c]) => s + f * c, 0), oud = cpi(mix), nieuw = cpi([[.5, 1], [.3, 2], [.2, 2]]), tijd = (c, ghz) => IC * c / ghz;
    tekst(root, `<p>Neem pen en papier, en klik de oplossing pas open als je zelf een antwoord hebt. De opgaven en oplossingen zijn eigen werk van deze site, geen officiële examenvragen.</p>`);
    vragen(root, 'Rekenen met CPU time', [
      [`Een programma voert 10 miljard instructies uit op een processor van 2 GHz. Zo is het verdeeld. ${tabel(['Soort', 'Aandeel', 'Cycli'], [['Rekenen', '50%', '1'], ['Load en store', '30%', '4'], ['Branch', '20%', '2']])} Wat zijn de CPI en de CPU time?`,
        `<p>De CPI is een gemiddelde waarin elke soort meetelt volgens haar aandeel.</p><p class="formule">CPI = 0,5 × 1 + 0,3 × 4 + 0,2 × 2 = ${komma(oud, 1)}</p><p>De CPU time is dan 10 · 10⁹ × ${komma(oud, 1)} / (2 · 10⁹) = ${komma(tijd(oud, 2), 1)} s.</p>`],
      ['We werken verder met datzelfde programma. Ontwerper A maakt het geheugen sneller, zodat een load of store nog 2 cycli kost. Ontwerper B verhoogt de clock rate naar 2,5 GHz en laat de cycli gelijk. Wie wint?',
        `<p>Bij A daalt de CPI naar 0,5 × 1 + 0,3 × 2 + 0,2 × 2 = ${komma(nieuw, 1)}. Het programma duurt dan 10 × ${komma(nieuw, 1)} / 2 = ${komma(tijd(nieuw, 2), 1)} s.</p><p>Bij B blijft de CPI ${komma(oud, 1)}. Het programma duurt 10 × ${komma(oud, 1)} / 2,5 = ${komma(tijd(oud, 2.5), 1)} s.</p><p>A wint. Tegenover het begin is dat ${komma(tijd(oud, 2), 1)} / ${komma(tijd(nieuw, 2), 1)} = ${komma(oud / nieuw, 1)} keer zo snel. Load en store kosten hier 1,2 van de ${komma(oud, 1)} cycli per instructie, dus meer dan de helft. Daar valt het meeste te winnen.</p>`],
      ['Twee compilers vertalen hetzelfde programma voor dezelfde processor van 2 GHz. Compiler 1 maakt code die 4 miljard instructies uitvoert, met CPI 1,5. Bij compiler 2 zijn het er 5 miljard, met CPI 1,1. Welke code is sneller, en hoeveel?',
        '<p>Compiler 1 heeft 4 × 1,5 = 6 miljard cycli nodig, en dat duurt 6 / 2 = 3 s. Compiler 2 heeft 5 × 1,1 = 5,5 miljard cycli nodig, en dat duurt 2,75 s.</p><p>De code van compiler 2 is 3 / 2,75 = 1,09 keer zo snel, hoewel ze een kwart meer instructies uitvoert. Omdat de clock rate gelijk is, volstaat het hier om de cycli te vergelijken.</p>'],
      ['Een programma duurt 12 s op een processor van 3 GHz. Een nieuwe processor moet het in 8 s doen, maar heeft 1,2 keer zoveel cycli nodig. Welke clock rate heeft hij nodig?',
        `<p>Nu kost het programma 12 × 3 · 10⁹ = 36 · 10⁹ cycli. Op de nieuwe processor zijn dat er 1,2 × 36 · 10⁹ = ${komma(43.2, 1)} · 10⁹.</p><p>Die moeten in 8 s klaar zijn, dus tikt de klok ${komma(43.2, 1)} · 10⁹ / 8 = ${komma(5.4, 1)} · 10⁹ keer per seconde. Dat is ${komma(5.4, 1)} GHz.</p>`],
    ]);
    vragen(root, 'Kiezen en vergelijken', [
      ['Een server heeft 4 cores. Elke aanvraag kost één core 20 ms, en er staan altijd aanvragen te wachten. Hoeveel aanvragen per seconde verwerkt hij? Vergelijk daarna 8 van die cores met 4 cores die dubbel zo snel zijn.',
        `<p>Eén core doet 1000 / 20 = 50 aanvragen per seconde. Vier cores doen er samen 200. Dat is de throughput.</p>${tabel(['', 'Tijd per aanvraag', 'Per seconde'], [['4 cores', '20 ms', '200'], ['8 cores', '20 ms', '400'], ['4 snellere cores', '10 ms', '400']])}<p>De throughput verdubbelt in beide gevallen. De tijd om één aanvraag uit te voeren, wordt enkel korter met de snellere cores.</p>`],
      ['Welke factoren van de CPU time kunnen veranderen als je een betere compiler gebruikt? En als je dezelfde processor met een hogere clock rate laat lopen?',
        '<p>De compiler kiest de instructies. Hij verandert dus de instruction count, en ook de CPI, omdat hij andere soorten instructies kan kiezen. De clock cycle time verandert niet.</p><p>Met een hogere clock rate wordt de clock cycle time korter. De instruction count blijft gelijk, want het programma is hetzelfde. In deze eenvoudige berekening blijft de CPI ook gelijk. In werkelijkheid kan ze stijgen, want het geheugen wordt niet mee sneller.</p>'],
      ['Computer A heeft een clock rate van 4 GHz, computer B maar 3 GHz. Een verkoper besluit dat A sneller is. Wat wil je nog weten?',
        '<p>Je wil van beide de CPI kennen, en het aantal instructies dat ze uitvoeren voor hetzelfde programma. Hebben beide computers dezelfde ISA en voeren ze dezelfde machine code uit, dan is de instruction count gelijk en telt enkel nog de CPI.</p><p>Stel dat A gemiddeld 2 cycli per instructie nodig heeft, en B 1,2. Dan kost een instructie op A 2 / 4 = 0,5 ns, en op B 1,2 / 3 = 0,4 ns. B is dan sneller.</p>'],
    ]);
    vragen(root, 'Grenzen', [
      [`Een programma duurt 50 s, waarvan 40 s in één functie. Hoeveel keer zo snel moet die functie worden om het geheel 2,5 keer zo snel te maken? En kan het geheel 5 keer zo snel worden? ${NIET}`,
        '<p>Het geheel moet dan 50 / 2,5 = 20 s duren. De andere code kost 50 − 40 = 10 s, en die verandert niet. Voor de functie blijft er 20 − 10 = 10 s over. Ze moet dus 40 / 10 = 4 keer zo snel worden.</p><p>Voor 5 keer zo snel mag het geheel maar 10 s duren. Die 10 s gaan al volledig naar de andere code. De functie zou dus geen tijd meer mogen kosten, en dat kan niet.</p>'],
      [`Je verlaagt de spanning en de frequentie van een chip allebei met 20%. Hoeveel dynamisch vermogen blijft er over, en hoeveel trager loopt een programma met dezelfde CPI? ${NIET}`,
        `<p>Het vermogen hangt af van het kwadraat van de spanning en van de frequentie. Er blijft dus 0,8² × 0,8 = ${komma(.8 ** 3, 3)} over, ongeveer de helft.</p><p>De clock rate is nog 0,8 keer de oude. Een programma duurt dus 1 / 0,8 = 1,25 keer zo lang. Je geeft een vijfde van de clock rate op en spaart de helft van het vermogen uit. Daarom kunnen twee tragere cores een beter idee zijn dan één snelle.</p>`],
    ]);
  },
});
