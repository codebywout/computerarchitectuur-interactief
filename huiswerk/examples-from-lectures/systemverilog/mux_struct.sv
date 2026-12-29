module mux (input logic i0, i1, sel,
            output logic o
           );
  logic not_sel, f1, f2;

  and g1(f1, i0, not_sel);
  and g2(f2, i1, sel);
  or  g3(o, f1, f2);
  not g4(not_sel, sel);
endmodule
