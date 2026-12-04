import React, { FunctionComponent, useEffect, useMemo, useState } from "react";
import { Meta, StoryObj } from "@storybook/react";
// eslint-disable-next-line import/no-extraneous-dependencies
import { fn } from "@storybook/test";

import { Pencil, RecycleBin } from "@geneui/icons";

// Components
import Dropdown, { IDropdownOption } from "@components/molecules/Dropdown";
import NumberField from "@components/molecules/NumberField";
import Pagination from "@components/molecules/Pagination";
import Switch from "@components/molecules/Switch";

// Helpers
import { args, propCategory } from "../../../../stories/assets/storybook.globals";
import { mockColumns, mockData, renderMockExpandedRow } from "../../../../stories/data/__dataTable";
import DataTable, {
    DataTableEditValues,
    DataTableRowStatus,
    IDataTableEditConfig,
    IDataTableProps,
    IDataTableRowAction
} from "./index";

type MockRowType = (typeof mockData)[0];

/** Row index in `mockData` (stable across pages for demo disabled rules). */
const rowIndexInMockData = (row: MockRowType) => mockData.findIndex((r) => r.Id === row.Id);

const defaultRowActions: IDataTableRowAction<MockRowType>[] = [
    {
        Icon: Pencil,
        title: "Edit",
        disabled: (row) => {
            const i = rowIndexInMockData(row);
            return i >= 0 && i % 4 === 2;
        },
        onClick: () => {}
    },
    {
        Icon: RecycleBin,
        title: "delete",
        disabled: (row) => {
            const i = rowIndexInMockData(row);
            return i >= 0 && i % 4 === 0;
        },
        onClick: () => {}
    }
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
        rowActions: args({ control: "object", ...propCategory.functionality }),
        getRowStatus: args({ control: "false", ...propCategory.appearance }),
        manageColumnsConfig: args({ control: "object", ...propCategory.functionality }),
        editConfig: args({ control: "object", ...propCategory.functionality }),
        editValues: args({ control: "false", ...propCategory.content }),
        bulkActionsConfig: args({ control: "object", ...propCategory.functionality }),
        getRowId: args({ control: "false", ...propCategory.functionality })
    },
    args: {
        getRowId: (row) => String(row.Id)
    }
};

export default meta;

type Story = StoryObj<IDataTableProps<MockRowType>>;

export const Default: Story = {
    render: (props) => <DataTable {...props} />,
    args: {
        columns: mockColumns,
        data: mockData,
        renderExpandedRow: (row) => renderMockExpandedRow(row),
        pagination: { pageSize: 10, rowsPerPageOptions: [2, 10, 20, 50, 100], showInputPageField: true },
        rowActions: defaultRowActions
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

export const WithPagination: Story = {
    render: (props) => <DataTable {...props} />,
    args: { columns: mockColumns, data: mockData, pagination: true }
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

const AsyncPaginationTableWrapper = (props: IDataTableProps<MockRowType>) => {
    const [data, setData] = useState<MockRowType[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            setData(mockData);
            setIsLoading(false);
        }, 1500);

        return () => clearTimeout(timer);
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

    const paginationProps = typeof props?.pagination === "object" ? props?.pagination : {};

    return (
        <DataTable
            data={data}
            loading={isLoading}
            pagination={{
                ...paginationProps,
                onPageChange: handlePageChange,
                onPageSizeChange: handlePageSizeChange
            }}
            {...props}
        />
    );
};

export const AsyncDataFetchingWithPagination: Story = {
    render: (props) => <AsyncPaginationTableWrapper {...props} />,
    args: {
        columns: mockColumns,
        loadingText: "Loading data...",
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
        rowActions: defaultRowActions,
        pagination: { pageSize: 10, rowsPerPageOptions: [2, 10, 20, 50, 100], showInputPageField: true }
    }
};

export const WithManageColumns: Story = {
    render: (props) => <DataTable {...props} />,
    args: {
        data: mockData,
        columns: mockColumns,
        renderExpandedRow: (row) => renderMockExpandedRow(row),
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
                noResultsFoundDescription: undefined
            }
        }
    }
};

export const WithBulkActions: Story = {
    render: (props) => <DataTable {...props} />,
    args: {
        columns: mockColumns,
        data: mockData,
        pagination: { pageSize: 10, rowsPerPageOptions: [2, 10, 20, 50, 100], showInputPageField: true },
        bulkActionsConfig: {
            defaultSelectedRowIds: [String(mockData[1].Id), String(mockData[3].Id)],
            // Nested in the config object, so the global `^on.*` actions regex doesn't reach them: named spies
            // make the selection and every action click show up in the Actions tab
            onSelectionChange: fn().mockName("bulkActionsConfig.onSelectionChange"),
            actions: [
                { id: "export", title: "Export", onClick: fn().mockName("bulkActionsConfig.actions.export") },
                { id: "suspend", title: "Suspend", onClick: fn().mockName("bulkActionsConfig.actions.suspend") },
                { id: "delete", title: "Delete", onClick: fn().mockName("bulkActionsConfig.actions.delete") }
            ]
        }
    }
};

const statusOptions: IDropdownOption[] = [
    { id: "new", label: "New", value: "new" },
    { id: "active", label: "Active", value: "active" },
    { id: "inactive", label: "Inactive", value: "inactive" },
    { id: "suspended", label: "Suspended", value: "suspended" }
];

const editableColumns: IDataTableProps<MockRowType>["columns"] = [
    { accessorKey: "Id", header: "Id", copyable: true },
    { accessorKey: "FirstName", header: "First name", type: "text", editable: true },
    { accessorKey: "LastName", header: "Last name", editable: true },
    {
        accessorKey: "Email",
        header: "Email",
        copyable: true,
        getCopyValue: ({ value, row }) => `${row.FirstName} ${row.LastName} <${String(value ?? "")}>`
    },
    { accessorKey: "DayOffs", header: "Day offs", type: "number", editable: true },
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
                actions: [{ id: "delete", title: "Delete", onClick: () => {} }]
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
        manageColumnsConfig: { visible: true }
    }
};

export const WithEditMode: Story = {
    render: (props) => <EditModeTableWrapper {...props} />,
    args: {
        columns: editableColumns,
        renderExpandedRow: (row) => renderMockExpandedRow(row),
        pagination: { pageSize: 10, rowsPerPageOptions: [2, 10, 20, 50, 100], showInputPageField: true },
        manageColumnsConfig: { visible: true }
    }
};
