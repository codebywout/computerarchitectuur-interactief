module mux (input logic i0, i1, sel,
            output logic o
           );
  assign o = sel ? i1 : i0;
endmodule
