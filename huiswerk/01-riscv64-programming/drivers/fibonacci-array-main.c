#include <stdio.h>

int *fib10(void);

int main(void) {
    int *result = fib10();
    for (int i = 0; i < 10; i++)
        printf("%d\n", result[i]);
    return 0;
}
