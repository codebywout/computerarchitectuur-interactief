// 12-char-type.c
// char is a 1-byte type. The compiler uses lb/sb instructions.
// char holds -128..127 in this compiler (loads sign-extend via lb);
// ASCII codes 0-127 fit either way.
char gch;

int main() {
    char c;
    char *p;
    c = 65;       // ASCII 'A'
    gch = c;
    p = &gch;
    return *p;    // 65
}
