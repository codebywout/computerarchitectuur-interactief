#ifndef LINKED_LIST_H
#define LINKED_LIST_H

struct ListNode
{
    unsigned int value;
    struct ListNode *next;
};

struct List
{
    struct ListNode *first;
};

typedef enum
{
    OK = 1,
    LIST_IS_NULL = -1,
    OUT_OF_MEMORY = -2,
    INDEX_OUT_OF_BOUNDS = -3,
    RETVAL_IS_NULL = -4,
} status;

struct List *list_create();
int list_length(struct List *list);
status list_append(struct List *list, unsigned int value);
status list_get(struct List *list, int index, unsigned int *value);
status list_print(struct List *list);
status list_remove_item(struct List *list, int index);

#endif