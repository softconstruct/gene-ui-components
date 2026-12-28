import React from "react";
import { Row } from "@tanstack/react-table";
import { mount, ReactWrapper } from "enzyme";
import { act } from "react-dom/test-utils";

import Button from "@components/atoms/Button";
import Copy from "@components/atoms/Copy";
import Loader from "@components/atoms/Loader";
import { Popover } from "@components/atoms/Popover";
import Checkbox from "@components/molecules/Checkbox";
import Empty from "@components/molecules/Empty";
import { IMenuItemProps, Menu } from "@components/molecules/Menu";
import Pagination from "@components/molecules/Pagination";
import TextField from "@components/molecules/TextField";
import Tooltip from "@components/molecules/Tooltip";
import { INITIAL_PAGE_SIZE } from "@components/organisms/DataTable/constants";
import Toolbar from "@components/organisms/DataTable/Toolbar/Toolbar";
import {
    DataTableCellValue,
    DataTableColumn,
    DataTableRenderCellArgs,
    DataTableRenderEditCellArgs,
    IDataTableBulkActionsConfig,
    IDataTableEditConfig
} from "@components/organisms/DataTable/types";

import { mockColumns, mockData } from "../../../../stories/data/__dataTable";
import { compareSortValues, toRowSelectionState, toSelectedRowIds, toSelectedRows } from "./helper";
// Components
import DataTable, { IDataTableProps } from "./index";
import { getMaxVisibleHeaderActions } from "./TableHeader/Cell/useVisibleHeaderActions";

type MockDataType = (typeof mockData)[0];

type TMonitorArgs = Parameters<
    typeof import("@atlaskit/pragmatic-drag-and-drop/element/adapter").monitorForElements
>[0];

const mockMonitors: TMonitorArgs[] = [];
jest.mock("@atlaskit/pragmatic-drag-and-drop/element/adapter", () => {
    const actual = jest.requireActual("@atlaskit/pragmatic-drag-and-drop/element/adapter");
    return {
        ...actual,
        monitorForElements: (args: TMonitorArgs) => {
            mockMonitors.push(args);
            const cleanup = actual.monitorForElements(args);
            return () => {
                mockMonitors.splice(mockMonitors.indexOf(args), 1);
                cleanup();
            };
        }
    };
});

const TestIcon = () => <svg />;

describe("Table Component", () => {
    let setup: ReactWrapper<IDataTableProps<MockDataType>>;

    beforeEach(async () => {
        await act(async () => {
            setup = mount(<DataTable getRowId={(row) => String(row.Id)} columns={mockColumns} data={mockData} />);
        });
    });

    afterEach(() => {
        setup.unmount();
    });

    it("renders without crashing", () => {
        expect(setup.exists()).toBeTruthy();
    });

    it("renders className prop correctly", async () => {
        const className = "test-custom-class";

        await act(async () => {
            setup.setProps({ className });
        });
        setup.update();

        expect(setup.find(".dataTable").hasClass(className)).toBeTruthy();
    });

    it("renders the correct number of columns based on data and columns props", () => {
        const headers = setup.find("thead th");
        expect(headers.length).toBe(mockColumns.length);
    });

    it("renders Loader component and hides data when loading prop is true", async () => {
        await act(async () => {
            setup.setProps({ loading: true });
        });
        setup.update();

        expect(setup.find(Loader).exists()).toBeTruthy();
    });

    it("passes custom loadingText prop to Loader component", async () => {
        const customLoadingText = "Please wait, fetching data...";

        await act(async () => {
            setup.setProps({ loading: true, loadingText: customLoadingText });
        });
        setup.update();

        const loader = setup.find(Loader);
        expect(loader.exists()).toBeTruthy();
        expect(loader.prop("text")).toBe(customLoadingText);
    });

    it("renders Empty component when data is empty (noData)", async () => {
        await act(async () => {
            setup.setProps({ data: [] });
        });
        setup.update();

        const emptyState = setup.find(Empty);
        expect(emptyState.exists()).toBeTruthy();
        expect(emptyState.prop("appearance")).toBe("noData");
    });

    it("renders Empty component with custom errorTexts when provided", async () => {
        const customErrorTexts = {
            noDataAvailableText: "Custom No Result Title",
            noDataAvailableTitle: "Custom No Result Text"
        };

        await act(async () => {
            setup.setProps({ data: [], noDataTexts: customErrorTexts });
        });
        setup.update();

        const emptyState = setup.find(Empty);
        expect(emptyState.exists()).toBeTruthy();
        expect(emptyState.prop("title")).toBe(customErrorTexts.noDataAvailableTitle);
        expect(emptyState.prop("description")).toBe(customErrorTexts.noDataAvailableText);
    });

    it("renders Pagination component by default (pagination = true)", () => {
        setup.setProps({ pagination: true });
        expect(setup.find(Pagination).exists()).toBeTruthy();
    });

    it("does not render Pagination when pagination prop is false", async () => {
        expect(setup.find(Pagination).exists()).toBeFalsy();
    });

    it("passes custom config to Pagination when pagination prop is an object", async () => {
        const paginationConfig = {
            showInputPageField: true,
            rowsPerPageOptions: [5, 10, 15]
        };

        await act(async () => {
            setup.setProps({ pagination: paginationConfig });
        });
        setup.update();

        const paginationEl = setup.find(Pagination);
        expect(paginationEl.exists()).toBeTruthy();
        expect(paginationEl.prop("showInputPageField")).toBe(true);
        expect(paginationEl.prop("rowsPerPageOptions")).toEqual([5, 10, 15]);
    });

    it("renders sticky header by default", () => {
        const thead = setup.find("thead");
        expect(thead.hasClass("tableHeader__sticky")).toBeTruthy();
    });

    it("removes sticky header class when sticky prop is false", async () => {
        await act(async () => {
            setup.setProps({ sticky: false });
        });
        setup.update();

        const thead = setup.find("thead");
        expect(thead.hasClass("tableHeader__sticky")).toBeFalsy();
    });

    it("renders getRowActions prop correctly", async () => {
        await act(async () => {
            setup.setProps({
                getRowActions: () => [
                    { id: "edit", Icon: TestIcon, title: "Edit", onClick: jest.fn() },
                    { id: "delete", Icon: TestIcon, title: "Delete", onClick: jest.fn() }
                ]
            });
        });
        setup.update();

        expect(setup.find(".tableRow__actionsWrapper")).toHaveLength(INITIAL_PAGE_SIZE);
        expect(setup.find(".tableRow__actionsWrapper button")).toHaveLength(INITIAL_PAGE_SIZE * 2);
    });

    it("shows the row action title in a tooltip on hover", async () => {
        await act(async () => {
            setup.setProps({
                getRowActions: () => [{ id: "edit", Icon: TestIcon, title: "Edit", onClick: jest.fn() }]
            });
        });
        setup.update();

        expect(setup.find(".tooltip").exists()).toBeFalsy();

        await act(async () => {
            setup
                .find(".tableRow__actionsWrapper button")
                .first()
                .getDOMNode()
                .dispatchEvent(new MouseEvent("mouseenter"));
        });
        setup.update();

        expect(setup.find(".tooltip__text").text()).toBe("Edit");
    });

    it("uses the row action title as the accessible name of the button", async () => {
        await act(async () => {
            setup.setProps({
                getRowActions: () => [{ id: "edit", Icon: TestIcon, title: "Edit", onClick: jest.fn() }]
            });
        });
        setup.update();

        expect(setup.find(".tableRow__actionsWrapper button").first().prop("aria-label")).toBe("Edit");
    });

    it("calls the row action onClick of the clicked row", async () => {
        const onEdit = jest.fn();

        await act(async () => {
            setup.setProps({
                getRowActions: (row) => [{ id: "edit", Icon: TestIcon, title: "Edit", onClick: () => onEdit(row.Id) }]
            });
        });
        setup.update();

        await act(async () => {
            setup.find(".tableRow__actionsWrapper button").at(1).simulate("click");
        });

        expect(onEdit).toHaveBeenCalledTimes(1);
        expect(onEdit).toHaveBeenCalledWith(mockData[1].Id);
    });

    it("resolves the row action icon, title and disabled state from the row data", async () => {
        const LockedIcon = () => <svg className="lockedIcon" />;
        const UnlockedIcon = () => <svg className="unlockedIcon" />;

        await act(async () => {
            setup.setProps({
                getRowActions: (row) => [
                    {
                        id: "block",
                        Icon: row.IsLocked ? LockedIcon : UnlockedIcon,
                        title: row.IsLocked ? "Unblock" : "Block",
                        disabled: row.IsLocked,
                        onClick: jest.fn()
                    }
                ]
            });
        });
        setup.update();

        const visibleRows = mockData.slice(0, INITIAL_PAGE_SIZE);
        expect(new Set(visibleRows.map(({ IsLocked }) => IsLocked)).size).toBe(2);

        const buttons = setup.find(".tableRow__actionsWrapper button");
        visibleRows.forEach(({ IsLocked }, index) => {
            const button = buttons.at(index);

            expect(button.find(".lockedIcon").exists()).toBe(IsLocked);
            expect(button.find(".unlockedIcon").exists()).toBe(!IsLocked);
            expect(button.prop("aria-label")).toBe(IsLocked ? "Unblock" : "Block");
            expect(button.prop("disabled")).toBe(IsLocked);
        });
    });

    it("updates the row action in place when the row data changes", async () => {
        const getFirstButton = () => setup.find(".tableRow__actionsWrapper button").first();

        await act(async () => {
            setup.setProps({
                data: [{ ...mockData[0], IsLocked: false }],
                getRowActions: (row) => [
                    { id: "block", Icon: TestIcon, title: row.IsLocked ? "Unblock" : "Block", onClick: jest.fn() }
                ]
            });
        });
        setup.update();

        const buttonNode = getFirstButton().getDOMNode();
        expect(getFirstButton().prop("aria-label")).toBe("Block");

        await act(async () => {
            setup.setProps({ data: [{ ...mockData[0], IsLocked: true }] });
        });
        setup.update();

        expect(getFirstButton().prop("aria-label")).toBe("Unblock");
        // The same DOM node keeps the keyboard focus on the button
        expect(getFirstButton().getDOMNode()).toBe(buttonNode);
    });

    it("keeps the button of a row action when the one before it is hidden", async () => {
        const getEditNode = () => setup.find("button[aria-label='Edit']").first().getDOMNode();

        await act(async () => {
            setup.setProps({
                data: [{ ...mockData[0], IsLocked: false }],
                getRowActions: (row) => [
                    ...(row.IsLocked ? [] : [{ id: "block", Icon: TestIcon, title: "Block", onClick: jest.fn() }]),
                    { id: "edit", Icon: TestIcon, title: "Edit", onClick: jest.fn() }
                ]
            });
        });
        setup.update();

        const editNode = getEditNode();

        await act(async () => {
            setup.setProps({ data: [{ ...mockData[0], IsLocked: true }] });
        });
        setup.update();

        expect(setup.find(".tableRow__actionsWrapper button")).toHaveLength(1);
        expect(getEditNode()).toBe(editNode);
    });

    it("keeps the actions cell empty for a row without actions", async () => {
        await act(async () => {
            setup.setProps({
                renderExpandedRow: () => <div>Expanded Content</div>,
                getRowActions: (row) =>
                    row.Id === mockData[0].Id ? [] : [{ id: "edit", Icon: TestIcon, title: "Edit", onClick: jest.fn() }]
            });
        });
        setup.update();

        const rows = setup.find("tbody tr.tableRow");
        expect(rows.at(0).find(".tableRow__actions").exists()).toBeFalsy();
        expect(rows.at(1).find(".tableRow__actions").exists()).toBeTruthy();

        const headerCellCount = setup.find("thead th").length;
        expect(rows.at(0).find("td")).toHaveLength(headerCellCount);
        expect(rows.at(1).find("td")).toHaveLength(headerCellCount);

        await act(async () => {
            rows.at(0).find("button").first().simulate("click");
        });
        setup.update();

        expect(setup.find("td.tableExpandedCell").prop("colSpan")).toBe(headerCellCount);
    });

    it("should show the first 3 actions of each row as icons and the rest in the menu", async () => {
        const createActions = (count: number) =>
            Array.from({ length: count }, (_, index) => ({
                id: `action${index}`,
                Icon: TestIcon,
                title: `Action ${index}`,
                onClick: jest.fn()
            }));

        await act(async () => {
            setup.setProps({
                rowActionsMoreLabel: "More actions",
                getRowActions: (row) => createActions(row.Id === mockData[0].Id ? 5 : 2)
            });
        });
        setup.update();

        const rows = setup.find("tbody tr.tableRow");
        expect(rows.at(0).find(".tableRow__actionsWrapper button")).toHaveLength(4);
        expect(rows.at(0).find("button[aria-label='More actions']").exists()).toBeTruthy();
        expect(rows.at(1).find(".tableRow__actionsWrapper button")).toHaveLength(2);
        expect(rows.at(1).find("button[aria-label='More actions']").exists()).toBeFalsy();

        await act(async () => {
            setup.find("button[aria-label='More actions']").simulate("click");
        });
        setup.update();

        expect(setup.find("button.menu__item").map((item) => item.text())).toEqual(["Action 3", "Action 4"]);
    });

    it("should keep the row actions visible while their menu is open", async () => {
        const getWrappers = () => setup.find(".tableRow__actionsWrapper");

        await act(async () => {
            setup.setProps({
                rowActionsMoreLabel: "More actions",
                getRowActions: () =>
                    ["a", "b", "c", "d"].map((id) => ({ id, Icon: TestIcon, title: id, onClick: jest.fn() }))
            });
        });
        setup.update();

        expect(setup.find(".tableRow__actionsWrapper_visible").exists()).toBeFalsy();

        await act(async () => {
            setup.find("button[aria-label='More actions']").first().simulate("click");
        });
        setup.update();

        expect(getWrappers().at(0).hasClass("tableRow__actionsWrapper_visible")).toBeTruthy();
        expect(getWrappers().at(1).hasClass("tableRow__actionsWrapper_visible")).toBeFalsy();

        await act(async () => {
            setup.find("button[aria-label='More actions']").first().simulate("click");
        });
        setup.update();

        expect(setup.find(".tableRow__actionsWrapper_visible").exists()).toBeFalsy();
    });

    it("resolves row status from getRowStatus callback", async () => {
        await act(async () => {
            setup.setProps({
                getRowStatus: (row) => (row.IsLocked ? "red" : "green")
            });
        });
        setup.update();

        const tableRows = setup.find("tbody.tableBody tr.tableRow");
        expect(tableRows.at(0).hasClass("tableRow_status_red")).toBe(Boolean(mockData[0].IsLocked));
        expect(tableRows.at(1).hasClass("tableRow_status_red")).toBe(Boolean(mockData[1].IsLocked));
        expect(tableRows.at(1).hasClass("tableRow_status_green")).toBe(!mockData[1].IsLocked);
    });

    it("does not add row status modifier class when getRowStatus is not provided", () => {
        const firstRow = setup.find("tbody.tableBody tr.tableRow").at(0);
        expect(firstRow.hasClass("tableRow_status_red")).toBe(false);
        expect(firstRow.hasClass("tableRow_status_default")).toBe(false);
        expect(firstRow.hasClass("tableRow_status_highlighted")).toBe(false);
    });

    it("does not add row status modifier class when getRowStatus returns undefined", async () => {
        await act(async () => {
            setup.setProps({
                getRowStatus: () => undefined
            });
        });
        setup.update();

        const firstRow = setup.find("tbody.tableBody tr.tableRow").at(0);
        expect(firstRow.hasClass("tableRow_status_red")).toBe(false);
        expect(firstRow.hasClass("tableRow_status_default")).toBe(false);
    });

    it("keeps row actions rendered with pagination and expanded rows", async () => {
        await act(async () => {
            setup.setProps({
                data: mockData,
                pagination: true,
                renderExpandedRow: () => <div>Expanded Content</div>,
                getRowActions: () => [{ id: "action", Icon: TestIcon, title: "Action", onClick: jest.fn() }]
            });
        });
        setup.update();

        const expanderButton = setup.find("button").first();
        await act(async () => {
            expanderButton.simulate("click");
        });
        setup.update();

        expect(setup.find(".tableRow__actionsWrapper")).toHaveLength(INITIAL_PAGE_SIZE);
    });

    it("calls onRowExpandChange callback when a row is expanded", async () => {
        const onRowExpandChange = jest.fn();

        await act(async () => {
            setup.setProps({
                data: mockData,
                renderExpandedRow: () => <div>Expanded Content</div>,
                onRowExpandChange
            });
        });
        setup.update();

        const expanderButton = setup.find("button").first();
        await act(async () => {
            expanderButton.simulate("click");
        });
        setup.update();

        expect(onRowExpandChange).toHaveBeenCalled();
        expect(onRowExpandChange).toHaveBeenCalledWith(
            expect.objectContaining({ isExpanded: true, row: mockData[0], rowId: expect.stringMatching(/.+/) })
        );
    });

    it("calls onRowExpandChange callback with correct payload when row is toggled", async () => {
        const onRowExpandChange = jest.fn();

        await act(async () => {
            setup.setProps({
                data: mockData,
                renderExpandedRow: () => <div>Expanded Content</div>,
                onRowExpandChange
            });
        });
        setup.update();

        const expanderButton = setup.find("button").first();

        await act(async () => {
            expanderButton.simulate("click");
        });
        setup.update();

        expect(onRowExpandChange).toHaveBeenNthCalledWith(
            1,
            expect.objectContaining({ isExpanded: true, row: mockData[0], rowId: expect.stringMatching(/.+/) })
        );

        await act(async () => {
            expanderButton.simulate("click");
        });
        setup.update();

        expect(onRowExpandChange).toHaveBeenCalledTimes(2);
        expect(onRowExpandChange).toHaveBeenNthCalledWith(
            2,
            expect.objectContaining({ isExpanded: false, row: mockData[0], rowId: expect.stringMatching(/.+/) })
        );
    });

    it("does not call onRowExpandChange when renderExpandedRow is not provided", async () => {
        const onRowExpandChange = jest.fn();

        await act(async () => {
            setup.setProps({ onRowExpandChange });
        });
        setup.update();

        expect(onRowExpandChange).not.toHaveBeenCalled();
    });

    it("renders Toolbar when manage columns visible prop is true", async () => {
        await act(async () => {
            setup.setProps({ manageColumnsConfig: { visible: true } });
        });
        setup.update();

        const toolbar = setup.find(Toolbar);
        expect(toolbar.exists()).toBeTruthy();

        const manageButton = setup.find(Button).filterWhere((b) => b.text().includes("Manage columns"));
        expect(manageButton.prop("disabled")).toBe(false);
    });
});

describe("Table Component - body cell memoization", () => {
    const visibleData = mockData.slice(0, 3);

    const buildSpyColumns = () => {
        const renderSpy = jest.fn(
            ({ value }: DataTableRenderCellArgs<MockDataType, DataTableCellValue<MockDataType>>) => (
                <span>{String(value ?? "")}</span>
            )
        );
        const columns: DataTableColumn<MockDataType>[] = [
            { accessorKey: "Id", header: "Id", renderCell: renderSpy },
            { accessorKey: "Email", header: "Email", renderCell: renderSpy }
        ];
        return { renderSpy, columns };
    };

    const cellsRenderedFor = (renderSpy: jest.Mock, rowId: MockDataType["Id"]) =>
        renderSpy.mock.calls.filter(([{ row }]) => row.Id === rowId).length;

    it("does not re-render sibling rows' cells when one row toggles expanded; expander reflects new state", async () => {
        const { renderSpy, columns } = buildSpyColumns();
        const setupLocal: ReactWrapper<IDataTableProps<MockDataType>> = mount(
            <DataTable
                getRowId={(row) => String(row.Id)}
                columns={columns}
                data={visibleData}
                renderExpandedRow={() => <div>Expanded</div>}
            />
        );

        renderSpy.mockClear();

        const firstExpanderButton = setupLocal.find("button[aria-label='Expand row']").at(0);
        await act(async () => {
            firstExpanderButton.simulate("click");
        });
        setupLocal.update();

        expect(cellsRenderedFor(renderSpy, visibleData[1].Id)).toBe(0);
        expect(cellsRenderedFor(renderSpy, visibleData[2].Id)).toBe(0);

        const expandedButtons = setupLocal.find("button[aria-expanded=true]");
        expect(expandedButtons.length).toBe(1);

        setupLocal.unmount();
    });

    it("does not re-render any cells when data array reference changes but row references are stable", async () => {
        const { renderSpy, columns } = buildSpyColumns();
        const setupLocal: ReactWrapper<IDataTableProps<MockDataType>> = mount(
            <DataTable getRowId={(row) => String(row.Id)} columns={columns} data={visibleData} />
        );

        renderSpy.mockClear();

        await act(async () => {
            setupLocal.setProps({ data: [...visibleData] });
        });
        setupLocal.update();

        expect(renderSpy).not.toHaveBeenCalled();

        setupLocal.unmount();
    });

    it("re-renders cells when row references change (custom renderers may read any row field)", async () => {
        const { renderSpy, columns } = buildSpyColumns();
        const setupLocal: ReactWrapper<IDataTableProps<MockDataType>> = mount(
            <DataTable getRowId={(row) => String(row.Id)} columns={columns} data={visibleData} />
        );

        renderSpy.mockClear();

        const cloned = visibleData.map((row) => ({ ...row }));
        await act(async () => {
            setupLocal.setProps({ data: cloned });
        });
        setupLocal.update();

        expect(renderSpy).toHaveBeenCalled();

        setupLocal.unmount();
    });

    it("updates rendered cell content when data values change in place", async () => {
        const { columns } = buildSpyColumns();
        const setupLocal: ReactWrapper<IDataTableProps<MockDataType>> = mount(
            <DataTable getRowId={(row) => String(row.Id)} columns={columns} data={visibleData} />
        );

        const updated = visibleData.map((row) => ({ ...row, Email: `updated-${row.Email}` }));
        await act(async () => {
            setupLocal.setProps({ data: updated });
        });
        setupLocal.update();

        expect(setupLocal.text()).toContain(`updated-${visibleData[0].Email}`);

        setupLocal.unmount();
    });
});

describe("Table Component - Manage Columns Integration", () => {
    let setup: ReactWrapper<IDataTableProps<MockDataType>>;
    const withNonHideableFirstColumn = mockColumns.map((column, index) =>
        index === 0 ? { ...column, hideable: false } : column
    );

    beforeEach(async () => {
        await act(async () => {
            setup = mount(
                <DataTable
                    getRowId={(row) => String(row.Id)}
                    columns={mockColumns}
                    data={mockData}
                    manageColumnsConfig={{
                        visible: true
                    }}
                />
            );
        });
        setup.update();
    });

    afterEach(() => {
        setup.unmount();
    });

    it("respects the controlled open state and configuration within ManageColumns", async () => {
        await act(async () => {
            setup.setProps({
                manageColumnsConfig: {
                    open: true,
                    visible: true,
                    texts: { label: "Custom Manage Label" }
                }
            });
        });
        setup.update();

        const manageButton = setup.find(Button).filterWhere((b) => b.text().includes("Custom Manage Label"));
        expect(manageButton.exists()).toBeTruthy();

        const popover = setup.find(Popover);
        expect(popover.prop("open")).toBe(true);
    });

    it("updates table column visibility when a column checkbox is toggled and saved", async () => {
        expect(setup.find("thead th").length).toBe(mockColumns.length);

        await act(async () => {
            setup
                .find(Button)
                .filterWhere((b) => b.text().includes("Manage columns"))
                .simulate("click");
        });
        setup.update();

        const firstColId = mockColumns[0].accessorKey as string;

        const checkbox = setup.find(Checkbox).filterWhere((c) => `${c.prop("id")}`.endsWith(`-${firstColId}`));
        await act(async () => {
            checkbox.prop("onChange")();
        });
        setup.update();

        const saveButton = setup.find(Button).filterWhere((b) => b.text().includes("Save"));
        await act(async () => {
            saveButton.simulate("click");
        });
        setup.update();

        expect(setup.find("thead th").length).toBe(mockColumns.length - 1);
    });

    it("keeps the expander column first and pins it when a column is pinned and saved", async () => {
        await act(async () => {
            setup.setProps({ renderExpandedRow: () => <div>Expanded</div> });
        });
        setup.update();

        expect(setup.find("thead th").first().hasClass("tableHeaderCell_expander")).toBeTruthy();
        expect(setup.find("thead th").first().hasClass("tableHeaderCell_pinned")).toBeFalsy();

        await act(async () => {
            setup
                .find(Button)
                .filterWhere((b) => b.text().includes("Manage columns"))
                .simulate("click");
        });
        setup.update();

        const firstPinAction = setup.find(".manageColumnListItem__pinAction").first();
        await act(async () => {
            firstPinAction.simulate("click");
        });
        setup.update();

        const saveButton = setup.find(Button).filterWhere((b) => b.text().includes("Save"));
        await act(async () => {
            saveButton.simulate("click");
        });
        setup.update();

        const headerCells = setup.find("thead th");
        expect(headerCells.first().hasClass("tableHeaderCell_expander")).toBeTruthy();
        expect(headerCells.first().hasClass("tableHeaderCell_pinned")).toBeTruthy();
        expect(headerCells.at(1).hasClass("tableHeaderCell_pinned")).toBeTruthy();
    });

    it("does not hide the expander column when 'All Columns' is unchecked and saved", async () => {
        await act(async () => {
            setup.setProps({ renderExpandedRow: () => <div>Expanded</div> });
        });
        setup.update();

        await act(async () => {
            setup
                .find(Button)
                .filterWhere((b) => b.text().includes("Manage columns"))
                .simulate("click");
        });
        setup.update();

        const selectAll = setup.find(Checkbox).filterWhere((c) => `${c.prop("id")}`.endsWith("-selectAll"));
        const onSelectAllChange = selectAll.prop("onChange") as (e: { target: { checked: boolean } }) => void;
        await act(async () => {
            onSelectAllChange({ target: { checked: false } });
        });
        setup.update();

        const saveButton = setup.find(Button).filterWhere((b) => b.text().includes("Save"));
        await act(async () => {
            saveButton.simulate("click");
        });
        setup.update();

        const headerCells = setup.find("thead th");
        expect(headerCells.length).toBe(1);
        expect(headerCells.first().hasClass("tableHeaderCell_expander")).toBeTruthy();
    });

    it("replaces the checkbox of a non-hideable column with a lock, it can still be pinned", async () => {
        await act(async () => {
            setup.setProps({ columns: withNonHideableFirstColumn });
        });
        setup.update();

        await act(async () => {
            setup
                .find(Button)
                .filterWhere((b) => b.text().includes("Manage columns"))
                .simulate("click");
        });
        setup.update();

        const firstItem = setup.find(".manageColumnListItem").first();
        expect(firstItem.find(".manageColumnListItem__lock").exists()).toBe(true);
        expect(firstItem.find("input[type='checkbox']").exists()).toBe(false);
        expect(firstItem.text()).toContain(mockColumns[0].header);
        expect(firstItem.hasClass("manageColumnListItem_disabled")).toBe(false);

        const firstPinAction = setup.find(".manageColumnListItem__pinAction").first();
        await act(async () => {
            firstPinAction.simulate("click");
        });
        setup.update();

        const saveButton = setup.find(Button).filterWhere((b) => b.text().includes("Save"));
        expect(saveButton.prop("disabled")).toBe(false);
    });

    it("renders nonHideableColumnTooltip prop correctly", async () => {
        await act(async () => {
            setup.setProps({
                columns: withNonHideableFirstColumn,
                manageColumnsConfig: { visible: true, texts: { nonHideableColumnTooltip: "Always shown" } }
            });
        });
        setup.update();

        await act(async () => {
            setup
                .find(Button)
                .filterWhere((b) => b.text().includes("Manage columns"))
                .simulate("click");
        });
        setup.update();

        const lock = setup.find(".manageColumnListItem__lock").first();
        expect(lock.prop("role")).toBe("img");
        expect(lock.prop("aria-label")).toBe("Always shown");

        const lockTooltip = setup.find(".manageColumnListItem").first().find(Tooltip).first();
        expect(lockTooltip.prop("text")).toBe("Always shown");
        expect(lockTooltip.prop("isVisible")).toBe(true);
        expect(lockTooltip.find(".manageColumnListItem__locked").text()).toContain(mockColumns[0].header);
    });

    it("hides the lock from assistive technology without nonHideableColumnTooltip", async () => {
        await act(async () => {
            setup.setProps({ columns: withNonHideableFirstColumn });
        });
        setup.update();

        await act(async () => {
            setup
                .find(Button)
                .filterWhere((b) => b.text().includes("Manage columns"))
                .simulate("click");
        });
        setup.update();

        const lock = setup.find(".manageColumnListItem__lock").first();
        expect(lock.prop("aria-hidden")).toBe(true);
        expect(lock.prop("role")).toBeUndefined();
        expect(setup.find(".manageColumnListItem").first().find(Tooltip).first().prop("isVisible")).toBe(false);
    });

    it("always shows a non-hideable column, even with defaultVisible=false", async () => {
        await act(async () => {
            setup.setProps({
                columns: mockColumns.map((column, index) =>
                    index === 0 ? { ...column, hideable: false, defaultVisible: false } : column
                )
            });
        });
        setup.update();

        expect(setup.find("thead th").length).toBe(mockColumns.length);

        await act(async () => {
            setup
                .find(Button)
                .filterWhere((b) => b.text().includes("Manage columns"))
                .simulate("click");
        });
        setup.update();

        const selectAll = setup.find(".manageColumnsPopover__selectAll").find(Checkbox);
        expect(selectAll.prop("checked")).toBe(true);
        expect(selectAll.prop("indeterminate")).toBe(false);
        expect(selectAll.prop("disabled")).toBe(false);
    });

    it("shows a column again once it stops being hideable", async () => {
        const firstColId = mockColumns[0].accessorKey as string;

        await act(async () => {
            setup
                .find(Button)
                .filterWhere((b) => b.text().includes("Manage columns"))
                .simulate("click");
        });
        setup.update();

        const checkbox = setup.find(Checkbox).filterWhere((c) => `${c.prop("id")}`.endsWith(`-${firstColId}`));
        await act(async () => {
            checkbox.prop("onChange")();
        });
        setup.update();

        await act(async () => {
            setup
                .find(Button)
                .filterWhere((b) => b.text().includes("Save"))
                .simulate("click");
        });
        setup.update();

        expect(setup.find("thead th").length).toBe(mockColumns.length - 1);

        await act(async () => {
            setup.setProps({ columns: withNonHideableFirstColumn });
        });
        setup.update();

        expect(setup.find("thead th").length).toBe(mockColumns.length);
    });

    it("keeps a non-hideable column when 'All Columns' is unchecked and saved", async () => {
        const onSelectAllColumnsVisibility = jest.fn();
        const onSave = jest.fn();
        const firstColId = mockColumns[0].accessorKey as string;

        await act(async () => {
            setup.setProps({
                columns: withNonHideableFirstColumn,
                manageColumnsConfig: { visible: true, onSelectAllColumnsVisibility, onSave }
            });
        });
        setup.update();

        await act(async () => {
            setup
                .find(Button)
                .filterWhere((b) => b.text().includes("Manage columns"))
                .simulate("click");
        });
        setup.update();

        const selectAll = setup.find(Checkbox).filterWhere((c) => `${c.prop("id")}`.endsWith("-selectAll"));
        const onSelectAllChange = selectAll.prop("onChange") as (e: { target: { checked: boolean } }) => void;
        await act(async () => {
            onSelectAllChange({ target: { checked: false } });
        });
        setup.update();

        const [, toggledColumnIds] = onSelectAllColumnsVisibility.mock.calls[0];
        expect(toggledColumnIds).not.toContain(firstColId);
        expect(toggledColumnIds.length).toBe(mockColumns.length - 1);

        await act(async () => {
            setup
                .find(Button)
                .filterWhere((b) => b.text().includes("Save"))
                .simulate("click");
        });
        setup.update();

        expect(setup.find("thead th").length).toBe(1);
        expect(onSave.mock.calls[0][0].visibilityChanges).not.toHaveProperty(firstColId);
    });

    it("disables select-all when no listed column is hideable", async () => {
        await act(async () => {
            setup.setProps({ columns: mockColumns.map((column) => ({ ...column, hideable: false })) });
        });
        setup.update();

        await act(async () => {
            setup
                .find(Button)
                .filterWhere((b) => b.text().includes("Manage columns"))
                .simulate("click");
        });
        setup.update();

        const selectAll = setup.find(".manageColumnsPopover__selectAll").find(Checkbox);
        expect(selectAll.prop("disabled")).toBe(true);
        expect(selectAll.prop("checked")).toBe(true);
        expect(selectAll.prop("indeterminate")).toBe(false);
    });

    it("disables the checkbox, pin and drag handle of a disabled column", async () => {
        const firstColId = mockColumns[0].accessorKey as string;
        const onColumnPin = jest.fn();

        await act(async () => {
            setup.setProps({
                manageColumnsConfig: { visible: true, disabledColumns: [firstColId], onColumnPin }
            });
        });
        setup.update();

        await act(async () => {
            setup
                .find(Button)
                .filterWhere((b) => b.text().includes("Manage columns"))
                .simulate("click");
        });
        setup.update();

        const firstItem = setup.find(".manageColumnListItem").first();
        expect(firstItem.hasClass("manageColumnListItem_disabled")).toBe(true);
        expect(firstItem.find("input[type='checkbox']").prop("disabled")).toBe(true);
        expect(firstItem.find(".manageColumnListItem__pinAction").prop("aria-disabled")).toBe(true);
        expect(firstItem.find(".manageColumnListItem__dragHandle").prop("aria-disabled")).toBe(true);

        const secondItem = setup.find(".manageColumnListItem").at(1);
        expect(secondItem.hasClass("manageColumnListItem_disabled")).toBe(false);

        await act(async () => {
            firstItem.find(".manageColumnListItem__pinAction").simulate("click");
        });
        setup.update();

        expect(onColumnPin).not.toHaveBeenCalled();
        const saveButton = setup.find(Button).filterWhere((b) => b.text().includes("Save"));
        expect(saveButton.prop("disabled")).toBe(true);
    });

    it("keeps a disabled column hidden and select-all fully checked", async () => {
        const firstColId = mockColumns[0].accessorKey as string;

        await act(async () => {
            setup.setProps({
                columns: mockColumns.map((column, index) =>
                    index === 0 ? { ...column, defaultVisible: false } : column
                ),
                manageColumnsConfig: { visible: true, disabledColumns: [firstColId] }
            });
        });
        setup.update();

        expect(setup.find("thead th").length).toBe(mockColumns.length - 1);

        await act(async () => {
            setup
                .find(Button)
                .filterWhere((b) => b.text().includes("Manage columns"))
                .simulate("click");
        });
        setup.update();

        const selectAll = setup.find(".manageColumnsPopover__selectAll").find(Checkbox);
        expect(selectAll.prop("checked")).toBe(true);
        expect(selectAll.prop("indeterminate")).toBe(false);
        expect(selectAll.prop("disabled")).toBe(false);
    });

    it("disables select-all when every listed column is disabled", async () => {
        await act(async () => {
            setup.setProps({
                manageColumnsConfig: {
                    visible: true,
                    disabledColumns: mockColumns.map((column) => (column.id ?? column.accessorKey) as string)
                }
            });
        });
        setup.update();

        await act(async () => {
            setup
                .find(Button)
                .filterWhere((b) => b.text().includes("Manage columns"))
                .simulate("click");
        });
        setup.update();

        const selectAll = setup.find(".manageColumnsPopover__selectAll").find(Checkbox);
        expect(selectAll.prop("disabled")).toBe(true);
    });

    it.each([
        { state: "checked", hiddenCount: 0, checked: true, indeterminate: false },
        { state: "indeterminate", hiddenCount: 1, checked: false, indeterminate: true },
        { state: "unchecked", hiddenCount: mockColumns.length, checked: false, indeterminate: false }
    ])(
        "renders the disabled select-all $state when $hiddenCount of the disabled columns are hidden",
        async ({ hiddenCount, checked, indeterminate }) => {
            await act(async () => {
                setup.setProps({
                    columns: mockColumns.map((column, index) => ({ ...column, defaultVisible: index >= hiddenCount })),
                    manageColumnsConfig: {
                        visible: true,
                        disabledColumns: mockColumns.map((column) => (column.id ?? column.accessorKey) as string)
                    }
                });
            });
            setup.update();

            await act(async () => {
                setup
                    .find(Button)
                    .filterWhere((b) => b.text().includes("Manage columns"))
                    .simulate("click");
            });
            setup.update();

            const selectAll = setup.find(".manageColumnsPopover__selectAll").find(Checkbox);
            expect(selectAll.prop("disabled")).toBe(true);
            expect(selectAll.prop("checked")).toBe(checked);
            expect(selectAll.prop("indeterminate")).toBe(indeterminate);
        }
    );

    it("renders a disabled non-hideable column with a lock and disabled actions", async () => {
        const firstColId = mockColumns[0].accessorKey as string;

        await act(async () => {
            setup.setProps({
                columns: withNonHideableFirstColumn,
                manageColumnsConfig: { visible: true, disabledColumns: [firstColId] }
            });
        });
        setup.update();

        await act(async () => {
            setup
                .find(Button)
                .filterWhere((b) => b.text().includes("Manage columns"))
                .simulate("click");
        });
        setup.update();

        const firstItem = setup.find(".manageColumnListItem").first();
        expect(firstItem.find(".manageColumnListItem__lock").exists()).toBe(true);
        expect(firstItem.hasClass("manageColumnListItem_disabled")).toBe(true);
        expect(firstItem.find(".manageColumnListItem__pinAction").prop("aria-disabled")).toBe(true);
    });

    it("passes the changed column and its new state to the manage-columns callbacks", async () => {
        const callbacks = {
            onColumnVisibilityChange: jest.fn(),
            onColumnPin: jest.fn(),
            onSelectAllColumnsVisibility: jest.fn(),
            onRestoreDefaults: jest.fn(),
            onSearch: jest.fn()
        };
        const columnIds = mockColumns.map((column) => (column.id ?? column.accessorKey) as string);

        await act(async () => {
            setup.setProps({ manageColumnsConfig: { visible: true, ...callbacks } });
        });
        setup.update();

        await act(async () => {
            setup
                .find(Button)
                .filterWhere((b) => b.text().includes("Manage columns"))
                .simulate("click");
        });
        setup.update();

        await act(async () => {
            setup.find(".manageColumnListItem").first().find("input[type='checkbox']").simulate("change");
        });
        setup.update();
        expect(callbacks.onColumnVisibilityChange).toHaveBeenCalledWith(columnIds[0], false);

        await act(async () => {
            setup.find(".manageColumnListItem__pinAction").at(1).simulate("click");
        });
        setup.update();
        expect(callbacks.onColumnPin).toHaveBeenCalledWith(columnIds[1], true);

        await act(async () => {
            setup
                .find(".manageColumnsPopover__selectAll")
                .find("input[type='checkbox']")
                .simulate("change", { target: { checked: true } });
        });
        setup.update();
        expect(callbacks.onSelectAllColumnsVisibility).toHaveBeenCalledWith(true, columnIds);

        await act(async () => {
            setup.find(TextField).prop("onClear")?.();
        });
        setup.update();
        expect(callbacks.onSearch).toHaveBeenCalledWith("");

        await act(async () => {
            setup
                .find(Button)
                .filterWhere((b) => b.text().includes("Restore defaults"))
                .simulate("click");
        });
        expect(callbacks.onRestoreDefaults).toHaveBeenCalledTimes(1);
    });

    it("keeps a pinned column in place in the list until Save, which moves it to the top", async () => {
        const openPopover = async () => {
            await act(async () => {
                setup
                    .find(Button)
                    .filterWhere((b) => b.text().includes("Manage columns"))
                    .simulate("click");
            });
            setup.update();
        };
        const getListLabels = () =>
            setup.find(".manageColumnListItem").map((item) => item.find("input[type='checkbox']").prop("id"));
        const getHeaderLabels = () =>
            setup
                .find("thead th")
                .map((th) => th.text())
                .filter(Boolean);

        await openPopover();
        const listBeforePin = getListLabels();
        const thirdHeaderLabel = getHeaderLabels()[2];

        await act(async () => {
            setup.find(".manageColumnListItem__pinAction").at(2).simulate("click");
        });
        setup.update();

        // The draft list keeps the user's arrangement while editing
        expect(getListLabels()).toEqual(listBeforePin);

        await act(async () => {
            setup
                .find(Button)
                .filterWhere((b) => b.text().includes("Save"))
                .simulate("click");
        });
        setup.update();

        expect(getHeaderLabels()[0]).toBe(thirdHeaderLabel);

        await openPopover();
        expect(getListLabels()[0]).toBe(listBeforePin[2]);
    });

    it("leaves Save disabled after pinning and unpinning the same column", async () => {
        await act(async () => {
            setup
                .find(Button)
                .filterWhere((b) => b.text().includes("Manage columns"))
                .simulate("click");
        });
        setup.update();

        await act(async () => {
            setup.find(".manageColumnListItem__pinAction").at(2).simulate("click");
        });
        setup.update();
        await act(async () => {
            setup.find(".manageColumnListItem__pinAction").at(2).simulate("click");
        });
        setup.update();

        const saveButton = setup.find(Button).filterWhere((b) => b.text().includes("Save"));
        expect(saveButton.prop("disabled")).toBe(true);
    });

    it("applies pinning classes to body and header cells when a column is pinned and saved", async () => {
        await act(async () => {
            setup
                .find(Button)
                .filterWhere((b) => b.text().includes("Manage columns"))
                .simulate("click");
        });
        setup.update();

        const firstPinAction = setup.find(".manageColumnListItem__pinAction").first();
        await act(async () => {
            firstPinAction.simulate("click");
        });
        setup.update();

        const saveButton = setup.find(Button).filterWhere((b) => b.text().includes("Save"));
        await act(async () => {
            saveButton.simulate("click");
        });
        setup.update();

        const firstHeaderCell = setup.find("thead th").first();
        expect(firstHeaderCell.hasClass("tableHeaderCell_pinned")).toBeTruthy();

        const firstBodyCell = setup.find("tbody tr").first().find("td").first();
        expect(firstBodyCell.hasClass("tableBodyCell_pinned")).toBeTruthy();
    });
});

describe("Table Component - column defaults, row identity and structure", () => {
    type SimpleRow = { Id: number; Email: string };

    const simpleData: SimpleRow[] = [
        { Id: 1, Email: "first@mail.com" },
        { Id: 2, Email: "second@mail.com" },
        { Id: 3, Email: "third@mail.com" }
    ];

    const simpleColumns: DataTableColumn<SimpleRow>[] = [
        { accessorKey: "Id", header: "Id" },
        { accessorKey: "Email", header: "Email" }
    ];

    it("hides columns with defaultVisible=false initially", async () => {
        const cols: DataTableColumn<SimpleRow>[] = [
            { accessorKey: "Id", header: "Id" },
            { accessorKey: "Email", header: "Email", defaultVisible: false }
        ];

        let wrapper: ReactWrapper<IDataTableProps<SimpleRow>>;
        await act(async () => {
            wrapper = mount(<DataTable getRowId={(row) => String(row.Id)} columns={cols} data={simpleData} />);
        });
        wrapper!.update();

        const headers = wrapper!.find("thead th");
        expect(headers.length).toBe(1);
        expect(headers.first().text()).toBe("Id");

        wrapper!.unmount();
    });

    it("pins columns with defaultPinned=true initially", async () => {
        const cols: DataTableColumn<SimpleRow>[] = [
            { accessorKey: "Id", header: "Id", defaultPinned: true },
            { accessorKey: "Email", header: "Email" }
        ];

        let wrapper: ReactWrapper<IDataTableProps<SimpleRow>>;
        await act(async () => {
            wrapper = mount(<DataTable getRowId={(row) => String(row.Id)} columns={cols} data={simpleData} />);
        });
        wrapper!.update();

        const headers = wrapper!.find("thead th");
        expect(headers.first().hasClass("tableHeaderCell_pinned")).toBeTruthy();
        expect(headers.at(1).hasClass("tableHeaderCell_pinned")).toBeFalsy();

        wrapper!.unmount();
    });

    it("keeps the expanded row bound to the record (not the index) when getRowId is provided", async () => {
        let wrapper: ReactWrapper<IDataTableProps<SimpleRow>>;
        await act(async () => {
            wrapper = mount(
                <DataTable
                    columns={simpleColumns}
                    data={simpleData}
                    getRowId={(row) => String(row.Id)}
                    renderExpandedRow={(row) => <div className="expandedProbe">{row.Email}</div>}
                />
            );
        });
        wrapper!.update();

        await act(async () => {
            wrapper!.find("button[aria-label='Expand row']").at(0).simulate("click");
        });
        wrapper!.update();
        expect(wrapper!.find(".expandedProbe").text()).toBe(simpleData[0].Email);

        await act(async () => {
            wrapper!.setProps({ data: [...simpleData].reverse() });
        });
        wrapper!.update();

        const expanded = wrapper!.find(".expandedProbe");
        expect(expanded.length).toBe(1);
        expect(expanded.text()).toBe(simpleData[0].Email);

        wrapper!.unmount();
    });

    it("spans the expanded row across the row-actions cell too", async () => {
        let wrapper: ReactWrapper<IDataTableProps<SimpleRow>>;
        await act(async () => {
            wrapper = mount(
                <DataTable
                    getRowId={(row) => String(row.Id)}
                    columns={simpleColumns}
                    data={simpleData}
                    renderExpandedRow={(row) => <div>{row.Email}</div>}
                    getRowActions={() => [{ id: "edit", Icon: TestIcon, title: "Edit", onClick: jest.fn() }]}
                />
            );
        });
        wrapper!.update();

        await act(async () => {
            wrapper!.find("button[aria-label='Expand row']").at(0).simulate("click");
        });
        wrapper!.update();

        const firstRowCellCount = wrapper!.find("tbody tr.tableRow").first().find("td").length;
        expect(wrapper!.find("td.tableExpandedCell").first().prop("colSpan")).toBe(firstRowCellCount);

        wrapper!.unmount();
    });

    it("renders a matching header cell for the row-actions column", async () => {
        let wrapper: ReactWrapper<IDataTableProps<SimpleRow>>;
        await act(async () => {
            wrapper = mount(
                <DataTable
                    getRowId={(row) => String(row.Id)}
                    columns={simpleColumns}
                    data={simpleData}
                    getRowActions={() => [{ id: "edit", Icon: TestIcon, title: "Edit", onClick: jest.fn() }]}
                />
            );
        });
        wrapper!.update();

        const headerCellCount = wrapper!.find("thead th").length;
        const bodyCellCount = wrapper!.find("tbody tr.tableRow").first().find("td").length;
        expect(headerCellCount).toBe(bodyCellCount);
        expect(wrapper!.find("th.tableHeaderCell_actions").length).toBe(1);

        wrapper!.unmount();
    });
});

describe("Table Component - Manage Columns review fixes", () => {
    type SimpleRow = { Id: number; Email: string; Name: string };

    const simpleData: SimpleRow[] = [
        { Id: 1, Email: "first@mail.com", Name: "First" },
        { Id: 2, Email: "second@mail.com", Name: "Second" }
    ];

    const simpleColumns: DataTableColumn<SimpleRow>[] = [
        { accessorKey: "Id", header: "Id" },
        { accessorKey: "Email", header: "Email" },
        { accessorKey: "Name", header: "Name" }
    ];

    const openManageColumns = async <P,>(wrapper: ReactWrapper<P>) => {
        await act(async () => {
            wrapper
                .find(Button)
                .filterWhere((b) => b.text().includes("Manage columns"))
                .simulate("click");
        });
        wrapper.update();
    };

    const getSaveButton = <P,>(wrapper: ReactWrapper<P>) =>
        wrapper.find(Button).filterWhere((b) => b.text() === "Save");

    const getListItemDragTargetHandler = <P,>(wrapper: ReactWrapper<P>, columnId: string) =>
        wrapper
            .find("ManageColumnListItem")
            .filterWhere((item) => (item.prop("column") as { id: string }).id === columnId)
            .prop("onDragTargetChange") as (edge: string | null) => void;

    const simulateDrop = async (sourceId: string, listId: string, dropTargets: Record<string, unknown>[]) => {
        const source = { data: { type: "manageColumnsItem", listId, id: sourceId } };
        await act(async () => {
            mockMonitors
                .filter((monitor) => !monitor.canMonitor || monitor.canMonitor({ source } as never))
                .forEach((monitor) =>
                    monitor.onDrop?.({
                        source,
                        location: {
                            current: { dropTargets: dropTargets.map((data) => ({ data })) }
                        }
                    } as never)
                );
        });
    };

    const getListId = <P,>(wrapper: ReactWrapper<P>) =>
        wrapper.find("ManageColumnListItem").first().prop("listId") as string;

    it("does not reorder columns when a drag is cancelled or dropped outside the list", async () => {
        let wrapper: ReactWrapper<IDataTableProps<SimpleRow>>;
        await act(async () => {
            wrapper = mount(
                <DataTable
                    getRowId={(row) => String(row.Id)}
                    columns={simpleColumns}
                    data={simpleData}
                    manageColumnsConfig={{ visible: true }}
                />
            );
        });
        wrapper!.update();
        await openManageColumns(wrapper!);

        await act(async () => {
            getListItemDragTargetHandler(wrapper!, "Name")("top");
        });
        await simulateDrop("Id", getListId(wrapper!), []);
        wrapper!.update();

        expect(getSaveButton(wrapper!).prop("disabled")).toBe(true);

        wrapper!.unmount();
    });

    it("reorders columns when an item is dropped on another item of the same list", async () => {
        let wrapper: ReactWrapper<IDataTableProps<SimpleRow>>;
        await act(async () => {
            wrapper = mount(
                <DataTable
                    getRowId={(row) => String(row.Id)}
                    columns={simpleColumns}
                    data={simpleData}
                    manageColumnsConfig={{ visible: true }}
                />
            );
        });
        wrapper!.update();
        await openManageColumns(wrapper!);

        await act(async () => {
            getListItemDragTargetHandler(wrapper!, "Name")("bottom");
        });
        await simulateDrop("Id", getListId(wrapper!), [
            { type: "manageColumnsItem", listId: getListId(wrapper!), id: "Name" },
            { type: "manageColumnsList", listId: getListId(wrapper!) }
        ]);
        wrapper!.update();

        await act(async () => {
            getSaveButton(wrapper!).simulate("click");
        });
        wrapper!.update();

        expect(wrapper!.find("thead th").map((th) => th.text())).toEqual(["Email", "Name", "Id"]);

        wrapper!.unmount();
    });

    it("does not reorder a disabled column", async () => {
        let wrapper: ReactWrapper<IDataTableProps<SimpleRow>>;
        await act(async () => {
            wrapper = mount(
                <DataTable
                    getRowId={(row) => String(row.Id)}
                    columns={simpleColumns}
                    data={simpleData}
                    manageColumnsConfig={{ visible: true, disabledColumns: ["Id"] }}
                />
            );
        });
        wrapper!.update();
        await openManageColumns(wrapper!);

        await act(async () => {
            getListItemDragTargetHandler(wrapper!, "Name")("bottom");
        });
        await simulateDrop("Id", getListId(wrapper!), [
            { type: "manageColumnsItem", listId: getListId(wrapper!), id: "Name" },
            { type: "manageColumnsList", listId: getListId(wrapper!) }
        ]);
        wrapper!.update();

        expect(getSaveButton(wrapper!).prop("disabled")).toBe(true);
        const listedColumnIds = wrapper!
            .find("ManageColumnListItem")
            .map((item) => (item.prop("column") as { id: string }).id);
        expect(listedColumnIds).toEqual(["Id", "Email", "Name"]);

        wrapper!.unmount();
    });

    it("reorders a non-hideable column", async () => {
        let wrapper: ReactWrapper<IDataTableProps<SimpleRow>>;
        await act(async () => {
            wrapper = mount(
                <DataTable
                    getRowId={(row) => String(row.Id)}
                    columns={simpleColumns.map((column) =>
                        column.accessorKey === "Id" ? { ...column, hideable: false } : column
                    )}
                    data={simpleData}
                    manageColumnsConfig={{ visible: true }}
                />
            );
        });
        wrapper!.update();
        await openManageColumns(wrapper!);

        await act(async () => {
            getListItemDragTargetHandler(wrapper!, "Name")("bottom");
        });
        await simulateDrop("Id", getListId(wrapper!), [
            { type: "manageColumnsItem", listId: getListId(wrapper!), id: "Name" },
            { type: "manageColumnsList", listId: getListId(wrapper!) }
        ]);
        wrapper!.update();

        await act(async () => {
            getSaveButton(wrapper!).simulate("click");
        });
        wrapper!.update();

        expect(wrapper!.find("thead th").map((th) => th.text())).toEqual(["Email", "Name", "Id"]);

        wrapper!.unmount();
    });

    it("reorders columns when an item is dropped into the drop gap (over the list, not an item)", async () => {
        let wrapper: ReactWrapper<IDataTableProps<SimpleRow>>;
        await act(async () => {
            wrapper = mount(
                <DataTable
                    getRowId={(row) => String(row.Id)}
                    columns={simpleColumns}
                    data={simpleData}
                    manageColumnsConfig={{ visible: true }}
                />
            );
        });
        wrapper!.update();
        await openManageColumns(wrapper!);

        await act(async () => {
            getListItemDragTargetHandler(wrapper!, "Name")("bottom");
        });
        await simulateDrop("Id", getListId(wrapper!), [{ type: "manageColumnsList", listId: getListId(wrapper!) }]);
        wrapper!.update();

        await act(async () => {
            getSaveButton(wrapper!).simulate("click");
        });
        wrapper!.update();

        expect(wrapper!.find("thead th").map((th) => th.text())).toEqual(["Email", "Name", "Id"]);

        wrapper!.unmount();
    });

    it("ignores drags that come from another list", async () => {
        let wrapper: ReactWrapper<IDataTableProps<SimpleRow>>;
        await act(async () => {
            wrapper = mount(
                <DataTable
                    getRowId={(row) => String(row.Id)}
                    columns={simpleColumns}
                    data={simpleData}
                    manageColumnsConfig={{ visible: true }}
                />
            );
        });
        wrapper!.update();
        await openManageColumns(wrapper!);

        await act(async () => {
            getListItemDragTargetHandler(wrapper!, "Name")("bottom");
        });
        await simulateDrop("Id", "another-list", [{ type: "manageColumnsList", listId: "another-list" }]);
        wrapper!.update();

        expect(getSaveButton(wrapper!).prop("disabled")).toBe(true);

        wrapper!.unmount();
    });

    it("renders unique checkbox ids for two tables with the same columns", async () => {
        let wrapper: ReactWrapper;
        await act(async () => {
            wrapper = mount(
                <div>
                    <DataTable
                        getRowId={(row) => String(row.Id)}
                        columns={simpleColumns}
                        data={simpleData}
                        manageColumnsConfig={{ visible: true, open: true }}
                    />
                    <DataTable
                        getRowId={(row) => String(row.Id)}
                        columns={simpleColumns}
                        data={simpleData}
                        manageColumnsConfig={{ visible: true, open: true }}
                    />
                </div>
            );
        });
        wrapper!.update();

        const ids = wrapper!.find(Checkbox).map((checkbox) => checkbox.prop("id"));
        expect(ids.length).toBe((simpleColumns.length + 1) * 2);
        expect(new Set(ids).size).toBe(ids.length);

        wrapper!.unmount();
    });

    it("calls onOpenChange so a controlled popover can be closed", async () => {
        const onOpenChange = jest.fn();
        let wrapper: ReactWrapper<IDataTableProps<SimpleRow>>;
        await act(async () => {
            wrapper = mount(
                <DataTable
                    getRowId={(row) => String(row.Id)}
                    columns={simpleColumns}
                    data={simpleData}
                    manageColumnsConfig={{ visible: true, open: true, onOpenChange }}
                />
            );
        });
        wrapper!.update();

        await act(async () => {
            wrapper!
                .find(Button)
                .filterWhere((b) => b.text() === "Cancel")
                .simulate("click");
        });
        wrapper!.update();

        expect(onOpenChange).toHaveBeenCalledWith(false);
        // Controlled: stays open until the consumer updates `open`
        expect(wrapper!.find(Popover).prop("open")).toBe(true);

        wrapper!.unmount();
    });

    it("applies defaultVisible and defaultPinned to columns that arrive after mount", async () => {
        const asyncColumns: DataTableColumn<SimpleRow>[] = [
            { accessorKey: "Id", header: "Id", defaultPinned: true },
            { accessorKey: "Email", header: "Email", defaultVisible: false },
            { accessorKey: "Name", header: "Name" }
        ];

        let wrapper: ReactWrapper<IDataTableProps<SimpleRow>>;
        await act(async () => {
            wrapper = mount(
                <DataTable
                    getRowId={(row) => String(row.Id)}
                    columns={[]}
                    data={simpleData}
                    manageColumnsConfig={{ visible: true }}
                />
            );
        });

        await act(async () => {
            wrapper!.setProps({ columns: asyncColumns });
        });
        wrapper!.update();

        const headers = wrapper!.find("thead th");
        expect(headers.map((th) => th.text())).toEqual(["Id", "Name"]);
        expect(headers.first().hasClass("tableHeaderCell_pinned")).toBeTruthy();

        wrapper!.unmount();
    });

    it("can reorder columns that arrive after mount", async () => {
        let wrapper: ReactWrapper<IDataTableProps<SimpleRow>>;
        await act(async () => {
            wrapper = mount(
                <DataTable
                    getRowId={(row) => String(row.Id)}
                    columns={[]}
                    data={simpleData}
                    manageColumnsConfig={{ visible: true }}
                />
            );
        });

        await act(async () => {
            wrapper!.setProps({ columns: simpleColumns });
        });
        wrapper!.update();
        await openManageColumns(wrapper!);

        await act(async () => {
            getListItemDragTargetHandler(wrapper!, "Name")("bottom");
        });
        await simulateDrop("Id", getListId(wrapper!), [
            { type: "manageColumnsItem", listId: getListId(wrapper!), id: "Name" },
            { type: "manageColumnsList", listId: getListId(wrapper!) }
        ]);
        wrapper!.update();

        await act(async () => {
            getSaveButton(wrapper!).simulate("click");
        });
        wrapper!.update();

        expect(wrapper!.find("thead th").map((th) => th.text())).toEqual(["Email", "Name", "Id"]);

        wrapper!.unmount();
    });
});

describe("Table Component - column sizing", () => {
    type SizingRow = { Id: number; Email: string; Name: string };

    const sizingData: SizingRow[] = [
        { Id: 1, Email: "first@mail.com", Name: "First" },
        { Id: 2, Email: "second@mail.com", Name: "Second" }
    ];

    type ObserverCallback = (entries: ResizeObserverEntry[], observer: ResizeObserver) => void;

    /**
     * Replaces the global ResizeObserver with one that records every observed element with its callback,
     * so a test can fire a resize for a specific header cell.
     */
    const mockResizeObserver = () => {
        const observed: { target: Element; callback: ObserverCallback }[] = [];
        const OriginalResizeObserver = global.ResizeObserver;
        global.ResizeObserver = class ResizeObserver {
            constructor(callback: ObserverCallback) {
                this.observe = (target: Element) => observed.push({ target, callback });
            }

            observe: (target: Element) => void;

            unobserve = jest.fn();

            disconnect = jest.fn();
        };

        return {
            observed,
            restore: () => {
                global.ResizeObserver = OriginalResizeObserver;
            }
        };
    };

    const resizeObservedHeader = async (entry: { target: Element; callback: ObserverCallback }, width: number) => {
        await act(async () => {
            jest.spyOn(entry.target, "getBoundingClientRect").mockReturnValue({ width } as DOMRect);
            entry.callback([{ target: entry.target } as ResizeObserverEntry], {} as ResizeObserver);
        });
    };

    const mountTable = async (props: Partial<IDataTableProps<SizingRow>>) => {
        let wrapper: ReactWrapper<IDataTableProps<SizingRow>>;
        await act(async () => {
            wrapper = mount(<DataTable getRowId={(row) => String(row.Id)} columns={[]} data={sizingData} {...props} />);
        });
        wrapper!.update();
        return wrapper!;
    };

    it("lets the table layout size the columns by their content, unless the column has an explicit size", async () => {
        const wrapper = await mountTable({
            columns: [
                { accessorKey: "Id", header: "Id" },
                { accessorKey: "Email", header: "Email", size: 120 }
            ],
            renderExpandedRow: (row) => <div>{row.Email}</div>
        });

        const headers = wrapper.find("thead th");
        const cells = wrapper.find("tbody tr.tableRow").first().find("td");

        const expectedCellStyles = [{ width: "44px" }, undefined, { width: "120px" }];
        expect(headers.map((th) => th.prop("style"))).toEqual(expectedCellStyles);
        expect(cells.map((td) => td.prop("style"))).toEqual(expectedCellStyles);
        const expectedContentStyles = [undefined, { width: "120px", maxWidth: "none" }];
        expect(headers.find(".tableHeaderCell__content").map((div) => div.prop("style"))).toEqual(
            expectedContentStyles
        );
        expect(cells.find(".tableBodyCell__content").map((div) => div.prop("style"))).toEqual([
            { width: "44px", maxWidth: "none" },
            ...expectedContentStyles
        ]);

        wrapper.unmount();
    });

    it("renders no trailing cell when there are no row actions", async () => {
        const wrapper = await mountTable({ columns: [{ accessorKey: "Id", header: "Id" }] });

        expect(wrapper.find("th.tableHeaderCell_actions").exists()).toBeFalsy();
        expect(wrapper.find("td.tableRow__actionsWrapper").exists()).toBeFalsy();

        wrapper.unmount();
    });

    it("mirrors the rendered width of auto-sized columns into TanStack so pinned columns are offset by it", async () => {
        const { observed, restore } = mockResizeObserver();

        try {
            const wrapper = await mountTable({
                columns: [
                    { accessorKey: "Id", header: "Id", defaultPinned: true },
                    { accessorKey: "Email", header: "Email", defaultPinned: true },
                    { accessorKey: "Name", header: "Name", size: 100 }
                ]
            });

            expect(observed.map(({ target }) => target.textContent)).toEqual(["Id", "Email"]);
            await resizeObservedHeader(observed[0], 120);
            wrapper.update();

            expect(wrapper.find("thead th").at(1).prop("style")).toEqual({ insetInlineStart: "120px" });
            expect(wrapper.find("tbody tr.tableRow").first().find("td").at(1).prop("style")).toEqual({
                insetInlineStart: "120px"
            });

            wrapper.unmount();
        } finally {
            restore();
        }
    });

    it("re-observes columns that switch between auto and explicit size without changing their id", async () => {
        const { observed, restore } = mockResizeObserver();

        try {
            const wrapper = await mountTable({
                columns: [
                    { accessorKey: "Id", header: "Id", defaultPinned: true },
                    { accessorKey: "Email", header: "Email", defaultPinned: true },
                    { accessorKey: "Name", header: "Name", size: 100 }
                ]
            });

            await resizeObservedHeader(observed[0], 120);
            wrapper.update();
            expect(wrapper.find("thead th").at(1).prop("style")).toEqual({ insetInlineStart: "120px" });

            // "Id" gets an explicit size: it is no longer observed and its measured width stops overriding the size
            observed.length = 0;
            await act(async () => {
                wrapper.setProps({
                    columns: [
                        { accessorKey: "Id", header: "Id", defaultPinned: true, size: 80 },
                        { accessorKey: "Email", header: "Email", defaultPinned: true },
                        { accessorKey: "Name", header: "Name" }
                    ]
                });
            });
            wrapper.update();

            expect(wrapper.find("thead th").at(1).prop("style")).toEqual({ insetInlineStart: "80px" });
            // "Name" lost its explicit size, so it is observed now
            expect(observed.map(({ target }) => target.textContent)).toEqual(["Email", "Name"]);

            wrapper.unmount();
        } finally {
            restore();
        }
    });

    const buildEditConfig = (editing: boolean) => ({
        editing,
        onSave: jest.fn(),
        onCancel: jest.fn(),
        onEditStart: jest.fn()
    });

    const colWidths = (wrapper: ReactWrapper<IDataTableProps<SizingRow>>) =>
        wrapper.find("colgroup col").map((col) => col.prop("style"));

    it("fixes the column widths only in edit mode", async () => {
        const wrapper = await mountTable({
            columns: [
                { accessorKey: "Id", header: "Id", size: 80 },
                { accessorKey: "Email", header: "Email", size: 120 }
            ],
            editConfig: buildEditConfig(false)
        });
        const table = () => wrapper.find("table.dataTable__table");

        expect(table().hasClass("dataTable__table_sized")).toBeFalsy();
        expect(table().prop("style")).toBeUndefined();
        expect(colWidths(wrapper)).toStrictEqual([undefined, undefined]);

        await act(async () => {
            wrapper.setProps({ editConfig: buildEditConfig(true) });
        });
        wrapper.update();

        expect(table().hasClass("dataTable__table_sized")).toBeTruthy();
        expect(table().prop("style")).toEqual({ width: "200px" });
        expect(colWidths(wrapper)).toStrictEqual([{ width: "80px" }, { width: "120px" }]);

        await act(async () => {
            wrapper.setProps({ editConfig: buildEditConfig(false) });
        });
        wrapper.update();

        expect(table().hasClass("dataTable__table_sized")).toBeFalsy();
        expect(colWidths(wrapper)).toStrictEqual([undefined, undefined]);

        wrapper.unmount();
    });

    it("fixes the measured widths of the auto-sized columns in edit mode", async () => {
        const { observed, restore } = mockResizeObserver();

        try {
            const wrapper = await mountTable({
                columns: [
                    { accessorKey: "Id", header: "Id" },
                    { accessorKey: "Email", header: "Email", size: 120 }
                ],
                editConfig: buildEditConfig(false)
            });

            await resizeObservedHeader(observed[0], 90);
            wrapper.update();
            expect(colWidths(wrapper)).toStrictEqual([undefined, undefined]);

            await act(async () => {
                wrapper.setProps({ editConfig: buildEditConfig(true) });
            });
            wrapper.update();

            expect(colWidths(wrapper)).toStrictEqual([{ width: "90px" }, { width: "120px" }]);

            wrapper.unmount();
        } finally {
            restore();
        }
    });
});

describe("Table Component - Edit Mode", () => {
    const editData = mockData.slice(0, 3);

    const editColumns: DataTableColumn<MockDataType>[] = [
        { accessorKey: "Id", header: "Id" },
        { accessorKey: "FirstName", header: "First name", editable: true },
        {
            accessorKey: "Email",
            header: "Email",
            editable: true,
            renderCell: ({ value }) => <b className="emailRenderer">{String(value ?? "")}</b>
        }
    ];

    const buildEditConfig = (overrides: Partial<IDataTableEditConfig<MockDataType>> = {}) => ({
        editing: false,
        onSave: jest.fn(),
        onCancel: jest.fn(),
        onEditStart: jest.fn(),
        ...overrides
    });

    type EditTableWrapper = ReactWrapper<IDataTableProps<MockDataType>>;

    const mountTable = async (props: Partial<IDataTableProps<MockDataType>> = {}) => {
        let wrapper: EditTableWrapper;

        await act(async () => {
            wrapper = mount(
                <DataTable columns={editColumns} data={editData} getRowId={(row) => String(row.Id)} {...props} />
            );
        });
        wrapper!.update();

        return wrapper!;
    };

    const buttonWithText = (wrapper: EditTableWrapper, text: string) =>
        wrapper.find(Button).filterWhere((button) => button.text().includes(text));

    const editors = (wrapper: EditTableWrapper) => wrapper.find("input.textField__input");

    it("does not render the edit button when editConfig is omitted", async () => {
        const setup = await mountTable({ manageColumnsConfig: { visible: true } });

        expect(buttonWithText(setup, "Edit").exists()).toBeFalsy();

        setup.unmount();
    });

    it("disables the edit button while the table is loading", async () => {
        const setup = await mountTable({ editConfig: buildEditConfig(), loading: true });

        expect(buttonWithText(setup, "Edit").first().prop("disabled")).toBe(true);

        setup.unmount();
    });

    it("disables the edit button when there are no rows", async () => {
        const setup = await mountTable({ editConfig: buildEditConfig(), data: [] });

        expect(buttonWithText(setup, "Edit").first().prop("disabled")).toBe(true);

        setup.unmount();
    });

    it("replaces the edit button with cancel and save and hides manage columns while editing", async () => {
        const setup = await mountTable({
            editConfig: buildEditConfig({ editing: true }),
            manageColumnsConfig: { visible: true }
        });

        expect(buttonWithText(setup, "Edit").exists()).toBeFalsy();
        expect(buttonWithText(setup, "Cancel").exists()).toBeTruthy();
        expect(buttonWithText(setup, "Save").exists()).toBeTruthy();
        expect(buttonWithText(setup, "Manage columns").exists()).toBeFalsy();

        setup.unmount();
    });

    it("keeps cancel interactive while save is disabled", async () => {
        const setup = await mountTable({ editConfig: buildEditConfig({ editing: true, saveDisabled: true }) });

        expect(buttonWithText(setup, "Save").first().prop("disabled")).toBe(true);
        expect(buttonWithText(setup, "Cancel").first().prop("disabled")).toBe(false);

        setup.unmount();
    });

    it("renders editors only for editable columns and bypasses their renderCell", async () => {
        const setup = await mountTable({ editConfig: buildEditConfig({ editing: true }) });

        expect(editors(setup).length).toBe(editData.length * 2);
        expect(setup.find(".emailRenderer").length).toBe(0);
        expect(setup.find("tbody tr").first().find("td").first().text()).toBe(String(editData[0].Id));

        setup.unmount();
    });

    it("renders an empty editor when the underlying value is nullish", async () => {
        const nullishData = [{ ...editData[0], FirstName: null as unknown as string }];
        const setup = await mountTable({ data: nullishData, editConfig: buildEditConfig({ editing: true }) });

        expect(editors(setup).first().prop("value")).toBe("");

        setup.unmount();
    });

    it("disables the editors while the edit config is loading", async () => {
        const setup = await mountTable({ editConfig: buildEditConfig({ editing: true, loading: true }) });

        expect(editors(setup).first().prop("disabled")).toBe(true);

        setup.unmount();
    });

    it("reports every change with the row id, column id and row data", async () => {
        const onCellChange = jest.fn();
        const setup = await mountTable({
            editConfig: buildEditConfig({ editing: true, onCellChange }),
            editValues: {}
        });

        await act(async () => {
            editors(setup)
                .first()
                .simulate("change", { target: { value: "Changed" } });
        });

        expect(onCellChange).toHaveBeenCalledWith({
            rowId: String(editData[0].Id),
            columnId: "FirstName",
            row: editData[0],
            value: "Changed"
        });

        setup.unmount();
    });

    it("shows the draft from editValues instead of the value in data", async () => {
        const setup = await mountTable({
            editConfig: buildEditConfig({ editing: true, onCellChange: jest.fn() }),
            editValues: { [String(editData[0].Id)]: { FirstName: "From drafts" } }
        });

        expect(editors(setup).first().prop("value")).toBe("From drafts");

        setup.unmount();
    });

    it("holds the drafts itself when editValues is omitted and reports them on save", async () => {
        const editConfig = buildEditConfig({ editing: true });
        const setup = await mountTable({ editConfig });

        await act(async () => {
            editors(setup)
                .first()
                .simulate("change", { target: { value: "Uncontrolled" } });
        });
        setup.update();

        expect(editors(setup).first().prop("value")).toBe("Uncontrolled");

        await act(async () => {
            buttonWithText(setup, "Save").first().simulate("click");
        });

        expect(editConfig.onSave).toHaveBeenCalledWith({
            [String(editData[0].Id)]: { FirstName: "Uncontrolled" }
        });

        setup.unmount();
    });

    it("discards the internal drafts when edit mode is left", async () => {
        const setup = await mountTable({ editConfig: buildEditConfig({ editing: true }) });

        await act(async () => {
            editors(setup)
                .first()
                .simulate("change", { target: { value: "Discarded" } });
        });
        setup.update();

        await act(async () => {
            setup.setProps({ editConfig: buildEditConfig({ editing: false }) });
        });
        await act(async () => {
            setup.setProps({ editConfig: buildEditConfig({ editing: true }) });
        });
        setup.update();

        expect(editors(setup).first().prop("value")).toBe(editData[0].FirstName);

        setup.unmount();
    });
});

describe("Table Component - Edit Mode custom cell renderer", () => {
    const editData = mockData.slice(0, 3);

    const renderEmailEditCell = ({ value, disabled, onChange }: DataTableRenderEditCellArgs<MockDataType, unknown>) => (
        <input
            className="customEditor"
            value={String(value ?? "")}
            disabled={disabled}
            onChange={(event) => onChange(event.target.value)}
        />
    );

    const customEditColumns: DataTableColumn<MockDataType>[] = [
        { accessorKey: "Id", header: "Id" },
        { accessorKey: "FirstName", header: "First name", editable: true },
        {
            accessorKey: "Email",
            header: "Email",
            editable: true,
            renderCell: ({ value }) => <b className="emailRenderer">{String(value ?? "")}</b>,
            renderEditCell: renderEmailEditCell
        }
    ];

    const buildEditConfig = (overrides: Partial<IDataTableEditConfig<MockDataType>> = {}) => ({
        editing: false,
        onSave: jest.fn(),
        onCancel: jest.fn(),
        onEditStart: jest.fn(),
        ...overrides
    });

    type EditTableWrapper = ReactWrapper<IDataTableProps<MockDataType>>;

    const mountTable = async (props: Partial<IDataTableProps<MockDataType>> = {}) => {
        let wrapper: EditTableWrapper;

        await act(async () => {
            wrapper = mount(
                <DataTable columns={customEditColumns} data={editData} getRowId={(row) => String(row.Id)} {...props} />
            );
        });
        wrapper!.update();

        return wrapper!;
    };

    const buttonWithText = (wrapper: EditTableWrapper, text: string) =>
        wrapper.find(Button).filterWhere((button) => button.text().includes(text));

    const customEditors = (wrapper: EditTableWrapper) => wrapper.find("input.customEditor");
    const builtInEditors = (wrapper: EditTableWrapper) => wrapper.find("input.textField__input");

    it("renders the custom control for its column and the built-in one for the others", async () => {
        const setup = await mountTable({ editConfig: buildEditConfig({ editing: true }) });

        expect(customEditors(setup).length).toBe(editData.length);
        expect(builtInEditors(setup).length).toBe(editData.length);

        setup.unmount();
    });

    it("passes the value from data to the custom control", async () => {
        const setup = await mountTable({ editConfig: buildEditConfig({ editing: true }) });

        expect(customEditors(setup).first().prop("value")).toBe(editData[0].Email);

        setup.unmount();
    });

    it("passes the draft from editValues to the custom control", async () => {
        const setup = await mountTable({
            editConfig: buildEditConfig({ editing: true, onCellChange: jest.fn() }),
            editValues: { [String(editData[0].Id)]: { Email: "draft@mail.com" } }
        });

        expect(customEditors(setup).first().prop("value")).toBe("draft@mail.com");

        setup.unmount();
    });

    it("disables the custom control while the edit config is loading", async () => {
        const setup = await mountTable({ editConfig: buildEditConfig({ editing: true, loading: true }) });

        expect(customEditors(setup).first().prop("disabled")).toBe(true);

        setup.unmount();
    });

    it("reports changes made in the custom control with the row id, column id and row data", async () => {
        const onCellChange = jest.fn();
        const setup = await mountTable({
            editConfig: buildEditConfig({ editing: true, onCellChange }),
            editValues: {}
        });

        await act(async () => {
            customEditors(setup)
                .first()
                .simulate("change", { target: { value: "changed@mail.com" } });
        });

        expect(onCellChange).toHaveBeenCalledWith({
            rowId: String(editData[0].Id),
            columnId: "Email",
            row: editData[0],
            value: "changed@mail.com"
        });

        setup.unmount();
    });

    it("records changes made in the custom control in the internal drafts", async () => {
        const editConfig = buildEditConfig({ editing: true });
        const setup = await mountTable({ editConfig });

        await act(async () => {
            customEditors(setup)
                .first()
                .simulate("change", { target: { value: "uncontrolled@mail.com" } });
        });
        setup.update();

        expect(customEditors(setup).first().prop("value")).toBe("uncontrolled@mail.com");

        await act(async () => {
            buttonWithText(setup, "Save").first().simulate("click");
        });

        expect(editConfig.onSave).toHaveBeenCalledWith({
            [String(editData[0].Id)]: { Email: "uncontrolled@mail.com" }
        });

        setup.unmount();
    });

    it("keeps the read renderer outside edit mode", async () => {
        const setup = await mountTable({ editConfig: buildEditConfig() });

        expect(customEditors(setup).length).toBe(0);
        expect(setup.find(".emailRenderer").length).toBe(editData.length);

        setup.unmount();
    });

    it("ignores the custom control on a column that is not editable", async () => {
        const columns: DataTableColumn<MockDataType>[] = [
            { accessorKey: "Id", header: "Id" },
            { accessorKey: "Email", header: "Email", renderEditCell: renderEmailEditCell }
        ];
        const setup = await mountTable({ columns, editConfig: buildEditConfig({ editing: true }) });

        expect(customEditors(setup).length).toBe(0);

        setup.unmount();
    });
});

describe("Table Component - Column types", () => {
    const typedData = mockData.slice(0, 3);

    type TypedTableWrapper = ReactWrapper<IDataTableProps<MockDataType>>;

    const buildEditConfig = (overrides: Partial<IDataTableEditConfig<MockDataType>> = {}) => ({
        editing: true,
        onSave: jest.fn(),
        onCancel: jest.fn(),
        onEditStart: jest.fn(),
        ...overrides
    });

    const mountTable = async (
        columns: DataTableColumn<MockDataType>[],
        props: Partial<IDataTableProps<MockDataType>> = {}
    ) => {
        let wrapper: TypedTableWrapper;

        await act(async () => {
            wrapper = mount(
                <DataTable columns={columns} data={typedData} getRowId={(row) => String(row.Id)} {...props} />
            );
        });
        wrapper!.update();

        return wrapper!;
    };

    const cellTexts = (wrapper: TypedTableWrapper) =>
        wrapper
            .find(".tableBodyCell__text")
            .hostNodes()
            .map((cellText) => cellText.text());

    it("renders a text column as text and edits it with a text field", async () => {
        const columns: DataTableColumn<MockDataType>[] = [
            { accessorKey: "FirstName", header: "First name", type: "text", editable: true }
        ];

        const readMode = await mountTable(columns);
        expect(cellTexts(readMode)).toEqual(typedData.map((row) => row.FirstName));
        readMode.unmount();

        const editMode = await mountTable(columns, { editConfig: buildEditConfig() });
        expect(editMode.find("input.textField__input").length).toBe(typedData.length);
        expect(editMode.find("input.textField__input").first().prop("value")).toBe(typedData[0].FirstName);
        editMode.unmount();
    });

    it("falls back to the text type when no type is given", async () => {
        const setup = await mountTable([{ accessorKey: "FirstName", header: "First name", editable: true }], {
            editConfig: buildEditConfig()
        });

        expect(setup.find("input.textField__input").length).toBe(typedData.length);

        setup.unmount();
    });

    it("falls back to the text type when the type is not a known one", async () => {
        const columns = [
            { accessorKey: "FirstName", header: "First name", type: "integer", editable: true }
        ] as unknown as DataTableColumn<MockDataType>[];
        const setup = await mountTable(columns, { editConfig: buildEditConfig() });

        expect(setup.find("input.textField__input").length).toBe(typedData.length);

        setup.unmount();
    });

    it("renders a number column as text and edits it with a number field", async () => {
        const columns: DataTableColumn<MockDataType>[] = [
            { accessorKey: "DayOffs", header: "Day offs", type: "number", editable: true }
        ];

        const readMode = await mountTable(columns);
        expect(cellTexts(readMode)).toEqual(typedData.map((row) => String(row.DayOffs)));
        readMode.unmount();

        const editMode = await mountTable(columns, { editConfig: buildEditConfig() });
        expect(editMode.find("input.numberField__input").length).toBe(typedData.length);
        expect(editMode.find("input.textField__input").length).toBe(0);
        editMode.unmount();
    });

    it("reports the value of a number field as the field provides it", async () => {
        const onCellChange = jest.fn();
        const setup = await mountTable(
            [{ accessorKey: "DayOffs", header: "Day offs", type: "number", editable: true }],
            { editConfig: buildEditConfig({ onCellChange }) }
        );

        await act(async () => {
            setup
                .find("input.numberField__input")
                .first()
                .simulate("change", { target: { value: "1." } });
        });

        expect(onCellChange).toHaveBeenCalledWith(
            expect.objectContaining({ columnId: "DayOffs", rowId: String(typedData[0].Id), value: "1." })
        );

        setup.unmount();
    });

    it("renders a boolean column as true and false", async () => {
        const setup = await mountTable([{ accessorKey: "IsVerified", header: "Verified", type: "boolean" }]);

        expect(cellTexts(setup)).toEqual(typedData.map((row) => String(row.IsVerified)));

        setup.unmount();
    });

    it("renders an empty cell when a boolean column holds a value that is not a boolean", async () => {
        const setup = await mountTable([{ accessorKey: "DayOffs", header: "Day offs", type: "boolean" }]);

        expect(cellTexts(setup)).toEqual(typedData.map(() => ""));

        setup.unmount();
    });

    it("edits a boolean column with a checkbox and reports a boolean", async () => {
        const onCellChange = jest.fn();
        const setup = await mountTable(
            [{ accessorKey: "IsVerified", header: "Verified", type: "boolean", editable: true }],
            { editConfig: buildEditConfig({ onCellChange }) }
        );

        const checkboxes = setup.find("input.checkbox__input");
        expect(checkboxes.length).toBe(typedData.length);
        expect(checkboxes.first().prop("checked")).toBe(typedData[0].IsVerified);

        await act(async () => {
            checkboxes.first().simulate("change", { target: { checked: true } });
        });

        expect(onCellChange).toHaveBeenCalledWith(
            expect.objectContaining({ columnId: "IsVerified", rowId: String(typedData[0].Id), value: true })
        );

        setup.unmount();
    });

    it("checks the checkbox of a boolean column for a truthy value that is not a boolean", async () => {
        const onCellChange = jest.fn();
        const setup = await mountTable(
            [{ accessorKey: "DayOffs", header: "Day offs", type: "boolean", editable: true }],
            { editConfig: buildEditConfig({ onCellChange }) }
        );

        const checkboxes = setup.find("input.checkbox__input");
        expect(checkboxes.map((checkbox) => checkbox.prop("checked"))).toEqual(
            typedData.map((row) => Boolean(row.DayOffs))
        );

        await act(async () => {
            checkboxes.at(1).simulate("change", { target: { checked: true } });
        });

        expect(onCellChange).toHaveBeenCalledWith(
            expect.objectContaining({ columnId: "DayOffs", rowId: String(typedData[1].Id), value: true })
        );

        setup.unmount();
    });

    it("lets renderCell and renderEditCell take over a typed column", async () => {
        const setup = await mountTable(
            [
                {
                    accessorKey: "DayOffs",
                    header: "Day offs",
                    type: "number",
                    editable: true,
                    renderCell: ({ value }) => <b className="customCell">{String(value ?? "")}</b>,
                    renderEditCell: ({ value }) => (
                        <input className="customEditor" readOnly value={String(value ?? "")} />
                    )
                }
            ],
            { editConfig: buildEditConfig({ editing: false }) }
        );

        expect(setup.find("b.customCell").length).toBe(typedData.length);

        const editMode = await mountTable(
            [
                {
                    accessorKey: "DayOffs",
                    header: "Day offs",
                    type: "number",
                    editable: true,
                    renderEditCell: ({ value }) => (
                        <input className="customEditor" readOnly value={String(value ?? "")} />
                    )
                }
            ],
            { editConfig: buildEditConfig() }
        );

        expect(editMode.find("input.numberField__input").length).toBe(0);
        expect(editMode.find("input.customEditor").length).toBe(typedData.length);

        setup.unmount();
        editMode.unmount();
    });
});

describe("Table Component - Copyable cells", () => {
    const copyData = mockData.slice(0, 3);

    type CopyTableWrapper = ReactWrapper<IDataTableProps<MockDataType>>;

    const mountTable = async (
        columns: DataTableColumn<MockDataType>[],
        props: Partial<IDataTableProps<MockDataType>> = {}
    ) => {
        let wrapper: CopyTableWrapper;

        await act(async () => {
            wrapper = mount(
                <DataTable columns={columns} data={copyData} getRowId={(row) => String(row.Id)} {...props} />
            );
        });
        wrapper!.update();

        return wrapper!;
    };

    const copyControls = (wrapper: CopyTableWrapper) => wrapper.find("button.tableBodyCell__copy");

    it("renders a copy control in every cell of a copyable column", async () => {
        const setup = await mountTable([
            { accessorKey: "Id", header: "Id", copyable: true },
            { accessorKey: "FirstName", header: "First name" }
        ]);

        expect(copyControls(setup).length).toBe(copyData.length);

        setup.unmount();
    });

    it("renders no copy control on a column that is not copyable", async () => {
        const setup = await mountTable([{ accessorKey: "Id", header: "Id" }]);

        expect(copyControls(setup).length).toBe(0);

        setup.unmount();
    });

    it("copies the value of the cell as text when getCopyValue is not provided", async () => {
        const setup = await mountTable([{ accessorKey: "Id", header: "Id", copyable: true }]);

        expect(setup.find(Copy).first().prop("value")).toBe(String(copyData[0].Id));

        setup.unmount();
    });

    it("copies what getCopyValue returns, called with the value, the row and the row id", async () => {
        const getCopyValue = jest.fn(
            ({ value, row }: DataTableRenderCellArgs<MockDataType, DataTableCellValue<MockDataType>>) =>
                `${row.FirstName}:${String(value)}`
        );
        const setup = await mountTable([{ accessorKey: "Id", header: "Id", copyable: true, getCopyValue }]);

        expect(getCopyValue).toHaveBeenCalledWith({
            value: copyData[0].Id,
            row: copyData[0],
            rowId: String(copyData[0].Id)
        });
        expect(setup.find(Copy).first().prop("value")).toBe(`${copyData[0].FirstName}:${copyData[0].Id}`);

        setup.unmount();
    });

    it("renders no copy control for a row whose getCopyValue returns an empty string", async () => {
        const setup = await mountTable([
            {
                accessorKey: "Id",
                header: "Id",
                copyable: true,
                getCopyValue: ({ row }) => (row.Id === copyData[0].Id ? "" : String(row.Id))
            }
        ]);

        expect(copyControls(setup).length).toBe(copyData.length - 1);

        setup.unmount();
    });

    it("renders no copy control on a column with a custom renderCell", async () => {
        const setup = await mountTable([
            {
                accessorKey: "Id",
                header: "Id",
                copyable: true,
                getCopyValue: () => "copied",
                renderCell: ({ value }) => <b className="customCell">{String(value ?? "")}</b>
            }
        ]);

        expect(setup.find("b.customCell").length).toBe(copyData.length);
        expect(copyControls(setup).length).toBe(0);

        setup.unmount();
    });

    it("renders no copy control while the cell is being edited", async () => {
        const setup = await mountTable(
            [{ accessorKey: "FirstName", header: "First name", copyable: true, editable: true }],
            {
                editConfig: {
                    editing: true,
                    onSave: jest.fn(),
                    onCancel: jest.fn(),
                    onEditStart: jest.fn()
                }
            }
        );

        expect(setup.find("input.textField__input").length).toBe(copyData.length);
        expect(copyControls(setup).length).toBe(0);

        setup.unmount();
    });

    it("renders no copy control on a copyable column that has no value to copy", async () => {
        const setup = await mountTable([{ id: "empty", header: "Empty", copyable: true }]);

        expect(copyControls(setup).length).toBe(0);

        setup.unmount();
    });

    it("shows the copy tooltip on hover and the copied tooltip after a click", async () => {
        const { clipboard } = navigator;
        const writeText = jest.fn(() => Promise.resolve());
        Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });

        const setup = await mountTable([{ accessorKey: "Id", header: "Id", copyable: true }]);

        await act(async () => {
            copyControls(setup).first().getDOMNode().dispatchEvent(new MouseEvent("mouseenter"));
        });
        setup.update();
        expect(setup.find(".tooltip__text").text()).toBe("Copy");

        await act(async () => {
            copyControls(setup).first().simulate("click");
        });
        setup.update();
        expect(writeText).toHaveBeenCalledWith(String(copyData[0].Id));
        expect(setup.find(".tooltip__text").text()).toBe("Copied!");

        setup.unmount();
        Object.defineProperty(navigator, "clipboard", { value: clipboard, configurable: true });
    });
});

describe("Table Component - row selection helpers", () => {
    describe("toRowSelectionState", () => {
        it("maps every selected id to true", () => {
            expect(toRowSelectionState(["1", "2"])).toEqual({ "1": true, "2": true });
        });
    });

    describe("toSelectedRowIds", () => {
        it("keeps the order of the ids still selected and adds new ones last", () => {
            expect(toSelectedRowIds(["3", "1", "2"], { "1": true, "2": false, "3": true, "5": true })).toEqual([
                "3",
                "1",
                "5"
            ]);
        });
    });

    describe("toSelectedRows", () => {
        const rowsById = { "1": { original: { id: "1" } } } as unknown as Record<string, Row<{ id: string }>>;

        it("takes rows from the table rows first, then from the cache, and leaves out unknown ids", () => {
            expect(toSelectedRows(["1", "2", "3"], rowsById, { "1": { id: "stale 1" }, "2": { id: "2" } })).toEqual({
                "1": { id: "1" },
                "2": { id: "2" }
            });
        });
    });
});

describe("Table Component - sorting helpers", () => {
    describe("compareSortValues", () => {
        it("compares text accent-insensitively", () => {
            expect(compareSortValues("émile", "Emile")).toBe(0);
        });

        it("orders dates by their time", () => {
            const earlier = new Date(2024, 0, 1);
            const later = new Date(2024, 0, 2);

            expect(compareSortValues(earlier, later)).toBe(-1);
            expect(compareSortValues(later, earlier)).toBe(1);
        });

        it("should have 0 for two Date objects with the same time", () => {
            expect(compareSortValues(new Date(2024, 0, 1), new Date(2024, 0, 1))).toBe(0);
        });
    });
});

describe("Table Component - selection column", () => {
    type SelectionRow = { id: string; name: string };

    const selectionData: SelectionRow[] = ["a", "b", "c", "d"].map((id) => ({ id, name: `Row ${id}` }));
    const selectionColumns: DataTableColumn<SelectionRow>[] = [{ accessorKey: "name", header: "Name" }];

    const mountSelectionTable = (props: Partial<IDataTableProps<SelectionRow>> = {}) =>
        mount(
            <DataTable
                data={selectionData}
                columns={selectionColumns}
                getRowId={(row) => row.id}
                pagination={{ pageSize: 2 }}
                {...props}
            />
        );

    const createConfig = (selectedRowIds: string[]): IDataTableBulkActionsConfig<SelectionRow> => ({
        selectedRowIds,
        onSelectionChange: jest.fn(),
        actions: []
    });

    /** Selection payload of the given ids, with their rows from `selectionData`. */
    const selectionOf = (ids: string[]) => ({
        selectedRowIds: ids,
        selectedRows: Object.fromEntries(ids.map((id) => [id, selectionData.find((row) => row.id === id)]))
    });

    const ControlledTable = ({
        initialSelectedRowIds = [],
        data = selectionData,
        onSelectionChange
    }: {
        initialSelectedRowIds?: string[];
        data?: SelectionRow[];
        onSelectionChange?: IDataTableBulkActionsConfig<SelectionRow>["onSelectionChange"];
    }) => {
        const [selectedRowIds, setSelectedRowIds] = React.useState(initialSelectedRowIds);

        return (
            <DataTable
                data={data}
                columns={selectionColumns}
                getRowId={(row) => row.id}
                pagination={{ pageSize: 2 }}
                bulkActionsConfig={{
                    selectedRowIds,
                    onSelectionChange: (selection) => {
                        setSelectedRowIds(selection.selectedRowIds);
                        onSelectionChange?.(selection);
                    },
                    actions: []
                }}
            />
        );
    };

    const getHeaderCheckbox = (wrapper: ReactWrapper) => wrapper.find(".tableHeaderCell_selection").find(Checkbox);
    const getRowCheckboxes = (wrapper: ReactWrapper) => wrapper.find("td.tableBodyCell_selection").find(Checkbox);
    const clickCheckbox = (checkbox: ReactWrapper) => checkbox.find("input").simulate("change");

    it("does not render the selection column without bulkActionsConfig", () => {
        const wrapper = mountSelectionTable();

        expect(wrapper.find(".tableHeaderCell_selection").exists()).toBe(false);
        expect(wrapper.find("td.tableBodyCell_selection").exists()).toBe(false);
        wrapper.unmount();
    });

    it("renders the selection column as the first column", () => {
        const wrapper = mountSelectionTable({ bulkActionsConfig: createConfig([]) });

        expect(wrapper.find("th").first().hasClass("tableHeaderCell_selection")).toBe(true);
        wrapper.find("tr.tableRow").forEach((row) => {
            expect(row.find("td").first().hasClass("tableBodyCell_selection")).toBe(true);
        });
        expect(getRowCheckboxes(wrapper)).toHaveLength(2);
        wrapper.unmount();
    });

    it("renders the selection column right after the expander", () => {
        const wrapper = mountSelectionTable({
            bulkActionsConfig: createConfig([]),
            renderExpandedRow: (row) => <div>{row.name}</div>
        });

        const headerCells = wrapper.find("th");
        expect(headerCells.at(0).hasClass("tableHeaderCell_expander")).toBe(true);
        expect(headerCells.at(1).hasClass("tableHeaderCell_selection")).toBe(true);
        wrapper.unmount();
    });

    it("checks the rows in selectedRowIds", () => {
        const wrapper = mountSelectionTable({ bulkActionsConfig: createConfig(["b"]) });

        expect(getRowCheckboxes(wrapper).map((checkbox) => checkbox.prop("checked"))).toEqual([false, true]);
        wrapper.unmount();
    });

    it.each<[string, string[], boolean, boolean]>([
        ["unchecked", [], false, false],
        ["indeterminate", ["a"], false, true],
        ["checked", ["a", "b"], true, false]
    ])("renders the header checkbox %s", (_, selectedRowIds, checked, indeterminate) => {
        const wrapper = mountSelectionTable({ bulkActionsConfig: createConfig(selectedRowIds) });

        expect(getHeaderCheckbox(wrapper).prop("checked")).toBe(checked);
        expect(getHeaderCheckbox(wrapper).prop("indeterminate")).toBe(indeterminate);
        wrapper.unmount();
    });

    it("reports the toggled row through onSelectionChange", () => {
        const config = createConfig(["a"]);
        const wrapper = mountSelectionTable({ bulkActionsConfig: config });

        clickCheckbox(getRowCheckboxes(wrapper).at(1));
        expect(config.onSelectionChange).toHaveBeenLastCalledWith(selectionOf(["a", "b"]));

        clickCheckbox(getRowCheckboxes(wrapper).at(0));
        expect(config.onSelectionChange).toHaveBeenLastCalledWith(selectionOf([]));
        wrapper.unmount();
    });

    it("selects the rows of the current page and keeps rows of other pages", () => {
        const config = createConfig(["c"]);
        const wrapper = mountSelectionTable({ bulkActionsConfig: config });

        clickCheckbox(getHeaderCheckbox(wrapper));
        expect(config.onSelectionChange).toHaveBeenLastCalledWith(selectionOf(["c", "a", "b"]));
        wrapper.unmount();
    });

    describe("with server-side pagination", () => {
        const [rowA, rowB, rowC, rowD] = selectionData;
        const lastSelection = (onSelectionChange: jest.Mock) => onSelectionChange.mock.calls.at(-1)[0];

        it("reports a selected id without its row until the table shows that row", () => {
            const onSelectionChange = jest.fn();
            const wrapper = mount(
                <ControlledTable
                    data={[rowA, rowB]}
                    initialSelectedRowIds={["c"]}
                    onSelectionChange={onSelectionChange}
                />
            );

            clickCheckbox(getRowCheckboxes(wrapper).at(0));

            expect(lastSelection(onSelectionChange)).toEqual({ selectedRowIds: ["c", "a"], selectedRows: { a: rowA } });
            wrapper.unmount();
        });

        it("keeps the rows of pages the table has shown", () => {
            const onSelectionChange = jest.fn();
            const wrapper = mount(<ControlledTable data={[rowA, rowB]} onSelectionChange={onSelectionChange} />);

            clickCheckbox(getRowCheckboxes(wrapper).at(0));
            wrapper.setProps({ data: [rowC, rowD] });
            wrapper.update();
            clickCheckbox(getRowCheckboxes(wrapper).at(1));

            expect(lastSelection(onSelectionChange)).toEqual({
                selectedRowIds: ["a", "d"],
                selectedRows: { a: rowA, d: rowD }
            });
            wrapper.unmount();
        });

        it("drops the cached row once its id is unselected", () => {
            const onSelectionChange = jest.fn();
            const wrapper = mount(<ControlledTable data={[rowA, rowB]} onSelectionChange={onSelectionChange} />);

            clickCheckbox(getRowCheckboxes(wrapper).at(0));
            clickCheckbox(getRowCheckboxes(wrapper).at(0));
            wrapper.setProps({ data: [rowC, rowD] });
            wrapper.update();
            clickCheckbox(getRowCheckboxes(wrapper).at(0));

            expect(lastSelection(onSelectionChange)).toEqual({ selectedRowIds: ["c"], selectedRows: { c: rowC } });
            wrapper.unmount();
        });
    });

    it("unselects the rows of the current page when all of them are selected", () => {
        const config = createConfig(["a", "b", "c"]);
        const wrapper = mountSelectionTable({ bulkActionsConfig: config });

        clickCheckbox(getHeaderCheckbox(wrapper));
        expect(config.onSelectionChange).toHaveBeenLastCalledWith(selectionOf(["c"]));
        wrapper.unmount();
    });

    it("does not report changes in edit mode", () => {
        const config = createConfig(["a"]);
        const wrapper = mountSelectionTable({
            bulkActionsConfig: config,
            editConfig: { editing: true, onEditStart: jest.fn(), onSave: jest.fn(), onCancel: jest.fn() }
        });

        clickCheckbox(getRowCheckboxes(wrapper).at(1));
        clickCheckbox(getHeaderCheckbox(wrapper));
        expect(config.onSelectionChange).not.toHaveBeenCalled();
        wrapper.unmount();
    });

    it("updates the checkboxes once the consumer updates selectedRowIds", () => {
        const wrapper = mount(<ControlledTable />);

        clickCheckbox(getRowCheckboxes(wrapper).at(1));
        wrapper.update();

        expect(getRowCheckboxes(wrapper).map((checkbox) => checkbox.prop("checked"))).toEqual([false, true]);
        expect(getHeaderCheckbox(wrapper).prop("indeterminate")).toBe(true);

        clickCheckbox(getHeaderCheckbox(wrapper));
        wrapper.update();

        expect(getRowCheckboxes(wrapper).map((checkbox) => checkbox.prop("checked"))).toEqual([true, true]);
        expect(getHeaderCheckbox(wrapper).prop("checked")).toBe(true);
        wrapper.unmount();
    });

    it("keeps the checkboxes of a controlled selection until the consumer passes new selectedRowIds", () => {
        const config = createConfig(["a"]);
        const wrapper = mountSelectionTable({ bulkActionsConfig: config });

        clickCheckbox(getRowCheckboxes(wrapper).at(1));
        wrapper.update();

        expect(config.onSelectionChange).toHaveBeenLastCalledWith(selectionOf(["a", "b"]));
        expect(getRowCheckboxes(wrapper).map((checkbox) => checkbox.prop("checked"))).toEqual([true, false]);
        wrapper.unmount();
    });

    describe("uncontrolled", () => {
        const createUncontrolledConfig = (
            overrides: Partial<IDataTableBulkActionsConfig<SelectionRow>> = {}
        ): IDataTableBulkActionsConfig<SelectionRow> => ({ actions: [], ...overrides });

        const getCheckedRows = (wrapper: ReactWrapper) =>
            getRowCheckboxes(wrapper).map((checkbox) => checkbox.prop("checked"));

        it("selects and unselects rows without selectedRowIds", () => {
            const wrapper = mountSelectionTable({ bulkActionsConfig: createUncontrolledConfig() });

            clickCheckbox(getRowCheckboxes(wrapper).at(1));
            wrapper.update();
            expect(getCheckedRows(wrapper)).toEqual([false, true]);

            clickCheckbox(getRowCheckboxes(wrapper).at(1));
            wrapper.update();
            expect(getCheckedRows(wrapper)).toEqual([false, false]);
            wrapper.unmount();
        });

        it("renders defaultSelectedRowIds prop correctly", () => {
            const wrapper = mountSelectionTable({
                bulkActionsConfig: createUncontrolledConfig({ defaultSelectedRowIds: ["a"] })
            });

            expect(getCheckedRows(wrapper)).toEqual([true, false]);
            wrapper.unmount();
        });

        it("applies defaultSelectedRowIds only on mount", () => {
            const wrapper = mountSelectionTable({
                bulkActionsConfig: createUncontrolledConfig({ defaultSelectedRowIds: ["a"] })
            });

            wrapper.setProps({ bulkActionsConfig: createUncontrolledConfig({ defaultSelectedRowIds: ["b"] }) });
            wrapper.update();

            expect(getCheckedRows(wrapper)).toEqual([true, false]);
            wrapper.unmount();
        });

        it("reports the selection through onSelectionChange", () => {
            const onSelectionChange = jest.fn();
            const wrapper = mountSelectionTable({
                bulkActionsConfig: createUncontrolledConfig({ defaultSelectedRowIds: ["a"], onSelectionChange })
            });

            clickCheckbox(getRowCheckboxes(wrapper).at(1));

            expect(onSelectionChange).toHaveBeenLastCalledWith(selectionOf(["a", "b"]));
            wrapper.unmount();
        });
    });

    it("disables the checkboxes in edit mode", () => {
        const wrapper = mountSelectionTable({
            bulkActionsConfig: createConfig([]),
            editConfig: { editing: true, onEditStart: jest.fn(), onSave: jest.fn(), onCancel: jest.fn() }
        });

        expect(getHeaderCheckbox(wrapper).prop("disabled")).toBe(true);
        getRowCheckboxes(wrapper).forEach((checkbox) => expect(checkbox.prop("disabled")).toBe(true));
        wrapper.unmount();
    });

    it("disables the header checkbox while loading", () => {
        const wrapper = mountSelectionTable({ bulkActionsConfig: createConfig([]), loading: true });

        expect(getHeaderCheckbox(wrapper).prop("disabled")).toBe(true);
        wrapper.unmount();
    });

    it("disables the header checkbox when the page has no rows", () => {
        const wrapper = mountSelectionTable({ bulkActionsConfig: createConfig([]), data: [] });

        expect(getHeaderCheckbox(wrapper).prop("disabled")).toBe(true);
        wrapper.unmount();
    });
});

describe("Table Component - selection column pinning and Manage columns", () => {
    type PinningRow = { id: string; name: string; email: string };

    const pinningData: PinningRow[] = ["a", "b"].map((id) => ({ id, name: `Row ${id}`, email: `${id}@mail.com` }));
    const pinningColumns: DataTableColumn<PinningRow>[] = [
        { accessorKey: "name", header: "Name" },
        { accessorKey: "email", header: "Email" }
    ];

    const bulkActionsConfig: IDataTableBulkActionsConfig<PinningRow> = {
        selectedRowIds: [],
        onSelectionChange: jest.fn(),
        actions: []
    };

    const mountPinningTable = async (props: Partial<IDataTableProps<PinningRow>> = {}) => {
        let wrapper: ReactWrapper<IDataTableProps<PinningRow>>;
        await act(async () => {
            wrapper = mount(
                <DataTable
                    data={pinningData}
                    columns={pinningColumns}
                    getRowId={(row) => row.id}
                    bulkActionsConfig={bulkActionsConfig}
                    manageColumnsConfig={{ visible: true }}
                    {...props}
                />
            );
        });
        wrapper!.update();
        return wrapper!;
    };

    const openManageColumns = async <P,>(wrapper: ReactWrapper<P>) => {
        await act(async () => {
            wrapper
                .find(Button)
                .filterWhere((button) => button.text().includes("Manage columns"))
                .simulate("click");
        });
        wrapper.update();
    };

    const getListItem = <P,>(wrapper: ReactWrapper<P>, columnId: string) =>
        wrapper
            .find("ManageColumnListItem")
            .filterWhere((item) => (item.prop("column") as { id: string }).id === columnId);

    const save = async <P,>(wrapper: ReactWrapper<P>) => {
        await act(async () => {
            wrapper
                .find(Button)
                .filterWhere((button) => button.text() === "Save")
                .simulate("click");
        });
        wrapper.update();
    };

    const getHeaders = <P,>(wrapper: ReactWrapper<P>) =>
        wrapper.find("thead th").map((th) => ({
            label: th.hasClass("tableHeaderCell_selection") ? "selection" : th.text(),
            isPinned: th.hasClass("tableHeaderCell_pinned")
        }));

    it("does not list the selection column in Manage columns", async () => {
        const wrapper = await mountPinningTable();
        await openManageColumns(wrapper);

        const listedColumnIds = wrapper
            .find("ManageColumnListItem")
            .map((item) => (item.prop("column") as { id: string }).id);

        expect(listedColumnIds).toEqual(["name", "email"]);
        wrapper.unmount();
    });

    it("does not pin the selection column while no column is pinned", async () => {
        const wrapper = await mountPinningTable();

        expect(getHeaders(wrapper)[0]).toEqual({ label: "selection", isPinned: false });
        wrapper.unmount();
    });

    it("keeps the selection column first after saving Manage columns", async () => {
        const wrapper = await mountPinningTable();
        await openManageColumns(wrapper);

        await act(async () => {
            getListItem(wrapper, "name").find("input[type='checkbox']").simulate("change");
        });
        await save(wrapper);

        expect(getHeaders(wrapper).map((header) => header.label)).toEqual(["selection", "Email"]);
        wrapper.unmount();
    });

    it("pins the selection column in front of a column pinned in Manage columns", async () => {
        const wrapper = await mountPinningTable();
        await openManageColumns(wrapper);

        await act(async () => {
            getListItem(wrapper, "email").find(".manageColumnListItem__pinAction").first().simulate("click");
        });
        await save(wrapper);

        expect(getHeaders(wrapper)).toEqual([
            { label: "selection", isPinned: true },
            { label: "Email", isPinned: true },
            { label: "Name", isPinned: false }
        ]);
        wrapper.unmount();
    });

    it("does not pin the expander and selection columns while no column is pinned", async () => {
        const wrapper = await mountPinningTable({ renderExpandedRow: (row) => <div>{row.name}</div> });

        expect(getHeaders(wrapper)).toEqual([
            { label: "", isPinned: false },
            { label: "selection", isPinned: false },
            { label: "Name", isPinned: false },
            { label: "Email", isPinned: false }
        ]);
        wrapper.unmount();
    });

    it("pins the selection column after the expander and before a default pinned column", async () => {
        const wrapper = await mountPinningTable({
            columns: [pinningColumns[0], { ...pinningColumns[1], defaultPinned: true }],
            renderExpandedRow: (row) => <div>{row.name}</div>
        });

        expect(getHeaders(wrapper)).toEqual([
            { label: "", isPinned: true },
            { label: "selection", isPinned: true },
            { label: "Email", isPinned: true },
            { label: "Name", isPinned: false }
        ]);
        wrapper.unmount();
    });
});

describe("Table Component - bulk actions toolbar", () => {
    type ToolbarRow = { id: string; name: string };

    const toolbarData: ToolbarRow[] = ["a", "b", "c"].map((id) => ({ id, name: `Row ${id}` }));
    const toolbarColumns: DataTableColumn<ToolbarRow>[] = [{ accessorKey: "name", header: "Name" }];

    const createConfig = (
        selectedRowIds: string[],
        overrides: Partial<IDataTableBulkActionsConfig<ToolbarRow>> = {}
    ): IDataTableBulkActionsConfig<ToolbarRow> => ({
        selectedRowIds,
        onSelectionChange: jest.fn(),
        actions: [
            { id: "export", title: "Export", onClick: jest.fn() },
            { id: "delete", title: "Delete", onClick: jest.fn() }
        ],
        ...overrides
    });

    const mountToolbarTable = (props: Partial<IDataTableProps<ToolbarRow>>) =>
        mount(<DataTable data={toolbarData} columns={toolbarColumns} getRowId={(row) => row.id} {...props} />);

    const getButton = (wrapper: ReactWrapper, text: string) =>
        wrapper
            .find(".bulkActions")
            .find(Button)
            .filterWhere((button) => button.text() === text);

    it("renders Deselect and Bulk Actions disabled while nothing is selected", () => {
        const wrapper = mountToolbarTable({ bulkActionsConfig: createConfig([]) });

        expect(wrapper.find(".bulkActions__count").first().text()).toBe("0 selected");
        expect(wrapper.find(".bulkActions__count").first().hasClass("bulkActions__count_disabled")).toBe(true);
        expect(getButton(wrapper, "Deselect").prop("disabled")).toBe(true);
        expect(getButton(wrapper, "Bulk Actions").prop("disabled")).toBe(true);
        wrapper.unmount();
    });

    it("renders the selected count and enables the buttons when rows are selected", () => {
        const wrapper = mountToolbarTable({ bulkActionsConfig: createConfig(["a", "b"]) });

        expect(wrapper.find(".bulkActions__count").first().text()).toBe("2 selected");
        expect(wrapper.find(".bulkActions__count").first().hasClass("bulkActions__count_disabled")).toBe(false);
        expect(getButton(wrapper, "Deselect").prop("disabled")).toBe(false);
        expect(getButton(wrapper, "Bulk Actions").prop("disabled")).toBe(false);
        wrapper.unmount();
    });

    it("renders texts prop correctly", () => {
        const wrapper = mountToolbarTable({
            bulkActionsConfig: createConfig(["a"], {
                texts: { selectedCount: (count) => `${count} rows`, deselect: "Clear", bulkActionsButton: "Actions" }
            })
        });

        expect(wrapper.find(".bulkActions__count").first().text()).toBe("1 rows");
        expect(getButton(wrapper, "Clear").exists()).toBe(true);
        expect(getButton(wrapper, "Actions").exists()).toBe(true);
        wrapper.unmount();
    });

    it("clears the selection on every page on Deselect click", () => {
        const config = createConfig(["a", "x"]);
        const wrapper = mountToolbarTable({ bulkActionsConfig: config });

        getButton(wrapper, "Deselect").simulate("click");

        expect(config.onSelectionChange).toHaveBeenLastCalledWith({ selectedRowIds: [], selectedRows: {} });
        wrapper.unmount();
    });

    it("calls the chosen action with the selection, leaving out rows the table hasn't shown", () => {
        const config = createConfig(["a", "x"]);
        const wrapper = mountToolbarTable({ bulkActionsConfig: config });

        const onMenuChange = wrapper.find(".bulkActions").find(Menu).prop("onChange") as (item: IMenuItemProps) => void;
        act(() => onMenuChange({ id: "delete" } as IMenuItemProps));

        expect(config.actions[1].onClick).toHaveBeenCalledWith({
            selectedRowIds: ["a", "x"],
            selectedRows: { a: toolbarData[0] }
        });
        expect(config.actions[0].onClick).not.toHaveBeenCalled();
        wrapper.unmount();
    });

    it("disables Bulk Actions when there are no actions", () => {
        const wrapper = mountToolbarTable({ bulkActionsConfig: createConfig(["a"], { actions: [] }) });

        expect(getButton(wrapper, "Bulk Actions").prop("disabled")).toBe(true);
        expect(wrapper.find(".bulkActions").find(Menu).exists()).toBe(false);
        wrapper.unmount();
    });

    it("disables Deselect and Bulk Actions in edit mode", () => {
        const wrapper = mountToolbarTable({
            bulkActionsConfig: createConfig(["a"]),
            editConfig: { editing: true, onEditStart: jest.fn(), onSave: jest.fn(), onCancel: jest.fn() }
        });

        expect(wrapper.find(".bulkActions__count").first().hasClass("bulkActions__count_disabled")).toBe(true);
        expect(getButton(wrapper, "Deselect").prop("disabled")).toBe(true);
        expect(getButton(wrapper, "Bulk Actions").prop("disabled")).toBe(true);
        wrapper.unmount();
    });
});

describe("Table Component - toolbar swappable element", () => {
    const editConfig: IDataTableEditConfig<MockDataType> = {
        editing: false,
        onEditStart: jest.fn(),
        onSave: jest.fn(),
        onCancel: jest.fn(),
        texts: { editButton: "Edit" }
    };

    const mountTable = (props: Partial<IDataTableProps<MockDataType>> = {}) =>
        mount(<DataTable getRowId={(row) => String(row.Id)} columns={mockColumns} data={mockData} {...props} />);

    it("renders swappableElement before the Edit and Manage Columns buttons", () => {
        const wrapper = mountTable({
            swappableElement: <button type="button">Refresh</button>,
            editConfig,
            manageColumnsConfig: { visible: true }
        });

        expect(wrapper.find(".tableToolbar__swappable").text()).toBe("Refresh");

        const buttons = wrapper.find(".tableToolbar__actions button");
        expect(buttons).toHaveLength(3);
        expect(buttons.at(0).text()).toBe("Refresh");
        expect(buttons.at(1).text()).toBe("Edit");

        wrapper.unmount();
    });

    it("hides swappableElement in edit mode and shows it again afterwards", () => {
        const wrapper = mountTable({ swappableElement: <span>Custom</span>, editConfig });
        expect(wrapper.find(".tableToolbar__swappable").exists()).toBeTruthy();

        wrapper.setProps({ editConfig: { ...editConfig, editing: true } });
        expect(wrapper.find(".tableToolbar__swappable").exists()).toBeFalsy();

        wrapper.setProps({ editConfig });
        expect(wrapper.find(".tableToolbar__swappable").exists()).toBeTruthy();

        wrapper.unmount();
    });

    it("renders the toolbar when it has only swappableElement", () => {
        const wrapper = mountTable();
        expect(wrapper.find(".tableToolbar").exists()).toBeFalsy();

        wrapper.setProps({ swappableElement: <span>Custom</span> });
        expect(wrapper.find(".tableToolbar__swappable").text()).toBe("Custom");

        wrapper.unmount();
    });
});

describe("Table Component - column header actions", () => {
    type HeaderRow = { id: string; name: string; age: number };

    const createActions = (count: number) =>
        Array.from({ length: count }, (_, index) => ({
            id: `action${index}`,
            Icon: TestIcon,
            title: `Action ${index}`,
            onClick: jest.fn()
        }));

    const mountHeaderTable = (columns: DataTableColumn<HeaderRow>[]) =>
        mount(<DataTable data={[{ id: "1", name: "Item", age: 30 }]} columns={columns} getRowId={(row) => row.id} />);

    const getHeaderButtons = (wrapper: ReactWrapper, index: number) =>
        wrapper.find("thead th").at(index).find("button");

    it("should not render actions in a header without sortable and headerActions", () => {
        const wrapper = mountHeaderTable([{ accessorKey: "name", header: "Name" }]);

        expect(wrapper.find("thead .overflowActions").exists()).toBeFalsy();
        wrapper.unmount();
    });

    it("should render headerActions after the sort button", () => {
        const wrapper = mountHeaderTable([
            { accessorKey: "name", header: "Name", sortable: true, headerActions: createActions(2) },
            { accessorKey: "age", header: "Age", headerActions: createActions(1) }
        ]);

        expect(wrapper.find("thead th").at(0).find(".overflowActions").hasClass("overflowActions_type_column")).toBe(
            true
        );
        expect(getHeaderButtons(wrapper, 0)).toHaveLength(3);
        expect(getHeaderButtons(wrapper, 0).at(0).hasClass("tableHeaderCell__sort")).toBeTruthy();
        expect(getHeaderButtons(wrapper, 0).at(1).prop("aria-label")).toBe("Action 0");
        expect(getHeaderButtons(wrapper, 0).at(2).prop("aria-label")).toBe("Action 1");
        expect(getHeaderButtons(wrapper, 1)).toHaveLength(1);
        expect(wrapper.find("thead .overflowActions button")).toHaveLength(4);
        wrapper.unmount();
    });

    it("should show up to 3 buttons with the sort button counted and the rest in the menu", () => {
        const wrapper = mountHeaderTable([
            {
                accessorKey: "name",
                header: "Name",
                sortable: true,
                headerActions: createActions(4),
                headerActionsMoreLabel: "More name actions"
            },
            {
                accessorKey: "age",
                header: "Age",
                headerActions: createActions(4),
                headerActionsMoreLabel: "More age actions"
            }
        ]);

        const getLabels = (index: number) =>
            getHeaderButtons(wrapper, index).map((button) => button.prop("aria-label"));

        expect(getLabels(0)).toEqual(["Sort ascending", "Action 0", "Action 1", "More name actions"]);
        expect(getLabels(1)).toEqual(["Action 0", "Action 1", "Action 2", "More age actions"]);

        act(() => {
            getHeaderButtons(wrapper, 0).last().simulate("click");
        });
        wrapper.update();

        expect(wrapper.find("button.menu__item").map((item) => item.text())).toEqual(["Action 2", "Action 3"]);
        wrapper.unmount();
    });

    it("should have default titles when none are passed", () => {
        const wrapper = mount(
            <DataTable
                data={[{ id: "1", name: "Item", age: 30 }]}
                columns={[{ accessorKey: "name", header: "Name", sortable: true, headerActions: createActions(4) }]}
                getRowId={(row: HeaderRow) => row.id}
                getRowActions={() => createActions(4)}
            />
        );

        const getLabels = (selector: string) => wrapper.find(selector).map((button) => button.prop("aria-label"));

        expect(getLabels("thead th button")).toEqual(["Sort ascending", "Action 0", "Action 1", "More actions"]);
        expect(getLabels(".tableRow__actionsWrapper button")).toEqual([
            "Action 0",
            "Action 1",
            "Action 2",
            "More actions"
        ]);
        wrapper.unmount();
    });

    it("should call onClick of a header action from an icon button and from the menu", () => {
        const actions = createActions(4);
        const wrapper = mountHeaderTable([{ accessorKey: "name", header: "Name", headerActions: actions }]);

        act(() => {
            getHeaderButtons(wrapper, 0).first().simulate("click");
        });
        expect(actions[0].onClick).toHaveBeenCalledTimes(1);

        act(() => {
            getHeaderButtons(wrapper, 0).last().simulate("click");
        });
        wrapper.update();
        act(() => {
            wrapper.find("button.menu__item").simulate("click");
        });

        expect(actions[3].onClick).toHaveBeenCalledTimes(1);
        wrapper.unmount();
    });
});

describe("getMaxVisibleHeaderActions", () => {
    it.each([
        { slots: 4, triggersCount: 1, actionsCount: 4, expected: 3 },
        { slots: 3, triggersCount: 1, actionsCount: 4, expected: 2 },
        { slots: 2, triggersCount: 1, actionsCount: 4, expected: 1 },
        { slots: 0, triggersCount: 1, actionsCount: 4, expected: 1 },
        { slots: 3, triggersCount: 1, actionsCount: 2, expected: 3 },
        { slots: 2, triggersCount: 1, actionsCount: 2, expected: 1 },
        { slots: 1, triggersCount: 0, actionsCount: 4, expected: 0 },
        { slots: 0, triggersCount: 0, actionsCount: 4, expected: 0 },
        { slots: 0, triggersCount: 0, actionsCount: 1, expected: 3 },
        { slots: 1, triggersCount: 1, actionsCount: 1, expected: 3 }
    ])(
        "should return $expected for $slots slots, $triggersCount triggers and $actionsCount actions",
        ({ expected, ...counts }) => {
            expect(getMaxVisibleHeaderActions(counts)).toBe(expected);
        }
    );
});

describe("Table Component - column sorting", () => {
    type SortRow = { id: string; name: string | null; age: number };

    const sortData: SortRow[] = [
        { id: "1", name: "item 10", age: 30 },
        { id: "2", name: null, age: 20 },
        { id: "3", name: "Item 2", age: 40 },
        { id: "4", name: "item 1", age: 10 }
    ];
    const sortColumns: DataTableColumn<SortRow>[] = [
        { accessorKey: "name", header: "Name", sortable: true },
        { accessorKey: "age", header: "Age" }
    ];

    const mountSortTable = (props: Partial<IDataTableProps<SortRow>> = {}) =>
        mount(<DataTable data={sortData} columns={sortColumns} getRowId={(row) => row.id} {...props} />);

    const getNames = (wrapper: ReactWrapper) =>
        wrapper
            .find("tbody tr")
            .map((row) => row.find("td").first().text())
            .filter(Boolean);

    const getSortButton = (wrapper: ReactWrapper) => wrapper.find(".tableHeaderCell__sort").hostNodes();

    const clickSort = (wrapper: ReactWrapper) => {
        act(() => {
            getSortButton(wrapper).simulate("click");
        });
        wrapper.update();
    };

    it("renders the sort button only on sortable columns", () => {
        const wrapper = mountSortTable();

        expect(getSortButton(wrapper).length).toBe(1);
        expect(wrapper.find("thead th").at(0).find(".tableHeaderCell__sort").exists()).toBe(true);
        expect(wrapper.find("thead th").at(1).find(".tableHeaderCell__sort").exists()).toBe(false);
        wrapper.unmount();
    });

    it("describes the sort button with the column header", () => {
        const wrapper = mountSortTable();
        const labelId = wrapper.find("thead th").at(0).find(".tableHeaderCell__text").hostNodes().prop("id");

        expect(labelId).toBeTruthy();
        expect(getSortButton(wrapper).prop("aria-describedby")).toBe(labelId);
        wrapper.unmount();
    });

    it("should label the sort button with what the next click does", () => {
        const wrapper = mountSortTable();

        expect(getSortButton(wrapper).prop("aria-label")).toBe("Sort ascending");

        clickSort(wrapper);
        expect(getSortButton(wrapper).prop("aria-label")).toBe("Sort descending");

        clickSort(wrapper);
        expect(getSortButton(wrapper).prop("aria-label")).toBe("Clear sorting");
        wrapper.unmount();
    });

    it("should render sortingConfig texts as the labels of the sort button", () => {
        const wrapper = mountSortTable({ sortingConfig: { texts: { sortAscending: "A to Z" } } });

        expect(getSortButton(wrapper).prop("aria-label")).toBe("A to Z");

        clickSort(wrapper);
        expect(getSortButton(wrapper).prop("aria-label")).toBe("Sort descending");
        wrapper.unmount();
    });

    it("switches between ascending, descending and unsorted on click", () => {
        const wrapper = mountSortTable();
        const th = () => wrapper.find("thead th").at(0);

        expect(getNames(wrapper)).toEqual(["item 10", "Item 2", "item 1"]);
        expect(th().prop("aria-sort")).toBeUndefined();

        clickSort(wrapper);
        expect(getNames(wrapper)).toEqual(["item 1", "Item 2", "item 10"]);
        expect(th().prop("aria-sort")).toBe("ascending");

        clickSort(wrapper);
        expect(getNames(wrapper)).toEqual(["item 10", "Item 2", "item 1"]);
        expect(th().prop("aria-sort")).toBe("descending");

        clickSort(wrapper);
        expect(getNames(wrapper)).toEqual(["item 10", "Item 2", "item 1"]);
        expect(th().prop("aria-sort")).toBeUndefined();
        wrapper.unmount();
    });

    it("keeps empty values last in both directions", () => {
        const wrapper = mountSortTable();
        const lastAge = () => wrapper.find("tbody tr").last().find("td").at(1).text();

        clickSort(wrapper);
        expect(lastAge()).toBe("20");

        clickSort(wrapper);
        expect(lastAge()).toBe("20");
        wrapper.unmount();
    });

    it.each([
        ["NaN", [3, NaN, 1, 5, 2], ["1", "2", "3", "5"]],
        [
            "an invalid Date",
            [new Date(2024, 0, 3), new Date(""), new Date(2024, 0, 1), new Date(2024, 0, 5), new Date(2024, 0, 2)],
            ["1", "2", "3", "5"]
        ]
    ])("keeps %s last in both directions and sorts the other rows", (_, values, sorted) => {
        type ValueRow = { id: string; value: number | Date };
        const getDay = (value: number | Date) => String(value instanceof Date ? value.getDate() : value);
        const wrapper = mount(
            <DataTable<ValueRow>
                data={values.map((value, index) => ({ id: String(index), value }))}
                columns={[
                    {
                        accessorKey: "value",
                        header: "Value",
                        sortable: true,
                        renderCell: ({ row }) => getDay(row.value)
                    }
                ]}
                getRowId={(row) => row.id}
            />
        );

        clickSort(wrapper);
        expect(getNames(wrapper)).toEqual([...sorted, "NaN"]);

        clickSort(wrapper);
        expect(getNames(wrapper)).toEqual([...sorted].reverse().concat("NaN"));
        wrapper.unmount();
    });

    it("does not pass rows with a NaN value to sortComparator", () => {
        const sortComparator = jest.fn((a: SortRow, b: SortRow) => a.age - b.age);
        const wrapper = mountSortTable({
            data: [...sortData, { id: "5", name: "item 5", age: NaN }],
            columns: [{ accessorKey: "age", header: "Age", sortable: true, sortComparator }],
            sortingConfig: { defaultSorting: { columnId: "age", direction: "asc" } }
        });

        expect(getNames(wrapper)).toEqual(["10", "20", "30", "40", "NaN"]);
        expect(sortComparator.mock.calls.flat().some(({ age }) => Number.isNaN(age))).toBe(false);
        wrapper.unmount();
    });

    it("renders defaultSorting prop correctly", () => {
        const wrapper = mountSortTable({
            sortingConfig: { defaultSorting: { columnId: "name", direction: "desc" } }
        });

        expect(getNames(wrapper)).toEqual(["item 10", "Item 2", "item 1"]);
        expect(wrapper.find("thead th").at(0).prop("aria-sort")).toBe("descending");
        wrapper.unmount();
    });

    it("reports the new sort through onSortingChange", () => {
        const onSortingChange = jest.fn();
        const wrapper = mountSortTable({ sortingConfig: { onSortingChange } });

        clickSort(wrapper);
        expect(onSortingChange).toHaveBeenLastCalledWith({ columnId: "name", direction: "asc" });

        clickSort(wrapper);
        expect(onSortingChange).toHaveBeenLastCalledWith({ columnId: "name", direction: "desc" });

        clickSort(wrapper);
        expect(onSortingChange).toHaveBeenLastCalledWith(null);
        wrapper.unmount();
    });

    it("keeps a controlled sort until the sorting prop changes", () => {
        const onSortingChange = jest.fn();
        const wrapper = mountSortTable({ sortingConfig: { sorting: null, onSortingChange } });

        clickSort(wrapper);
        expect(onSortingChange).toHaveBeenCalledWith({ columnId: "name", direction: "asc" });
        expect(getNames(wrapper)).toEqual(["item 10", "Item 2", "item 1"]);

        act(() => {
            wrapper.setProps({ sortingConfig: { sorting: { columnId: "name", direction: "asc" }, onSortingChange } });
        });
        wrapper.update();
        expect(getNames(wrapper)).toEqual(["item 1", "Item 2", "item 10"]);
        wrapper.unmount();
    });

    it("does not sort data with manual sorting", () => {
        const wrapper = mountSortTable({
            sortingConfig: { sorting: { columnId: "name", direction: "asc" }, manual: true }
        });

        expect(getNames(wrapper)).toEqual(["item 10", "Item 2", "item 1"]);
        expect(wrapper.find("thead th").at(0).prop("aria-sort")).toBe("ascending");
        wrapper.unmount();
    });

    it("renders sortComparator prop correctly", () => {
        const wrapper = mountSortTable({
            columns: [
                { accessorKey: "name", header: "Name", sortable: true, sortComparator: (a, b) => a.age - b.age },
                { accessorKey: "age", header: "Age" }
            ],
            sortingConfig: { defaultSorting: { columnId: "name", direction: "asc" } }
        });

        expect(getNames(wrapper)).toEqual(["item 1", "item 10", "Item 2"]);
        wrapper.unmount();
    });

    it("disables the sort button in edit mode", () => {
        const wrapper = mountSortTable({
            editConfig: { editing: true, onSave: jest.fn(), onCancel: jest.fn(), onEditStart: jest.fn() }
        });

        expect(getSortButton(wrapper).prop("disabled")).toBe(true);
        wrapper.unmount();
    });

    it("ignores the sort button while loading without the native disabled, so it keeps the focus", () => {
        const onSortingChange = jest.fn();
        const wrapper = mountSortTable({ loading: true, sortingConfig: { onSortingChange } });

        expect(getSortButton(wrapper).prop("aria-disabled")).toBe(true);
        expect(getSortButton(wrapper).prop("disabled")).toBe(false);
        clickSort(wrapper);
        expect(onSortingChange).not.toHaveBeenCalled();

        wrapper.setProps({ loading: false });
        wrapper.update();
        expect(getSortButton(wrapper).prop("aria-disabled")).toBeUndefined();
        clickSort(wrapper);
        expect(onSortingChange).toHaveBeenCalledTimes(1);
        wrapper.unmount();
    });

    it("goes to the first page on sort when the page is not controlled", async () => {
        const wrapper = mountSortTable({ pagination: { pageSize: 2 } });

        await act(async () => {
            wrapper.find(Pagination).prop("onPageChange")?.(2);
        });
        wrapper.update();
        expect(getNames(wrapper)).toEqual(["Item 2", "item 1"]);

        await act(async () => {
            getSortButton(wrapper).simulate("click");
        });
        wrapper.update();
        expect(getNames(wrapper)).toEqual(["item 1", "Item 2"]);
        expect(wrapper.find(Pagination).prop("current")).toBe(1);
        wrapper.unmount();
    });

    it("sorts the rows once the sorted column arrives after data", () => {
        const wrapper = mountSortTable({
            columns: [sortColumns[1]],
            sortingConfig: { defaultSorting: { columnId: "name", direction: "asc" } }
        });
        expect(getNames(wrapper)).toEqual(["30", "20", "40", "10"]);

        wrapper.setProps({ columns: sortColumns });
        wrapper.update();
        expect(getNames(wrapper)).toEqual(["item 1", "Item 2", "item 10"]);
        expect(wrapper.find("thead th").at(0).prop("aria-sort")).toBe("ascending");
        wrapper.unmount();
    });

    it("does not show a sort on a column that is not sortable", () => {
        const wrapper = mountSortTable({
            sortingConfig: { defaultSorting: { columnId: "age", direction: "asc" } }
        });

        expect(getNames(wrapper)).toEqual(["item 10", "Item 2", "item 1"]);
        expect(wrapper.find("thead th").at(1).prop("aria-sort")).toBeUndefined();
        wrapper.unmount();
    });

    it("keeps the page when the parent re-renders with equal inline columns", async () => {
        const buildColumns = () => sortColumns.map((column) => ({ ...column }));
        const wrapper = mountSortTable({
            columns: buildColumns(),
            pagination: { pageSize: 2 },
            sortingConfig: { defaultSorting: { columnId: "name", direction: "asc" } }
        });

        await act(async () => {
            wrapper.find(Pagination).prop("onPageChange")?.(2);
        });
        await act(async () => {
            wrapper.setProps({ columns: buildColumns() });
        });
        wrapper.update();
        expect(wrapper.find(Pagination).prop("current")).toBe(2);
        wrapper.unmount();
    });

    it("suggests the first page through onPageChange on sort with manualPagination and a controlled page", async () => {
        const onPageChange = jest.fn();
        const onSortingChange = jest.fn();
        const wrapper = mountSortTable({
            manualPagination: true,
            pagination: { pageSize: 4, totalPages: 5, current: 3, onPageChange },
            sortingConfig: { manual: true, onSortingChange }
        });

        await act(async () => {
            getSortButton(wrapper).simulate("click");
        });
        wrapper.update();
        expect(onSortingChange).toHaveBeenCalledTimes(1);
        expect(onPageChange).toHaveBeenCalledTimes(1);
        expect(onPageChange).toHaveBeenCalledWith(1);
        wrapper.unmount();
    });

    it("does not call onPageChange on sort when the controlled page is already the first", async () => {
        const onPageChange = jest.fn();
        const wrapper = mountSortTable({
            manualPagination: true,
            pagination: { pageSize: 4, totalPages: 5, current: 1, onPageChange },
            sortingConfig: { manual: true }
        });

        await act(async () => {
            getSortButton(wrapper).simulate("click");
        });
        expect(onPageChange).not.toHaveBeenCalled();
        wrapper.unmount();
    });

    it("goes to the first page on sort with manualPagination and reports it when the page is not controlled", async () => {
        const onPageChange = jest.fn();
        const wrapper = mountSortTable({
            manualPagination: true,
            pagination: { pageSize: 4, totalPages: 5, onPageChange },
            sortingConfig: { manual: true }
        });

        await act(async () => {
            wrapper.find(Pagination).prop("onPageChange")?.(3);
        });
        wrapper.update();
        expect(wrapper.find(Pagination).prop("current")).toBe(3);
        onPageChange.mockClear();

        await act(async () => {
            getSortButton(wrapper).simulate("click");
        });
        wrapper.update();
        expect(wrapper.find(Pagination).prop("current")).toBe(1);
        expect(onPageChange).toHaveBeenCalledTimes(1);
        expect(onPageChange).toHaveBeenCalledWith(1);

        await act(async () => {
            getSortButton(wrapper).simulate("click");
        });
        expect(onPageChange).toHaveBeenCalledTimes(1);
        wrapper.unmount();
    });

    it("keeps the page when the parent re-renders with an equal inline sorting object", async () => {
        const buildSortingConfig = (): IDataTableProps<SortRow>["sortingConfig"] => ({
            sorting: { columnId: "name", direction: "asc" }
        });
        const wrapper = mountSortTable({ pagination: { pageSize: 2 }, sortingConfig: buildSortingConfig() });

        await act(async () => {
            wrapper.find(Pagination).prop("onPageChange")?.(2);
        });
        wrapper.update();
        expect(wrapper.find(Pagination).prop("current")).toBe(2);

        await act(async () => {
            wrapper.setProps({ sortingConfig: buildSortingConfig() });
        });
        wrapper.update();
        expect(wrapper.find(Pagination).prop("current")).toBe(2);
        expect(getNames(wrapper)).toEqual(["item 10"]);
        wrapper.unmount();
    });

    it("keeps a controlled page on sort and suggests the first page through onPageChange", async () => {
        const onPageChange = jest.fn();
        const wrapper = mountSortTable({ pagination: { pageSize: 2, current: 2, onPageChange } });

        await act(async () => {
            getSortButton(wrapper).simulate("click");
        });
        wrapper.update();
        expect(onPageChange).toHaveBeenCalledWith(1);
        expect(getNames(wrapper)).toEqual(["item 10"]);
        expect(wrapper.find(Pagination).prop("current")).toBe(2);
        wrapper.unmount();
    });
});
