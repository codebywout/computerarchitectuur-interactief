/* Module 2 · aanvullingen uit het boek */
deel(2, 'technieken', 'Misverstanden en ontwerpprincipes', {
  lead: 'Over snelle programma’s bestaan veel misverstanden, bijvoorbeeld dat assembly altijd sneller is dan C. Dit deel zet recht wat niet klopt.',
  bron: 'Aanvulling uit het boek §2.22 en §2.23',
  nietles: 'Dit onderdeel komt uit het boek. Enkel drie van de ontwerpprincipes kwamen ook in de les (02 Les 4, 59:36–1:00:30).',
  bouw(root) {
    tekst(root, `<p>Het boek sluit dit hoofdstuk af met enkele ideeën die logisch klinken, maar niet kloppen.</p>
      <p><b>‘Krachtigere instructies zijn sneller.’</b> x86 heeft één instructie die een heel blok geheugen kopieert. Toch is een lus met gewone loads en stores ongeveer 1,5 keer zo snel, en 2 keer zo snel met de floating-point registers van x86. Die zijn breder en kopiëren dus meer bytes tegelijk. Het aantal instructies zegt weinig, want ook de CPI en de kloktijd tellen mee, zoals je in module 1 zag.</p>
      <p><b>‘In assembly krijg je het snelste programma.’</b> Compilers zijn heel goed geworden, en om het beter te doen, moet je veel weten over de processor en zijn geheugen. Assembly schrijven kost bovendien meer tijd, en het resultaat werkt maar op één ISA. Je leert het hier vooral om te begrijpen wat een computer doet.</p>
      <p><b>‘Een succesvolle ISA verandert niet.’</b> Oude programma’s moeten blijven werken, dus er verdwijnt niets. Er komt wel voortdurend iets bij. x86 kreeg er in ruim 40 jaar gemiddeld meer dan één instructie per maand bij.</p>
      <p>Ook in je eigen code zijn er twee klassieke fouten. De eerste ken je. Words liggen 4 bytes uit elkaar, niet 1. De tweede is een pointer teruggeven naar een lokale array van een functie. Een lokale array hoort bij één oproep en staat op de stack. Na het terugkeren is die plaats weer vrij, en een volgende functie zet er haar eigen gegevens. De pointer wijst dan naar iets anders.</p>
      <h2>De drie principes op een rij</h2>
      <p>Onderweg kwam je telkens dezelfde drie ontwerpprincipes tegen.</p>
      ${tabel(['Principe', 'Waar zag je het?'], [['<b>Simplicity favors regularity</b>', 'elke instructie is 32 bits, rekenen gebeurt altijd met drie operanden, en rs1 en rs2 staan op een vaste plaats'], ['<b>Smaller is faster</b>', '32 registers, en niet veel meer'], ['<b>Good design demands good compromises</b>', 'even lange instructies, maar wel verschillende formaten']])}
      <p>Ook <i>make the common case fast</i> uit module 1 speelt mee. Constanten zijn meestal klein en passen in de instructie. Sprongen zijn meestal kort, zodat een kleine afstand volstaat.</p>
      <p>En wat je in een programmeertaal schrijft, vind je telkens terug in een van de soorten instructies.</p>
      ${tabel(['In je programma', 'In RISC-V'], [['een toekenning zoals <code>x = a + b</code>', 'rekeninstructies'], ['arrays en andere datastructuren', 'loads en stores'], ['<code>if</code>, <code>while</code> en <code>for</code>', 'conditional branches'], ['een functie oproepen of terugkeren', '<code>jal</code> en <code>jalr</code>']])}`);
    kern(root, ['Krachtigere instructies zijn niet vanzelf sneller, en assembly is dat ook niet.', 'Een ISA groeit, want oude programma’s moeten blijven werken.', 'Drie principes: <b>simplicity favors regularity, smaller is faster, good design demands good compromises</b>.']);
  },
});
