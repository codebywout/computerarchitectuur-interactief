// 15-write-output.c
// This example uses the write() syscall (provided by toy-libc.s)
// to produce visible output. The prototype tells the compiler it exists.
int write(int fd, char *buf, int count);
char msg[11];

int main() {
    int i;
    for (i = 0; i < 10; i = i + 1) {
        msg[i] = 48 + i;   // ASCII '0' .. '9'
    }
    msg[10] = 10;          // newline
    write(1, msg, 11);     // stdout, message, length
    return 0;
}
