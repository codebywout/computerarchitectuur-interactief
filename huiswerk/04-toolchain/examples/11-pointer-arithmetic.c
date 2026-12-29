// 11-pointer-arithmetic.c
// Adding an integer to a pointer advances by N * sizeof(element).
// For int* this advances by 4 bytes per element.
int data[4];

int main() {
    int *p;
    p = data;
    *p = 100;
    *(p + 1) = 200;
    *(p + 2) = 300;
    *(p + 3) = 400;
    return *(p + 1);  // 200
}
