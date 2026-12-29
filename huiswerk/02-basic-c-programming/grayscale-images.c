#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h> // for exact-width integer types (https://en.wikibooks.org/wiki/C_Programming/stdint.h)
#include "readfile.h"

// chars is a string containing characters of increasing "density"
// these will be used to represent different levels of gray
// Two alternative strings are given below, you can choose which one to use.

char *chars = " .:-=oO0@";      // Alternative for white on black terminals
// char *chars = "@0Oo=-:. ";      // Alternative for black on white terminals

// An image is represented as a uintptr_t* `im` with
// *(im + 0) = width
// *(im + 1) = height
// *(im + 2) = uint8_t pointer to the multi-dimensional array of pixels.
//                    This array is represented in "row major order" (https://en.wikipedia.org/wiki/Row-_and_column-major_order)

void print_grayscale_image(uintptr_t *im)
{
    // TODO: implement this function for exercise 5
}

void read_bmp(uintptr_t *img, char *filename)
{
    // TODO: implement this function for exercise 6
    // readfile will make the contents of the file with name filename
    // available in memory, and will return the memory address at which
    // the file contents is loaded.
    // This function is implemented in readfile.h, and you do not need
    // to understand how it is implemented. (This will be covered in
    // the course Operating Systems)
    char* filedata = (char *)readfile(filename);
    (void)filedata; // silences the unused-variable warning until your solution uses filedata
}

int main()
{
    char* filename = NULL;
    // filename = "bitmaps/turing.bmp";       // UNCOMMENT ONE OF THESE 5 LINES FOR EXERCISE 6
    // filename = "bitmaps/black-heart.bmp";
    // filename = "bitmaps/castle.bmp";
    // filename = "bitmaps/kul.bmp";
    // filename = "bitmaps/einstein-final.bmp";
    uintptr_t* im1 = malloc(3 * sizeof(uintptr_t));

    if (!filename)
    {
        // No filename provided, we just create an image with a diagonal gradient in grayscale
        uintptr_t width = 80;
        uintptr_t height = 80;
        *(im1 + 0) = width;
        *(im1 + 1) = height;
        uint8_t* data = malloc(width * height);
        *(im1 + 2) = (uintptr_t) data;

        uintptr_t i = 0;
        uintptr_t j = 0;

        while (i < height) {
            j = 0;
            while (j < width) {
                *(data + width * i + j) = 255 * (i + j) / (2 * width - 2);
                j = j + 1;
            };
            i = i + 1;
        }
    }
    else
    {
        // A filename was set above, so we render that .bmp file
        read_bmp(im1, filename);
    }
    print_grayscale_image(im1);

    free((void*)im1[2]);
    free(im1);
}
