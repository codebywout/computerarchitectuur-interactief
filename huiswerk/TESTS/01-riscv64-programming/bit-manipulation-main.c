#include <stdio.h>
#include <stdlib.h>

long bitmanipulation(unsigned long a0, unsigned long a1, int *a2);

int main(int argc, char **argv) {
    int bits[64];
    unsigned long a0 = strtoul(argv[1], NULL, 0);
    unsigned long a1 = strtoul(argv[2], NULL, 0);
    for (size_t i = 0; i < 64; i++)
        bits[i] = 3; /* tests verify that untouched bits remain 3 */
    bitmanipulation(a0, a1, bits);
    for (int i = 0; i < 64; i++)
        printf("%d\n", bits[i]);
    return 0;
}
