import { ChangeEvent, useEffect, useMemo, useState } from "react";
import { Column, ColumnOrderState, ColumnPinningState, Table } from "@tanstack/react-table";

import { isBuiltInColumn } from "../../helper";
// Types
import { ColumnVisibilityState, IManageColumnsDiffPayload, ManageColumnsConfig } from "../../types";

const arraysEqual = (a: string[], b: string[]) => {
    if (a.length !== b.length) return false;
    return a.every((val, index) => val === b[index]);
};

/**
 * Order-insensitive comparison: which columns are pinned matters, not the order they were pinned in.
 */
const sameMembers = (a: string[], b: string[]) => {
    if (a.length !== b.length) return false;
    const bSet = new Set(b);
    return a.every((val) => bSet.has(val));
};

/**
 * The built-in columns must never appear in the manage-columns state, otherwise they can be hidden,
 * reordered, or counted by the select-all logic.
 */
const stripBuiltInPinning = (pinning: ColumnPinningState): ColumnPinningState => ({
    left: (pinning.left || []).filter((id) => !isBuiltInColumn(id)),
    right: (pinning.right || []).filter((id) => !isBuiltInColumn(id))
});

/**
 * Makes an order cover exactly the given columns: drops ids that no longer exist
 * and appends columns the order doesn't know yet (e.g. columns loaded after mount),
 * so reordering and saving always work on the full column list.
 */
const completeOrder = (order: string[], columnIds: string[]) => {
    const columnIdSet = new Set(columnIds);
    const knownIds = order.filter((id) => columnIdSet.has(id));
    const knownIdSet = new Set(knownIds);
    return [...knownIds, ...columnIds.filter((id) => !knownIdSet.has(id))];
};

const pinnedFirst = (order: string[], pinning: ColumnPinningState) => {
    const pinnedIds = new Set([...(pinning.left || []), ...(pinning.right || [])]);
    return [...order.filter((id) => pinnedIds.has(id)), ...order.filter((id) => !pinnedIds.has(id))];
};

interface IUseManageColumnsParams<TData> {
    table: Table<TData>;
    manageColumnsConfig: ManageColumnsConfig;
    initialColumnVisibility: ColumnVisibilityState;
    initialColumnPinning: ColumnPinningState;
}

const sortColumns = <TData>(cols: Column<TData>[], order: string[]) => {
    if (!order.length) return cols;
    return [...cols].sort((a, b) => {
        const aIndex = order.indexOf(a.id);
        const bIndex = order.indexOf(b.id);
        if (aIndex === -1 && bIndex === -1) return 0;
        if (aIndex === -1) return 1;
        if (bIndex === -1) return -1;
        return aIndex - bIndex;
    });
};

export const useManageColumns = <TData>({
    table,
    manageColumnsConfig,
    initialColumnVisibility,
    initialColumnPinning
}: IUseManageColumnsParams<TData>) => {
    const allFlatColumns = table.getAllFlatColumns();
    const columns = useMemo(
        () => allFlatColumns.filter((column) => column.columns.length === 0 && !isBuiltInColumn(column.id)),
        [allFlatColumns]
    );

    const { columnVisibility, columnPinning: tableColumnPinning, columnOrder } = table.getState();
    const columnPinning = useMemo(() => stripBuiltInPinning(tableColumnPinning), [tableColumnPinning]);

    const definitionOrder = useMemo(() => columns.map((c) => c.id), [columns]);
    const defaultColumnOrder = useMemo(
        () => pinnedFirst(definitionOrder, initialColumnPinning),
        [definitionOrder, initialColumnPinning]
    );
    const activeOrder = useMemo(
        () => pinnedFirst(completeOrder(columnOrder, definitionOrder), columnPinning),
        [columnOrder, definitionOrder, columnPinning]
    );

    /**
     * The draft list keeps the user's arrangement while pinned columns are moved to the top only on Save,
     * so an order change is judged by the order Save would apply, not by the list as displayed.
     */
    const isOrderChanged = (order: string[], pinning: ColumnPinningState) =>
        !arraysEqual(pinnedFirst(order, pinning), activeOrder);

    const isControlled = manageColumnsConfig && manageColumnsConfig.open !== undefined;

    const [internalOpen, setInternalOpen] = useState(false);
    const [propsForPopover, setPropsForPopover] = useState({});

    const [searchValue, setSearchValue] = useState("");

    const popoverOpen = manageColumnsConfig?.open ?? internalOpen;

    const [columnsToRender, setColumnsToRender] = useState<Column<TData>[]>(() => sortColumns(columns, activeOrder));

    const [draftVisibility, setDraftVisibility] = useState<ColumnVisibilityState>(columnVisibility);
    const [draftPinning, setDraftPinning] = useState<ColumnPinningState>(columnPinning);
    const [draftColumnOrder, setDraftColumnOrder] = useState<ColumnOrderState>(activeOrder);

    const [diffTracker, setDiffTracker] = useState({
        visibility: new Set<string>(),
        pinning: new Set<string>(),
        orderChanged: false
    });

    const hasChanges = diffTracker.visibility.size > 0 || diffTracker.pinning.size > 0 || diffTracker.orderChanged;

    const resetDiffTracker = () => {
        setDiffTracker({ visibility: new Set(), pinning: new Set(), orderChanged: false });
    };

    const isDefaultState = useMemo(() => {
        const visEqual = columns.every(
            (col) => (draftVisibility[col.id] ?? true) === (initialColumnVisibility[col.id] ?? true)
        );
        const pinEqual =
            sameMembers(draftPinning.left || [], initialColumnPinning.left || []) &&
            sameMembers(draftPinning.right || [], initialColumnPinning.right || []);
        const orderEqual = arraysEqual(draftColumnOrder, defaultColumnOrder);
        return visEqual && pinEqual && orderEqual;
    }, [
        draftVisibility,
        initialColumnVisibility,
        draftPinning,
        initialColumnPinning,
        draftColumnOrder,
        defaultColumnOrder,
        columns
    ]);

    const setPopoverOpen = (newOpen: boolean) => {
        if (!isControlled) {
            setInternalOpen(newOpen);
        }
        manageColumnsConfig.onOpenChange?.(newOpen);
    };

    const openPopover = () => {
        setDraftVisibility(columnVisibility);
        setDraftPinning(columnPinning);
        setDraftColumnOrder(activeOrder);
        setColumnsToRender(sortColumns(columns, activeOrder));
        setSearchValue("");
        resetDiffTracker();
        setPopoverOpen(!popoverOpen);
    };

    const closePopover = () => {
        setPopoverOpen(false);
        setDraftVisibility(columnVisibility);
        setDraftPinning(columnPinning);
        setDraftColumnOrder(activeOrder);
        setColumnsToRender(sortColumns(columns, activeOrder));
        setSearchValue("");
        resetDiffTracker();
    };

    const handleCancel = () => closePopover();

    const handleSave = () => {
        const visibilityChanges: Record<string, boolean> = {};
        diffTracker.visibility.forEach((colId) => {
            visibilityChanges[colId] = draftVisibility[colId] ?? true;
        });

        const leftPinned = draftPinning.left || [];
        const rightPinned = draftPinning.right || [];
        const allPinnedIds = [...leftPinned, ...rightPinned];

        const draftOrder = completeOrder(draftColumnOrder, defaultColumnOrder);
        const pinnedIds = draftOrder.filter((id) => allPinnedIds.includes(id));
        const unpinnedIds = draftOrder.filter((id) => !allPinnedIds.includes(id));
        const finalOrder = [...pinnedIds, ...unpinnedIds];

        const newLeftPinned = finalOrder.filter((id) => leftPinned.includes(id));
        const newRightPinned = finalOrder.filter((id) => rightPinned.includes(id));
        const finalPinning = { ...draftPinning, left: newLeftPinned, right: newRightPinned };

        const pinningChanged =
            !arraysEqual(newLeftPinned, columnPinning.left || []) ||
            !arraysEqual(newRightPinned, columnPinning.right || []);

        const diffPayload: IManageColumnsDiffPayload = {
            visibilityChanges,
            pinningChanges: pinningChanged ? finalPinning : null,
            orderChanges: !arraysEqual(finalOrder, activeOrder) ? finalOrder : null
        };

        table.setColumnVisibility(draftVisibility);
        table.setColumnPinning(finalPinning);
        table.setColumnOrder(finalOrder);

        setPopoverOpen(false);
        resetDiffTracker();

        manageColumnsConfig?.onSave?.(diffPayload);
    };

    const handleRestoreDefaults = () => {
        setDraftVisibility(initialColumnVisibility);
        setDraftPinning(initialColumnPinning);
        setDraftColumnOrder(defaultColumnOrder);
        setColumnsToRender(sortColumns(columns, defaultColumnOrder));
        setSearchValue("");

        setDiffTracker(() => {
            const newVis = new Set<string>();
            const newPin = new Set<string>();
            columns.forEach((col) => {
                if ((initialColumnVisibility[col.id] ?? true) !== (columnVisibility[col.id] ?? true))
                    newVis.add(col.id);

                const originalPinned = (columnPinning.left || []).includes(col.id);
                const defaultPinned = (initialColumnPinning.left || []).includes(col.id);
                if (originalPinned !== defaultPinned) newPin.add(col.id);
            });
            return { visibility: newVis, pinning: newPin, orderChanged: !arraysEqual(defaultColumnOrder, activeOrder) };
        });

        manageColumnsConfig?.onRestoreDefaults?.();
    };

    const filterColumnsBySearch = (searchQuery: string) => {
        const val = searchQuery.trim().toLowerCase();

        if (!val) {
            setColumnsToRender(sortColumns(columns, draftColumnOrder));
            return;
        }

        const filtered = columns.filter((column) => {
            const { header } = column.columnDef;
            const headerText = typeof header === "string" ? header : "";

            return headerText.toLowerCase().includes(val) || column.id.toLowerCase().includes(val);
        });

        setColumnsToRender(sortColumns(filtered, draftColumnOrder));
    };

    const handleSearch = (e: ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setSearchValue(val);

        manageColumnsConfig?.onSearch?.(val);

        filterColumnsBySearch(val);
    };

    const handleSearchClear = () => {
        setSearchValue("");
        setColumnsToRender(sortColumns(columns, draftColumnOrder));
        manageColumnsConfig?.onSearch?.("");
    };

    const isColumnDisabled = (columnId: string) => Boolean(manageColumnsConfig?.disabledColumns?.includes(columnId));

    const handleToggleColumnVisibility = (column: Column<TData>) => {
        if (!column.getCanHide() || isColumnDisabled(column.id)) return;

        const nextVal = !(draftVisibility[column.id] ?? true);
        const originalVal = columnVisibility[column.id] ?? true;

        setDraftVisibility((prev) => ({ ...prev, [column.id]: nextVal }));
        setDiffTracker((prevDiffs) => {
            const newVis = new Set(prevDiffs.visibility);
            if (nextVal !== originalVal) newVis.add(column.id);
            else newVis.delete(column.id);
            return { ...prevDiffs, visibility: newVis };
        });

        manageColumnsConfig?.onColumnVisibilityChange?.(column.id, nextVal);
    };

    const handleToggleColumnPinning = (column: Column<TData>) => {
        if (isColumnDisabled(column.id)) return;

        const leftPinned = draftPinning.left || [];
        const isPinnedNext = !leftPinned.includes(column.id);
        const originalPinned = (columnPinning.left || []).includes(column.id);

        const nextPinning: ColumnPinningState = {
            ...draftPinning,
            left: isPinnedNext ? [...leftPinned, column.id] : leftPinned.filter((id) => id !== column.id)
        };
        const draftOrder = completeOrder(draftColumnOrder, defaultColumnOrder);

        setDraftPinning(nextPinning);
        setDiffTracker((prevDiffs) => {
            const newPin = new Set(prevDiffs.pinning);
            if (isPinnedNext !== originalPinned) newPin.add(column.id);
            else newPin.delete(column.id);
            return { ...prevDiffs, pinning: newPin, orderChanged: isOrderChanged(draftOrder, nextPinning) };
        });

        manageColumnsConfig?.onColumnPin?.(column.id, isPinnedNext);
    };

    const isSearchActive = searchValue.trim().length > 0;

    const handleToggleAllColumnsVisibility = (checked: boolean) => {
        const columnsToToggle = isSearchActive ? columnsToRender : columns;
        const nextVisibility = { ...draftVisibility };
        const newVis = new Set(diffTracker.visibility);
        const toggledColumnIds: string[] = [];

        columnsToToggle.forEach((col) => {
            if (!col.getCanHide() || isColumnDisabled(col.id)) return;

            toggledColumnIds.push(col.id);
            const originalVal = columnVisibility[col.id] ?? true;
            nextVisibility[col.id] = checked;

            if (checked !== originalVal) {
                newVis.add(col.id);
            } else {
                newVis.delete(col.id);
            }
        });

        setDraftVisibility(nextVisibility);
        setDiffTracker((prevDiffs) => ({ ...prevDiffs, visibility: newVis }));

        manageColumnsConfig?.onSelectAllColumnsVisibility?.(checked, toggledColumnIds);
    };

    const handleColumnReorder = (sourceId: string, destinationId: string, edge: string | null) => {
        if (isColumnDisabled(sourceId)) return;

        const currentOrder = completeOrder(draftColumnOrder, defaultColumnOrder);
        const sourceIndex = currentOrder.indexOf(sourceId);
        const destIndex = currentOrder.indexOf(destinationId);

        if (sourceIndex === -1 || destIndex === -1) return;

        const newOrder = [...currentOrder];
        newOrder.splice(sourceIndex, 1);

        let finalIndex = destIndex;
        if (sourceIndex < destIndex) {
            finalIndex = edge === "bottom" ? destIndex : destIndex - 1;
        } else {
            finalIndex = edge === "bottom" ? destIndex + 1 : destIndex;
        }

        newOrder.splice(finalIndex, 0, sourceId);

        setDraftColumnOrder(newOrder);
        setDiffTracker((prevDiffs) => ({
            ...prevDiffs,
            orderChanged: isOrderChanged(newOrder, draftPinning)
        }));

        manageColumnsConfig?.onColumnOrderChange?.(newOrder);
    };

    useEffect(() => {
        if (!popoverOpen) {
            setDraftVisibility(columnVisibility);
            setDraftPinning(columnPinning);
            setDraftColumnOrder(activeOrder);
            setColumnsToRender(sortColumns(columns, activeOrder));
            setSearchValue("");
            resetDiffTracker();
        }
    }, [columns, columnVisibility, columnPinning, activeOrder, popoverOpen]);

    useEffect(() => {
        if (popoverOpen) {
            setColumnsToRender((prev) => {
                return sortColumns(prev, completeOrder(draftColumnOrder, defaultColumnOrder));
            });
        }
    }, [draftColumnOrder, popoverOpen, defaultColumnOrder]);

    const listedColumns = isSearchActive ? columnsToRender : columns;
    const toggleableColumns = listedColumns.filter((col) => col.getCanHide() && !isColumnDisabled(col.id));
    const canToggleAllColumns = toggleableColumns.length > 0;

    // With nothing to toggle, the disabled "All Columns" still shows whether the listed columns are visible
    const columnsInScope = canToggleAllColumns ? toggleableColumns : listedColumns;
    const visibleColumnsInScopeCount = columnsInScope.filter((col) => draftVisibility[col.id] ?? true).length;
    const allColumnsChecked = columnsInScope.length > 0 && visibleColumnsInScopeCount === columnsInScope.length;
    const allColumnsIndeterminate =
        visibleColumnsInScopeCount > 0 && visibleColumnsInScopeCount < columnsInScope.length;

    return {
        popoverOpen,
        propsForPopover,
        setPropsForPopover,
        columnsToRender,
        draftVisibility,
        draftPinning,
        allColumnsChecked,
        allColumnsIndeterminate,
        canToggleAllColumns,
        hasChanges,
        isDefaultState,
        searchValue,
        isSearchActive,
        isColumnDisabled,
        openPopover,
        closePopover,
        handleCancel,
        handleSave,
        handleSearch,
        handleSearchClear,
        handleToggleAllColumnsVisibility,
        handleRestoreDefaults,
        handleToggleColumnVisibility,
        handleToggleColumnPinning,
        handleColumnReorder
    };
};
