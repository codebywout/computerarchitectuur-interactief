// NOTE: this exercise can be solved using only a small set of C features
#include <stdio.h> // for putchar()
#include <stdlib.h> // for malloc()
#include <stdint.h> // for exact-width integer types (https://en.wikibooks.org/wiki/C_Programming/stdint.h)

void print_binary_bitmap(uint16_t* im)
{
    // TODO: implement this function for exercise 1
}

int main(int argc, char const *argv[])
{
    uint16_t* im1 = malloc(16 * sizeof(uint16_t));
    *(im1 +  0) = 0b0000000110000000;
    *(im1 +  1) = 0b0000000110000000;
    *(im1 +  2) = 0b0001000110000000;
    *(im1 +  3) = 0b0011100110000000;
    *(im1 +  4) = 0b0001000110000000;
    *(im1 +  5) = 0b0000000110000000;
    *(im1 +  6) = 0b0000000110000000;
    *(im1 +  7) = 0b1111111111111111;
    *(im1 +  8) = 0b1111111111111111;
    *(im1 +  9) = 0b0000000110000000;
    *(im1 + 10) = 0b0000000110000000;
    *(im1 + 11) = 0b0000000110000000;
    *(im1 + 12) = 0b0000000110000000;
    *(im1 + 13) = 0b0000000110000000;
    *(im1 + 14) = 0b0000000110000000;
    *(im1 + 15) = 0b0000000110000000;

    print_binary_bitmap(im1);

    free(im1);
}
