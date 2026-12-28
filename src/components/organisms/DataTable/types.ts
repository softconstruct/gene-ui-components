import { FC, ReactNode } from "react";
import { ColumnOrderState, ColumnPinningState, RowData } from "@tanstack/react-table";

import { IconProps } from "@geneui/icons";

import { IButtonProps } from "@components/atoms/Button";

export interface ITableNoDataTexts {
    noDataAvailableTitle?: string;
    noDataAvailableText?: string;
}

export type DataTableRowStatus = "default" | "zebra" | "red" | "green" | "highlighted";

export type DataTableGetRowStatus<TData> = (row: TData) => DataTableRowStatus | undefined;
export type DataTableRenderExpandedRow<TData> = (row: TData) => ReactNode;

export interface DataTableRowExpandChangePayload<TData> {
    /**
     * Whether the row became expanded (`true`) or collapsed (`false`).
     */
    isExpanded: boolean;
    /**
     * The full row data object for the toggled row.
     */
    row: TData;
    /**
     * Stable row id assigned by the table (matches `Row.id` from TanStack Table).
     */
    rowId: string;
}

export type DataTableRowExpandChangeHandler<TData> = (payload: DataTableRowExpandChangePayload<TData>) => void;

export type DataTableColumnType = "text" | "number" | "boolean";

export type DataTableCellValue<TData> = TData[keyof TData & string] | undefined;

export type DataTableRenderCellArgs<TData, TValue> = {
    value: TValue;
    row: TData;
    rowId: string;
};

export type DataTableRenderEditCellArgs<TData, TValue> = {
    value: TValue;
    row: TData;
    rowId: string;
    disabled: boolean;
    onChange: (value: TValue) => void;
};

export interface IDataTableAction {
    /**
     * Unique id of the action within the row.
     * Use the same id for the states of one action (e.g. Block / Unblock), so its button keeps the focus.
     */
    id: string;
    /**
     * Icon of the action button, or of its menu item when the action is in the "more" menu.
     */
    Icon: FC<IconProps>;
    /**
     * Tooltip and accessible name of the action button, or the text of its menu item.
     */
    title: string;
    /**
     * Whether the action is disabled.
     */
    disabled?: boolean;
    /**
     * Fires when the action is clicked.
     */
    onClick: () => void;
}

export type DataTableGetRowActions<TData> = (row: TData) => IDataTableAction[];

/**
 * A button the table drives itself among the actions: the sort button, later a filter that opens a popover.
 * It is always visible and never moves to the "more" menu.
 */
export interface IDataTableTriggerAction {
    type: "trigger";
    id: string;
    /**
     * Icon of the button.
     */
    Icon: FC<IconProps>;
    /**
     * Tooltip and accessible name of the button.
     */
    title: string;
    /**
     * What the table puts on the button: its handlers and ARIA attributes, or the reference props of a popover.
     * The look and the content of the button are not taken from here.
     */
    buttonProps?: Omit<
        IButtonProps,
        "appearance" | "layout" | "size" | "Icon" | "iconPosition" | "children" | "fullWidth"
    >;
}

/**
 * An item of `OverflowActions`: an action with a callback, or a trigger.
 */
export type DataTableOverflowAction = (IDataTableAction & { type?: "action" }) | IDataTableTriggerAction;

/**
 * Public DataTable column type (Gene UI).
 * Kept intentionally small: only the props used by the current DataTable implementation.
 */
export type DataTableColumn<TData> = {
    /**
     * Column id. Needed for display-only columns (without accessorKey).
     */
    id?: string;
    /**
     * Key from a row object used to get cell values.
     */
    accessorKey?: keyof TData & string;
    /**
     * Column header label.
     */
    header?: string;
    /**
     * Column width in px.
     */
    size?: number;
    /**
     * Decides which control the cell renders in edit mode.
     * @default "text"
     */
    type?: DataTableColumnType;
    /**
     * Whether the column is visible by default.
     * Has no effect on a column with `hideable: false`, which is always shown.
     * @default true
     */
    defaultVisible?: boolean;
    /**
     * Whether the column is pinned (to the left) by default.
     * Also used as the baseline for the manage-columns "Restore defaults" action.
     * @default false
     */
    defaultPinned?: boolean;
    /**
     * Whether the user can hide the column in Manage columns.
     * A column with `hideable: false` is always shown: `defaultVisible` has no effect on it, its checkbox
     * is replaced by a lock icon and "All Columns" leaves it alone. It can still be pinned and reordered.
     * @default true
     */
    hideable?: boolean;
    /**
     * Whether the column's cells become editable while the table is in edit mode.
     * Has no effect when `editConfig` is not provided.
     * @default false
     */
    editable?: boolean;
    /**
     * Whether the cell shows a control that copies its value. The control is not added to a column
     * with a custom `renderCell`, which owns its whole cell, and is never shown while the cell is
     * being edited.
     * @default false
     */
    copyable?: boolean;
    /**
     * The text put on the clipboard. Defaults to the cell's value as text.
     * Has no effect on a column that is not `copyable`. Return an empty string to leave a row
     * without the control.
     * IMPORTANT: For optimal performance on large tables, ensure this function is memoized
     * (e.g., using `useCallback` or defined outside the component) to avoid unnecessary cell re-renders.
     */
    getCopyValue?: (args: DataTableRenderCellArgs<TData, DataTableCellValue<TData>>) => string;
    /**
     * Lean cell renderer (no TanStack CellContext exposure).
     * IMPORTANT: For optimal performance on large tables, ensure this function is memoized
     * (e.g., using `useCallback` or defined outside the component) to avoid unnecessary cell re-renders.
     */
    renderCell?: (args: DataTableRenderCellArgs<TData, DataTableCellValue<TData>>) => ReactNode;
    /**
     * Renders the cell while the table is in edit mode, in place of the built-in control.
     * Has no effect on a column that is not `editable`.
     * IMPORTANT: For optimal performance on large tables, ensure this function is memoized
     * (e.g., using `useCallback` or defined outside the component) to avoid unnecessary cell re-renders.
     */
    renderEditCell?: (args: DataTableRenderEditCellArgs<TData, unknown>) => ReactNode;
    /**
     * Whether the column can be sorted: ascending, descending, then unsorted.
     * Has no effect on a column without `accessorKey`.
     * @default false
     */
    sortable?: boolean;
    /**
     * Compares two rows in ascending order; the table inverts the result for descending.
     * Defaults to comparing values: text case- and accent-insensitively with whole numbers in numeric order
     * ("Item 2" before "Item 10"), other values by their natural order.
     * Decimal or negative numbers stored as text ("1.25", "-10") need a comparator:
     * `(a, b) => Number(a.price) - Number(b.price)`.
     * Rows whose value is `null`, `undefined`, `NaN` or an invalid `Date` go last in both directions and are
     * not passed to it.
     * Ignored when the column is not `sortable` or `sortingConfig.manual` is set.
     * Replacing it does not re-sort the rows: the new one applies from the next change of the sort or `data`.
     */
    sortComparator?: (a: TData, b: TData) => number;
    /**
     * Custom actions of the column header, displayed after the sort button.
     * The header shows up to 3 buttons, the sort button included; the rest are in the menu of a "more" button.
     * @example
     * headerActions: [{ id: 'pin', Icon: Pin, title: 'Pin', onClick: handlePin }]
     */
    headerActions?: IDataTableAction[];
    /**
     * Tooltip and accessible name of the "more" button of the column header, which opens the menu with the
     * `headerActions` that do not fit.
     * @default "More actions"
     */
    headerActionsMoreLabel?: string;
};

/**
 * Direction of a sorted column. Possible values: `asc | desc`
 */
export type DataTableSortDirection = "asc" | "desc";

/**
 * The sort of one column.
 */
export interface IDataTableSort {
    /**
     * Id of the sorted column: its `id`, or its `accessorKey` when it has no `id`.
     */
    columnId: string;
    /**
     * Sort direction. Possible values: `asc | desc`
     */
    direction: DataTableSortDirection;
}

/**
 * Tooltips and accessible names of the sort button. Each one names what the next click does.
 */
export interface IDataTableSortingTexts {
    /**
     * Label of the sort button of an unsorted column.
     * @default "Sort ascending"
     */
    sortAscending?: string;
    /**
     * Label of the sort button of a column sorted in ascending order.
     * @default "Sort descending"
     */
    sortDescending?: string;
    /**
     * Label of the sort button of a column sorted in descending order.
     * @default "Clear sorting"
     */
    clearSorting?: string;
}

/**
 * Configuration object for column sorting. Columns opt in with `sortable`.
 */
export interface IDataTableSortingConfig {
    /**
     * Current sort; `null` means unsorted. Passing it makes the sort controlled:
     * store what `onSortingChange` reports and pass it back.
     */
    sorting?: IDataTableSort | null;
    /**
     * Sort applied on mount when `sorting` is not passed; the table then keeps the sort itself.
     */
    defaultSorting?: IDataTableSort;
    /**
     * Called with the new sort whenever the user changes it, in both modes. `null` means unsorted.
     * With server-side sorting, fetch the sorted data here.
     */
    onSortingChange?: (sorting: IDataTableSort | null) => void;
    /**
     * Server-side sorting: the table does not sort `data` and expects it already sorted.
     * @default false
     */
    manual?: boolean;
    /**
     * Tooltips and accessible names of the sort button.
     */
    texts?: IDataTableSortingTexts;
}

export type ColumnVisibilityState = Record<string, boolean>;

/**
 * Changes applied by the manage-columns Save action, passed to `ManageColumnsConfig.onSave`.
 * `pinningChanges` and `orderChanges` are `null` when the pinning or the order did not change.
 */
export interface IManageColumnsDiffPayload {
    /**
     * Columns whose visibility changed, keyed by column id: `true` when the column is now visible,
     * `false` when it is hidden.
     */
    visibilityChanges: Record<string, boolean>;
    /**
     * The new pinning (`{ left, right }` with column ids), or `null` when the pinning did not change.
     */
    pinningChanges: ColumnPinningState | null;
    /**
     * The new order of the column ids, pinned columns first, or `null` when the order did not change.
     */
    orderChanges: ColumnOrderState | null;
}

export interface IManageColumnsTexts {
    /**
     * Text for the save button.
     * @default "Save"
     */
    saveButton?: string;
    /**
     * Text for the cancel button.
     * @default "Cancel"
     */
    cancelButton?: string;
    /**
     * Text for the restore-to-defaults button.
     * @default "Restore defaults"
     */
    restoreDefaultsButton?: string;
    /**
     * Placeholder text for the search field input.
     * @default "Search"
     */
    searchPlaceholder?: string;
    /**
     * Text for the manage columns button.
     * @default "Manage columns"
     */
    label?: string;
    /**
     * Text for the select/deselect all columns button.
     * @default "All Columns"
     */
    selectAllColumns?: string;
    /**
     * Title text to display when there are no results after search.
     * @default "No results found"
     */
    noResultsFound?: string;
    /**
     * Description text to display when there are no results after search.
     */
    noResultsFoundDescription?: string;
    /**
     * Text of the tooltip shown over the lock icon and the name of a column that can't be hidden
     * (`hideable: false`), also used as the icon's accessible name. Without it there is no tooltip.
     */
    nonHideableColumnTooltip?: string;
}

export type ManageColumnsConfig = {
    /**
     * Whether the manage columns are in loading state.
     * Will disable all actions
     */
    loading?: boolean;
    /**
     * Controls whether the manage columns popover is open.
     * When provided, the popover is controlled: update it from `onOpenChange`.
     */
    open?: boolean;
    /**
     * Callback fired when the popover requests to open or close
     * (button click, Save, Cancel, click outside).
     * Required to close the popover when `open` is controlled.
     */
    onOpenChange?: (open: boolean) => void;
    /**
     * Whether the manage columns button is interactive.
     * When `true` the button is rendered in a disabled state.
     * @default false
     */
    disabled?: boolean;
    /**
     * Whether the manage columns button is rendered at all.
     * @default false
     */
    visible?: boolean;
    /**
     * Callback function which triggers when the save button is clicked.
     */
    onSave?: (diff: IManageColumnsDiffPayload) => void;
    /**
     * Texts to be displayed in the manage columns modal.
     */
    texts?: IManageColumnsTexts;
    /**
     * Callback function which triggers when a column's pin is toggled in the popover.
     * The change is a draft: it is applied to the table (and reported by `onSave`) only on Save.
     * @param columnId - Id of the toggled column.
     * @param isPinned - Whether the column is pinned after the toggle.
     */
    onColumnPin?: (columnId: string, isPinned: boolean) => void;
    /**
     * Callback function which triggers when a column is dropped at a new position in the popover.
     * The change is a draft: it is applied to the table (and reported by `onSave`) only on Save.
     * @param columnOrder - Ids of all managed columns in their new draft order, as listed in the popover.
     * Pinned columns are moved to the top only on Save.
     */
    onColumnOrderChange?: (columnOrder: ColumnOrderState) => void;
    /**
     * Callback function which triggers when a column's checkbox is toggled in the popover.
     * The change is a draft: it is applied to the table (and reported by `onSave`) only on Save.
     * @param columnId - Id of the toggled column.
     * @param isVisible - Whether the column is visible after the toggle.
     */
    onColumnVisibilityChange?: (columnId: string, isVisible: boolean) => void;
    /**
     * Callback function which triggers when the restore button is clicked.
     * The defaults are a draft: they are applied to the table (and reported by `onSave`) only on Save.
     */
    onRestoreDefaults?: () => void;
    /**
     * Callback function which triggers when the search input is changed.
     * @param searchValue - The current value of the search input.
     */
    onSearch?: (searchValue: string) => void;
    /**
     * Callback function which triggers when the select all columns checkbox is toggled.
     * The change is a draft: it is applied to the table (and reported by `onSave`) only on Save.
     * @param isVisible - Whether the columns are visible after the toggle.
     * @param columnIds - Ids of the columns the toggle applied to: the listed (search-matched) columns,
     * without the `disabledColumns` and the columns that are not `hideable`.
     */
    onSelectAllColumnsVisibility?: (isVisible: boolean, columnIds: string[]) => void;
    /**
     * Ids of the columns the user can't change in Manage columns: their checkbox, pin and drag handle
     * are disabled, and "All Columns" leaves them alone. "Restore defaults" still returns them to their
     * defaults. To only keep a column from being hidden, set `hideable: false` on the column instead.
     */
    disabledColumns?: string[];
};

/**
 * `ManageColumnsConfig` after the DataTable merged it with its defaults.
 * Flags and texts that have a default are guaranteed to be defined.
 */
export type ResolvedManageColumnsConfig = Omit<ManageColumnsConfig, "disabled" | "visible" | "texts"> &
    Required<Pick<ManageColumnsConfig, "disabled" | "visible">> & {
        texts: Required<Omit<IManageColumnsTexts, "noResultsFoundDescription" | "nonHideableColumnTooltip">> &
            Pick<IManageColumnsTexts, "noResultsFoundDescription" | "nonHideableColumnTooltip">;
    };

/**
 * Draft values held by the consumer while the table is in edit mode, keyed by row id.
 */
export type DataTableEditValues<TData> = Record<string, Partial<Record<keyof TData & string, unknown>>>;

/**
 * Payload reported for every change made in an editing cell.
 */
export interface IDataTableCellChangePayload<TData> {
    /**
     * Stable row id assigned by the table (matches `Row.id` from TanStack Table).
     */
    rowId: string;
    /**
     * Id of the edited column.
     */
    columnId: string;
    /**
     * The full row data object, as it is in `data` (without the draft applied).
     */
    row: TData;
    /**
     * The current value of the control, reported as the control provided it. A built-in control reports
     * a string for `text` and `number`, and a boolean for `boolean`.
     */
    value: unknown;
}

export interface IDataTableEditTexts {
    /**
     * Text for the button that enters edit mode.
     * @default "Edit"
     */
    editButton?: string;
    /**
     * Text for the save button.
     * @default "Save"
     */
    saveButton?: string;
    /**
     * Text for the cancel button.
     * @default "Cancel"
     */
    cancelButton?: string;
}

/**
 * Configuration object that makes the table editable.
 * Providing it renders the Edit button; omitting it leaves the table read-only.
 * Both the edit mode and the edited values are owned by the consumer: the table renders the buttons
 * and the editors and reports every click and keystroke, holding no edit state of its own.
 */
export interface IDataTableEditConfig<TData> {
    /**
     * Whether the table is in edit mode.
     * The mode is owned by the consumer: enter it from `onEditStart`, leave it from `onCancel` and,
     * once the save succeeded, from `onSave`. A rejected save must leave it on, so the user keeps
     * both the mode and the drafts.
     */
    editing: boolean;
    /**
     * Whether the save button is interactive.
     * For conditions only the consumer knows, such as nothing having been changed yet.
     * @default false
     */
    saveDisabled?: boolean;
    /**
     * Whether a save is in progress.
     * Disables the cell editors, the save button and the cancel button, and runs the loading state
     * of the save button.
     * @default false
     */
    loading?: boolean;
    /**
     * Texts to be displayed on the edit mode buttons.
     */
    texts?: IDataTableEditTexts;
    /**
     * Callback fired on every change made in an editing cell.
     * Required while `editValues` is provided, since the drafts are then the consumer's to keep up
     * to date. Without `editValues` the table holds the drafts itself and this is only a notification.
     */
    onCellChange?: (payload: IDataTableCellChangePayload<TData>) => void;
    /**
     * Callback function which triggers when the save button is clicked, with the current drafts.
     * The table reports the click and nothing more: keeping `editing` on until the save succeeded,
     * and `loading` on while it runs, is the consumer's.
     */
    onSave: (values: DataTableEditValues<TData>) => void;
    /**
     * Callback function which triggers when the cancel button is clicked.
     * Turns `editing` off and discards the drafts.
     */
    onCancel: () => void;
    /**
     * Callback function which triggers when the edit button is clicked.
     * The only way into edit mode: it has to turn `editing` on.
     */
    onEditStart: () => void;
}

export type DataTableEditDefaults = {
    saveDisabled: boolean;
    loading: boolean;
    texts: Required<IDataTableEditTexts>;
};

/**
 * `IDataTableEditConfig` after the DataTable merged it with its defaults.
 * Flags and texts that have a default are guaranteed to be defined, and `onSave` is already bound to
 * the current `editValues`, so the save button can call it without arguments.
 */
export type ResolvedDataTableEditConfig<TData> = Omit<
    IDataTableEditConfig<TData>,
    "saveDisabled" | "loading" | "texts" | "onSave"
> &
    DataTableEditDefaults & {
        onSave: () => void;
    };

/**
 * Selection reported by `onSelectionChange` and passed to a bulk action's `onClick`.
 */
export interface IDataTableRowSelection<TData> {
    /**
     * Ids (from `getRowId`) of the selected rows on every page, in selection order.
     */
    selectedRowIds: string[];
    /**
     * Selected rows keyed by id, for the rows the table has shown. An id whose row the table hasn't shown
     * (preselected on another page, or after a remount) is in `selectedRowIds` only, so store `selectedRowIds`.
     */
    selectedRows: Record<string, TData>;
}

/**
 * Payload passed to a bulk action's `onClick`.
 */
export type IDataTableBulkActionPayload<TData> = IDataTableRowSelection<TData>;

/**
 * An item of the Bulk Actions dropdown.
 */
export interface IDataTableBulkAction<TData> {
    /**
     * Unique id of the action.
     */
    id: string;
    /**
     * Label of the menu item.
     */
    title: string;
    /**
     * Click handler: receives the current selection.
     */
    onClick: (payload: IDataTableBulkActionPayload<TData>) => void;
}

/**
 * Texts and labels of the bulk actions UI.
 */
export interface IDataTableBulkActionsTexts {
    /**
     * Label showing how many rows are selected, on every page.
     * @default (count) => `${count} selected`
     */
    selectedCount?: (count: number) => string;
    /**
     * Text of the button that clears the selection on every page.
     * @default "Deselect"
     */
    deselect?: string;
    /**
     * Label of the dropdown button that opens the bulk actions menu.
     * @default "Bulk Actions"
     */
    bulkActionsButton?: string;
}

/**
 * Configuration object for row selection and bulk actions.
 */
export interface IDataTableBulkActionsConfig<TData> {
    /**
     * Ids (from `getRowId`) of the selected rows, on every page. Passing it makes the selection controlled:
     * store what `onSelectionChange` reports and pass it back.
     */
    selectedRowIds?: string[];
    /**
     * Ids selected on mount when `selectedRowIds` is not passed; the table then keeps the selection itself.
     */
    defaultSelectedRowIds?: string[];
    /**
     * Called with the new selection whenever the user changes it, in both modes.
     */
    onSelectionChange?: (selection: IDataTableRowSelection<TData>) => void;
    /**
     * Items of the Bulk Actions dropdown, which is always visible when the config is set.
     */
    actions: IDataTableBulkAction<TData>[];
    /**
     * Texts and labels of the bulk actions UI.
     */
    texts?: IDataTableBulkActionsTexts;
}

export type DataTableBulkActionsDefaults = {
    texts: Required<IDataTableBulkActionsTexts>;
};

/**
 * `IDataTableBulkActionsConfig` merged with its defaults, plus the fields computed by the table.
 */
export type ResolvedDataTableBulkActionsConfig<TData> = Omit<
    IDataTableBulkActionsConfig<TData>,
    "texts" | "selectedRowIds"
> &
    DataTableBulkActionsDefaults & {
        /**
         * Ids of the selected rows: `selectedRowIds` when controlled, the table's own selection otherwise.
         */
        selectedRowIds: string[];
        /**
         * Whether the checkboxes, Deselect and Bulk Actions are disabled (table loading or in edit mode).
         */
        isSelectionDisabled: boolean;
        /**
         * The current selection with its rows, for a bulk action's `onClick`.
         */
        getSelection: () => IDataTableRowSelection<TData>;
    };

declare module "@tanstack/react-table" {
    // eslint-disable-next-line
    interface ColumnMeta<TData extends RowData, TValue> {
        explicitSize?: number;
        defaultVisible?: boolean;
        defaultPinned?: boolean;
        editable?: boolean;
        copyable?: boolean;
        getCopyValue?: (args: DataTableRenderCellArgs<TData, DataTableCellValue<TData>>) => string;
        headerActions?: IDataTableAction[];
        headerActionsMoreLabel?: string;
        renderEditCell?: (args: DataTableRenderEditCellArgs<TData, unknown>) => ReactNode;
    }
}
