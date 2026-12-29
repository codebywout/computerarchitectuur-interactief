module basic_multiplication(
  input logic clk,load,
  input logic[31:0] a, b,
  output logic[63:0] y,
  output logic valid
);
  logic shiftleft,write,shiftright,test;
  logic[63:0] aluright, aluleft, aluout;
  
  multiplicand multiplicand(clk,shiftleft,load,a,aluright);
  adder adder(aluleft,aluright,aluout);
  product product(clk,load,write,aluout,aluleft);
  multiplier multiplier(clk,shiftright,load,b,test,valid);
  control control(clk,load,test,write,shiftleft,shiftright);
  assign y = aluleft;
endmodule
