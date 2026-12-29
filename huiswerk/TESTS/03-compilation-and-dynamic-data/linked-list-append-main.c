#include <stdio.h>

#include "linked-list-test-helpers.h"

int main(void) {
    install_sigsegv_hint();

    if (!expect_status("append null list", list_append(0, 123), LIST_IS_NULL)) return 1;

    struct List *list = list_create();
    if (!expect_ptr_nonnull("list_create result", list)) return 1;
    if (!expect_ptr_null("new list first", list->first)) return 1;
    if (!expect_int("empty length", list_length(list), 0)) return 1;

    if (!expect_status("append first", list_append(list, 65), OK)) return 1;
    if (!expect_int("length after first append", list_length(list), 1)) return 1;
    if (!expect_status("append second", list_append(list, 66), OK)) return 1;
    if (!expect_int("length after second append", list_length(list), 2)) return 1;
    if (!expect_status("append third", list_append(list, 67), OK)) return 1;
    if (!expect_int("length after third append", list_length(list), 3)) return 1;

    if (!expect_ptr_nonnull("first node", list->first)) return 1;
    if (!expect_uint("first value", list->first->value, 65)) return 1;
    if (!expect_ptr_nonnull("second node", list->first->next)) return 1;
    if (!expect_uint("second value", list->first->next->value, 66)) return 1;
    if (!expect_ptr_nonnull("third node", list->first->next->next)) return 1;
    if (!expect_uint("third value", list->first->next->next->value, 67)) return 1;
    if (!expect_ptr_null("tail next", list->first->next->next->next)) return 1;

    printf("OK\n");
    return 0;
}