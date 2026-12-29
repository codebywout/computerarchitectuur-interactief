// 06-while-loop.c
// A while loop repeats as long as its condition is true (non-zero).
// Condition is checked before each iteration.
int main() {
    int i;
    int sum;
    i = 0;
    sum = 0;
    while (i < 5) {
        sum = sum + i;
        i = i + 1;
    }
    return sum;   // 0 + 1 + 2 + 3 + 4 = 10
}
