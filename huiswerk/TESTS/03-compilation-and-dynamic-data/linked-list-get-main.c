#include <stdio.h>

#include "linked-list-test-helpers.h"

int main(void) {
    install_sigsegv_hint();

    unsigned int value = 0;

    struct List *empty = list_create();
    if (!expect_ptr_nonnull("list_create empty result", empty)) return 1;
    if (!expect_ptr_null("empty list first", empty->first)) return 1;
    if (!expect_status("get null retval", list_get(empty, 0, 0), RETVAL_IS_NULL)) return 1;
    if (!expect_status("get negative index", list_get(empty, -1, &value), INDEX_OUT_OF_BOUNDS)) return 1;
    if (!expect_status("get empty index", list_get(empty, 0, &value), INDEX_OUT_OF_BOUNDS)) return 1;

    struct List *list = list_create();
    if (!expect_ptr_nonnull("list_create result", list)) return 1;
    if (!expect_status("append first", list_append(list, 65), OK)) return 1;
    if (!expect_status("append second", list_append(list, 66), OK)) return 1;
    if (!expect_status("append third", list_append(list, 67), OK)) return 1;
    /* A value with all four bytes significant: catches solutions that store or
       load the 32-bit value field with the wrong width. */
    if (!expect_status("append fourth", list_append(list, 0xDEADBEEFu), OK)) return 1;
    if (!expect_int("length after append", list_length(list), 4)) return 1;

    if (!expect_status("get index 0", list_get(list, 0, &value), OK)) return 1;
    if (!expect_uint("value at index 0", value, 65)) return 1;
    if (!expect_status("get index 1", list_get(list, 1, &value), OK)) return 1;
    if (!expect_uint("value at index 1", value, 66)) return 1;
    if (!expect_status("get index 2", list_get(list, 2, &value), OK)) return 1;
    if (!expect_uint("value at index 2", value, 67)) return 1;
    if (!expect_status("get index 3", list_get(list, 3, &value), OK)) return 1;
    if (!expect_uint("value at index 3", value, 0xDEADBEEFu)) return 1;
    if (!expect_status("get out of bounds", list_get(list, 4, &value), INDEX_OUT_OF_BOUNDS)) return 1;

    printf("OK\n");
    return 0;
}