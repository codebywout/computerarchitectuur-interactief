/* Module 4 · herhaling */
deel(4, 'begrip', 'Begrip toetsen', {
  lead: 'Combinational logic berekent, flip-flops onthouden. Meer heb je niet nodig om een processor te bouwen.',
  bron: 'Module 4 herhaald',
  bouw(root) {
    waarOnwaar(root, [
      ['Met enkel NOR-poorten kan je elk combinational circuit bouwen.', 1, 'Met NOR kan je NOT maken, en daarmee OR en AND.'],
      ['Een mux is een sequential circuit.', 0, 'De uitgang hangt enkel af van de ingangen van nu.'],
      ['In always_comb gebruik je =, in always_ff &lt;=.', 1, 'Zo komt de simulatie overeen met de hardware.'],
      ['Een synchronous reset werkt onmiddellijk, ook zonder flank.', 0, 'Hij werkt pas op de volgende stijgende flank.'],
      ['Een case zonder default kan een circuit met geheugen beschrijven.', 1, 'Voor de vergeten gevallen moet het circuit de oude waarde onthouden.'],
      ['De for-lus in een always_comb-blok kost één klokcyclus per herhaling.', 0, 'De lus wordt uitgerold tot hardware die alles tegelijk doet.'],
    ]);
    vragen(root, 'Ontwerp zelf', [
      ['Schrijf een one_bit_adder in SystemVerilog.', code('module one_bit_adder(input  logic a, b, CarryIn,\n                     output logic Sum, CarryOut);\n  assign Sum      = a ^ b ^ CarryIn;\n  assign CarryOut = a & b | a & CarryIn | b & CarryIn;\nendmodule')],
      ['Schrijf een register van 8 bits dat bij shift = 1 één plaats naar rechts schuift en links din binnenlaat.', code('always_ff @(posedge clk)\n  if (shift) q <= {din, q[7:1]};')],
      ['Schrijf een teller die van 0 tot 9 telt en dan herbegint.', code("always_ff @(posedge clk)\n  if (rst || count == 4'd9) count <= 0;\n  else                      count <= count + 1;")],
    ]);
    kern(root, [
      '<b>Combinational logic</b>: de uitgang hangt enkel af van de ingangen van nu. <b>Sequential logic</b>: ook van de toestand.',
      'Een <b>D flip-flop</b> neemt d over op de klokflank en houdt die waarde tot de volgende flank.',
      'In <code>always_comb</code> gebruik je <code>=</code> en krijgt elke uitgang op elk pad een waarde. In <code>always_ff</code> gebruik je <code>&lt;=</code>.',
      'De klokcyclus moet lang genoeg zijn voor het <b>traagste pad</b> tussen twee flip-flops.',
    ]);
  },
});
