module multiplier(
  input logic clk,shiftright,load,
  input logic[31:0] b,
  output logic test,valid
);
  // TODO: Complete the implementation of this module.
  // Synchronous 32-bit register: on load, y <= b; else if shiftright,
  // y <= y >> 1; else hold (load has priority). test = y[0]; valid = (y == 0).
endmodule
