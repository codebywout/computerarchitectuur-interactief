#include <stdio.h>

#include "linked-list-test-helpers.h"

int main(void) {
    install_sigsegv_hint();

    unsigned int value = 0;

    struct List *empty = list_create();
    if (!expect_ptr_nonnull("list_create empty result", empty)) return 1;
    if (!expect_status("remove negative index", list_remove_item(empty, -1), INDEX_OUT_OF_BOUNDS)) return 1;
    if (!expect_status("remove empty index", list_remove_item(empty, 0), INDEX_OUT_OF_BOUNDS)) return 1;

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

    /* Removing a middle element exercises the predecessor-pointer update:
       unlinking the head must not pass this. */
    if (!expect_status("remove middle (index 1)", list_remove_item(list, 1), OK)) return 1;
    if (!expect_int("length after middle removal", list_length(list), 2)) return 1;
    if (!expect_status("get first after middle removal", list_get(list, 0, &value), OK)) return 1;
    if (!expect_uint("first value after middle removal", value, 65)) return 1;
    if (!expect_status("get second after middle removal", list_get(list, 1, &value), OK)) return 1;
    if (!expect_uint("second value after middle removal", value, 67)) return 1;

    if (!expect_status("remove first", list_remove_item(list, 0), OK)) return 1;
    if (!expect_int("length after first removal", list_length(list), 1)) return 1;
    if (!expect_status("get remaining item", list_get(list, 0, &value), OK)) return 1;
    if (!expect_uint("remaining value", value, 67)) return 1;
    if (!expect_status("remove out of bounds", list_remove_item(list, 1), INDEX_OUT_OF_BOUNDS)) return 1;
    if (!expect_status("remove last", list_remove_item(list, 0), OK)) return 1;
    if (!expect_int("length after last removal", list_length(list), 0)) return 1;

    printf("OK\n");
    return 0;
}