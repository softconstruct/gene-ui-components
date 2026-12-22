import type { IActionableListItem } from "@components/molecules/ActionableList";

import type { ITransferListPanel } from "./TransferList.types";

export const TRANSFER_LIST_MIN_PANELS = 2;
export const TRANSFER_LIST_MAX_PANELS = 4;

export const assertPanelCount = (panels: ITransferListPanel[]): void => {
    if (panels.length < TRANSFER_LIST_MIN_PANELS || panels.length > TRANSFER_LIST_MAX_PANELS) {
        throw new Error(
            `TransferList requires between ${TRANSFER_LIST_MIN_PANELS} and ${TRANSFER_LIST_MAX_PANELS} panels, received ${panels.length}.`
        );
    }
};

export const collectNodeIds = (item: IActionableListItem): string[] => [
    item.id,
    ...(item.children?.flatMap((child) => collectNodeIds(child)) ?? [])
];

export const collectTreeIds = (items: IActionableListItem[]): string[] => items.flatMap((item) => collectNodeIds(item));

export const collectTerminalIds = (item: IActionableListItem): string[] =>
    item.children?.length ? item.children.flatMap((child) => collectTerminalIds(child)) : [item.id];

export const mergeSelectionWithScope = (
    current: ReadonlySet<string>,
    scopeLeafIds: readonly string[],
    checked: boolean
): Set<string> => {
    const scopeSet = new Set(scopeLeafIds);
    if (!checked) {
        const next = new Set(current);
        scopeSet.forEach((id) => next.delete(id));
        return next;
    }
    const preservedOutsideScope = [...current].filter((id) => !scopeSet.has(id));
    return new Set([...preservedOutsideScope, ...scopeSet]);
};

export const applySelectionToTree = (items: IActionableListItem[], selectedIds: Set<string>): IActionableListItem[] =>
    items.map((item) => ({
        ...item,
        checked: selectedIds.has(item.id),
        children: Array.isArray(item.children) ? applySelectionToTree(item.children, selectedIds) : undefined
    }));

interface IPartitionResult {
    remaining: IActionableListItem[];
    moved: IActionableListItem[];
    movedIds: string[];
}

export const partitionTreeByIds = (items: IActionableListItem[], selectedIds: Set<string>): IPartitionResult => {
    const movedIds = new Set<string>();

    const walk = (nodes: IActionableListItem[]) => {
        const remaining: IActionableListItem[] = [];
        const moved: IActionableListItem[] = [];

        nodes.forEach((node) => {
            if (selectedIds.has(node.id)) {
                collectNodeIds(node).forEach((id) => movedIds.add(id));
                moved.push(node);
                return;
            }

            if (!node.children?.length) {
                remaining.push(node);
                return;
            }

            const children = walk(node.children);
            if (children.moved.length) moved.push({ ...node, children: children.moved });
            if (children.remaining.length) remaining.push({ ...node, children: children.remaining });
            else movedIds.add(node.id);
        });

        return { remaining, moved };
    };

    return { ...walk(items), movedIds: Array.from(movedIds) };
};

const clearChecked = (item: IActionableListItem): IActionableListItem => ({
    ...item,
    checked: false,
    children: item.children?.map((child) => clearChecked(child))
});

export const mergeMovedItems = (target: IActionableListItem[], moved: IActionableListItem[]): IActionableListItem[] =>
    moved.reduce((acc, item) => {
        const index = acc.findIndex(({ id }) => id === item.id);
        if (index === -1) return [...acc, clearChecked(item)];

        if (!item.children?.length) return acc;

        const next = [...acc];
        next[index] = { ...acc[index], children: mergeMovedItems(acc[index].children ?? [], item.children) };
        return next;
    }, target);

const omitTerminals = (items: IActionableListItem[], ids: ReadonlySet<string>): IActionableListItem[] =>
    items.flatMap((item) => {
        if (!item.children?.length) return ids.has(item.id) ? [] : [item];

        const children = omitTerminals(item.children, ids);
        return children.length ? [{ ...item, children }] : [];
    });

/** Drops the moved leaves that already exist anywhere in the target, so a move never duplicates them. */
const omitExistingItems = (moved: IActionableListItem[], target: IActionableListItem[]): IActionableListItem[] =>
    omitTerminals(moved, new Set(collectTreeIds(target)));

export const insertAtRoot = (
    items: IActionableListItem[],
    item: IActionableListItem,
    targetId: string,
    edge: "top" | "bottom" = "bottom"
): IActionableListItem[] => {
    const targetIndex = items.findIndex((node) => node.id === targetId);
    if (targetIndex === -1) return [...items, item];
    const insertIndex = edge === "top" ? targetIndex : targetIndex + 1;
    const next = [...items];
    next.splice(insertIndex, 0, item);
    return next;
};

interface IMoveBetweenPanelsResult {
    sourceItems: IActionableListItem[];
    targetItems: IActionableListItem[];
    movedIds: string[];
}

const pickTerminalIds = (items: IActionableListItem[], selectedIds: Set<string>): Set<string> =>
    new Set(items.flatMap((item) => collectTerminalIds(item)).filter((id) => selectedIds.has(id)));

export const moveBetweenPanels = (
    sourceItems: IActionableListItem[],
    targetItems: IActionableListItem[],
    selectedIds: Set<string>
): IMoveBetweenPanelsResult => {
    const { remaining, moved, movedIds } = partitionTreeByIds(sourceItems, pickTerminalIds(sourceItems, selectedIds));
    if (!moved.length) {
        return { sourceItems, targetItems, movedIds: [] };
    }
    return {
        sourceItems: remaining,
        targetItems: mergeMovedItems(targetItems, omitExistingItems(moved, targetItems)),
        movedIds
    };
};

export const moveItemByDrag = (
    sourceItems: IActionableListItem[],
    targetItems: IActionableListItem[],
    sourceId: string,
    targetId?: string,
    edge: "top" | "bottom" = "bottom",
    isEmptyTarget = false
): IMoveBetweenPanelsResult => {
    const { remaining, moved, movedIds } = partitionTreeByIds(sourceItems, new Set([sourceId]));
    if (!moved.length) {
        return { sourceItems, targetItems, movedIds: [] };
    }

    const newItems = omitExistingItems(moved, targetItems);
    const [item] = newItems;
    if (!item || isEmptyTarget || !targetId || targetItems.some(({ id }) => id === item.id)) {
        return {
            sourceItems: remaining,
            targetItems: mergeMovedItems(targetItems, newItems),
            movedIds
        };
    }

    return {
        sourceItems: remaining,
        targetItems: insertAtRoot(targetItems, clearChecked(item), targetId, edge),
        movedIds
    };
};
