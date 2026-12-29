module product(
  input logic clk,load,write,
  input logic[63:0] aluout,
  output logic[63:0] y
);
  // TODO: Complete the implementation of this module.
  // Synchronous 64-bit accumulator: on load, y <= 0; else if write,
  // y <= aluout; else hold. load has priority over write.
endmodule
