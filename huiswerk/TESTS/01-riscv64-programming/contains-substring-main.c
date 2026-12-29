#include <stdio.h>

int containssubstring(char *s1, char *s2);

int main(int argc, char **argv) {
    printf("%d\n", containssubstring(argv[1], argv[2]));
    return 0;
}
