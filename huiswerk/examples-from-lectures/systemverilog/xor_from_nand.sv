module xor_from_nand(input logic i1,i2,
                     output logic o);
  logic w1,w2,w3; // wires (or nodes) of the circuit
  nand(w1,i1,i2); // 4 nand gates, first parameter is the output wire
  nand(w2,i1,w1);
  nand(w3,w1,i2);
  nand(o,w2,w3);
endmodule