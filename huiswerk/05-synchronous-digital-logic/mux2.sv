module mux2(
  input logic i0,i1,
  input logic sel,
  output logic o
);
assign o = sel? i1:i0;
endmodule
