.global write
.global _start
.global read
.text
_start:
    # argc = *(sp)
    lw a0, 0(sp)
    # argv = sp + 4
    addi a1, sp, 4
    .extern main
    # call main(argc, argv)
    call main
    # on return, a0 contains exit code
    li a7, 93
    ecall
write:
    # Linux write(fd=a0, buf=a1, count=a2) -> syscall 64
    # NOTE: Linux on RISC-V preserves most registers (including ra) across syscalls, so we do not need to save/restore them here.
    li a7, 64
    ecall
    ret
read:
    # Linux read(fd=a0, buf=a1, count=a2) -> syscall 63
    # NOTE: Linux on RISC-V preserves most registers (including ra) across syscalls, so we do not need to save/restore them here.
    li a7, 63
    ecall
    ret