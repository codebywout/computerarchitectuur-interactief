// 10-arrays.c
// Arrays can only be declared as globals (no local arrays).
// Indexing arr[i] is syntactic sugar for *(arr + i). The array name
// decays to a pointer to its first element.
int arr[5];

int main() {
    arr[0] = 10;
    arr[1] = 20;
    arr[2] = arr[0] + arr[1];
    return arr[2];   // 30
}
