module multiplicand(
  input logic clk,shiftleft,load,
  input logic[31:0] a,
  output logic[63:0] y
);
  // TODO: Complete the implementation of this module.
  // Synchronous 64-bit register: on load, y <= zero-extended a; else if
  // shiftleft, y <= y << 1; else hold. load has priority over shiftleft.
endmodule
