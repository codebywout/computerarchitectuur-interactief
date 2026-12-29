from compiler import *
from assembler import *
from linker import *
from utils import *

from pprint import pp  # For pretty printing of recursive data classes like the AST

src = """
int main() {
  return 42;
}
"""
asm = compile(src) # // breakpoint
show_riscv(asm)
# A key responsibility of the C library is to call main() and do an
# exit system call on return
libasm = """
.global _start
.extern main
_start:
    call main    # on return, a0 contains exit code
    li a7, 93    # exit system call
    ecall
"""
obj = assemble(asm)
libobj = assemble(libasm)
show_object_module(obj)
show_object_module(libobj)
exe = link([libobj,obj])    # try also in other order
show_executable(exe)
print(load_qemu(exe))       # print return value of the program

# Watch expressions during lexical analysis (tokens and remaining source string):
# // watch: tokens ; src[last_end:]
# Watch expressions during parsing (remaining source, remaining tokens):
# // watch: self.src[self.toks[self.i].pos:] ; self.toks[self.i:]
# Watch assembly output grow during codegen:
# // watch: self.asm
