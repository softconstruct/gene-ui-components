import React, { ReactElement, ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    ColumnDef,
    ColumnOrderState,
    ColumnPinningState,
    ExpandedState,
    getCoreRowModel,
    getExpandedRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    OnChangeFn,
    RowSelectionState,
    SortingState,
    Table,
    useReactTable
} from "@tanstack/react-table";
import classNames from "classnames";

// Components
import { IButtonProps } from "@components/atoms/Button";
import Scrollbar from "@components/atoms/Scrollbar";
import Pagination, { IPaginationProps } from "@components/molecules/Pagination";

// Constants, context & helpers
import { INITIAL_PAGE_SIZE } from "./constants";
import { DataTableProvider, DirModeContext, IDataTableContext } from "./context";
import {
    adaptColumns,
    DataTableGetSortDirection,
    getExpanderColumn,
    getSelectionColumn,
    isBuiltInColumn,
    toDataTableSorting,
    toRowSelectionState,
    toSelectedRowIds,
    toSelectedRows,
    toSortingState
} from "./helper";
// Hooks
import { isControlledPagination, useTablePagination } from "./hooks/useTablePagination";
// Sub-components
import TableBody from "./TableBody/TableBody";
import TableHeader from "./TableHeader/TableHeader";
import Toolbar from "./Toolbar/Toolbar";
// Types
import {
    ColumnVisibilityState,
    DataTableBulkActionsDefaults,
    DataTableColumn,
    DataTableEditDefaults,
    DataTableEditValues,
    DataTableGetRowActions,
    DataTableGetRowStatus,
    DataTableRenderExpandedRow,
    DataTableRowExpandChangeHandler,
    IDataTableBulkActionsConfig,
    IDataTableCellChangePayload,
    IDataTableEditConfig,
    IDataTableRowSelection,
    IDataTableSort,
    IDataTableSortingConfig,
    ITableNoDataTexts,
    ManageColumnsConfig,
    ResolvedManageColumnsConfig
} from "./types";

// Styles
import "./DataTable.scss";

interface IDataTableProps<TData> {
    /**
     * Additional class for the parent element.
     * This prop should be used to set placement properties for the element relative to its parent using BEM conventions.
     */
    className?: string;
    /**
     * Set a sticky header.
     */
    sticky?: boolean;
    /**
     * Defines the pagination of the Table component.
     * Whether set `true` will display the raw pagination.
     * Can accept also a config object with custom handlers and data.
     *
     * @default false
     */
    pagination?: boolean | IPaginationProps;
    /**
     * Enables TanStack manual/server-side pagination mode.
     * When `true`, DataTable will not auto-paginate row data on the client and expects
     * the current page data to be provided through the `data` prop.
     *
     * @default false
     */
    manualPagination?: boolean;
    /**
     * Data record array to be displayed in the table.
     * Each object in this array represents a single row, and its shape should match the `TData` generic.
     *
     * @default []
     *
     * @example
     * ```tsx
     * type Person = { id: number; firstName: string; status: string };
     *  const tableData: Person[] = [
     * { id: 1, firstName: "John", status: "Active" },
     * { id: 2, firstName: "Jane", status: "Pending" },
     * { id: 3, firstName: "Alice", status: "Inactive" }
     * ];
     * ```
     */
    data?: TData[] | null;
    /**
     * Configuration array for the table columns.<br/>
     * Uses TanStack Table's `ColumnDef` structure to define headers, data accessors, and custom cell rendering.
     *
     * @default []
     *
     * @example
     * ```tsx
     * [
     * {
     * accessorKey: "id",
     * header: "ID",
     * },
     * {
     * accessorKey: "firstName",
     * header: "First Name",
     * cell: (info) => <span className="custom-name-class">{info.getValue() as string}</span>
     * },
     * {
     * accessorKey: "status",
     * }
     * ];
     * ```
     */
    columns: DataTableColumn<TData>[];
    /**
     * Toggles the loading state of the table.
     */
    loading?: boolean;
    /**
     * Info text displayed under loading spinner.
     */
    loadingText?: string;
    /**
     * An object with error texts, used for various cases (no data, no result found).
     */
    noDataTexts?: ITableNoDataTexts;
    /**
     * An array of action button objects to display in the `empty` component's footer.
     * The rendered buttons are automatically wrapped in a `ButtonGroup` component to ensure proper spacing and alignment.
     * Each object conforms to the `IButtonProps` interface, allowing full customization of each button.
     * @example
     * actions={[
     * { children: 'Cancel', appearance: 'secondary', onClick: handleCancel },
     * { children: 'Reload', appearance: 'primary', onClick: handleReload }
     * ]}
     */
    noDataAvailableActions?: IButtonProps[];
    /**
     * Returns expanded row content for a given row.
     * When provided, rows become expandable and the returned node is rendered in a dedicated expanded row panel.
     */
    renderExpandedRow?: DataTableRenderExpandedRow<TData>;
    /**
     * Callback invoked when a row is expanded or collapsed.
     * Receives a structured payload with the resulting state and the toggled row.
     *
     * @param payload - Object with `isExpanded`, `row`, and stable `rowId` fields.
     *
     * @example
     * ```tsx
     * <DataTable
     *   renderExpandedRow={(row) => <div>{row.id}</div>}
     *   onRowExpandChange={({ isExpanded, row, rowId }) => {
     *     console.log(isExpanded, row, rowId);
     *   }}
     * />
     * ```
     */
    onRowExpandChange?: DataTableRowExpandChangeHandler<TData>;
    /**
     * Returns the actions of a row, displayed at the end of the row.
     * The first 3 are icon buttons, the rest are in the menu of a "more" button.
     * Return an empty array to show no actions for that row.
     * @example
     * getRowActions={(row) => [
     * row.isBlocked
     *     ? { id: 'block', Icon: LockOpen, title: 'Unblock', onClick: () => handleUnblock(row) }
     *     : { id: 'block', Icon: Lock, title: 'Block', onClick: () => handleBlock(row) },
     * { id: 'edit', Icon: Pencil, title: 'Edit', disabled: row.isLocked, onClick: () => handleEdit(row) }
     * ]}
     */
    getRowActions?: DataTableGetRowActions<TData>;
    /**
     * Tooltip and accessible name of the "more" button of a row, which opens the menu with the row actions
     * that do not fit.
     * Needed when a row can have more than 3 actions: the button has no name without it.
     */
    moreActionsLabel?: string;
    /**
     * Tooltip and accessible name of the "more" button of a column header, which opens the menu with the
     * `headerActions` that do not fit.
     * Needed when a header can have more than 3 buttons, the sort button included: the button has no name
     * without it.
     */
    moreHeaderActionsLabel?: string;
    /**
     * Resolves the visual status variant for a row from its data.
     * Use this when row styling should be derived from business fields such as `status`, `isLocked`, or similar flags,
     * without mutating or pre-mapping the incoming dataset.
     *
     * @example
     * ```tsx
     * <DataTable
     *   getRowStatus={(row) => (row.isLocked ? "red" : "default")}
     * />
     * ```
     */
    getRowStatus?: DataTableGetRowStatus<TData>;
    /**
     * Custom content displayed in the toolbar, before the Edit and Manage Columns buttons.
     * Hidden in edit mode.
     */
    swappableElement?: ReactNode;
    /**
     * Configuration object for managing columns.
     * This object allows fine-grained control over the visibility, order, and position of columns.
     */
    manageColumnsConfig?: ManageColumnsConfig;
    /**
     * Configuration object for edit mode.
     * Providing it renders the Edit button in the toolbar and lets the columns marked `editable` be edited;
     * omitting it leaves the table read-only.
     * Both the mode and the edited values are owned by the consumer: `editing` says whether the table
     * is in edit mode, and the drafts are passed back through `editValues`.
     *
     * @example
     * ```tsx
     * <DataTable
     *   editConfig={{
     *     editing: isEditing,
     *     onEditStart: () => setIsEditing(true),
     *     onCellChange: ({ rowId, columnId, value }) => updateDraft(rowId, columnId, value),
     *     onSave: (values) => api.save(values),
     *     onCancel: () => {
     *       clearDrafts();
     *       setIsEditing(false);
     *     }
     *   }}
     *   editValues={drafts}
     * />
     * ```
     */
    editConfig?: IDataTableEditConfig<TData>;
    /**
     * Draft values displayed by the editing cells, keyed by row id.
     * Providing them makes the drafts controlled: keep them up to date from `onCellChange`.
     * Omitting them lets the table hold the drafts itself and report them through `onSave`.
     * Sparse: a cell without an entry falls back to its value from `data`,
     * which keeps the drafts out of sorting, filtering and pagination.
     *
     * @example
     * ```tsx
     * editValues={{ "12": { firstName: "Jane" } }}
     * ```
     */
    editValues?: DataTableEditValues<TData>;
    /**
     * Configuration object for row selection and bulk actions.
     * Providing it adds a checkbox column and the bulk actions to the toolbar.
     * The selection is controlled through `selectedRowIds` and `onSelectionChange`, or kept by the table when
     * `selectedRowIds` is not passed (seeded with `defaultSelectedRowIds`). `onSelectionChange` also reports the
     * selected rows, including rows of other pages the table has shown.
     * Memoize the config (e.g. with `useMemo`) in large tables, so the table doesn't re-render on every parent render.
     *
     * @example
     * ```tsx
     * const [selectedRowIds, setSelectedRowIds] = useState<string[]>([]);
     *
     * <DataTable
     *   bulkActionsConfig={{
     *     selectedRowIds,
     *     onSelectionChange: ({ selectedRowIds }) => setSelectedRowIds(selectedRowIds),
     *     actions: [{ id: "delete", title: "Delete", onClick: ({ selectedRowIds }) => api.delete(selectedRowIds) }]
     *   }}
     * />
     * ```
     */
    bulkActionsConfig?: IDataTableBulkActionsConfig<TData>;
    /**
     * Configuration object for column sorting. Columns opt in with `sortable`; without the config the table
     * sorts `data` itself and keeps the sort. Use it for an initial sort, a controlled sort (`sorting` and
     * `onSortingChange`) or server-side sorting (`manual`).
     * One column is sorted at a time: ascending, descending, then unsorted.
     * The sort buttons are disabled while `loading` and in edit mode.
     * A sort goes to the first page; with a controlled page (`pagination.current`) it calls
     * `pagination.onPageChange(1)` instead, so you can keep the page.
     * With `manualPagination` it calls `pagination.onPageChange(1)` in both cases, unless the first page is shown.
     * That call comes right after `onSortingChange`: if both fetch data, send one request.
     *
     * @example
     * ```tsx
     * const [sorting, setSorting] = useState<IDataTableSort | null>({ columnId: "createdAt", direction: "desc" });
     *
     * <DataTable
     *   sortingConfig={{
     *     sorting,
     *     manual: true,
     *     onSortingChange: (nextSorting) => {
     *       setSorting(nextSorting);
     *       fetchRows(nextSorting);
     *     }
     *   }}
     * />
     * ```
     */
    sortingConfig?: IDataTableSortingConfig;
    /**
     * Resolves a stable, unique id for a row from its data.
     * Every row-bound state is keyed by it: expanded rows, the edit mode drafts and the selected rows.
     * With server-side pagination it must be unique across pages, so don't base it on `index`.
     *
     * @example
     * ```tsx
     * <DataTable getRowId={(row) => String(row.id)} />
     * ```
     */
    getRowId: (originalRow: TData, index: number) => string;
}

const EMPTY_DATA: never[] = [];
const EMPTY_EDIT_VALUES = {};
const DEFAULT_MANAGE_COLUMNS_CONFIG = {
    disabled: false,
    visible: false,
    texts: {
        label: "Manage columns",
        searchPlaceholder: "Search",
        selectAllColumns: "All Columns",
        noResultsFound: "No results found",
        restoreDefaultsButton: "Restore defaults",
        cancelButton: "Cancel",
        saveButton: "Save"
    }
} satisfies ResolvedManageColumnsConfig;

const DEFAULT_EDIT_CONFIG = {
    saveDisabled: false,
    loading: false,
    texts: {
        editButton: "Edit",
        saveButton: "Save",
        cancelButton: "Cancel"
    }
} satisfies DataTableEditDefaults;

const DEFAULT_BULK_ACTIONS_CONFIG = {
    texts: {
        selectedCount: (count: number) => `${count} selected`,
        deselect: "Deselect",
        bulkActionsButton: "Bulk Actions"
    }
} satisfies DataTableBulkActionsDefaults;

/**
 * Data Table used to display structured information in a grid format, making it easy to organize, view, and interact with large datasets.
 * Data tables are essential for presenting information such as reports, inventories, or user data in a clear,
 * sortable, and filterable manner, allowing users to quickly find, analyze, and manipulate data.
 *
 * @template TData - The shape of the overall row data object.
 * @param props - The properties for the component.
 * @returns The fully assembled DataTable component including headers, body, and optional pagination.
 */
const DataTable = <TData,>({
    className,
    data = EMPTY_DATA,
    columns = EMPTY_DATA,
    pagination = false,
    loading: isTableLoading = false,
    sticky = true,
    loadingText,
    noDataTexts,
    noDataAvailableActions,
    manualPagination = false,
    renderExpandedRow,
    onRowExpandChange,
    getRowActions,
    moreActionsLabel,
    moreHeaderActionsLabel,
    getRowStatus,
    swappableElement,
    manageColumnsConfig = DEFAULT_MANAGE_COLUMNS_CONFIG,
    editConfig,
    editValues,
    bulkActionsConfig,
    sortingConfig,
    getRowId
}: IDataTableProps<TData>): ReactElement => {
    const [expanded, setExpanded] = useState<ExpandedState>({});
    const [columnOrder, setColumnOrder] = useState<ColumnOrderState>([]);
    const [internalDrafts, setInternalDrafts] = useState<DataTableEditValues<TData>>(EMPTY_EDIT_VALUES);
    const activeDrafts = editValues ?? internalDrafts;

    const isEditing = Boolean(editConfig?.editing);
    const editStateRef = useRef({ editConfig, editValues, activeDrafts });
    editStateRef.current = { editConfig, editValues, activeDrafts };

    useEffect(() => {
        if (!isEditing) setInternalDrafts(EMPTY_EDIT_VALUES);
    }, [isEditing]);

    const handleEditSave = useCallback(() => {
        const currentEditState = editStateRef.current;
        currentEditState.editConfig?.onSave(currentEditState.activeDrafts);
    }, []);

    const handleCellChange = useCallback((payload: IDataTableCellChangePayload<TData>) => {
        const currentEditState = editStateRef.current;

        if (currentEditState.editValues === undefined) {
            setInternalDrafts((previous) => ({
                ...previous,
                [payload.rowId]: { ...previous[payload.rowId], [payload.columnId]: payload.value }
            }));
        }

        currentEditState.editConfig?.onCellChange?.(payload);
    }, []);

    const isExpandable = Boolean(renderExpandedRow);

    const onRowExpandChangeRef = useRef(onRowExpandChange);
    useEffect(() => {
        onRowExpandChangeRef.current = onRowExpandChange;
    });

    const stableOnRowExpandChange = useCallback<DataTableRowExpandChangeHandler<TData>>(
        (payload) => onRowExpandChangeRef.current?.(payload),
        []
    );

    const hasBulkActions = Boolean(bulkActionsConfig);

    const tableRef = useRef<Table<TData> | null>(null);

    const [internalSorting, setInternalSorting] = useState<IDataTableSort | null>(
        () => sortingConfig?.defaultSorting ?? null
    );
    const isSortingControlled = sortingConfig?.sorting !== undefined;
    const activeSorting = isSortingControlled ? (sortingConfig?.sorting ?? null) : internalSorting;
    const sortedColumnId = activeSorting?.columnId;
    const sortedDirection = activeSorting?.direction;
    // TanStack does not re-sort when only the columns change, so a sort waits here until its column can be sorted
    const isSortedColumnSortable = columns.some(
        ({ id, accessorKey, sortable }) => sortable && accessorKey && (id ?? accessorKey) === sortedColumnId
    );
    // Keyed by the values, not the object: a new `sorting` makes TanStack re-sort and go to the first page,
    // which an inline `sortingConfig.sorting` would cause on every render of the parent
    const sorting = useMemo(
        () =>
            toSortingState(
                isSortedColumnSortable && sortedColumnId !== undefined && sortedDirection !== undefined
                    ? { columnId: sortedColumnId, direction: sortedDirection }
                    : null
            ),
        [isSortedColumnSortable, sortedColumnId, sortedDirection]
    );
    const isManualSorting = Boolean(sortingConfig?.manual);
    const isPageControlled = isControlledPagination(pagination);

    const activeSortingRef = useRef(activeSorting);
    activeSortingRef.current = activeSorting;

    const getSortDirection = useCallback<DataTableGetSortDirection>(
        (columnId) => (activeSortingRef.current?.columnId === columnId ? activeSortingRef.current.direction : false),
        []
    );

    const handleSortingChange = useCallback<OnChangeFn<SortingState>>(
        (updater) => {
            const nextSorting = toDataTableSorting(typeof updater === "function" ? updater(sorting) : updater);

            if (!isSortingControlled) setInternalSorting(nextSorting);
            sortingConfig?.onSortingChange?.(nextSorting);

            if (isPageControlled) {
                if (typeof pagination === "object" && pagination.current !== 1) pagination.onPageChange?.(1);
            } else if (manualPagination && tableRef.current?.getState().pagination.pageIndex) {
                tableRef.current.setPageIndex(0);
                if (typeof pagination === "object") pagination.onPageChange?.(1);
            }
        },
        [sorting, isSortingControlled, sortingConfig, isPageControlled, manualPagination, pagination]
    );

    const tableColumns = useMemo(() => {
        const builtInColumns: ColumnDef<TData, ReactNode>[] = [];

        if (isExpandable) {
            builtInColumns.push(getExpanderColumn(stableOnRowExpandChange));
        }

        if (hasBulkActions) {
            builtInColumns.push(getSelectionColumn<TData>());
        }

        return [...builtInColumns, ...adaptColumns(columns, getSortDirection)];
    }, [columns, isExpandable, stableOnRowExpandChange, hasBulkActions, getSortDirection]);

    const initialPageSize =
        typeof pagination === "object" && (pagination.pageSize || pagination.rowsPerPageOptions?.length)
            ? pagination.pageSize || pagination?.rowsPerPageOptions?.[0]
            : INITIAL_PAGE_SIZE;

    const initialColumnVisibility = useMemo<ColumnVisibilityState>(() => {
        return tableColumns.reduce<ColumnVisibilityState>((acc, column) => {
            if (!column.id) return acc;

            acc[column.id] = column.enableHiding === false || (column.meta?.defaultVisible ?? true);
            return acc;
        }, {});
    }, [tableColumns]);

    const initialColumnPinning = useMemo<ColumnPinningState>(
        () => ({
            left: tableColumns
                .filter((column) => column.meta?.defaultPinned && column.id)
                .map((column) => column.id as string),
            right: []
        }),
        [tableColumns]
    );

    const [columnVisibilityOverrides, setColumnVisibilityOverrides] = useState<ColumnVisibilityState>({});
    const [userColumnPinning, setUserColumnPinning] = useState<ColumnPinningState | null>(null);

    const columnVisibility = useMemo<ColumnVisibilityState>(() => {
        const visibility = { ...initialColumnVisibility, ...columnVisibilityOverrides };

        tableColumns.forEach((column) => {
            if (column.id && column.enableHiding === false) visibility[column.id] = true;
        });

        return visibility;
    }, [initialColumnVisibility, columnVisibilityOverrides, tableColumns]);

    const builtInColumnIds = useMemo(
        () => tableColumns.map((column) => column.id).filter((id): id is string => !!id && isBuiltInColumn(id)),
        [tableColumns]
    );

    const resolveColumnPinning = useCallback(
        (pinning: ColumnPinningState | null): ColumnPinningState => {
            const { left = [], right = [] } = pinning ?? initialColumnPinning;
            const userPinned = left.filter((id) => !isBuiltInColumn(id));
            const pinnedBuiltIns = userPinned.length > 0 ? builtInColumnIds : [];

            return { left: [...pinnedBuiltIns, ...userPinned], right };
        },
        [initialColumnPinning, builtInColumnIds]
    );

    const columnPinning = useMemo(
        () => resolveColumnPinning(userColumnPinning),
        [resolveColumnPinning, userColumnPinning]
    );

    const handleColumnVisibilityChange = useCallback(
        (updaterOrValue: ColumnVisibilityState | ((old: ColumnVisibilityState) => ColumnVisibilityState)) => {
            setColumnVisibilityOverrides((prevOverrides) =>
                typeof updaterOrValue === "function"
                    ? updaterOrValue({ ...initialColumnVisibility, ...prevOverrides })
                    : updaterOrValue
            );
        },
        [initialColumnVisibility]
    );

    const handleColumnPinningChange = useCallback(
        (updaterOrValue: ColumnPinningState | ((old: ColumnPinningState) => ColumnPinningState)) => {
            setUserColumnPinning((prevPinning) => {
                const { left = [], right = [] } =
                    typeof updaterOrValue === "function"
                        ? updaterOrValue(resolveColumnPinning(prevPinning))
                        : updaterOrValue;
                return { left: left.filter((id) => !isBuiltInColumn(id)), right };
            });
        },
        [resolveColumnPinning]
    );

    const isSelectionDisabled = isTableLoading || isEditing;
    const [internalSelectedRowIds, setInternalSelectedRowIds] = useState<string[]>(
        () => bulkActionsConfig?.defaultSelectedRowIds ?? EMPTY_DATA
    );
    const isSelectionControlled = bulkActionsConfig?.selectedRowIds !== undefined;
    const selectedRowIds = bulkActionsConfig?.selectedRowIds ?? internalSelectedRowIds;
    const rowSelection = useMemo(() => toRowSelectionState(selectedRowIds), [selectedRowIds]);

    const selectedRowsCacheRef = useRef<Record<string, TData>>({});

    const buildSelection = useCallback(
        (ids: string[]): IDataTableRowSelection<TData> => ({
            selectedRowIds: ids,
            selectedRows: toSelectedRows(
                ids,
                tableRef.current?.getCoreRowModel().rowsById ?? {},
                selectedRowsCacheRef.current
            )
        }),
        []
    );

    const handleRowSelectionChange = useCallback<OnChangeFn<RowSelectionState>>(
        (updater) => {
            if (!bulkActionsConfig || isSelectionDisabled) return;

            const nextRowSelection = typeof updater === "function" ? updater(rowSelection) : updater;
            const nextSelectedRowIds = toSelectedRowIds(selectedRowIds, nextRowSelection);

            if (!isSelectionControlled) setInternalSelectedRowIds(nextSelectedRowIds);
            bulkActionsConfig.onSelectionChange?.(buildSelection(nextSelectedRowIds));
        },
        [bulkActionsConfig, isSelectionDisabled, isSelectionControlled, rowSelection, selectedRowIds, buildSelection]
    );

    const resolvedColumnOrder = useMemo(
        () =>
            columnOrder.length > 0
                ? [...builtInColumnIds, ...columnOrder.filter((id) => !isBuiltInColumn(id))]
                : columnOrder,
        [columnOrder, builtInColumnIds]
    );

    const table = useReactTable({
        data: data ?? EMPTY_DATA,
        columns: tableColumns,
        getCoreRowModel: getCoreRowModel(),
        ...(manualPagination ? {} : { getPaginationRowModel: getPaginationRowModel() }),
        manualPagination,
        autoResetPageIndex: !manualPagination && !isPageControlled,
        ...(isManualSorting ? {} : { getSortedRowModel: getSortedRowModel() }),
        manualSorting: isManualSorting,
        enableMultiSort: false,
        onSortingChange: handleSortingChange,
        getRowId,
        getExpandedRowModel: getExpandedRowModel(),
        onExpandedChange: setExpanded,
        onColumnVisibilityChange: handleColumnVisibilityChange,
        onColumnPinningChange: handleColumnPinningChange,
        onColumnOrderChange: setColumnOrder,
        onRowSelectionChange: handleRowSelectionChange,
        enableRowSelection: hasBulkActions,
        initialState: {
            ...(pagination && {
                pagination: { pageSize: initialPageSize }
            })
        },
        state: {
            expanded,
            columnVisibility,
            columnPinning,
            columnOrder: resolvedColumnOrder,
            rowSelection,
            sorting
        }
    });
    tableRef.current = table;

    useEffect(() => {
        selectedRowsCacheRef.current = toSelectedRows(
            selectedRowIds,
            table.getCoreRowModel().rowsById,
            selectedRowsCacheRef.current
        );
    }, [table, data, selectedRowIds]);

    const pageCount = table.getPageCount();
    const { pageIndex } = table.getState().pagination;
    useEffect(() => {
        if (!manualPagination && pageCount > 0 && pageIndex >= pageCount) {
            table.setPageIndex(pageCount - 1);
        }
    }, [manualPagination, pageCount, pageIndex, table]);

    const { paginationProps } = useTablePagination(pagination, table);

    const shouldShowPagination = !isTableLoading && paginationProps && paginationProps.totalPages > 0;

    const isTableDataEmpty = isTableLoading || !data?.length;

    const headerGroups = table.getHeaderGroups();
    const leafColumns = headerGroups[headerGroups.length - 1]?.headers.map(({ column }) => column) ?? [];
    const { columnSizing } = table.getState();
    const areColumnsSized =
        leafColumns.length > 0 &&
        leafColumns.every(
            (column) => column.columnDef.meta?.explicitSize !== undefined || columnSizing[column.id] !== undefined
        );
    const isLayoutFixed = isEditing && areColumnsSized;

    const [dirMode, setDirMode] = useState(() => (typeof document === "undefined" ? "ltr" : document.dir || "ltr"));

    useEffect(() => {
        const observer = new MutationObserver(() => {
            setDirMode(document.dir || "ltr");
        });

        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ["dir"]
        });

        return () => observer.disconnect();
    }, []);

    const contextValue = useMemo<IDataTableContext<TData>>(
        () => ({
            table,
            manageColumnsConfig: {
                ...DEFAULT_MANAGE_COLUMNS_CONFIG,
                ...manageColumnsConfig,
                texts: { ...DEFAULT_MANAGE_COLUMNS_CONFIG.texts, ...manageColumnsConfig.texts }
            },
            editConfig: editConfig
                ? {
                      ...DEFAULT_EDIT_CONFIG,
                      ...editConfig,
                      texts: { ...DEFAULT_EDIT_CONFIG.texts, ...editConfig.texts },
                      onSave: handleEditSave
                  }
                : null,
            bulkActionsConfig: bulkActionsConfig
                ? {
                      ...DEFAULT_BULK_ACTIONS_CONFIG,
                      ...bulkActionsConfig,
                      texts: { ...DEFAULT_BULK_ACTIONS_CONFIG.texts, ...bulkActionsConfig.texts },
                      selectedRowIds,
                      isSelectionDisabled,
                      getSelection: () => buildSelection(selectedRowIds)
                  }
                : null,
            isTableLoading,
            isSortingDisabled: isEditing,
            initialColumnVisibility,
            initialColumnPinning
        }),
        [
            table,
            manageColumnsConfig,
            editConfig,
            handleEditSave,
            bulkActionsConfig,
            selectedRowIds,
            isSelectionDisabled,
            buildSelection,
            isTableLoading,
            isEditing,
            initialColumnVisibility,
            initialColumnPinning
        ]
    );

    return (
        <DataTableProvider value={contextValue}>
            <DirModeContext.Provider value={dirMode}>
                <div className={classNames("dataTable", className)}>
                    <Toolbar isTableLoading={isTableLoading} swappableElement={swappableElement} />
                    <Scrollbar>
                        <table
                            className={classNames("dataTable__table", {
                                dataTable__noDataToDisplay: isTableDataEmpty,
                                dataTable__table_sized: isLayoutFixed
                            })}
                            style={isLayoutFixed ? { width: `${table.getTotalSize()}px` } : undefined}
                        >
                            <colgroup>
                                {leafColumns.map((column) => (
                                    <col
                                        key={column.id}
                                        style={isLayoutFixed ? { width: `${column.getSize()}px` } : undefined}
                                    />
                                ))}
                            </colgroup>
                            <TableHeader
                                sticky={sticky}
                                headerGroups={headerGroups}
                                hasRowActions={Boolean(getRowActions)}
                                moreActionsLabel={moreHeaderActionsLabel}
                                isLayoutFixed={isLayoutFixed}
                            />
                            <TableBody
                                loading={isTableLoading}
                                loadingText={loadingText}
                                rows={table.getRowModel().rows}
                                noDataTexts={noDataTexts}
                                noDataAvailableActions={noDataAvailableActions}
                                getRowActions={getRowActions}
                                moreActionsLabel={moreActionsLabel}
                                getRowStatus={getRowStatus}
                                renderExpandedRow={renderExpandedRow}
                                isEditing={isEditing}
                                isEditDisabled={editConfig?.loading}
                                editValues={activeDrafts}
                                onCellChange={handleCellChange}
                            />
                        </table>
                    </Scrollbar>
                    {shouldShowPagination && (
                        <Pagination className="dataTable__pagination" {...paginationProps} disabled={isTableLoading} />
                    )}
                </div>
            </DirModeContext.Provider>
        </DataTableProvider>
    );
};

export { IDataTableProps, DataTable as default };
