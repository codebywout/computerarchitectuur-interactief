module myand
  (
    input logic x,y,  // ports
    output logic out
  );
  logic w;            // internal
  nand n1 (w,x,y);    // gates:
  not  n2 (out,w);    // output first
endmodule
