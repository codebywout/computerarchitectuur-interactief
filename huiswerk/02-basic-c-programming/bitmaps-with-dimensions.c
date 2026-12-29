#include <stdio.h>
#include <stdlib.h>
#include <stdint.h> // for exact-width integer types (https://en.wikibooks.org/wiki/C_Programming/stdint.h)

// An image is represented as a uintptr_t* `im` with
// *(im + 0) = width
// *(im + 1) = height
// *(im + 2) = uint8_t pointer to the multi-dimensional array of pixels.
//                    This array is represented in "row major order" (https://en.wikipedia.org/wiki/Row-_and_column-major_order)
// The uintptr_t type is an unsigned integer type that is guaranteed to have enough bits so that we can
// safely use it to store a pointer. (See: https://en.wikibooks.org/wiki/C_Programming/stdint.h )

void print_binary_bitmap(uintptr_t* im)
{
    // TODO: implement this function for exercise 4
}

void invert_image(uintptr_t* im)
{
    // TODO: implement this function for exercise 4
}

int main(int argc, char const *argv[])
{
    // This creates an image of a disk with radius 30, by making all pixels
    // with distance from the point (WIDTH/2, HEIGHT/2) smaller than 30 white
    // and all other pixels black

    uintptr_t* im1 = malloc(3 * sizeof(uintptr_t));
    int radius = 30;
    *im1 = 80;       // width
    *(im1 + 1) = 80; // height
    uint8_t* data = malloc(80 * 80);
    *(im1 + 2) = (uintptr_t) data; // This is the reason why we use a uintptr_t integer: it must be big enough to hold a pointer value

    int i = 0;
    int j = 0;
    int square_of_distance;

    while (i < 80) {
        j = 0;
        while (j < 80) {
            square_of_distance = (i - 40) * (i - 40) + (j - 40) * (j - 40);
            if (square_of_distance < radius * radius) {
                *(data + i * 80 + j) = 0xFF;
            } else {
                *(data + i * 80 + j) = 0x00;
            }
            j = j + 1;
        }
        i = i + 1;
    }

    print_binary_bitmap(im1);
    invert_image(im1);
    print_binary_bitmap(im1);
    free(im1);
    free(data);
}
