// 08-functions.c
// Functions must be declared before use (either definition or prototype).
// Arguments are passed in registers a0-a7 per the RISC-V calling convention.
int add(int x, int y) {
    return x + y;
}

int main() {
    int r;
    r = add(3, 7);
    return r;   // 10
}
