// 07-for-loop.c
// The for loop is syntactic sugar: for (init; cond; update) body
// init runs once, cond is checked before each iteration, update runs after each body.
// This is the exercise feature in the toy compiler.
int main() {
    int i;
    int sum;
    sum = 0;
    for (i = 0; i < 5; i = i + 1) {
        sum = sum + i;
    }
    return sum;   // 10
}
