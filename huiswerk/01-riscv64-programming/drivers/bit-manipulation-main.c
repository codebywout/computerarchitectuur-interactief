#include <stdio.h>

long bitmanipulation(unsigned long a0, unsigned long a1, int *a2);

int main(void) {
    int bits[64] = {0};
    // Change these two arguments to try your solution on other inputs.
    bitmanipulation(1, 2, bits);
    for (int i = 0; i < 64; i++)
        printf("bits[%d] = %d\n", i, bits[i]);
    return 0;
}
