// 13-nested-loops-and-control.c
// Loops and if/else can be nested arbitrarily.
// Variables must be declared at the top of the function, not inside blocks.
int main() {
    int i;
    int j;
    int count;
    count = 0;
    for (i = 0; i < 3; i = i + 1) {
        j = 0;
        while (j < 4) {
            if (j < 2) {
                count = count + 1;
            }
            j = j + 1;
        }
    }
    return count;   // 3 * 2 = 6
}
