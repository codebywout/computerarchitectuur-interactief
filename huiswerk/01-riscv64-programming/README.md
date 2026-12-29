# Homework assignment: Basic RISC-V programming

The objective of this homework is to build up some basic experience with
programming in RISC-V assembly language. We will use the 64-bit variant, where
registers are 64 bits wide.

Each file with a `.s` extension contains one exercise. The file comments explain
what to implement and provide a starting template.

The files have been numbered in order of increasing difficulty, so it is
recommended to solve them in that order.

**Important:** because of the way these exercises are tested, you should only
use caller-saved registers, i.e. `t0`-`t6` and `a0`-`a7`, unless the exercise
explicitly tells you otherwise.

You can debug a program by setting a breakpoint and pressing `F5` to launch the
VS Code debugger (or start the `Debug 64` configuration from the Run and Debug
tab). This will compile your `.s` file together with a small C driver from the
`drivers/` directory that calls your function on a sample input. You can edit
the driver to try different inputs before launching the debugger.

Automatic tests have been provided to test your solution. These tests test all
the programs on multiple inputs. You can run tests in multiple ways:

- By running the `test` Test Task in VS Code while having one of the assignment
  files open.
- By running `/opt/ca-venv/bin/pytest TESTS/01-riscv64-programming` from the
  repository root directory in a terminal.
- By using the Testing tab of VS Code.
