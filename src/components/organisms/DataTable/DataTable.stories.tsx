import React, { FunctionComponent, useEffect, useMemo, useRef, useState } from "react";
import { Meta, StoryObj } from "@storybook/react";
// eslint-disable-next-line import/no-extraneous-dependencies
import { fn } from "@storybook/test";

import { Archive, Copy, Download, EyeOff, Lock, LockOpen, Pencil, Pin } from "@geneui/icons";

// Components
import Button from "@components/atoms/Button";
import Dropdown, { IDropdownOption } from "@components/molecules/Dropdown";
import NumberField from "@components/molecules/NumberField";
import Pagination from "@components/molecules/Pagination";
import Switch from "@components/molecules/Switch";

// Helpers
import { args, propCategory } from "../../../../stories/assets/storybook.globals";
import { mockColumns, mockData, renderMockExpandedRow } from "../../../../stories/data/__dataTable";
import DataTable, {
    DataTableEditValues,
    DataTableGetRowActions,
    DataTableRowStatus,
    IDataTableAction,
    IDataTableEditConfig,
    IDataTableProps,
    IDataTableSort
} from "./index";

type MockRowType = (typeof mockData)[0];

const getDefaultRowActions: DataTableGetRowActions<MockRowType> = (row) => [
    row.IsLocked
        ? { id: "block", Icon: LockOpen, title: "Unblock", onClick: () => {} }
        : { id: "block", Icon: Lock, title: "Block", onClick: () => {} },
    { id: "edit", Icon: Pencil, title: "Edit", disabled: row.IsLocked, onClick: () => {} },
    ...(row.IsLocked
        ? []
        : [
              { id: "copy", Icon: Copy, title: "Copy", onClick: () => {} },
              { id: "download", Icon: Download, title: "Download", onClick: () => {} },
              { id: "archive", Icon: Archive, title: "Archive", disabled: true, onClick: () => {} }
          ])
];

const meta: Meta<IDataTableProps<MockRowType>> = {
    title: "Organisms/DataTable",
    component: DataTable,
    subcomponents: { Pagination: Pagination as FunctionComponent<unknown> },
    argTypes: {
        className: args({ control: "false", ...propCategory.appearance }),
        pagination: args({ control: "object", ...propCategory.functionality }),
        manualPagination: args({ control: "object", ...propCategory.functionality }),
        columns: args({ control: "false", ...propCategory.content }),
        data: args({ control: "false", ...propCategory.content }),
        noDataTexts: args({ control: "object", ...propCategory.content }),
        loading: args({ control: "boolean", ...propCategory.states }),
        loadingText: args({ control: "text", ...propCategory.content }),
        noDataAvailableActions: args({ control: "false", ...propCategory.functionality }),
        sticky: args({ control: "boolean", ...propCategory.appearance }),
        renderExpandedRow: args({ control: "false", ...propCategory.content }),
        onRowExpandChange: args({ control: "false", ...propCategory.functionality }),
        getRowActions: args({ control: "false", ...propCategory.functionality }),
        rowActionsMoreLabel: args({ control: "text", ...propCategory.content }),
        getRowStatus: args({ control: "false", ...propCategory.appearance }),
        swappableElement: args({ control: "false", ...propCategory.content }),
        manageColumnsConfig: args({ control: "object", ...propCategory.functionality }),
        editConfig: args({ control: "object", ...propCategory.functionality }),
        editValues: args({ control: "false", ...propCategory.content }),
        bulkActionsConfig: args({ control: "object", ...propCategory.functionality }),
        sortingConfig: args({ control: "object", ...propCategory.functionality }),
        getRowId: args({ control: "false", ...propCategory.functionality })
    },
    args: {
        getRowId: (row) => String(row.Id),
        rowActionsMoreLabel: "More actions"
    }
};

export default meta;

type Story = StoryObj<IDataTableProps<MockRowType>>;

const sortableColumnKeys = ["Id", "Status", "Created"];

const headerActions: IDataTableAction[] = [
    { id: "pin", Icon: Pin, title: "Pin", onClick: () => {} },
    { id: "hide", Icon: EyeOff, title: "Hide", onClick: () => {} },
    { id: "download", Icon: Download, title: "Download", onClick: () => {} },
    { id: "copy", Icon: Copy, title: "Copy", disabled: true, onClick: () => {} }
];

const headerActionsByColumn: Record<string, IDataTableAction[]> = {
    Status: headerActions,
    Email: headerActions.slice(0, 2)
};

const sortableColumns = mockColumns.map((column) => ({
    ...column,
    sortable: sortableColumnKeys.includes(String(column.accessorKey)),
    headerActions: headerActionsByColumn[String(column.accessorKey)]
}));

export const Default: Story = {
    render: (props) => <DataTable {...props} />,
    args: {
        columns: sortableColumns,
        data: mockData,
        sortingConfig: {
            defaultSorting: { columnId: "Created", direction: "desc" },
            onSortingChange: fn().mockName("sortingConfig.onSortingChange"),
            texts: {
                sortAscending: "Sort ascending",
                sortDescending: "Sort descending",
                clearSorting: "Clear sorting"
            }
        },
        renderExpandedRow: (row) => renderMockExpandedRow(row),
        pagination: {
            pageSize: 10,
            rowsPerPageOptions: [2, 10, 20, 50, 100],
            showInputPageField: true,
            pageSizeSuffixLabel: "Page"
        },
        getRowActions: getDefaultRowActions
    }
};

export const NoDataAvailable: Story = {
    render: (props) => <DataTable {...props} />,
    args: {
        columns: mockColumns,
        noDataAvailableActions: [{ children: "Retry", onClick: () => null }],
        noDataTexts: {
            noDataAvailableText: "No Data Available",
            noDataAvailableTitle: "No Data Available"
        }
    }
};

export const RowStatusFromCallback: Story = {
    render: (props) => <DataTable {...props} />,
    args: {
        columns: mockColumns,
        data: mockData,
        getRowStatus: (row) => {
            let status: DataTableRowStatus | undefined;
            if (row.Status === "new") {
                status = "green";
            } else if (row.Status === "suspended") {
                status = "red";
            }
            return status;
        },
        pagination: { pageSize: 10, rowsPerPageOptions: [2, 10, 20, 50, 100], showInputPageField: true }
    }
};

/** Imitates a server that returns the rows in the requested order. */
const fetchSortedRows = (sorting: IDataTableSort | null): MockRowType[] => {
    if (!sorting) return mockData;

    const key = sorting.columnId as keyof MockRowType;
    const order = sorting.direction === "asc" ? 1 : -1;

    return [...mockData].sort((a, b) => {
        if (a[key] > b[key]) return order;
        if (a[key] < b[key]) return -order;
        return 0;
    });
};

const AsyncPaginationAndSortingTableWrapper = (props: IDataTableProps<MockRowType>) => {
    const [data, setData] = useState<MockRowType[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [sorting, setSorting] = useState<IDataTableSort | null>(null);
    const requestTimerRef = useRef<ReturnType<typeof setTimeout>>();

    const fetchRows = (nextSorting: IDataTableSort | null, delay: number) => {
        clearTimeout(requestTimerRef.current);
        setIsLoading(true);
        requestTimerRef.current = setTimeout(() => {
            setData(fetchSortedRows(nextSorting));
            setIsLoading(false);
        }, delay);
    };

    useEffect(() => {
        fetchRows(null, 1500);

        return () => clearTimeout(requestTimerRef.current);
    }, []);

    const handlePageChange = () => {
        setIsLoading(true);
        setTimeout(() => {
            setIsLoading(false);
        }, 1000);
    };

    const handlePageSizeChange = () => {
        setIsLoading(true);

        setTimeout(() => {
            setIsLoading(false);
        }, 1000);
    };

    const { sortingConfig } = props;

    const handleSortingChange = (nextSorting: IDataTableSort | null) => {
        setSorting(nextSorting);
        fetchRows(nextSorting, 1000);
        sortingConfig?.onSortingChange?.(nextSorting);
    };

    const paginationProps = typeof props?.pagination === "object" ? props?.pagination : {};

    return (
        <DataTable
            {...props}
            data={data}
            loading={isLoading}
            pagination={{
                ...paginationProps,
                onPageChange: handlePageChange,
                onPageSizeChange: handlePageSizeChange
            }}
            sortingConfig={{ sorting, manual: true, onSortingChange: handleSortingChange }}
        />
    );
};

export const AsyncPaginationAndSorting: Story = {
    render: (props) => <AsyncPaginationAndSortingTableWrapper {...props} />,
    args: {
        columns: sortableColumns,
        loadingText: "Loading data...",
        sortingConfig: { manual: true, onSortingChange: fn().mockName("sortingConfig.onSortingChange") },
        pagination: {
            pageSize: 10,
            rowsPerPageOptions: [5, 10, 20],
            showInputPageField: true
        }
    }
};

const sizingColumns: IDataTableProps<MockRowType>["columns"] = [
    { accessorKey: "Id", header: "Id" },
    { accessorKey: "FirstName", header: "First name of the client as registered in the system" },
    { accessorKey: "LastName", header: "Last name" },
    { accessorKey: "Email", header: "Email" },
    {
        accessorKey: "DayOffs",
        header: "Day offs",
        renderCell: ({ value }) => <NumberField size="small" defaultValue={Number(value)} />
    },
    { accessorKey: "Created", header: "Created" }
];

export const ColumnSizing: Story = {
    render: (props) => <DataTable {...props} />,
    args: {
        columns: sizingColumns,
        data: mockData,
        getRowActions: getDefaultRowActions,
        pagination: { pageSize: 10, rowsPerPageOptions: [2, 10, 20, 50, 100], showInputPageField: true }
    }
};

const statusOptions: IDropdownOption[] = [
    { id: "new", label: "New", value: "new" },
    { id: "active", label: "Active", value: "active" },
    { id: "inactive", label: "Inactive", value: "inactive" },
    { id: "suspended", label: "Suspended", value: "suspended" }
];

const editableColumns: IDataTableProps<MockRowType>["columns"] = [
    { accessorKey: "Id", header: "Id", copyable: true, sortable: true, hideable: false },
    { accessorKey: "FirstName", header: "First name", type: "text", editable: true },
    { accessorKey: "LastName", header: "Last name", editable: true },
    {
        accessorKey: "Email",
        header: "Email",
        copyable: true,
        getCopyValue: ({ value, row }) => `${row.FirstName} ${row.LastName} <${String(value ?? "")}>`
    },
    { accessorKey: "DayOffs", header: "Day offs", type: "number", editable: true, sortable: true },
    {
        accessorKey: "Status",
        header: "Status",
        editable: true,
        renderCell: ({ value }) => statusOptions.find((option) => option.value === value)?.label ?? "",
        renderEditCell: ({ value, disabled, onChange }) => (
            <Dropdown
                size="small"
                options={statusOptions}
                value={typeof value === "string" ? value : null}
                disabled={disabled}
                onChange={(option) => {
                    if (Array.isArray(option)) {
                        onChange("");
                    } else {
                        onChange(option?.value ?? "");
                    }
                }}
            />
        )
    },
    {
        accessorKey: "IsVerified",
        header: "Verified",
        editable: true,
        renderCell: ({ value }) => (value ? "Verified" : "Not verified"),
        renderEditCell: ({ value, disabled, onChange }) => (
            <Switch checked={value === true} disabled={disabled} onChange={(event) => onChange(event.target.checked)} />
        )
    },
    {
        accessorKey: "IsLocked",
        header: "Locked",
        type: "boolean",
        editable: true
    }
];

const EditModeTableWrapper = (props: IDataTableProps<MockRowType>) => {
    const [rows, setRows] = useState<MockRowType[]>(mockData);
    const [drafts, setDrafts] = useState<DataTableEditValues<MockRowType>>({});
    const [isEditing, setIsEditing] = useState(false);
    const [selectedRowIds, setSelectedRowIds] = useState<string[]>([String(mockData[1].Id)]);

    const editConfig = useMemo<IDataTableEditConfig<MockRowType>>(
        () => ({
            editing: isEditing,
            saveDisabled: Object.keys(drafts).length === 0,
            onEditStart: () => setIsEditing(true),
            onCellChange: ({ rowId, columnId, value }) =>
                setDrafts((previous) => ({ ...previous, [rowId]: { ...previous[rowId], [columnId]: value } })),
            onCancel: () => {
                setDrafts({});
                setIsEditing(false);
            },
            onSave: (values) => {
                setRows((previous) =>
                    previous.map((row) => {
                        const fields = values[String(row.Id)];

                        return fields ? ({ ...row, ...fields } as MockRowType) : row;
                    })
                );
                setDrafts({});
                setIsEditing(false);
            }
        }),
        [isEditing, drafts]
    );

    return (
        <DataTable
            {...props}
            data={rows}
            getRowId={(row) => String(row.Id)}
            editConfig={editConfig}
            editValues={drafts}
            bulkActionsConfig={{
                selectedRowIds,
                onSelectionChange: ({ selectedRowIds: nextSelectedRowIds }) => setSelectedRowIds(nextSelectedRowIds),
                // Nested in the config object, so the global `^on.*` actions regex doesn't reach them: named spies
                // make every action click show up in the Actions tab
                actions: [
                    { id: "export", title: "Export", onClick: fn().mockName("bulkActionsConfig.actions.export") },
                    { id: "suspend", title: "Suspend", onClick: fn().mockName("bulkActionsConfig.actions.suspend") },
                    { id: "delete", title: "Delete", onClick: fn().mockName("bulkActionsConfig.actions.delete") }
                ]
            }}
        />
    );
};

const UncontrolledEditModeTableWrapper = (props: IDataTableProps<MockRowType>) => {
    const [rows, setRows] = useState<MockRowType[]>(mockData);
    const [isEditing, setIsEditing] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);

    const editConfig = useMemo<IDataTableEditConfig<MockRowType>>(
        () => ({
            editing: isEditing,
            saveDisabled: !hasChanges,
            onEditStart: () => {
                setHasChanges(false);
                setIsEditing(true);
            },
            onCellChange: () => setHasChanges(true),
            onCancel: () => setIsEditing(false),
            onSave: (values) => {
                setRows((previous) =>
                    previous.map((row) => {
                        const fields = values[String(row.Id)];

                        return fields ? ({ ...row, ...fields } as MockRowType) : row;
                    })
                );
                setIsEditing(false);
            }
        }),
        [isEditing, hasChanges]
    );

    return <DataTable {...props} data={rows} getRowId={(row) => String(row.Id)} editConfig={editConfig} />;
};

export const WithUncontrolledEditMode: Story = {
    render: (props) => <UncontrolledEditModeTableWrapper {...props} />,
    args: {
        columns: editableColumns,
        pagination: { pageSize: 10, rowsPerPageOptions: [2, 10, 20, 50, 100], showInputPageField: true },
        manageColumnsConfig: { visible: true, texts: { nonHideableColumnTooltip: "Always shown" } }
    }
};

/**
 * The full-featured table: edit mode, bulk actions, a custom toolbar element, Manage Columns, expandable rows
 * and pagination together.
 */
export const WithEditMode: Story = {
    render: (props) => <EditModeTableWrapper {...props} />,
    args: {
        columns: editableColumns,
        swappableElement: (
            <Button appearance="secondary" layout="outline">
                Swappable Element
            </Button>
        ),
        renderExpandedRow: (row) => renderMockExpandedRow(row),
        pagination: { pageSize: 10, rowsPerPageOptions: [2, 10, 20, 50, 100], showInputPageField: true },
        manageColumnsConfig: {
            visible: true,
            loading: false,
            disabledColumns: ["DayOffs"],
            // Nested in the config object, so the global `^on.*` actions regex doesn't reach them: named spies
            // make every manage-columns event show up in the Actions tab
            onOpenChange: fn().mockName("manageColumnsConfig.onOpenChange"),
            onSave: fn().mockName("manageColumnsConfig.onSave"),
            onColumnVisibilityChange: fn().mockName("manageColumnsConfig.onColumnVisibilityChange"),
            onColumnPin: fn().mockName("manageColumnsConfig.onColumnPin"),
            onColumnOrderChange: fn().mockName("manageColumnsConfig.onColumnOrderChange"),
            onSelectAllColumnsVisibility: fn().mockName("manageColumnsConfig.onSelectAllColumnsVisibility"),
            onRestoreDefaults: fn().mockName("manageColumnsConfig.onRestoreDefaults"),
            onSearch: fn().mockName("manageColumnsConfig.onSearch"),
            texts: {
                searchPlaceholder: "Search...",
                cancelButton: "Cancel",
                saveButton: "Save changes",
                restoreDefaultsButton: "Restore defaults",
                label: "Manage columns",
                noResultsFound: "No results found",
                noResultsFoundDescription: undefined,
                nonHideableColumnTooltip: "Always shown"
            }
        }
    }
};
