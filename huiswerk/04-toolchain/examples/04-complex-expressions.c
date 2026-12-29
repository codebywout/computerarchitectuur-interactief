// 04-complex-expressions.c
// Parentheses control evaluation order, just like standard C.
// The compiler uses a push/pop spill strategy to evaluate subexpressions.
int main() {
    return (3 + 1) * (4 + 5);
}
