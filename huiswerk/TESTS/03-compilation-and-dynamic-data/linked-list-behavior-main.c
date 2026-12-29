#include <stdio.h>

#include "linked-list-test-helpers.h"

int main(void) {
    install_sigsegv_hint();

    struct List *list = list_create();
    if (!expect_ptr_nonnull("list_create result", list)) return 1;

    if (!expect_status("append first", list_append(list, 65), OK)) return 1;
    if (!expect_status("append second", list_append(list, 66), OK)) return 1;
    if (!expect_status("append third", list_append(list, 67), OK)) return 1;

    unsigned int value = 0;
    if (!expect_status("get index 0", list_get(list, 0, &value), OK)) return 1;
    if (!expect_uint("value at index 0", value, 65)) return 1;

    if (!expect_status("get index 1", list_get(list, 1, &value), OK)) return 1;
    if (!expect_uint("value at index 1", value, 66)) return 1;

    if (!expect_status("get index 2", list_get(list, 2, &value), OK)) return 1;
    if (!expect_uint("value at index 2", value, 67)) return 1;

    if (!expect_int("list_length after append", list_length(list), 3)) return 1;

    if (!expect_status("list_print", list_print(list), OK)) return 1;

    if (!expect_status("remove first", list_remove_item(list, 0), OK)) return 1;
    if (!expect_int("list_length after first removal", list_length(list), 2)) return 1;

    if (!expect_status("remove second", list_remove_item(list, 0), OK)) return 1;
    if (!expect_int("list_length after second removal", list_length(list), 1)) return 1;

    if (!expect_status("get remaining item", list_get(list, 0, &value), OK)) return 1;
    if (!expect_uint("remaining value", value, 67)) return 1;

    printf("OK\n");
    return 0;
}