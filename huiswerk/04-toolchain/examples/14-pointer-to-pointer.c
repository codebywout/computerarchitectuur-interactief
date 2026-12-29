// 14-pointer-to-pointer.c
// Pointers can point to other pointers (int **).
// Each '*' in the type adds another level of indirection.
int main() {
    int x;
    int *p;
    int **pp;
    x = 42;
    p = &x;
    pp = &p;
    return **pp;   // 42
}
