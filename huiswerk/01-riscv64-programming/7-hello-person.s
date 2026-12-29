.global start
# Implement a program that reads in a string S (read = system call nr 63), and then prints out Hello S! followed by a newline (write = system call nr 64)
# Careful: the string returned by read() ends with the newline typed by the user — that newline must not appear between S and the exclamation mark.
# Finally, make sure the program exits cleanly (exit = system call nr 93). The code for exiting is already provided below.
# General information on how system calls work in Linux (including calling conventions) is in the man-page for syscall()
#       https://manpages.ubuntu.com/manpages/noble/en/man2/syscall.2.html
# More information about, for instance, the read() system call is in:
#       https://manpages.ubuntu.com/manpages/noble/en/man2/read.2.html
#
# Note: only use caller-saved registers in your solution (t0-t6, a0-a7).
#
# NOTE: when you run the program, it will wait for you to input a string. 
# You must type that string in the terminal where the program is running, and then press enter. 

.data

.text
start:   
exit:   li a0, 0
        li a7, 93  # exit system call
        ecall
