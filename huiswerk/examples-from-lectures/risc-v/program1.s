.global entry
.data   # Start of the data section
        # Defines a valid range of memory addresses for data, and optionally initializes it and gives it a name.
a:      .byte  0x01
        .byte  0x02
        .byte  0x03
        .byte  0xff
c:      .word  0x11111111

.text   # Start of the text section
        # Contains the program instructions.
entry:                  # // breakpoint
        li t0, 0x12     # t0 = 0x12 ( = 18 in decimal)
        li t1, 0x3      # t1 = 0x3
        add t2, t0, t1  # t2 = t0 + t1
        ret             
# Show:
#  - Registers t0, t1, t2 in hex and in decimal
#  - Registers x5, x6, x7 (just different names for t0, t1, t2)
#  - Memory at address a, and also at invalid address 0x0
#
#  Reading memory can be done in various ways in the DEBUG CONSOLE tab, for example:
#    memory read 0x0 -c 4 (read 4 bytes from address 0x0 -- will likely fail)
#    x 0x0 (read bytes from address 0x0 -- will likely fail)
#    x &a  (read bytes at data label a, does NOT work for code labels)
#    disassemble -n entry (disassemble the instructions starting at code label entry)
#    x $sp (read bytes at the stack pointer address)
#
#  You can also look up a symbol in the symbol table, for example:
#    image lookup -s entry
#
#  Note if you want to make sure the debugger does not read more than what you
#  ask for, disable memory caching:
#    settings set target.process.disable-memory-cache true
# // watch: $x5;$x6;$x7;$t0;$t1;$t2
