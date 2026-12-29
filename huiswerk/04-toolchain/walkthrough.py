# %%
# Walk through all compiler examples.
#
# Terminal usage:
#   python walkthrough.py          # print every example (source + compiled assembly)
#
# VS Code interactive window:
#   Run the file to step through the examples cell by cell.

from compiler import compile as compile_c
from utils import show_code, show_riscv

import os

HERE = os.path.dirname(os.path.abspath(__file__))

EXAMPLES = [
    ("01-minimal.c",
     "Return a constant from main.  Minimal C program."),
    ("02-variables-and-assignment.c",
     "Local variable declaration and assignment.  All vars at top of function (C89)."),
    ("03-arithmetic.c",
     "Arithmetic operators: +, -, *, /, %.  Each maps to one RISC-V instruction."),
    ("04-complex-expressions.c",
     "Parentheses control evaluation order.  Compiler uses push/pop spill for sub-expressions."),
    ("05-if-else.c",
     "Conditional execution with if/else.  Only < comparison is supported."),
    ("06-while-loop.c",
     "While loop: condition checked before each iteration."),
    ("07-for-loop.c",
     "For loop: init / condition / update.  This is the compiler exercise feature."),
    ("08-functions.c",
     "Function definitions with parameters.  Args passed in a0-a7 per RISC-V calling convention."),
    ("09-pointers.c",
     "Pointers, address-of (&), dereference (*).  Pointer type is int*."),
    ("10-arrays.c",
     "Global arrays with indexing.  arr[i] lowers to *(arr + i)."),
    ("11-pointer-arithmetic.c",
     "Pointer + int: advances by N * sizeof(element).  4 bytes per int."),
    ("12-char-type.c",
     "Char type (1 byte).  Compiler uses lb/sb instead of lw/sw."),
    ("13-nested-loops-and-control.c",
     "Nested for/while/if.  Variables cannot be declared inside blocks."),
    ("14-pointer-to-pointer.c",
     "Multiple indirection: int** pp stores address of int*."),
    ("15-write-output.c",
     "write() syscall via toy-libc.  Links with toy-libc.s for Linux syscall glue."),
]


def print_sep(c="="):
    print(c * 72)


def show_source(path):
    with open(path) as f:
        lines = f.readlines()
    print_sep()
    print("  SOURCE")
    print_sep()
    show_code("".join(lines))
    print()


def show_assembly(src):
    print_sep()
    print("  ASSEMBLY  (output of the toy compiler)")
    print_sep()
    asm = compile_c(src)
    show_riscv(asm)
    return asm

def show_example(n):
    """Show source and compiled assembly for example n (1-indexed)."""
    if n < 1 or n > len(EXAMPLES):
        print(f"Error: example {n} not found (1..{len(EXAMPLES)})")
        return

    file_name, desc = EXAMPLES[n - 1]
    path = os.path.join(HERE, "examples", file_name)
    src = open(path).read()

    print()
    print_sep("=")
    print(f"  EXAMPLE {n}: {file_name}")
    print(f"  {desc}")
    print_sep("=")
    print()

    show_source(path)
    asm = show_assembly(src)

for n in range(1, len(EXAMPLES) + 1):
    try:
        show_example(n)
    except Exception as exc:
        # Before the compiler exercise is completed, examples that use for
        # loops cannot compile yet — keep the tour going past them.
        print(f"\n  (example {n} skipped — compiling it failed: {exc})")
        print("  Complete the for-loop exercise in compiler.py, then re-run to see it.\n")