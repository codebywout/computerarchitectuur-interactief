#include <stdio.h>

#include "linked-list-test-helpers.h"

int main(void) {
    install_sigsegv_hint();

    struct List *list = list_create();
    if (!expect_ptr_nonnull("list_create result", list)) return 1;
    if (!expect_ptr_null("new list first", list->first)) return 1;

    printf("OK\n");
    return 0;
}