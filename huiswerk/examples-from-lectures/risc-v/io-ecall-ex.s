.global entry
.data
a:  .string "Hello World!\n"

# just print "Hello World!" with a newline at the end
.text
entry:
        li a0, 1          # a0 = 1 (stdout) // breakpoint
        la a1, a          # a1 = string to be written 
        li a2, 13         # length of string
        li a7, 64         # write system call number is 64
        ecall
        ret    
