#include <stdio.h>

#include "linked-list-test-helpers.h"

int main(void) {
    install_sigsegv_hint();

    unsigned int value = 0;

    /* Printing an empty list must print nothing and return OK (not crash). */
    struct List *empty = list_create();
    if (!expect_ptr_nonnull("list_create empty result", empty)) return 1;
    if (!expect_status("print empty list", list_print(empty), OK)) return 1;

    struct List *list = list_create();
    if (!expect_ptr_nonnull("list_create result", list)) return 1;
    if (!expect_status("append first", list_append(list, 65), OK)) return 1;
    if (!expect_status("append second", list_append(list, 66), OK)) return 1;
    if (!expect_status("append third", list_append(list, 67), OK)) return 1;
    if (!expect_int("length after append", list_length(list), 3)) return 1;
    if (!expect_status("get index 0", list_get(list, 0, &value), OK)) return 1;
    if (!expect_uint("value at index 0", value, 65)) return 1;
    if (!expect_status("get index 1", list_get(list, 1, &value), OK)) return 1;
    if (!expect_uint("value at index 1", value, 66)) return 1;
    if (!expect_status("get index 2", list_get(list, 2, &value), OK)) return 1;
    if (!expect_uint("value at index 2", value, 67)) return 1;

    if (!expect_status("list_print", list_print(list), OK)) return 1;
    printf("OK\n");
    return 0;
}