#include <stdio.h>
#include <stdlib.h>

void print_int(unsigned int v);

int main(int argc, char **argv) {
    print_int((unsigned int)strtoul(argv[1], NULL, 0));
    return 0;
}

