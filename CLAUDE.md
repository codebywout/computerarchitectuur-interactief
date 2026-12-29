# Richtlijnen voor deze site

- Vertrek van een vraag die de student al heeft, en laat elk deel een vraag van het vorige beantwoorden. Module 1 volgt één programma, `a + b`, door alle lagen; `OPENING` in `src/les.js` geeft elke module haar openingsvraag.
- `kader` is voor een definitie, `kader(…, 'let')` voor een waarschuwing, `kern` (“Te onthouden”) voor de samenvatting achteraan. Gewone uitleg krijgt geen kaart. Zet `kern` na de vragen, zodat hij geen antwoorden verklapt.
- Schrijf in het Nederlands voor een beginner. Technische termen blijven Engels, zoals in de slides. Gebruik één vaste term per begrip.
- Begin met een concreet voorbeeld. Schrijf een doorlopend verhaal: alinea’s met verbindingswoorden langs één lijn, weinig tussenkopjes, vet en kaders. Een interactief deel is een rustige figuur zonder kaart.
- Module 1 tot 6 staan zo (klasse `doorlopend`, gezet in src/les.js). Gebruik ze als voorbeeld.
- Gebruik enkel leerstof uit de slides en de boeksecties die erbij horen. Vermeld de bron in `bron`.
- De verplichte paragrafen van het boek staan in `src/examen/10-voorbeelden.js`. Verwijs nooit naar andere paragrafen. Onderwerpen die enkel in het boek staan, krijgen als bron “Aanvulling uit het boek §…” (bestanden `*-boek.js`).
- Uit de SystemVerilog-gids horen hoofdstuk 8 en 9 (FPGA-borden, Vivado) niet bij de cursus. Zeg het als iets buiten de selectie van de slides valt.
- De slides geven geen modeloplossingen voor de voorbeeldvragen van het examen. Zeg erbij dat een oplossing een eigen uitwerking is.
- Bereken getallen in de code (`Riscv`, `Pijp`, `Cache`) in plaats van ze over te typen.
- Een figuur toont één idee. Labels overlappen niet. Niets verspringt bij een stap.
- Kleuren komen uit de variabelen in `src/ontwerp.css`, zodat licht en donker kloppen.
- Draai na elke wijziging `node build.js` en `node test/paginas.js`, en bekijk gewijzigde figuren op 1280 en 390 pixels.
- De repository is openbaar: zet er geen slides, pdf’s, video’s, sleutels of persoonlijke gegevens in.
- Afdrukken moet blijven werken: `src/print.css` geldt enkel op papier, en `build.js` beperkt regels voor kleine schermen tot het scherm.
- De leerstof is wat in het boek (leeslijst) én in de les staat. Transcripties van de lessen staan naast deze map in `../Lesopnames/*.txt`. Ze zijn automatisch gemaakt: controleer namen en cijfers met slides en boek, en zet ze niet in de repository.
- Een deel is opgebouwd als een handboek: een vraag, een herkenbaar voorbeeld, uitleg met een figuur of demo, `uitgewerkt` (stap voor stap), een controlevraag en `kern`.
- Elke module met huiswerk heeft daarvoor een deel (`src/m*/80-huiswerk.js`, helper `huiswerk` in `src/les.js`). Zeg wat de student maakt en nodig heeft; neem geen opgavetekst of oplossingen over uit de oefeningenrepository.
