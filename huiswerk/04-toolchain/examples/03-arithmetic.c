// 03-arithmetic.c
// The compiler supports +, -, *, /, and % (remainder) — this program uses
// each of them once. Each operation maps to a single RISC-V instruction
// (add, sub, mul, div, rem).
int main() {
    int a;
    a = 10;
    return (a * 3) / 2 % 7 - 1 + 5;  // ((30 / 2) % 7) - 1 + 5 = 5
}
