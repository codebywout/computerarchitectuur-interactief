// NOTE: this file redefines the helper modules adder/control/multiplicand/product
// with different ports than the standalone .sv files of the basic design.
// Always compile it on its own (as the provided tests and the Simulate HDL task do) —
// compiling it together with those files gives duplicate-module errors.
module adder(
  input logic [31:0] a, b,
  output logic [32:0] y
);
    assign y = a + b;
endmodule

module control(
  input logic clk,load,test,
  output logic write,shiftright,valid
);
  // TODO: Complete the implementation of this module.
  // Down-counter: on load, counter <= 32; else count down and stop at 0.
  // valid is asserted when the counter is 0 (the product is complete).
  // While not valid: shiftright is asserted every cycle, and write is
  // asserted when test is 1 (the current multiplier bit, see `product`).
endmodule

module multiplicand(
  input logic clk,load,
  input logic[31:0] a,
  output logic[31:0] y
);
  // TODO: Complete the implementation of this module.
  // Synchronous 32-bit register: on load, y <= a; else hold. Unlike the
  // basic design, the multiplicand never shifts — in the optimized design
  // the product register shifts right instead.
endmodule

module product(
  input logic clk,load,write,shiftright,
  input logic[31:0] b,
  input logic[32:0] aluout,
  output logic[63:0] y,
  output logic[31:0] aluleft,
  output logic test
);
  // TODO: Complete the implementation of this module.
  // One 65-bit register p ({carry, upper 32, lower 32} as in Fig 3.5):
  //  - on load, p <= {33'h0, b} — the multiplier starts in the low half;
  //  - while shiftright: if write, the 33-bit adder result first replaces
  //    the top 33 bits, i.e. p <= {1'h0, aluout, p[31:1]}; otherwise just
  //    shift right, p <= {1'h0, p[64:1]}.
  // Outputs: y = p[63:0] (the product when valid), aluleft = p[63:32]
  // (upper half, fed back to the adder), test = p[0] (current multiplier bit).
endmodule

module optimized_multiplication(
  input logic clk,load,
  input logic[31:0] a, b,
  output logic[63:0] y,
  output logic valid
);
  logic write,shiftright,test;
  logic[31:0] aluright, aluleft;
  logic[32:0] aluout;
  
  multiplicand multiplicand(clk,load,a,aluright);
  adder adder(aluleft,aluright,aluout);
  product product(clk,load,write,shiftright,b,aluout,y,aluleft,test);
  control control(clk,load,test,write,shiftright,valid);
endmodule
