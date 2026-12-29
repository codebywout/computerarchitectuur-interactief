#include <stdio.h>

char *removevowels(const char *str);

int main(int argc, char **argv) {
    // One call per command-line argument, all in the same process. The result
    // buffer is reused across calls, so every result must be properly
    // NUL-terminated: leftovers from an earlier, longer result must not leak
    // into a later, shorter one.
    for (int i = 1; i < argc; i++) {
        printf("%s\n", removevowels(argv[i]));
    }
    return 0;
}
