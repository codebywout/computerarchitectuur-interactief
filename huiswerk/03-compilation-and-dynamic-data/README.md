# Homework assignment: Compilation and dynamic data structures

This homework deepens your understanding of the compilation process: how C code
maps onto RISC-V assembly. It has two exercises, which we recommend doing in
order:

1. **Manual compilation** — a short warm-up in which you hand-compile a small C
   program to RISC-V assembly.
2. **Dynamic data structures** — the main exercise: implementing a small C
   library for linked lists in RISC-V assembly.

## Running the Tests

Run the tests for both exercises with:

```sh
/opt/ca-venv/bin/pytest TESTS/03-compilation-and-dynamic-data
```

The tests compile your assembly implementations together with small C harnesses,
run the resulting RISC-V executables under QEMU, and check their behavior.

## Exercise 1: Manual compilation (warm-up)

In the lectures you saw how a compiler translates C into RISC-V assembly. In this
warm-up you perform that translation by hand.

Open `manual-compilation.s`. Its comments contain a small C program — two global
variables and the functions `double_it`, `sum`, and `f`. Translate that C into
RISC-V assembly in the same file, making sure to:

- implement `double_it`, `sum`, and `f`;
- follow the RISC-V calling conventions (preserve registers as required);
- return the final result of `f` in `a0`.

### Debugging

Open `manual-compilation.s` in VS Code and press `F5` (or start the `Debug 64`
configuration from the Run and Debug tab). This compiles your assembly together
with the C driver in `drivers/manual-compilation-main.c`, which simply calls
`f()`, and launches it under QEMU with the VS Code debugger attached.

## Exercise 2: Dynamic data structures

This exercise focuses on translating a small C library for linked lists to
RISC-V assembly language.

Compared to the earlier RISC-V exercises, this one is more advanced. In addition
to basic assembly programming, it requires careful attention to:

- calling conventions
- structure layout and padding
- pointer manipulation
- dynamic memory allocation through `malloc` and `free`
- interaction between C and assembly code

### Files

- `linked_list.h`: the data structures and function declarations
- `linked_list.c`: a C reference implementation to study
- `dynamic-data-structures.s`: the file you should implement in RISC-V assembly

### Objective

The linked-list API consists of these functions:

- `list_create`
- `list_append`
- `list_length`
- `list_get`
- `list_print`
- `list_remove_item`

Study the C implementation in `linked_list.c`, understand how the data
structures are laid out in memory, and then implement the same behavior in
`dynamic-data-structures.s`.

A note on the header: the `status` type in `linked_list.h` is an `enum` — a
set of named integer constants (`OK` is 1, the error codes are negative). The
`.equ` lines at the top of `dynamic-data-structures.s` define the same
constants for the assembler, so your assembly can use the same names. We suggest implementing the functions in the order
given in the Suggested Workflow section below.

### Debugging

Open `dynamic-data-structures.s` in VS Code and press `F5` (or start the
`Debug 64` configuration from the Run and Debug tab). This will compile your
assembly together with the C driver in `drivers/dynamic-data-structures-main.c`
and launch it under QEMU with the VS Code debugger attached.

The driver makes a series of straightforward list calls so you can step through
each function. Edit `drivers/dynamic-data-structures-main.c` to focus on
whichever function you are currently working on.

### Notes

- This is an RV64 exercise, so pointers are 64 bits wide.
- `struct ListNode` contains a 32-bit value and a pointer, so you must account
  for alignment and padding correctly.
- The tests call your assembly from C, so the RISC-V calling conventions matter.
- The functions `malloc`, `free` and `printf` are provided by the C library.
  Your assembly code should call them like normal external functions.

### Suggested Workflow

Implement one function at a time in this order:

1. `list_create`
2. `list_length`
3. `list_append`
4. `list_get`
5. `list_print`
6. `list_remove_item`

After each step, run the tests again.

If something crashes after the first successful operation, structure offsets and
padding are a likely cause.
