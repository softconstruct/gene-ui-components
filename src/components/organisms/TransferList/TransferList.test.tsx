import React from "react";
import { mount, ReactWrapper } from "enzyme";

import {
    collectLeafIds,
    countCheckedItems,
    countCheckedLeavesInScope,
    filterTree
} from "@components/molecules/ActionableList/ActionableList.helpers";
import Checkbox from "@components/molecules/Checkbox";

// Components
import TransferList, { ITransferListProps } from "./index";
import {
    applySelectionToTree,
    mergeSelectionWithScope,
    moveBetweenPanels,
    moveItemByDrag
} from "./TransferList.helpers";

const sourceItems = [
    { id: "source-a", title: "Source A" },
    { id: "source-b", title: "Source B" }
];

const targetItems = [{ id: "target-a", title: "Target A" }];

const twoPanels: ITransferListProps["panels"] = [
    { id: "source", defaultItems: sourceItems },
    { id: "target", defaultItems: targetItems }
];

const nestedItems = [
    {
        id: "portfolio-na",
        title: "Portfolio - North America",
        children: [
            { id: "na-pricing", title: "Pricing and Contracts" },
            { id: "na-sales", title: "Sales Enablement" }
        ]
    },
    { id: "latam", title: "LATAM Market Assessment" }
];

const threePanels: ITransferListProps["panels"] = [
    { id: "panel-1", defaultItems: [{ id: "a", title: "A" }] },
    { id: "panel-2", defaultItems: [{ id: "b", title: "B" }] },
    { id: "panel-3", defaultItems: [{ id: "c", title: "C" }] }
];

describe("TransferList ", () => {
    let setup: ReactWrapper<ITransferListProps>;
    beforeEach(() => {
        setup = mount(<TransferList panels={twoPanels} />);
    });

    it("renders without crashing", () => {
        expect(setup.exists()).toBeTruthy();
    });

    it("renders className prop correctly", () => {
        const className = "test-class";
        const wrapper = setup.setProps({ className });

        expect(wrapper.hasClass(className)).toBeTruthy();
    });

    it("does not render redundant panel title elements", () => {
        expect(setup.find(".transferList__title").exists()).toBeFalsy();
    });

    it("moves selected items forward and emits payload", () => {
        const onChange = jest.fn();
        const wrapper = mount(<TransferList panels={twoPanels} onChange={onChange} />);

        const sourceCheckboxes = wrapper.find(".transferList__panel").at(0).find("input[type='checkbox']");
        sourceCheckboxes.at(1).simulate("change", { target: { checked: true } });

        const moveForwardButton = wrapper.find(".transferList__controls button").at(0);
        moveForwardButton.simulate("click");

        expect(onChange).toHaveBeenCalledTimes(1);
        const payload = onChange.mock.calls[0][0];
        expect(payload.fromPanelIndex).toBe(0);
        expect(payload.toPanelIndex).toBe(1);
        expect(payload.direction).toBe("forward");
        expect(payload.movedIds).toContain("source-a");
        expect(payload.panels[0].map((item: { id: string }) => item.id)).toEqual(["source-b"]);
        expect(payload.panels[1].map((item: { id: string }) => item.id)).toEqual(["target-a", "source-a"]);
    });

    it("does not mutate controlled lists without parent update", () => {
        const onChange = jest.fn();
        const controlledPanels = [
            { id: "source", items: sourceItems },
            { id: "target", items: targetItems }
        ];
        const wrapper = mount(<TransferList panels={controlledPanels} onChange={onChange} />);

        const sourceCheckboxes = wrapper.find(".transferList__panel").at(0).find("input[type='checkbox']");
        sourceCheckboxes.at(1).simulate("change", { target: { checked: true } });
        wrapper.find(".transferList__controls button").at(0).simulate("click");
        wrapper.update();

        const leftPanelText = wrapper.find(".transferList__panel").at(0).text();
        expect(leftPanelText).toContain("Source A");
        expect(leftPanelText).toContain("Source B");
        expect(onChange).toHaveBeenCalledTimes(1);
    });

    it("renders three panels with two control columns", () => {
        const wrapper = mount(<TransferList panels={threePanels} />);
        expect(wrapper.find(".transferList__panel")).toHaveLength(3);
        expect(wrapper.find(".transferList__controls")).toHaveLength(2);
        expect(wrapper.find(".transferList").hasClass("transferList_panels3")).toBeTruthy();
    });

    it("throws when panel count is invalid", () => {
        const consoleError = jest.spyOn(console, "error").mockImplementation(() => {});
        expect(() => mount(<TransferList panels={[{ id: "only", defaultItems: [] }]} />)).toThrow(
            /requires between 2 and 4 panels/
        );
        consoleError.mockRestore();
    });

    it("mergeSelectionWithScope selects only scoped leaves", () => {
        const items = [
            {
                id: "portfolio-na",
                title: "Portfolio - North America",
                children: [
                    { id: "na-pricing", title: "Pricing and Contracts" },
                    { id: "na-sales", title: "Sales Enablement" }
                ]
            },
            {
                id: "portfolio-emea",
                title: "Portfolio - EMEA",
                children: [{ id: "emea-distributor", title: "Distributor Onboarding" }]
            }
        ];
        const scope = collectLeafIds(filterTree(items, "and"));

        expect(scope).toEqual(["na-pricing"]);

        const selectedIds = mergeSelectionWithScope(new Set(), scope, true);
        const viewItems = applySelectionToTree(items, selectedIds);

        expect(countCheckedLeavesInScope(viewItems, new Set(scope))).toBe(1);
        expect(countCheckedItems(viewItems)).toBe(1);
    });

    it("select all during search selects only filtered items in a panel", () => {
        const portfolioPanels: ITransferListProps["panels"] = [
            {
                id: "available",
                defaultItems: [
                    {
                        id: "portfolio-na",
                        title: "Portfolio - North America",
                        children: [
                            { id: "na-pricing", title: "Pricing and Contracts" },
                            { id: "na-sales", title: "Sales Enablement" }
                        ]
                    },
                    {
                        id: "portfolio-emea",
                        title: "Portfolio - EMEA",
                        children: [{ id: "emea-distributor", title: "Distributor Onboarding" }]
                    }
                ]
            },
            { id: "selected", defaultItems: [] }
        ];

        const wrapper = mount(<TransferList panels={portfolioPanels} />);
        const sourcePanel = wrapper.find(".transferList__panel").at(0);

        sourcePanel.find(".actionableList__search input").simulate("change", { target: { value: "and" } });
        wrapper.update();

        sourcePanel
            .find(".actionableList__bulkSelection")
            .find(Checkbox)
            .at(0)
            .find("input")
            .simulate("change", { target: { checked: true } });
        wrapper.update();

        expect(sourcePanel.find(".actionableList__bulkSelectedCount").at(0).text()).toBe("1");
        expect(wrapper.find(".transferList__controls button").at(0).prop("disabled")).toBe(false);

        sourcePanel.find(".actionableList__search input").simulate("change", { target: { value: "" } });
        wrapper.update();

        expect(sourcePanel.find(".actionableList__bulkSelectedCount").at(0).text()).toBe("1");
        const selectAllCheckbox = sourcePanel.find(".actionableList__bulkSelection").find(Checkbox).at(0);
        expect(selectAllCheckbox.prop("checked")).toBe(false);
    });

    it("should keep the parent of a moved child and merge later moves under it", () => {
        const first = moveBetweenPanels(nestedItems, [], new Set(["na-pricing"]));

        expect(first.sourceItems).toMatchObject([
            { id: "portfolio-na", children: [{ id: "na-sales" }] },
            { id: "latam" }
        ]);
        expect(first.targetItems).toMatchObject([{ id: "portfolio-na", children: [{ id: "na-pricing" }] }]);

        const second = moveBetweenPanels(first.sourceItems, first.targetItems, new Set(["na-sales"]));

        expect(second.sourceItems).toMatchObject([{ id: "latam" }]);
        expect(second.targetItems).toMatchObject([
            { id: "portfolio-na", children: [{ id: "na-pricing" }, { id: "na-sales" }] }
        ]);
        expect(second.movedIds).toEqual(["na-sales", "portfolio-na"]);
    });

    it("should keep the parent of a dragged child", () => {
        const target = [{ id: "apac", title: "APAC Growth Initiative" }];
        const first = moveItemByDrag(nestedItems, target, "na-pricing", "apac", "top");

        expect(first.targetItems).toMatchObject([
            { id: "portfolio-na", children: [{ id: "na-pricing" }] },
            { id: "apac" }
        ]);

        const second = moveItemByDrag(first.sourceItems, first.targetItems, "na-sales", "apac", "bottom");

        expect(second.targetItems).toMatchObject([
            { id: "portfolio-na", children: [{ id: "na-pricing" }, { id: "na-sales" }] },
            { id: "apac" }
        ]);
    });

    it("should merge a dragged group into its copy in the target", () => {
        const first = moveBetweenPanels(nestedItems, [], new Set(["na-pricing"]));
        const second = moveItemByDrag(first.sourceItems, first.targetItems, "portfolio-na", "portfolio-na");

        expect(second.sourceItems).toMatchObject([{ id: "latam" }]);
        expect(second.targetItems).toMatchObject([
            { id: "portfolio-na", children: [{ id: "na-pricing" }, { id: "na-sales" }] }
        ]);
    });

    it("should move only the checked children after a parent was checked and a child unchecked", () => {
        const onChange = jest.fn();
        const wrapper = mount(
            <TransferList
                panels={[
                    { id: "source", defaultItems: nestedItems },
                    { id: "target", defaultItems: [] }
                ]}
                onChange={onChange}
            />
        );
        const getSourceCheckboxes = () =>
            wrapper.find(".transferList__panel").at(0).find(".actionableListItem input[type='checkbox']");

        wrapper.find(".transferList__panel").at(0).find("button.actionableListItem__toggle").at(0).simulate("click");
        getSourceCheckboxes()
            .at(0)
            .simulate("change", { target: { checked: true } });
        getSourceCheckboxes()
            .at(1)
            .simulate("change", { target: { checked: false } });
        wrapper.find(".transferList__controls button").at(0).simulate("click");

        const payload = onChange.mock.calls[0][0];
        expect(payload.movedIds).toEqual(["na-sales"]);
        expect(payload.panels[0]).toMatchObject([
            { id: "portfolio-na", children: [{ id: "na-pricing" }] },
            { id: "latam" }
        ]);
        expect(payload.panels[1]).toMatchObject([{ id: "portfolio-na", children: [{ id: "na-sales" }] }]);
    });

    it.each([0, 1])("should disable the move buttons while panel %i is loading", (loadingIndex) => {
        const getPanels = (loading: boolean) =>
            twoPanels.map((panel, index) => ({ ...panel, loading: loading && index === loadingIndex }));
        const wrapper = mount(<TransferList panels={getPanels(false)} />);
        const getDisabledStates = () =>
            wrapper.find(".transferList__controls button").map((button) => button.prop("disabled"));

        [0, 1].forEach((index) => {
            wrapper
                .find(".transferList__panel")
                .at(index)
                .find(".actionableListItem input[type='checkbox']")
                .at(0)
                .simulate("change", { target: { checked: true } });
        });
        expect(getDisabledStates()).toEqual([false, false]);

        wrapper.setProps({ panels: getPanels(true) });
        expect(getDisabledStates()).toEqual([true, true]);

        wrapper.setProps({ panels: getPanels(false) });
        expect(getDisabledStates()).toEqual([false, false]);
    });

    it("should keep the items of controlled panels while another panel has no items yet", () => {
        const getPanels = (items?: typeof targetItems) => [
            { id: "source", items: sourceItems },
            { id: "target", items, loading: !items }
        ];
        const wrapper = mount(<TransferList panels={getPanels()} />);
        const getItemsCount = (panelIndex: number) =>
            wrapper.find(".transferList__panel").at(panelIndex).find("div.actionableListItem").length;

        expect(getItemsCount(0)).toBe(sourceItems.length);
        expect(wrapper.find(".transferList__panel").at(1).find(".actionableList__state_loading").exists()).toBe(true);

        wrapper.setProps({ panels: getPanels(targetItems) });
        expect(getItemsCount(0)).toBe(sourceItems.length);
        expect(getItemsCount(1)).toBe(targetItems.length);
    });

    it("should keep a moved child when its group in the target has no children field", () => {
        const target = [{ id: "portfolio-na", title: "Portfolio - North America" }];

        [
            moveBetweenPanels(nestedItems, target, new Set(["na-pricing"])),
            moveItemByDrag(nestedItems, target, "na-pricing", "portfolio-na")
        ].forEach((result) => {
            expect(result.sourceItems).toMatchObject([
                { id: "portfolio-na", children: [{ id: "na-sales" }] },
                { id: "latam" }
            ]);
            expect(result.targetItems).toMatchObject([{ id: "portfolio-na", children: [{ id: "na-pricing" }] }]);
            expect(result.movedIds).toEqual(["na-pricing"]);
        });
    });

    describe("when moved items already exist in the target", () => {
        const [group, latam] = nestedItems;
        const pricing = { id: "na-pricing", title: "Pricing and Contracts" };
        const allChildIds = new Set(["na-pricing", "na-sales"]);

        const moveByButton = (target: typeof nestedItems) => moveBetweenPanels(nestedItems, target, allChildIds);
        const moveByDrag = (target: typeof nestedItems) =>
            moveItemByDrag(nestedItems, target, "portfolio-na", target[0].id);

        it.each([
            ["button", moveByButton],
            ["drag", moveByDrag]
        ])("should move only the missing children of a group by %s", (_, move) => {
            const { sourceItems: source, targetItems: target } = move([{ ...group, children: [pricing] }]);

            expect(source).toEqual([latam]);
            expect(target).toMatchObject([
                { id: "portfolio-na", children: [{ id: "na-pricing" }, { id: "na-sales" }] }
            ]);
        });

        it.each([
            ["button", moveByButton],
            ["drag", moveByDrag]
        ])("should not duplicate an item placed at another level by %s", (_, move) => {
            const { sourceItems: source, targetItems: target } = move([
                { id: "archive", title: "Archive", children: [pricing] }
            ]);

            expect(source).toEqual([latam]);
            expect(target).toMatchObject([
                { id: "archive", children: [{ id: "na-pricing" }] },
                { id: "portfolio-na", children: [{ id: "na-sales" }] }
            ]);
        });

        it.each([
            ["button", moveByButton],
            ["drag", moveByDrag]
        ])("should only remove them from the source when nothing is missing by %s", (_, move) => {
            const target = [group];
            const result = move(target);

            expect(result.sourceItems).toEqual([latam]);
            expect(result.targetItems).toEqual(target);
        });
    });

    it("should clear the group selection after all its children are unchecked", () => {
        const wrapper = mount(
            <TransferList
                panels={[
                    { id: "source", defaultItems: nestedItems },
                    { id: "target", defaultItems: [] }
                ]}
            />
        );
        const getSourcePanel = () => wrapper.find(".transferList__panel").at(0);
        const toggleRow = (rowIndex: number, checked: boolean) =>
            getSourcePanel()
                .find(".actionableListItem input[type='checkbox']")
                .at(rowIndex)
                .simulate("change", { target: { checked } });
        const isForwardDisabled = () => wrapper.find(".transferList__controls button").at(0).prop("disabled");

        getSourcePanel().find("button.actionableListItem__toggle").at(0).simulate("click");
        toggleRow(0, true);
        expect(isForwardDisabled()).toBe(false);

        toggleRow(1, false);
        expect(isForwardDisabled()).toBe(false);

        toggleRow(2, false);
        const groupCheckbox = getSourcePanel().find("div.actionableListItem").at(0).find(Checkbox).at(0);
        expect(groupCheckbox.prop("checked")).toBe(false);
        expect(groupCheckbox.prop("indeterminate")).toBe(false);
        expect(isForwardDisabled()).toBe(true);
    });
});
