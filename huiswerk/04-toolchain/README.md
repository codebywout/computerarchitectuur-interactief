# Homework assignment: Understanding the C -> RISC-V toolchain

This assignment is about following a small C program through the stages of a
didactic toolchain: compilation, assembly, and linking.

The toy toolchain targets 32-bit RISC-V: `int` and pointers are 4 bytes wide, and
linked programs run under `qemu-riscv32`. This differs from assignments 01–03,
which use the 64-bit (RV64) GCC toolchain.

Being didactic, the toolchain deliberately supports only a *small subset* of
RV32I (plus `mul`, `div` and `rem` from the M extension) — for instance `beq` is
the only branch instruction it knows. The docstring at the top of `assembler.py`
lists exactly which instructions and directives are supported.

The directory contains compact reference implementations of these stages:

- `compiler.py`: a tiny C-to-RISC-V compiler
- `assembler.py`: a tiny two-pass assembler
- `linker.py`: a tiny linker for the generated object files
- `toolchain.py`: convenience glue for running the pieces together
- `toy-libc.s`: small support routines used by generated programs
- `utils.py`: shared helpers (disassembly, ELF export, running under QEMU)
- `walkthrough.py`: an interactive tour of the compiler examples
- `examples/`: small example C programs used by `walkthrough.py`

The best starting point is `walkthrough.py`: run `python walkthrough.py` in a
terminal, or open the file and run its cells in a VS Code interactive window —
it shows the C source and the generated assembly for all 15 example programs
step by step. (`toolchain.py` contains two further demos; run it in an
interactive window opened from this directory.)

In this assignment you are tasked with doing small extensions to the toolchain
in order to build up an understanding of how toolchains work.

While you are working on extensions, there is a test suite you can run. It
covers both existing functionality (these tests pass even before your
extensions, and check that your changes do not break anything) and the new
functionality you must implement (these tests will fail until you have
adequately implemented the extensions).

Run the toolchain tests with:

```sh
/opt/ca-venv/bin/pytest TESTS/04-toolchain
```

You can also run them from the VS Code Testing tab.

## Extend the compiler

Study the implementation of the compiler in `compiler.py` and make sure you
understand the compilation process. Your task is to extend `compiler.py` with
support for `for` loops.

The lexer and parser already recognize the syntax. Your job is to study the
existing code generation for statements and then complete the missing code in
`CodeGen.gen_stmt` (clearly marked with a TODO).

## Extend the assembler and linker

Study the implementation of the assembler in `assembler.py` and make sure you
understand the assembly process. Your task is to extend `assembler.py` with
support for the `.word` directive. Again, parsing is already implemented, but two
pieces are left to you: in pass 1 the assembler must account for the size of each
`.word` directive so that later label addresses are correct, and in pass 2 the
`emit_word()` function (already called by the main loop) must emit the bytes.

The directive should support one or more operands. Numeric operands should be
emitted as 32-bit little-endian words in the current section. Symbol operands
should emit a placeholder word and create a relocation so that the linker can
fill in the final address later.

To make this work end-to-end, you will also need to add one small extension to
`linker.py`: support for applying a 32-bit absolute relocation for `.word`
operands that refer to symbols.

The relevant spots are clearly marked with TODO comments in both files, but make
sure you understand the overall operation of assembler and linker before you
start doing local changes.
