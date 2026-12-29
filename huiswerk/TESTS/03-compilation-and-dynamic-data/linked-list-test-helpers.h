#include <signal.h>
#include <stdio.h>
#include <stdlib.h>

#include "linked_list.h"

static inline void hint_sigsegv(int signal_number) {
    (void)signal_number;
    printf("Segmentation fault during linked-list operations.\n");
    printf("HINT: Check the struct layout and padding for ListNode.\n");
    exit(1);
}

static inline void install_sigsegv_hint(void) {
    signal(SIGSEGV, hint_sigsegv);
}

static inline int expect_status(const char *label, status actual, status expected) {
    if (actual == expected) {
        return 1;
    }
    printf("%s: expected status %d, got %d\n", label, expected, actual);
    return 0;
}

static inline int expect_int(const char *label, int actual, int expected) {
    if (actual == expected) {
        return 1;
    }
    printf("%s: expected %d, got %d\n", label, expected, actual);
    return 0;
}

static inline int expect_uint(const char *label, unsigned int actual, unsigned int expected) {
    if (actual == expected) {
        return 1;
    }
    printf("%s: expected %u, got %u\n", label, expected, actual);
    return 0;
}

static inline int expect_ptr_null(const char *label, const void *ptr) {
    if (ptr == 0) {
        return 1;
    }
    printf("%s: expected NULL\n", label);
    return 0;
}

static inline int expect_ptr_nonnull(const char *label, const void *ptr) {
    if (ptr != 0) {
        return 1;
    }
    printf("%s: expected non-NULL\n", label);
    return 0;
}