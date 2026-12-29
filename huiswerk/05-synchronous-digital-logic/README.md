# Homework assignment: Digital design in SystemVerilog

The objective of this homework is to build up some basic experience with
describing hardware in SystemVerilog. At the same time, the homework will deepen
your understanding of the design of the addition and multiplication hardware
discussed in the textbook (and in class).

## Preparation

Make sure that you have read Sections 3.1–3.3, and Sections A.1–A.3, A.5, and
A.7–A.8 of the textbook, and that you have attended (or watched the recording
of) the lecture(s) on synchronous digital hardware.

**In particular: exercise 4 will be really hard to do without the explanation
given in the lectures.** (Exercise 5's optimized design is not covered in the
lectures; study Fig 3.5 in the textbook and the specification comments in the
template code.)

**NOTE: later exercises rely on solutions to earlier exercises, so complete the
exercises in order.**

## Running the tests

```sh
/opt/ca-venv/bin/pytest TESTS/05-synchronous-digital-logic
```

The test files are numbered by *module*, not by exercise:

| Exercise | Test files |
|----------|------------|
| 1 | `test_1_one_bit_adder`, `test_2_one_bit_ALU` |
| 2 | `test_3_eight_bit_ALU` |
| 3 | `test_4_one_bit_ALU_with_sub`, `test_5_final_eight_bit_ALU` |
| 4 | `test_6_multiplicand`, `test_7_multiplier`, `test_8_basic_multiplication` |
| 5 | `test_9_optimized_multiplication` |

So if a higher-numbered test fails while you are still working on an earlier
exercise, that is expected — run only your exercise's test files, e.g.
`/opt/ca-venv/bin/pytest TESTS/05-synchronous-digital-logic/test_3_eight_bit_ALU.py`.

## Exercise 1: Implement a simple one-bit ALU

Figure A.5.6 from the textbook shows a diagram for a hardware module that
implements a simple 1-bit ALU. The objective of this exercise is to implement
this module in SystemVerilog.

Study the code in files `one_bit_adder.sv`, and then `one_bit_ALU.sv`, and solve
the assignment by resolving all TODO's in the code.

Run the provided tests. They will first compile your code. If there are no
compilation errors, a simulation will run all tests.

To inspect waveforms, open the module in VS Code and run the **Simulate HDL**
task. This writes `<module>.fst` to the `sim_build` directory, which you can
open in the Explorer with the Surfer extension. The task drives the simulation
with the module's Python driver from the `drivers/` directory (in the homework,
these drivers play the role of testbenches); feel free to edit the driver to
experiment with different inputs. When you run **Simulate HDL**, make sure the
module's `.sv` file — not the driver — is the active editor tab.

Make sure your solution passes all tests.

## Exercise 2: Implement a basic 8-bit ALU

Figure A.5.7 from the textbook shows a diagram for a hardware module that
implements a simple 32-bit ALU. The objective of this exercise is to implement a
similar module in SystemVerilog, but we restrict to 8-bit for simplicity.
(Extending to 32-bit is straightforward)

Study the code in `eight_bit_ALU.sv`, and solve the assignment by resolving all
TODO's in the code.

Run the provided tests. If there are no compilation errors, a simulation will
run all tests. Since the tests exhaustively test all possible inputs, the
simulation might take a while.

Make sure your solution passes all tests.

## Exercise 3: Extend the 8-bit ALU to support subtraction

Next, we will extend the 8-bit ALU to support subtraction and a zero test.
This will implement all the ALU functionality that we will use in the RISC-V
processor implementation we study later in the course.

Study the code in `final_eight_bit_ALU.sv`, and solve the assignment by
resolving all TODO's in the code. Some of the code is similar to the code in
Exercise 2, but it should now be modified/extended to handle subtraction and the
zero test.

First, implement a one-bit ALU that supports subtraction in
`one_bit_ALU_with_sub.sv`, based on the design shown in Fig A.5.9 of the textbook.

Note: unlike exercises 4 and 5, this exercise leans on the textbook rather than
the lecture. The key idea of Fig A.5.9 is that subtraction reuses the adder: in
two's complement, `a - b = a + ~b + 1`, so the ALU inverts `b` (*Binvert*) and
sets the carry into bit 0 to 1.

The extended ALU is controlled by a 4-bit `Operation` input:

- `Operation[1:0]` selects the operation type: `00` = AND, `01` = OR, `10` = ADD.
- `Operation[2]` sets *Binvert* and the carry into bit 0 (set it for subtraction).
- `Operation[3]` sets *Ainvert* (rarely used).

Common values: `0` = AND, `1` = OR, `2` = ADD, `6` = SUB.

Next, combine 8 of these one-bit ALUs to make an 8-bit ALU.

## Exercise 4: Implement multiplication as in Fig 3.3

We now build some stateful, sequential systems. We start with the simple but
inefficient implementation of multiplication shown in Fig. 3.3 of the textbook.

As discussed in class, the figure abstracts away the mechanisms for loading
values into the multiplication hardware. We will assume that a client of the multiplication
hardware uses the following protocol:

- The client provides the two 32-bit numbers to be multiplied on input ports `a`
  and `b`, and asserts the `load` input signal for at least one clock cycle. The
  multiplication algorithm starts as soon as the `load` signal is again
  deasserted.
- It will then take quite a few clock cycles before the multiplication is done.
  The multiplication hardware indicates that it is ready by asserting the
  `valid` signal. This indicates to the client that the result is now available
  on the `y` output port.

First, make sure you understand the provided code in `basic_multiplication.sv`
(and the modules it depends on). It is then your job to complete the
implementation by resolving all TODO's.

It is recommended to start by implementing the `multiplicand` module and the
`multiplier` module. Separate tests are provided for these modules.

## Exercise 5: Implement optimized multiplication as in Fig 3.5

Finally, implement the optimized version of the multiplication hardware as shown
in Fig 3.5 of the textbook. You are again provided with template code in
`optimized_multiplication.sv`. Complete the TODO's until all tests succeed.
