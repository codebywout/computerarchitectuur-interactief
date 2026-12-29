.global list_create
.global list_length
.global list_append
.global list_get
.global list_print
.global list_remove_item

# In file linked_list.c, you will find a simple implementation of linked lists
# in C. Study the code and make sure you understand how it works.
#
# In particular, think carefully about the in-memory layout of the structures.
# On RV64, pointers are 64 bits wide, so structure padding matters.
#
# Translate the C code to RISC-V assembly. Your code should be compatible with
# the RISC-V calling conventions, and it may call the external libc functions
# `malloc`, `free` and `printf`.

# The .equ directive defines a named constant for the assembler. The constants
# below mirror the status codes from linked_list.h, so your assembly can use
# the same names as the C code (e.g. `li a0, OK` instead of `li a0, 1`).
.equ OK, 1
.equ LIST_IS_NULL, -1
.equ OUT_OF_MEMORY, -2
.equ INDEX_OUT_OF_BOUNDS, -3
.equ RETVAL_IS_NULL, -4


.text

list_create:
        ret

list_length:
        ret

list_append:
        ret

list_get:
        ret

list_print:
        ret

list_remove_item:
        ret

