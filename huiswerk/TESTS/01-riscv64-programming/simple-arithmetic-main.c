#include <stdio.h>
#include <stdlib.h>

long start(long a0, long a1, long a2, long a3);

int main(int argc, char **argv) {
    long a0 = atol(argv[1]);
    long a1 = atol(argv[2]);
    long a2 = atol(argv[3]);
    long a3 = atol(argv[4]);
    printf("Result: %ld\n", start(a0, a1, a2, a3));
    return 0;
}

