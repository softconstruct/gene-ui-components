import React, { CSSProperties, ReactNode, useRef } from "react";
import { Cell, CellContext, ColumnDef, Row, RowSelectionState, SortingFn, SortingState } from "@tanstack/react-table";

// Components
import Text from "@components/atoms/Text";
import Checkbox from "@components/molecules/Checkbox";
import NumberField from "@components/molecules/NumberField";
import TextField from "@components/molecules/TextField";
import Tooltip from "@components/molecules/Tooltip";

// hooks
import useEllipsisDetection from "@hooks/useEllipsisDetection";

import { EXPANDER_COLUMN_ID, EXPANDER_COLUMN_SIZE, SELECTION_COLUMN_ID, SELECTION_COLUMN_SIZE } from "./constants";
import { useCellWidth } from "./context";
import ExpanderCell from "./TableBody/ExpanderCell/ExpanderCell";
import SelectionCell from "./TableBody/SelectionCell/SelectionCell";
import {
    DataTableCellValue,
    DataTableColumn,
    DataTableColumnType,
    DataTableOverflowAction,
    DataTableRenderEditCellArgs,
    DataTableRowExpandChangeHandler,
    DataTableSortDirection,
    IDataTableAction,
    IDataTableSort,
    IDataTableTriggerAction
} from "./types";

/**
 * Props for the TableBodyCell component, defined here to be used by areCellsEqual.
 */
export interface ICellProps<TData, TValue> {
    cell: Cell<TData, TValue>;
    isExpanded: boolean;
    renderer: ColumnDef<TData, TValue>["cell"];
    isPinned?: boolean;
    offset: number;
    /**
     * Rendered width (px) of the cell's column, as measured by its header cell.
     */
    width: number;
    /**
     * Snapshot of `cell.getValue()` captured by the parent at render time.
     * Keeps memoized cells from going stale when data values change in place.
     */
    value: unknown;
    /**
     * Snapshot of `row.original` captured by the parent at render time.
     * Custom `renderCell` renderers read the whole row, so a new row object
     * must invalidate the memo even when this column's value is unchanged.
     */
    rowData: TData;
    /**
     * Text this cell copies, resolved by the parent. Absent when the column is not `copyable` or has
     * a custom `renderCell`, and empty when the column copies but this cell has nothing to copy; the
     * copy control is not rendered for either.
     */
    copyValue?: string;
    /**
     * Whether this cell renders an editor instead of its read-only content, that is whether the table
     * is in edit mode and the column is `editable`.
     */
    isCellEditing: boolean;
    /**
     * Whether the editor of this cell is interactive.
     */
    isEditDisabled?: boolean;
    /**
     * Value the editor shows: the draft from `editValues` when the cell has one, the value from
     * `data` otherwise.
     */
    editValue: unknown;
    /**
     * Snapshot of `column.columnDef.meta.renderEditCell` — the renderer reference. Catches
     * consumers updating the `columns` prop with a new renderer closure.
     */
    renderEditCell?: (args: DataTableRenderEditCellArgs<TData, unknown>) => ReactNode;
}

/**
 * Inline style of a header or body cell: the explicit column `size` (a fixed column for the table
 * layout, it takes no share of the free horizontal space) and the sticky inset of pinned columns.
 */
export const getCellStyle = (
    explicitSize: number | undefined,
    offset: number,
    isPinned: boolean | string | undefined
): CSSProperties | undefined => {
    const roundedOffset = `${Math.round(offset)}px`;

    const style: CSSProperties = {
        ...(explicitSize !== undefined && { width: `${explicitSize}px` }),
        ...(isPinned && { insetInlineStart: roundedOffset })
    };

    return Object.keys(style).length ? style : undefined;
};

/**
 * Inline style of the content wrapper of a cell: an explicit column `size` must also be the intrinsic
 * width of the content, a `width` on the cell alone is ignored by the table layout once the table overflows.
 */
export const getCellContentStyle = (explicitSize: number | undefined): CSSProperties | undefined =>
    explicitSize !== undefined ? { width: `${explicitSize}px`, maxWidth: "none" } : undefined;

/**
 * Text the copy control of a cell puts on the clipboard: `getCopyValue` when the column defines one,
 * the cell's value as text otherwise. `undefined` on a column that is not `copyable`, and an empty
 * string when the column is but this cell has nothing to copy; the control is rendered for neither.
 */
export const resolveCopyValue = <TData,>(cell: Cell<TData, unknown>, value: unknown): string | undefined => {
    const { copyable, getCopyValue } = cell.column.columnDef.meta ?? {};

    if (!copyable) {
        return undefined;
    }

    if (!getCopyValue) {
        return String(value ?? "");
    }

    return getCopyValue({
        value: value as DataTableCellValue<TData>,
        row: cell.row.original,
        rowId: cell.row.id
    });
};

export const areCellsEqual = <TData, TValue>(prev: ICellProps<TData, TValue>, next: ICellProps<TData, TValue>) =>
    prev.cell.id === next.cell.id &&
    prev.isExpanded === next.isExpanded &&
    prev.renderer === next.renderer &&
    prev.isPinned === next.isPinned &&
    prev.offset === next.offset &&
    prev.width === next.width &&
    prev.value === next.value &&
    prev.rowData === next.rowData &&
    prev.copyValue === next.copyValue &&
    prev.isCellEditing === next.isCellEditing &&
    prev.isEditDisabled === next.isEditDisabled &&
    prev.editValue === next.editValue &&
    prev.renderEditCell === next.renderEditCell;

export const DefaultCellComponent = ({ value }: { value: string }) => {
    const textRef = useRef<HTMLSpanElement | null>(null);
    const columnWidth = useCellWidth();
    const isTruncated = useEllipsisDetection(textRef, [columnWidth]);

    return (
        <Tooltip text={value} isVisible={isTruncated}>
            <Text ref={textRef} className="tableBodyCell__text" as="span" variant="labelMediumMedium">
                {value}
            </Text>
        </Tooltip>
    );
};

export type DataTableColumnTypeDefinition = {
    renderValue: (value: unknown) => ReactNode;
    renderEditControl: (args: DataTableRenderEditCellArgs<unknown, unknown>) => ReactNode;
};

export const DEFAULT_COLUMN_TYPE: DataTableColumnType = "text";

export const columnTypes: Record<DataTableColumnType, DataTableColumnTypeDefinition> = {
    text: {
        renderValue: (value) => <DefaultCellComponent value={String(value ?? "")} />,
        renderEditControl: ({ value, disabled, onChange }) => (
            <TextField
                size="small"
                value={String(value ?? "")}
                disabled={disabled}
                onChange={(event) => onChange(event.target.value)}
            />
        )
    },
    number: {
        renderValue: (value) => <DefaultCellComponent value={String(value ?? "")} />,
        renderEditControl: ({ value, disabled, onChange }) => (
            <NumberField
                size="small"
                value={typeof value === "number" || typeof value === "string" ? value : ""}
                disabled={disabled}
                onChange={(nextValue) => onChange(nextValue)}
            />
        )
    },
    boolean: {
        renderValue: (value) => <DefaultCellComponent value={typeof value === "boolean" ? String(value) : ""} />,
        renderEditControl: ({ value, disabled, onChange }) => (
            <Checkbox
                checked={Boolean(value)}
                disabled={disabled}
                onChange={(event) => onChange(event.target.checked)}
            />
        )
    }
};

export const resolveColumnType = (type?: DataTableColumnType): DataTableColumnTypeDefinition =>
    columnTypes[type as DataTableColumnType] ?? columnTypes[DEFAULT_COLUMN_TYPE];

/**
 * Direction a column is currently sorted in, or `false` when it is not sorted.
 */
export type DataTableGetSortDirection = (columnId: string) => DataTableSortDirection | false;

const textCollator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

/**
 * Whether a value has no place in the order: `null`, `undefined`, `NaN` or an invalid `Date`.
 * `NaN` is neither greater nor less than any number, so comparing it would misplace the other rows too.
 */
const isEmptySortValue = (value: unknown) =>
    value === null ||
    value === undefined ||
    Number.isNaN(value) ||
    (value instanceof Date && Number.isNaN(value.getTime()));

/**
 * Default comparison of two non-empty values of a sortable column, in ascending order: text case- and
 * accent-insensitively with its whole numbers in numeric order (not decimals or negatives), other values (numbers,
 * dates, booleans) by their natural order.
 */
export const compareSortValues = (a: unknown, b: unknown): number => {
    if (typeof a === "string" && typeof b === "string") {
        return textCollator.compare(a, b);
    }

    if ((a as number) > (b as number)) return 1;
    if ((a as number) < (b as number)) return -1;

    return 0;
};

/**
 * TanStack `sortingFn` of a sortable column: `sortComparator` when the column defines one, the default
 * comparison otherwise. Rows with an empty value ({@link isEmptySortValue}) go last in both directions.
 */
export const getColumnSortingFn =
    <TData,>(
        getSortDirection: DataTableGetSortDirection,
        sortComparator?: (a: TData, b: TData) => number
    ): SortingFn<TData> =>
    (rowA, rowB, columnId) => {
        const a = rowA.getValue(columnId);
        const b = rowB.getValue(columnId);
        const isAEmpty = isEmptySortValue(a);
        const isBEmpty = isEmptySortValue(b);

        if (isAEmpty || isBEmpty) {
            if (isAEmpty && isBEmpty) return 0;

            // TanStack reverses the result of a descending sort, which would move the empty values first
            const emptyLast = isAEmpty ? 1 : -1;
            return getSortDirection(columnId) === "desc" ? -emptyLast : emptyLast;
        }

        return sortComparator ? sortComparator(rowA.original, rowB.original) : compareSortValues(a, b);
    };

/**
 * Converts the public sort to TanStack's `sorting` state.
 */
export const toSortingState = (sorting: IDataTableSort | null): SortingState =>
    sorting ? [{ id: sorting.columnId, desc: sorting.direction === "desc" }] : [];

/**
 * Converts TanStack's `sorting` state back to the public sort.
 */
export const toDataTableSorting = (sorting: SortingState): IDataTableSort | null => {
    const [sort] = sorting;
    return sort ? { columnId: sort.id, direction: sort.desc ? "desc" : "asc" } : null;
};

/**
 * Normalizes the public {@link DataTableColumn} shape into TanStack `ColumnDef[]`.
 * Pure transformation: does not inject any non-data columns.
 * `getSortDirection` reads the current sort, so the sortable columns can keep empty values last.
 */
export const adaptColumns = <TData,>(
    columns: DataTableColumn<TData>[],
    getSortDirection: DataTableGetSortDirection
): ColumnDef<TData, ReactNode>[] =>
    columns.map((col, index) => {
        const {
            accessorKey,
            id,
            header,
            size,
            type,
            copyable,
            getCopyValue,
            renderCell,
            renderEditCell,
            defaultVisible,
            defaultPinned,
            hideable = true,
            editable,
            sortable,
            sortComparator,
            headerActions,
            headerActionsMoreLabel = "More actions"
        } = col;
        const isAccessorColumn = Boolean(accessorKey);
        const typeDefaults = resolveColumnType(type);
        const isCopyable = copyable && !renderCell;

        const base: ColumnDef<TData> = {
            id: id ?? accessorKey ?? `display_${index}`,
            header: header ?? accessorKey ?? "",
            ...(size !== undefined && { size }),
            meta: {
                explicitSize: size,
                defaultVisible,
                defaultPinned,
                editable,
                copyable: isCopyable,
                getCopyValue: isCopyable ? getCopyValue : undefined,
                headerActions,
                headerActionsMoreLabel,
                renderEditCell: editable ? (renderEditCell ?? typeDefaults.renderEditControl) : undefined
            },
            enableHiding: hideable,
            enableSorting: Boolean(sortable),
            ...(sortable && {
                sortDescFirst: false,
                sortUndefined: false,
                sortingFn: getColumnSortingFn(getSortDirection, sortComparator)
            }),
            ...(isAccessorColumn ? { accessorKey } : {})
        };

        return {
            ...base,
            cell: renderCell
                ? (ctx: CellContext<TData, ReactNode>) =>
                      renderCell({
                          value: (isAccessorColumn ? ctx.getValue() : undefined) as DataTableCellValue<TData>,
                          row: ctx.row.original,
                          rowId: ctx.row.id
                      })
                : (ctx: CellContext<TData, ReactNode>) => typeDefaults.renderValue(ctx.getValue())
        };
    });

interface IHeaderActionsSource {
    /**
     * The sort button of the column, when the column is sortable.
     */
    sort?: Omit<IDataTableTriggerAction, "type" | "id">;
    /**
     * Custom actions of the column.
     */
    headerActions?: IDataTableAction[];
}

/**
 * Merges the controls the table renders itself with the custom actions of a column, in display order,
 * and gives each a type: `trigger` for the table's own controls, `action` for the custom ones.
 */
export const getHeaderActions = ({ sort, headerActions = [] }: IHeaderActionsSource): DataTableOverflowAction[] => [
    ...(sort ? [{ ...sort, type: "trigger" as const, id: "sort" }] : []),
    ...headerActions.map((action) => ({ ...action, type: "action" as const }))
];

/**
 * Whether the column is one the table adds itself (expander, selection), positioned and pinned by DataTable.
 */
export const isBuiltInColumn = (id: string) => id === EXPANDER_COLUMN_ID || id === SELECTION_COLUMN_ID;

/**
 * A fixed-width column the table adds itself, without a header label (expander, selection, …).
 */
const createBuiltInColumn = <TData,>(
    id: string,
    size: number,
    cell: ColumnDef<TData, ReactNode>["cell"]
): ColumnDef<TData, ReactNode> => ({
    id,
    header: "",
    size,
    meta: { explicitSize: size },
    enableSorting: false,
    cell
});

/**
 * The expander column of expandable rows.
 */
export const getExpanderColumn = <TData,>(onRowExpandChange?: DataTableRowExpandChangeHandler<TData>) =>
    createBuiltInColumn<TData>(EXPANDER_COLUMN_ID, EXPANDER_COLUMN_SIZE, (ctx: CellContext<TData, ReactNode>) => (
        <ExpanderCell {...ctx} onRowExpandChange={onRowExpandChange} />
    ));

/**
 * The checkbox column of the row selection.
 */
export const getSelectionColumn = <TData,>() =>
    createBuiltInColumn<TData>(SELECTION_COLUMN_ID, SELECTION_COLUMN_SIZE, (ctx: CellContext<TData, ReactNode>) => (
        <SelectionCell {...ctx} />
    ));

/**
 * Converts the selection to TanStack's `rowSelection` state, so `row.getIsSelected()` works.
 */
export const toRowSelectionState = (selectedRowIds: string[]): RowSelectionState =>
    Object.fromEntries(selectedRowIds.map((id) => [id, true]));

/**
 * Converts TanStack's `rowSelection` state back to ids: the ids still selected keep their order, new ones go last.
 */
export const toSelectedRowIds = (selectedRowIds: string[], rowSelection: RowSelectionState): string[] => {
    const current = new Set(selectedRowIds);
    const newIds = Object.keys(rowSelection).filter((id) => rowSelection[id] && !current.has(id));

    return [...selectedRowIds.filter((id) => rowSelection[id]), ...newIds];
};

/**
 * Rows of the selected ids: from the table's current rows, or from `cachedRows` for rows not in `data`
 * (other pages). An id found in neither is left out.
 */
export const toSelectedRows = <TData,>(
    selectedRowIds: string[],
    rowsById: Record<string, Row<TData>>,
    cachedRows: Record<string, TData>
): Record<string, TData> => {
    const selectedRows: Record<string, TData> = {};

    selectedRowIds.forEach((id) => {
        const row = rowsById[id]?.original ?? cachedRows[id];
        if (row !== undefined) selectedRows[id] = row;
    });

    return selectedRows;
};
