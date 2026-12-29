.global f
# Manually compile the C code below to RISC-V assembly language.
# Make sure your code follows the RISC-V calling conventions correctly.
#
# int x = 10;
# int y = 20;
#
# int double_it(int a) {
#     return a + a;
# }
#
# int sum(int a, int b) {
#     return a + double_it(b);
# }
#
# int f(void) {
#     return sum(x, y);
# }
#
# Requirements:
# - implement the functions `double_it`, `sum`, and `f`
# - preserve registers as required by the calling conventions
# - return the final result of `f` in `a0`


f:
    ret

.data
