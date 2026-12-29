#include <stdlib.h>
#include <stdio.h>

#include "linked_list.h"

struct List *list_create() {
    struct List *result = malloc(sizeof(struct List));
    result->first = 0;
    return result;
}

int list_length(struct List *list) {
    struct ListNode *n = list->first;
    int len = 0;
    while (n != 0) {
        len++;
        n = n->next;
    }
    return len;
}

status list_append(struct List *list, unsigned int value) {
    if (list == 0) return LIST_IS_NULL;
    struct ListNode **n = &list->first;
    while (*n != 0) {
        n = &(*n)->next;
    }
    *n = malloc(sizeof(struct ListNode));
    if (*n == 0) return OUT_OF_MEMORY;
    (*n)->value = value;
    (*n)->next = 0;
    return OK;
}

status list_get(struct List *list, int index, unsigned int *value) {
    if (value == 0) return RETVAL_IS_NULL;
    if (index < 0) return INDEX_OUT_OF_BOUNDS;
    struct ListNode *n = list->first;
    while (n != 0) {
        if (index == 0) {
            *value = n->value;
            return OK;
        }
        n = n->next;
        index--;
    }
    return INDEX_OUT_OF_BOUNDS;
}

status list_print(struct List *list) {
    struct ListNode *n = list->first;
    while (n != 0) {
        printf("%08x\n", n->value);
        n = n->next;
    }
    return OK;
}

status list_remove_item(struct List *list, int index) {
    if (index < 0) return INDEX_OUT_OF_BOUNDS;
    struct ListNode **n = &list->first;
    while (*n != 0) {
        if (index == 0) {
            struct ListNode *tail = (*n)->next;
            free(*n);
            *n = tail;
            return OK;
        }
        index--;
        n = &(*n)->next;
    }
    return INDEX_OUT_OF_BOUNDS;
}