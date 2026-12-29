module eq8(
  input  logic [7:0] a, b,
  output logic       eq
);
  logic [7:0] same;
  generate
    genvar i;
    for (i = 0; i < 8; i = i + 1)
      xnor g (same[i], a[i], b[i]);
  endgenerate
  assign eq = &same;   // all bits equal?
endmodule
