import React from "react";
import { mount, ReactWrapper } from "enzyme";
import { act } from "react-dom/test-utils";

import { Globe, RecycleBin } from "@geneui/icons";

// Components
import Badge from "@components/atoms/Badge";
import Info from "@components/atoms/Info";
import Loader from "@components/atoms/Loader";
import Empty from "@components/molecules/Empty";
import GeneUIProvider from "@components/providers/GeneUIProvider";

import { DEFAULT_DEBOUNCE_TIME } from "./constants";
import AdvancedSearch, { IAdvancedSearchFilter, IAdvancedSearchItem, IAdvancedSearchProps } from "./index";

const actionClick = jest.fn();

const items: IAdvancedSearchItem[] = [
    {
        id: 1,
        Icon: Globe,
        idText: "1201",
        title: "Welcome bonus",
        helperText: "Liam Anderson",
        dateText: "Updated: 01/04/2023",
        actions: [{ id: "delete", Icon: RecycleBin, "aria-label": "Delete", onClick: actionClick }]
    },
    { id: 2, title: "Weekly retention" },
    { id: 3, title: "High rollers", disabled: true }
];

const recentItems: IAdvancedSearchItem[] = [{ id: 10, title: "Recently opened report" }];

const filters: IAdvancedSearchFilter[] = [
    {
        id: "type",
        title: "Filter by type",
        options: [
            { id: 1, label: "Segment", value: "segment" },
            { id: 2, label: "Template", value: "template" }
        ]
    },
    { id: "owner", title: "Filter by user", options: [{ id: 1, label: "Liam Anderson", value: "liam" }] }
];

const mountComponent = (props: IAdvancedSearchProps = {}) => {
    const wrapper = mount(<AdvancedSearch {...props} />, { wrappingComponent: GeneUIProvider });
    wrapper.update();

    return wrapper;
};

const setOpenProps = (wrapper: ReactWrapper<IAdvancedSearchProps>, props: IAdvancedSearchProps = {}) => {
    wrapper.setProps({ open: true, ...props });
    wrapper.update();
};

const getTrigger = (wrapper: ReactWrapper) => wrapper.find("div.textField__wrapper").first();
const getSearchInput = (wrapper: ReactWrapper) => wrapper.find(".advancedSearch__field input");
const getOptions = (wrapper: ReactWrapper) => wrapper.find(".advancedSearchFilter__option input");

describe("AdvancedSearch ", () => {
    let setup: ReactWrapper<IAdvancedSearchProps>;

    beforeEach(() => {
        setup = mountComponent();
    });

    afterEach(() => {
        if (setup.exists()) setup.unmount();
        jest.clearAllMocks();
        jest.useRealTimers();
    });

    it("renders without crashing", () => {
        expect(setup.exists()).toBeTruthy();
    });

    it("renders className prop correctly", () => {
        const className = "test-class";
        const wrapper = setup.setProps({ className });

        expect(wrapper.find(".advancedSearch").hasClass(className)).toBeTruthy();
    });

    it("renders placeholder prop correctly", () => {
        const placeholder = "Search";
        const wrapper = setup.setProps({ placeholder });

        expect(wrapper.find("input").prop("placeholder")).toBe(placeholder);
    });

    it.each<[IAdvancedSearchProps["size"], string]>([
        ["xLarge", "large"],
        ["medium", "medium"]
    ])("renders the closed and the opened search fields of %p size as %p", (size, fieldSize) => {
        setOpenProps(setup, { size });

        expect(getTrigger(setup).hasClass(`textField__wrapper_size_${fieldSize}`)).toBeTruthy();
        expect(
            setup.find(".advancedSearch__field div.textField__wrapper").hasClass(`textField__wrapper_size_${fieldSize}`)
        ).toBeTruthy();
    });

    it("opens the panel on trigger click", () => {
        const onOpenChange = jest.fn();
        setup.setProps({ onOpenChange });

        expect(setup.find(".advancedSearch__panel").exists()).toBeFalsy();

        getTrigger(setup).simulate("click");

        expect(setup.find(".advancedSearch__panel").exists()).toBeTruthy();
        expect(onOpenChange).toHaveBeenCalledWith(true);
    });

    it.each(["Enter", " ", "ArrowDown"])("opens the panel on trigger %p key", (key) => {
        getTrigger(setup).simulate("keydown", { key });

        expect(setup.find(".advancedSearch__panel").exists()).toBeTruthy();
    });

    it("does not open the panel when disabled", () => {
        const onOpenChange = jest.fn();
        setup.setProps({ disabled: true, onOpenChange });

        getTrigger(setup).simulate("click");

        expect(setup.find(".advancedSearch__panel").exists()).toBeFalsy();
        expect(onOpenChange).not.toHaveBeenCalled();
    });

    it("renders open prop correctly", () => {
        const onOpenChange = jest.fn();
        setOpenProps(setup, { onOpenChange });

        expect(setup.find(".advancedSearch__panel").exists()).toBeTruthy();

        getTrigger(setup).simulate("click");

        expect(onOpenChange).toHaveBeenCalledWith(false);
        expect(setup.find(".advancedSearch__panel").exists()).toBeTruthy();
    });

    it.each<IAdvancedSearchProps["size"]>(["xLarge", "medium"])("should have %p size", (size) => {
        setOpenProps(setup, { size });

        expect(setup.find(".advancedSearch__panel").hasClass(`advancedSearch__panel_size_${size}`)).toBeTruthy();
    });

    it("renders recentItems and recentTitle while the search field is empty", () => {
        setOpenProps(setup, { recentItems, recentTitle: "Recently Viewed", items, resultTitle: "Results" });

        expect(setup.find(".advancedSearch__sectionTitle").text()).toBe("Recently Viewed");
        expect(setup.find(".advancedSearchItem")).toHaveLength(recentItems.length);
        expect(setup.find(".advancedSearchItem__title").text()).toBe(recentItems[0].title);
    });

    it("renders items, resultTitle and totalCount when the search field has text", () => {
        setup.unmount();
        setup = mountComponent({
            open: true,
            defaultValue: "bonus",
            recentItems,
            items,
            resultTitle: "Results",
            totalCount: 12
        });

        expect(setup.find(".advancedSearch__sectionTitle").text()).toBe("Results12");
        expect(setup.find(".advancedSearch__count").text()).toBe("12");
        expect(setup.find(".advancedSearchItem")).toHaveLength(items.length);
    });

    it("renders item content correctly", () => {
        setOpenProps(setup, { recentItems: items });
        const item = setup.find(".advancedSearchItem").at(0);

        expect(item.find(".advancedSearchItem__icon").exists()).toBeTruthy();
        expect(item.find(".advancedSearchItem__idText").text()).toBe("1201");
        expect(item.find(".advancedSearchItem__title").text()).toBe("Welcome bonus");
        expect(item.find(".advancedSearchItem__helperText").text()).toBe("Liam Anderson");
        expect(item.find(".advancedSearchItem__dateText").text()).toBe("Updated: 01/04/2023");
        expect(item.find(".advancedSearchItem__separator").exists()).toBeTruthy();
    });

    it("calls onItemClick with the clicked item", () => {
        const onItemClick = jest.fn();
        setOpenProps(setup, { recentItems: items, onItemClick });

        setup.find("button.advancedSearchItem__content").at(1).simulate("click");

        expect(onItemClick).toHaveBeenCalledWith(items[1]);
    });

    it("renders non-interactive items without onItemClick", () => {
        setOpenProps(setup, { recentItems: items });

        expect(setup.find("button.advancedSearchItem__content").exists()).toBeFalsy();
        expect(setup.find(".advancedSearchItem_interactive").exists()).toBeFalsy();
    });

    it("disables a disabled item", () => {
        setOpenProps(setup, { recentItems: items, onItemClick: jest.fn() });
        const item = setup.find(".advancedSearchItem").at(2);

        expect(item.hasClass("advancedSearchItem_disabled")).toBeTruthy();
        expect(item.find("button.advancedSearchItem__content").prop("disabled")).toBeTruthy();
    });

    it("calls the item action onClick with its item", () => {
        setOpenProps(setup, { recentItems: items });
        const action = setup.find(".advancedSearchItem__actions button").at(0);

        expect(action.prop("aria-label")).toBe("Delete");

        action.simulate("click");

        expect(actionClick).toHaveBeenCalledWith(items[0], expect.anything());
    });

    it("renders loading and loadingText props correctly", () => {
        setOpenProps(setup, { recentItems, loading: true, loadingText: "Loading info" });

        expect(setup.find(Loader).prop("text")).toBe("Loading info");
        expect(setup.find(".advancedSearchItem").exists()).toBeFalsy();
    });

    it("renders emptyText prop when there are no items", () => {
        setOpenProps(setup, { emptyText: "No data" });

        expect(setup.find(Empty).prop("title")).toBe("No data");
    });

    it.each<IAdvancedSearchProps>([{ loading: true }, { items: [] }])(
        "does not render resultTitle and totalCount with %p",
        (props) => {
            setup.unmount();
            setup = mountComponent({
                open: true,
                defaultValue: "bonus",
                items,
                resultTitle: "Results",
                totalCount: 12,
                ...props
            });

            expect(setup.find(".advancedSearch__section").exists()).toBeFalsy();
        }
    );

    it("renders hasMore and showMoreText props correctly", () => {
        const onShowMore = jest.fn();
        setOpenProps(setup, { recentItems, showMoreText: "Show More", onShowMore });

        expect(setup.find(".advancedSearch__footer").exists()).toBeFalsy();

        setup.setProps({ hasMore: true });
        const showMore = setup.find(".advancedSearch__footer button");

        expect(showMore.text()).toBe("Show More");

        showMore.simulate("click");

        expect(onShowMore).toHaveBeenCalledTimes(1);
    });

    it("calls onChange on every change and onSearch after debounceTime", () => {
        jest.useFakeTimers();
        const onChange = jest.fn();
        const onSearch = jest.fn();
        setOpenProps(setup, { onChange, onSearch });

        getSearchInput(setup).simulate("change", { target: { value: "bonus" } });

        expect(onChange).toHaveBeenCalledWith("bonus");
        expect(onSearch).not.toHaveBeenCalled();
        expect(getSearchInput(setup).prop("value")).toBe("bonus");

        act(() => {
            jest.advanceTimersByTime(DEFAULT_DEBOUNCE_TIME);
        });

        expect(onSearch).toHaveBeenCalledWith("bonus");
    });

    it("switches to the results once the search text is searched", () => {
        jest.useFakeTimers();
        setOpenProps(setup, { recentItems, items, debounceTime: 100 });

        getSearchInput(setup).simulate("change", { target: { value: "bonus" } });

        expect(setup.find(".advancedSearchItem")).toHaveLength(recentItems.length);

        act(() => {
            jest.advanceTimersByTime(100);
        });
        setup.update();

        expect(setup.find(".advancedSearchItem")).toHaveLength(items.length);
    });

    it("keeps value prop controlled", () => {
        const onChange = jest.fn();
        setOpenProps(setup, { value: "bonus", onChange });

        getSearchInput(setup).simulate("change", { target: { value: "bonuses" } });

        expect(onChange).toHaveBeenCalledWith("bonuses");
        expect(getSearchInput(setup).prop("value")).toBe("bonus");
    });

    it("switches to the results when value prop is set from outside", () => {
        setOpenProps(setup, { value: "", recentItems, items });

        expect(setup.find(".advancedSearchItem")).toHaveLength(recentItems.length);

        setup.setProps({ value: "bonus" });
        setup.update();

        expect(setup.find(".advancedSearchItem")).toHaveLength(items.length);
    });

    it("keeps the recent items until debounceTime when value prop follows the typed text", () => {
        jest.useFakeTimers();
        setOpenProps(setup, { value: "", recentItems, items });

        getSearchInput(setup).simulate("change", { target: { value: "bonus" } });
        setup.setProps({ value: "bonus" });
        setup.update();

        expect(setup.find(".advancedSearchItem")).toHaveLength(recentItems.length);

        act(() => {
            jest.advanceTimersByTime(DEFAULT_DEBOUNCE_TIME);
        });
        setup.update();

        expect(setup.find(".advancedSearchItem")).toHaveLength(items.length);
    });

    it("drops the pending search when value prop is replaced from outside", () => {
        jest.useFakeTimers();
        const onSearch = jest.fn();
        setOpenProps(setup, { value: "", onSearch });

        getSearchInput(setup).simulate("change", { target: { value: "bonus" } });
        setup.setProps({ value: "bonus" });
        setup.setProps({ value: "" });

        act(() => {
            jest.advanceTimersByTime(DEFAULT_DEBOUNCE_TIME);
        });

        expect(onSearch).not.toHaveBeenCalled();
    });

    it("focuses the search field without scrolling the page when the panel opens", () => {
        const focus = jest.spyOn(HTMLElement.prototype, "focus");

        getTrigger(setup).simulate("click");

        expect(focus).toHaveBeenLastCalledWith({ preventScroll: true });
        expect(focus.mock.instances[focus.mock.instances.length - 1]).toBe(getSearchInput(setup).getDOMNode());

        focus.mockRestore();
    });

    it("calls onSearch right away when the search text is cleared", () => {
        jest.useFakeTimers();
        const onSearch = jest.fn();
        setup.unmount();
        setup = mountComponent({ open: true, defaultValue: "bonus", recentItems, items, onSearch });

        setup.find(".advancedSearch__field .textField__actions button").simulate("click");

        expect(onSearch).toHaveBeenCalledTimes(1);
        expect(onSearch).toHaveBeenCalledWith("");
        expect(setup.find(".advancedSearchItem")).toHaveLength(recentItems.length);

        act(() => {
            jest.advanceTimersByTime(DEFAULT_DEBOUNCE_TIME);
        });

        expect(onSearch).toHaveBeenCalledTimes(1);
    });

    it("calls the latest onSearch after debounceTime", () => {
        jest.useFakeTimers();
        const staleOnSearch = jest.fn();
        const onSearch = jest.fn();
        setOpenProps(setup, { onSearch: staleOnSearch });

        getSearchInput(setup).simulate("change", { target: { value: "bonus" } });
        setup.setProps({ onSearch });

        act(() => {
            jest.advanceTimersByTime(DEFAULT_DEBOUNCE_TIME);
        });

        expect(staleOnSearch).not.toHaveBeenCalled();
        expect(onSearch).toHaveBeenCalledWith("bonus");
    });

    it("closes the panel when it gets disabled and keeps it closed when enabled again", () => {
        const onOpenChange = jest.fn();
        setup.setProps({ recentItems, onOpenChange });
        getTrigger(setup).simulate("click");

        setup.setProps({ disabled: true });
        setup.update();

        expect(setup.find(".advancedSearch__panel").exists()).toBeFalsy();
        expect(onOpenChange).toHaveBeenLastCalledWith(false);

        setup.setProps({ disabled: false });
        setup.update();

        expect(setup.find(".advancedSearch__panel").exists()).toBeFalsy();
    });

    it("opens the panel with the character typed on the trigger", () => {
        const onChange = jest.fn();
        setup.setProps({ onChange });

        getTrigger(setup).simulate("keydown", { key: "b" });

        expect(onChange).toHaveBeenCalledWith("b");
        expect(getSearchInput(setup).prop("value")).toBe("b");
    });

    it.each(["b", "Enter"])("ignores the trigger %p key when disabled", (key) => {
        const onChange = jest.fn();
        setup.setProps({ disabled: true, onChange });

        getTrigger(setup).simulate("keydown", { key });

        expect(onChange).not.toHaveBeenCalled();
        expect(setup.find(".advancedSearch__panel").exists()).toBeFalsy();
    });

    it("renders aria-label prop correctly", () => {
        const wrapper = setup.setProps({ "aria-label": "Search" });

        expect(getTrigger(wrapper).prop("aria-label")).toBe("Search");
    });

    it("focuses the trigger when the panel is closed with Escape", () => {
        const onOpenChange = jest.fn();
        setup.setProps({ onOpenChange });
        getTrigger(setup).simulate("click");
        const focus = jest.spyOn(HTMLElement.prototype, "focus");

        act(() => {
            document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        });
        setup.update();

        expect(onOpenChange).toHaveBeenLastCalledWith(false);
        expect(focus.mock.instances[focus.mock.instances.length - 1]).toBe(getTrigger(setup).getDOMNode());

        focus.mockRestore();
    });

    it("does not render filters while the search field is empty", () => {
        setOpenProps(setup, { recentItems, filters });

        expect(setup.find(".advancedSearchFilter").exists()).toBeFalsy();
    });

    describe("filters", () => {
        const mountWithFilters = (props: IAdvancedSearchProps = {}) => {
            setup.unmount();
            setup = mountComponent({ open: true, defaultValue: "bonus", items, filters, ...props });
        };

        it("renders filters next to the results in xLarge size", () => {
            mountWithFilters();

            expect(setup.find(".advancedSearch__filters_side").exists()).toBeTruthy();
            expect(setup.find(".advancedSearchFilter")).toHaveLength(filters.length);
            expect(setup.find(".advancedSearchFilter__title").at(0).text()).toBe("Filter by type");
            expect(setup.find(".advancedSearch__section button").exists()).toBeFalsy();
        });

        it("calls onFilterChange on every selection in xLarge size", () => {
            const onFilterChange = jest.fn();
            mountWithFilters({ onFilterChange });

            getOptions(setup).at(0).simulate("change");

            expect(onFilterChange).toHaveBeenLastCalledWith({ type: ["segment"] });

            getOptions(setup).at(2).simulate("change");

            expect(onFilterChange).toHaveBeenLastCalledWith({ type: ["segment"], owner: ["liam"] });

            getOptions(setup).at(0).simulate("change");

            expect(onFilterChange).toHaveBeenLastCalledWith({ type: [], owner: ["liam"] });
        });

        it("renders filterValues prop correctly", () => {
            mountWithFilters({ filterValues: { type: ["template"] } });

            expect(getOptions(setup).at(0).prop("checked")).toBeFalsy();
            expect(getOptions(setup).at(1).prop("checked")).toBeTruthy();
        });

        it("opens the filters view with the filter button in medium size", () => {
            mountWithFilters({ size: "medium", filterText: "Filter" });

            expect(setup.find(".advancedSearchFilter").exists()).toBeFalsy();

            const filterButton = setup.find(".advancedSearch__section button");

            expect(filterButton.text()).toBe("Filter");

            filterButton.simulate("click");

            expect(setup.find(".advancedSearch__filtersTitle").text()).toBe("Filter");
            expect(setup.find(".advancedSearchFilter")).toHaveLength(filters.length);
            expect(setup.find(".advancedSearch__field").exists()).toBeFalsy();
        });

        it("keeps the filter button without resultTitle when there are no items in medium size", () => {
            mountWithFilters({ size: "medium", items: [], resultTitle: "Results", totalCount: 0 });

            expect(setup.find(".advancedSearch__section button").exists()).toBeTruthy();
            expect(setup.find(".advancedSearch__sectionText").exists()).toBeFalsy();
            expect(setup.find(".advancedSearch__count").exists()).toBeFalsy();
        });

        it("focuses the back button with backAriaLabel when the filters view opens", () => {
            mountWithFilters({ size: "medium", backAriaLabel: "Back to results" });
            const focus = jest.spyOn(HTMLElement.prototype, "focus");

            setup.find(".advancedSearch__section button").simulate("click");
            const backButton = setup.find(".advancedSearch__header button").at(0);

            expect(backButton.prop("aria-label")).toBe("Back to results");
            expect(focus.mock.instances[focus.mock.instances.length - 1]).toBe(backButton.getDOMNode());

            focus.mockRestore();
        });

        it("focuses the search field again when the filters view is left", () => {
            mountWithFilters({ size: "medium" });
            setup.find(".advancedSearch__section button").simulate("click");
            const focus = jest.spyOn(HTMLElement.prototype, "focus");

            setup.find(".advancedSearch__header button").at(0).simulate("click");

            expect(focus.mock.instances[focus.mock.instances.length - 1]).toBe(getSearchInput(setup).getDOMNode());

            focus.mockRestore();
        });

        it("calls onFilterChange only when the selection is applied in medium size", () => {
            const onFilterChange = jest.fn();
            mountWithFilters({ size: "medium", applyText: "Apply", onFilterChange });

            setup.find(".advancedSearch__section button").simulate("click");
            getOptions(setup).at(1).simulate("change");

            expect(onFilterChange).not.toHaveBeenCalled();

            const applyButton = setup.find(".advancedSearch__header button").at(1);

            expect(applyButton.text()).toBe("Apply");

            applyButton.simulate("click");

            expect(onFilterChange).toHaveBeenCalledWith({ type: ["template"] });
            expect(setup.find(".advancedSearch__field").exists()).toBeTruthy();
        });

        it("discards the selection when the filters view is left without applying", () => {
            const onFilterChange = jest.fn();
            mountWithFilters({ size: "medium", onFilterChange });

            setup.find(".advancedSearch__section button").simulate("click");
            getOptions(setup).at(1).simulate("change");
            setup.find(".advancedSearch__header button").at(0).simulate("click");

            expect(onFilterChange).not.toHaveBeenCalled();

            setup.find(".advancedSearch__section button").simulate("click");

            expect(getOptions(setup).at(1).prop("checked")).toBeFalsy();
        });

        it("marks the filter button when filters are applied", () => {
            mountWithFilters({ size: "medium" });

            expect(setup.find(".advancedSearch__section").find(Badge).exists()).toBeFalsy();

            mountWithFilters({ size: "medium", defaultFilterValues: { type: ["segment"] } });

            expect(setup.find(".advancedSearch__section").find(Badge).exists()).toBeTruthy();
        });

        it("does not mark the filter button for values that match no filter option", () => {
            mountWithFilters({ size: "medium", defaultFilterValues: { unknown: ["segment"], type: ["unknown"] } });

            expect(setup.find(".advancedSearch__section").find(Badge).exists()).toBeFalsy();
        });

        it("leaves the filters view and discards the unapplied selection when the layout changes", () => {
            const onFilterChange = jest.fn();
            mountWithFilters({ size: "medium", onFilterChange });

            setup.find(".advancedSearch__section button").simulate("click");
            getOptions(setup).at(1).simulate("change");
            setup.setProps({ size: "xLarge" });
            setup.update();

            expect(setup.find(".advancedSearch__filters_side").exists()).toBeTruthy();
            expect(getOptions(setup).at(1).prop("checked")).toBeFalsy();

            setup.setProps({ size: "medium" });
            setup.update();

            expect(setup.find(".advancedSearch__filtersTitle").exists()).toBeFalsy();
            expect(setup.find(".advancedSearch__field").exists()).toBeTruthy();

            setup.find(".advancedSearch__section button").simulate("click");

            expect(getOptions(setup).at(1).prop("checked")).toBeFalsy();
            expect(onFilterChange).not.toHaveBeenCalled();
        });

        it("renders filter option content correctly", () => {
            mountWithFilters({
                filters: [
                    {
                        id: "type",
                        options: [
                            { id: 1, label: "Segment", value: "segment", Icon: Globe, infoText: "Info text" },
                            { id: 2, label: "Template", value: "template", disabled: true }
                        ]
                    }
                ]
            });
            const options = setup.find("div.advancedSearchFilter__option");

            expect(options.at(0).find(".advancedSearchFilter__optionLabel").text()).toBe("Segment");
            expect(options.at(0).find(".advancedSearchFilter__optionIcon").exists()).toBeTruthy();
            expect(options.at(0).find(Info).prop("infoText")).toBe("Info text");
            expect(options.at(1).hasClass("advancedSearchFilter__option_disabled")).toBeTruthy();
            expect(getOptions(setup).at(1).prop("disabled")).toBeTruthy();
        });

        it("renders filter loading, hasMore and onShowMore correctly", () => {
            const onShowMore = jest.fn();
            mountWithFilters({
                showMoreText: "Show More",
                filters: [
                    { ...filters[0], hasMore: true, onShowMore },
                    { ...filters[1], loading: true }
                ]
            });

            const showMore = setup.find(".advancedSearchFilter").at(0).find(".advancedSearchFilter__footer button");

            expect(showMore.text()).toBe("Show More");

            showMore.simulate("click");

            expect(onShowMore).toHaveBeenCalledTimes(1);
            expect(setup.find(".advancedSearchFilter").at(1).find(Loader).exists()).toBeTruthy();
            expect(
                setup.find(".advancedSearchFilter").at(1).find(".advancedSearchFilter__option").exists()
            ).toBeFalsy();
        });
    });
});
