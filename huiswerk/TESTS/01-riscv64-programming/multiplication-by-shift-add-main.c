#include <stdio.h>
#include <stdlib.h>

long mult(long a0, long a1);

int main(int argc, char **argv) {
    unsigned long a0 = (unsigned long)strtol(argv[1], NULL, 0);
    unsigned long a1 = (unsigned long)strtol(argv[2], NULL, 0);
    printf("Result: %lu\n", (unsigned long)mult(a0, a1));
    return 0;
}

