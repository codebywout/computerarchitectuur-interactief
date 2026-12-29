/* Module 3 · herhaling */
deel(3, 'begrip', 'Begrip toetsen', {
  lead: 'Compiler, assembler, linker en loader: elke stap verlaagt de abstractie een beetje.',
  bron: 'Module 3 herhaald',
  bouw(root) {
    quiz(root, 'Wie doet wat?', [['Vervangt li door lui en addi', 1, ''], ['Beslist of een variabele in een register of op de stack komt', 0, ''], ['Bepaalt het definitieve adres van een globale variabele', 2, ''], ['Kopieert de code van de schijf naar het geheugen', 3, ''], ['Maakt relocation entries', 1, 'De linker verwerkt ze daarna.'], ['Meldt dat een functie nergens gedefinieerd is', 2, 'Enkel de linker ziet alle modules samen.']].map(([v, juist, uitleg]) => ({ v, juist, uitleg: uitleg || `Dat is het werk van de ${['compiler', 'assembler', 'linker', 'loader'][juist]}.`, opties: [['Compiler'], ['Assembler'], ['Linker'], ['Loader']] })));
    waarOnwaar(root, [
      ['s0 is caller-saved.', 0, 's0 is preserved, dus callee-saved.'],
      ['p + 1 verhoogt het adres in p altijd met 1.', 0, 'Het adres stijgt met de grootte van het type.'],
      ['Een object module kan je rechtstreeks uitvoeren.', 0, 'Er kunnen nog adressen ontbreken.'],
      ['Bij dynamic linking deelt een bibliotheek haar code tussen processen.', 1, 'Er staat één kopie in het geheugen.'],
    ]);
    vragen(root, 'Compileer met de hand', [
      [`Vertaal naar RV64. ${code('long max(long a, long b) {\n    if (a < b) return b;\n    return a;\n}')}`, code('max:\n  bge  a0, a1, klaar   # niet a < b\n  mv   a0, a1\nklaar:\n  ret')],
      [`Vertaal naar RV64. Welke registers moet je bewaren? ${code('long g(long x) {\n    return f(x) + x;\n}')}`, `${code('g:\n  addi sp, sp, -16\n  sd   ra, 8(sp)\n  sd   s0, 0(sp)\n  mv   s0, a0        # bewaar x\n  call f\n  add  a0, a0, s0\n  ld   s0, 0(sp)\n  ld   ra, 8(sp)\n  addi sp, sp, 16\n  ret')}<p>ra, want <code>call</code> overschrijft hem. En s0, want die moet voor onze oproeper onveranderd blijven. x moet de oproep van f overleven, dus a0 of een t-register volstaat niet.</p>`],
    ]);
    kern(root, [
      '<b>Compiler</b>: C naar assembly. <b>Assembler</b>: assembly naar object module. <b>Linker</b>: object modules samen tot een executable. <b>Loader</b>: executable in het geheugen, en starten.',
      'Een <b>pointer</b> is een adres met een type. p + 1 gaat één element verder, niet één byte.',
      '<b>Calling conventions</b>: argumenten in a0–a7, resultaat in a0, return address in ra.',
      '<b>Callee-saved</b> (sp, s0–s11): de opgeroepen functie bewaart ze. <b>Caller-saved</b> (ra, t- en a-registers): de oproeper bewaart ze als hij ze nog nodig heeft.',
    ]);
  },
});
