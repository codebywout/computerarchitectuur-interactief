module mux4(
  input logic i0,i1,i2,i3,
  input logic[1:0] op,
  output logic o
);

 always_comb
    case (op)
        2'b00 : o = i0;
        2'b01 : o = i1;
        2'b10 : o = i2;
        2'b11 : o = i3;
    endcase
endmodule