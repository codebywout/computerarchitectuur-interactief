# %%
# You should run this file in a new interactive window in VS Code.
# (Working dir should be the location of this file, otherwise the imports below do not work.)
from compiler import *
from assembler import *
from linker import *
from utils import *

# Demo 1: the complete pipeline on a small C program.
# The program uses a for loop, so this demo only works once you have completed
# the for-loop exercise in compiler.py — until then it explains what is missing.
src = """
int write(int fd, char *buf, int count);
char result[11];
int main() {
  int i;
  for (i = 0; i < 10; i = i + 1) {
    result[i] = 48 + i; // '0' + i
  }
  result[10] = 0; // null terminator
  write(1, result, 11); // write to stdout
}
"""
try:
    asm = compile(src)
except AssertionError as error:
    print(f"Compilation stopped: {error}")
    print("Complete the for-loop exercise in compiler.py, then re-run this cell.")
else:
    show_riscv(asm)
    obj = assemble(asm)
    libobj = assemble(from_file("toy-libc.s"))
    exe = link([obj, libobj])
    show_executable(exe)
    load_qemu(exe)

# %%
# Demo 2: the `.word` directive and the R_RISCV_32 relocation, in assembly.
# `tab` is a table of constants built with `.word`, and `ptr` holds the
# *address* of that table — an address only the linker knows, so the assembler
# records an R_RISCV_32 relocation for it (visible in the object module below).
# This demo works once you have completed the `.word` exercise in assembler.py
# and the R_RISCV_32 exercise in linker.py.
asm_src = """
.global main

.data
tab: .word 11, 22, 33
ptr: .word tab

.text
main:
  la  t0, ptr
  lw  t1, 0(t0)   # t1 = the address the linker patched in for tab
  lw  a0, 4(t1)   # a0 = tab[1] = 22
  ret             # main returns 22, so the exit code is 22
"""
try:
    word_obj = assemble(asm_src)
    show_object_module(word_obj)  # note the R_RISCV_32 relocation for `ptr`
    word_exe = link([word_obj, assemble(from_file("toy-libc.s"))])
    show_executable(word_exe)
    exit_code = load_qemu(word_exe)
    print(f"exit code: {exit_code} (expected 22 = tab[1])")
except ValueError as error:
    print(f"Stopped: {error}")
    print("Complete the `.word` exercise in assembler.py and the R_RISCV_32 "
          "exercise in linker.py, then re-run this cell.")

# %%
