module control(
  input logic clk,load,test,
  output logic write,shiftleft,shiftright
);
  // TODO: Complete the implementation of this module.
  // Sequencer for the three steps of Fig 3.3, one step per clock cycle,
  // repeating:
  //   1. write      -- store the ALU output into the product
  //                    (only when test is 1)
  //   2. shiftleft  -- shift the multiplicand left
  //   3. shiftright -- shift the multiplier right
  // load restarts the sequence at step 1.
  // See the control-unit slide of the synchronous digital hardware lecture.
endmodule
