// 09-pointers.c
// '&' takes the address of a variable (it must be an lvalue).
// '*' dereferences a pointer to read or write the pointed-to value.
int main() {
    int x;
    int *p;
    x = 42;
    p = &x;
    return *p;   // 42
}
