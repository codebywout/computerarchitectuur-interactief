#include <stdio.h>

#include "linked_list.h"

int main(void) {
    /* create */
    struct List *list = list_create();
    printf("created list: first = %p\n", (void *)list->first);

    /* append three values: 'A'=65, 'B'=66, 'C'=67 */
    list_append(list, 65);
    list_append(list, 66);
    list_append(list, 67);
    printf("length after 3 appends: %d\n", list_length(list));

    /* get */
    unsigned int value = 0;
    list_get(list, 0, &value);
    printf("index 0: %u\n", value);
    list_get(list, 1, &value);
    printf("index 1: %u\n", value);
    list_get(list, 2, &value);
    printf("index 2: %u\n", value);

    /* print */
    printf("list_print output:\n");
    list_print(list);

    /* remove */
    list_remove_item(list, 0);
    printf("length after removing index 0: %d\n", list_length(list));
    list_print(list);

    return 0;
}
