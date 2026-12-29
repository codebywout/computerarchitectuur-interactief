#include <stdio.h>

#include "linked-list-test-helpers.h"

int main(void) {
    install_sigsegv_hint();

    struct List *list = list_create();
    if (!expect_ptr_nonnull("list_create result", list)) return 1;
    if (!expect_ptr_null("new list first", list->first)) return 1;
    if (!expect_int("empty length", list_length(list), 0)) return 1;

    struct ListNode third = {67, 0};
    struct ListNode second = {66, &third};
    struct ListNode first = {65, &second};
    list->first = &first;

    if (!expect_int("length of manual list", list_length(list), 3)) return 1;

    printf("OK\n");
    return 0;
}