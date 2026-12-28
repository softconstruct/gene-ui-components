import React from "react";
import { mount, ReactWrapper } from "enzyme";
import { act } from "react-dom/test-utils";

import { ChevronLeft, ChevronRight, Globe, RecycleBin } from "@geneui/icons";

// Components
import Badge from "@components/atoms/Badge";
import Info from "@components/atoms/Info";
import Loader from "@components/atoms/Loader";
import { Popover } from "@components/atoms/Popover";
import Empty from "@components/molecules/Empty";
import Tooltip from "@components/molecules/Tooltip";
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
        actions: [
            { id: "delete", Icon: RecycleBin, "aria-label": "Delete", onClick: actionClick },
            { id: "preview", Icon: Globe, tooltipText: "Preview", disabled: true, onClick: actionClick }
        ]
    },
    { id: 2, title: "Weekly retention" },
    {
        id: 3,
        title: "High rollers",
        disabled: true,
        actions: [{ id: "delete", Icon: RecycleBin, "aria-label": "Delete", onClick: actionClick }]
    }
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

const initialInnerWidth = window.innerWidth;
const MOBILE_WIDTH = 500;

/**
 * Resizes the window, which the provider reads the breakpoint from: a phone below 768 pixels.
 */
const setWindowWidth = (value: number) => {
    Object.defineProperty(window, "innerWidth", { writable: true, configurable: true, value });
    window.dispatchEvent(new Event("resize"));
};

const mountComponent = (props: IAdvancedSearchProps = {}, attachTo: HTMLElement | null = null) => {
    const wrapper = mount(<AdvancedSearch {...props} />, { wrappingComponent: GeneUIProvider, attachTo });
    wrapper.update();

    return wrapper;
};

const setOpenProps = (wrapper: ReactWrapper<IAdvancedSearchProps>, props: IAdvancedSearchProps = {}) => {
    wrapper.setProps({ open: true, ...props });
    wrapper.update();
};

const pressOutside = () => {
    act(() => {
        document.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    });
};

const getTrigger = (wrapper: ReactWrapper) => wrapper.find("div.textField__wrapper").first();
const getPanel = (wrapper: ReactWrapper) => wrapper.find(".advancedSearch__panel");
const getSearchInput = (wrapper: ReactWrapper) => wrapper.find(".advancedSearch__field input");
const getFilterButton = (wrapper: ReactWrapper) => wrapper.find(".advancedSearch__section button");
const getHeaderButtons = (wrapper: ReactWrapper) => wrapper.find(".advancedSearch__header button");
const getOptions = (wrapper: ReactWrapper) => wrapper.find(".advancedSearchFilter__option input");
const getListScroller = (wrapper: ReactWrapper) =>
    wrapper.find(".advancedSearch__results div.scrollbar__scroller").getDOMNode();

describe("AdvancedSearch ", () => {
    let setup: ReactWrapper<IAdvancedSearchProps>;
    let container: HTMLDivElement | null = null;

    /**
     * Mounts into the document: focus moves only between connected elements.
     */
    const mountAttached = (props: IAdvancedSearchProps = {}) => {
        setup.unmount();
        container = document.createElement("div");
        document.body.appendChild(container);
        setup = mountComponent(props, container);
    };

    beforeEach(() => {
        setup = mountComponent();
    });

    afterEach(() => {
        if (setup.exists()) setup.unmount();
        container?.remove();
        container = null;
        document.dir = "";
        jest.clearAllMocks();
        jest.restoreAllMocks();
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

        expect(getPanel(setup).exists()).toBeFalsy();

        getTrigger(setup).simulate("click");

        expect(getPanel(setup).exists()).toBeTruthy();
        expect(onOpenChange).toHaveBeenCalledWith(true);
    });

    it.each(["Enter", " ", "ArrowDown"])("opens the panel on trigger %p key", (key) => {
        getTrigger(setup).simulate("keydown", { key });

        expect(getPanel(setup).exists()).toBeTruthy();
    });

    it("does not open the panel when disabled", () => {
        const onOpenChange = jest.fn();
        setup.setProps({ disabled: true, onOpenChange });

        getTrigger(setup).simulate("click");

        expect(getPanel(setup).exists()).toBeFalsy();
        expect(onOpenChange).not.toHaveBeenCalled();
    });

    it("renders open prop correctly", () => {
        const onOpenChange = jest.fn();
        setOpenProps(setup, { onOpenChange });

        expect(getPanel(setup).exists()).toBeTruthy();

        getTrigger(setup).simulate("click");

        expect(onOpenChange).toHaveBeenCalledWith(false);
        expect(getPanel(setup).exists()).toBeTruthy();
    });

    it("keeps the panel closed while open prop is false", () => {
        const onOpenChange = jest.fn();
        setup.setProps({ open: false, onOpenChange });

        getTrigger(setup).simulate("click");

        expect(onOpenChange).toHaveBeenCalledWith(true);
        expect(getPanel(setup).exists()).toBeFalsy();
    });

    it("closes the panel on the second trigger click", () => {
        getTrigger(setup).simulate("click");
        getTrigger(setup).simulate("click");

        expect(getPanel(setup).exists()).toBeFalsy();
    });

    it("closes the panel on an outside press", () => {
        const onOpenChange = jest.fn();
        setup.setProps({ onOpenChange });
        getTrigger(setup).simulate("click");
        onOpenChange.mockClear();

        pressOutside();
        setup.update();

        expect(getPanel(setup).exists()).toBeFalsy();
        expect(onOpenChange).toHaveBeenCalledTimes(1);
        expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    it("should have medium size by default", () => {
        setOpenProps(setup);

        expect(getPanel(setup).hasClass("advancedSearch__panel_size_medium")).toBeTruthy();
    });

    it.each<IAdvancedSearchProps["size"]>(["xLarge", "medium"])("should have %p size", (size) => {
        setOpenProps(setup, { size });

        expect(getPanel(setup).hasClass(`advancedSearch__panel_size_${size}`)).toBeTruthy();
    });

    it.each<IAdvancedSearchProps["position"]>(["bottom-left", "bottom-right"])(
        "should have %p position",
        (position) => {
            setOpenProps(setup, { position });

            expect(setup.find(Popover).prop("position")).toBe(position);
        }
    );

    it.each([
        ["ltr", "bottom-left"],
        ["rtl", "bottom-right"]
    ])("aligns the panel to the start of the search field in %p direction", (dir, position) => {
        document.dir = dir;
        setOpenProps(setup);

        expect(setup.find(Popover).prop("position")).toBe(position);
    });

    it("keeps the panel over the search field when it does not fit", () => {
        jest.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(40);

        getTrigger(setup).simulate("click");
        const fallbackPlacements = setup.find(Popover).prop("fallbackPlacements") as string[];

        expect(setup.find(Popover).prop("margin")).toBe(-40);
        expect(fallbackPlacements.length).toBeGreaterThan(0);
        expect(fallbackPlacements.every((placement) => placement.startsWith("bottom"))).toBeTruthy();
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

    it("renders only the title of an item without the optional content", () => {
        setOpenProps(setup, { recentItems: items });
        const item = setup.find(".advancedSearchItem").at(1);

        expect(item.find(".advancedSearchItem__title").text()).toBe("Weekly retention");
        expect(item.find(".advancedSearchItem__icon").exists()).toBeFalsy();
        expect(item.find(".advancedSearchItem__idText").exists()).toBeFalsy();
        expect(item.find(".advancedSearchItem__details").exists()).toBeFalsy();
        expect(item.find(".advancedSearchItem__actions").exists()).toBeFalsy();
    });

    it.each<"idText" | "title" | "helperText" | "dateText">(["idText", "title", "helperText", "dateText"])(
        "shows the tooltip of a truncated item %p",
        (element) => {
            const getTextTooltip = () =>
                setup.find(Tooltip).filterWhere((tooltip) => tooltip.prop("text") === items[0][element]);
            setOpenProps(setup, { recentItems: items });

            expect(getTextTooltip().prop("isVisible")).toBeFalsy();

            jest.spyOn(Element.prototype, "scrollWidth", "get").mockReturnValue(200);
            setup.setProps({ recentTitle: "Recently Viewed" });
            setup.update();

            expect(getTextTooltip().prop("isVisible")).toBeTruthy();
        }
    );

    it("calls onItemClick with the clicked item", () => {
        const onItemClick = jest.fn();
        setOpenProps(setup, { recentItems: items, onItemClick });

        setup.find("button.advancedSearchItem__content").at(1).simulate("click");

        expect(onItemClick).toHaveBeenCalledWith(items[1]);
    });

    it("renders non-interactive items without onItemClick", () => {
        setOpenProps(setup, { recentItems: items });

        expect(setup.find(".advancedSearchItem")).toHaveLength(items.length);
        expect(setup.find("button.advancedSearchItem__content").exists()).toBeFalsy();
        expect(setup.find(".advancedSearchItem_interactive").exists()).toBeFalsy();
    });

    it("disables a disabled item and its actions", () => {
        setOpenProps(setup, { recentItems: items, onItemClick: jest.fn() });
        const item = setup.find(".advancedSearchItem").at(2);

        expect(item.hasClass("advancedSearchItem_disabled")).toBeTruthy();
        expect(item.hasClass("advancedSearchItem_interactive")).toBeFalsy();
        expect(item.find("button.advancedSearchItem__content").prop("disabled")).toBeTruthy();
        expect(item.find(".advancedSearchItem__actions button").prop("disabled")).toBeTruthy();
    });

    it("calls the item action onClick with its item, without clicking the item", () => {
        const onItemClick = jest.fn();
        setOpenProps(setup, { recentItems: items, onItemClick });
        const action = setup.find(".advancedSearchItem__actions button").at(0);

        expect(action.prop("aria-label")).toBe("Delete");

        action.simulate("click");

        expect(actionClick).toHaveBeenCalledWith(items[0], expect.anything());
        expect(onItemClick).not.toHaveBeenCalled();
    });

    it("renders a disabled item action named by its tooltipText", () => {
        setOpenProps(setup, { recentItems: items });
        const action = setup.find(".advancedSearchItem__actions button").at(1);

        expect(action.prop("aria-label")).toBe("Preview");
        expect(action.prop("disabled")).toBeTruthy();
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
                size: "xLarge",
                defaultValue: "bonus",
                items,
                resultTitle: "Results",
                totalCount: 12,
                ...props
            });

            expect(getPanel(setup).exists()).toBeTruthy();
            expect(setup.find(".advancedSearch__section").exists()).toBeFalsy();
        }
    );

    it("renders showMore and showMoreText props correctly", () => {
        const onShowMore = jest.fn();
        setOpenProps(setup, { recentItems, showMoreText: "Show More", onShowMore });

        expect(setup.find(".advancedSearch__footer").exists()).toBeFalsy();

        setup.setProps({ showMore: true });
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

    it("calls onSearch once with the last text typed within debounceTime", () => {
        jest.useFakeTimers();
        const onSearch = jest.fn();
        setOpenProps(setup, { onSearch });

        getSearchInput(setup).simulate("change", { target: { value: "b" } });
        act(() => {
            jest.advanceTimersByTime(DEFAULT_DEBOUNCE_TIME - 1);
        });
        getSearchInput(setup).simulate("change", { target: { value: "bo" } });
        act(() => {
            jest.advanceTimersByTime(DEFAULT_DEBOUNCE_TIME);
        });

        expect(onSearch.mock.calls).toEqual([["bo"]]);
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

    it("does not call onSearch for a typed text that value prop does not take", () => {
        jest.useFakeTimers();
        const onSearch = jest.fn();
        setOpenProps(setup, { value: "bonus", onSearch });

        getSearchInput(setup).simulate("change", { target: { value: "bonuses" } });
        act(() => {
            jest.advanceTimersByTime(DEFAULT_DEBOUNCE_TIME);
        });

        expect(onSearch).not.toHaveBeenCalled();
    });

    it("switches to the results for value prop set from outside after a typed text it did not take", () => {
        jest.useFakeTimers();
        const onSearch = jest.fn();
        setOpenProps(setup, { value: "", recentItems, items, onSearch });

        getSearchInput(setup).simulate("change", { target: { value: "b" } });
        act(() => {
            jest.advanceTimersByTime(DEFAULT_DEBOUNCE_TIME);
        });
        setup.setProps({ value: "bonus" });
        setup.update();

        expect(setup.find(".advancedSearchItem")).toHaveLength(items.length);
        expect(onSearch).not.toHaveBeenCalled();
    });

    it("calls onSearch with value prop when it differs from the typed text", () => {
        jest.useFakeTimers();
        const onSearch = jest.fn();
        setOpenProps(setup, { value: "", recentItems, items, onSearch });

        getSearchInput(setup).simulate("change", { target: { value: "bonus" } });
        setup.setProps({ value: "BONUS" });
        setup.update();

        expect(onSearch).not.toHaveBeenCalled();
        expect(setup.find(".advancedSearchItem")).toHaveLength(recentItems.length);

        act(() => {
            jest.advanceTimersByTime(DEFAULT_DEBOUNCE_TIME);
        });
        setup.update();

        expect(onSearch.mock.calls).toEqual([["BONUS"]]);
        expect(setup.find(".advancedSearchItem")).toHaveLength(items.length);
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

    it("drops the pending search when the search text is cleared", () => {
        jest.useFakeTimers();
        const onSearch = jest.fn();
        setOpenProps(setup, { onSearch });

        getSearchInput(setup).simulate("change", { target: { value: "b" } });
        setup.find(".advancedSearch__field .textField__actions button").simulate("click");
        act(() => {
            jest.advanceTimersByTime(DEFAULT_DEBOUNCE_TIME);
        });

        expect(onSearch.mock.calls).toEqual([[""]]);
    });

    it("drops the pending search on unmount", () => {
        jest.useFakeTimers();
        const consoleError = jest.spyOn(console, "error").mockImplementation(() => {});
        const onSearch = jest.fn();
        setOpenProps(setup, { onSearch });

        getSearchInput(setup).simulate("change", { target: { value: "bonus" } });
        setup.unmount();
        jest.advanceTimersByTime(DEFAULT_DEBOUNCE_TIME);

        expect(onSearch).not.toHaveBeenCalled();
        expect(consoleError).not.toHaveBeenCalled();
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

    it("scrolls the list to the top for a new search, but not for more items", () => {
        jest.useFakeTimers();
        setup.unmount();
        setup = mountComponent({ open: true, defaultValue: "bonus", items });
        const scroller = getListScroller(setup);
        scroller.scrollTop = 120;

        setup.setProps({ items: [...items, { id: 4, title: "Churn prevention" }] });

        expect(scroller.scrollTop).toBe(120);

        getSearchInput(setup).simulate("change", { target: { value: "bonuses" } });
        act(() => {
            jest.advanceTimersByTime(DEFAULT_DEBOUNCE_TIME);
        });

        expect(scroller.scrollTop).toBe(0);
    });

    it("closes the panel when it gets disabled and keeps it closed when enabled again", () => {
        const onOpenChange = jest.fn();
        setup.setProps({ recentItems, onOpenChange });
        getTrigger(setup).simulate("click");

        setup.setProps({ disabled: true });
        setup.update();

        expect(getPanel(setup).exists()).toBeFalsy();
        expect(onOpenChange).toHaveBeenLastCalledWith(false);

        setup.setProps({ disabled: false });
        setup.update();

        expect(getPanel(setup).exists()).toBeFalsy();
    });

    it("calls onOpenChange once when it is disabled while open prop stays true", () => {
        const onOpenChange = jest.fn();
        setup.unmount();
        setup = mountComponent({ open: true, disabled: true, size: "xLarge", onOpenChange });
        setup.setProps({ size: "medium" });
        setup.setProps({ size: "xLarge" });

        expect(onOpenChange.mock.calls).toEqual([[false]]);
    });

    it("opens the panel with the character typed on the trigger", () => {
        const onChange = jest.fn();
        setup.setProps({ onChange });

        getTrigger(setup).simulate("keydown", { key: "b" });

        expect(onChange).toHaveBeenCalledWith("b");
        expect(getSearchInput(setup).prop("value")).toBe("b");
    });

    it("adds the character typed on the trigger to value prop", () => {
        const onChange = jest.fn();
        setup.setProps({ value: "bon", onChange });

        getTrigger(setup).simulate("keydown", { key: "u" });

        expect(onChange).toHaveBeenCalledWith("bonu");
        expect(getPanel(setup).exists()).toBeTruthy();
    });

    it.each(["ctrlKey", "metaKey", "altKey"])("ignores a trigger key pressed with %p", (modifier) => {
        const onChange = jest.fn();
        setup.setProps({ onChange });

        getTrigger(setup).simulate("keydown", { key: "c", [modifier]: true });

        expect(onChange).not.toHaveBeenCalled();
        expect(getPanel(setup).exists()).toBeFalsy();
    });

    it.each(["b", "Enter"])("ignores the trigger %p key when disabled", (key) => {
        const onChange = jest.fn();
        setup.setProps({ disabled: true, onChange });

        getTrigger(setup).simulate("keydown", { key });

        expect(onChange).not.toHaveBeenCalled();
        expect(getPanel(setup).exists()).toBeFalsy();
    });

    it("renders aria-label prop correctly", () => {
        const wrapper = setup.setProps({ "aria-label": "Search" });

        expect(getTrigger(wrapper).prop("aria-label")).toBe("Search");
    });

    it("exposes the disabled trigger as disabled", () => {
        expect(getTrigger(setup).prop("aria-disabled")).toBeUndefined();

        setup.setProps({ disabled: true });

        expect(getTrigger(setup).prop("aria-disabled")).toBeTruthy();
    });

    it.each<IAdvancedSearchProps["size"]>(["xLarge", "medium"])(
        "does not render filters in %p size while the search field is empty",
        (size) => {
            setOpenProps(setup, { size, recentItems, filters });

            expect(setup.find(".advancedSearchItem")).toHaveLength(recentItems.length);
            expect(setup.find(".advancedSearch__filters_side").exists()).toBeFalsy();
            expect(getFilterButton(setup).exists()).toBeFalsy();
        }
    );

    describe("focus", () => {
        it("returns focus to the trigger when the panel is closed with Escape", async () => {
            const onOpenChange = jest.fn();
            mountAttached({ onOpenChange });
            getTrigger(setup).simulate("click");

            expect(document.activeElement).toBe(getSearchInput(setup).getDOMNode());

            await act(async () => {
                document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
            });
            setup.update();

            expect(onOpenChange).toHaveBeenLastCalledWith(false);
            expect(getPanel(setup).exists()).toBeFalsy();
            expect(document.activeElement).toBe(getTrigger(setup).getDOMNode());
        });

        it("returns focus to the trigger when open prop closes the panel with focus inside", async () => {
            mountAttached({ open: true });

            expect(document.activeElement).toBe(getSearchInput(setup).getDOMNode());

            await act(async () => {
                setup.setProps({ open: false });
            });
            setup.update();

            expect(document.activeElement).toBe(getTrigger(setup).getDOMNode());
        });

        it("closes the panel and returns focus to the trigger on Shift+Tab from the search field", async () => {
            mountAttached();
            getTrigger(setup).simulate("click");

            const preventDefault = jest.fn();

            await act(async () => {
                getSearchInput(setup).simulate("keydown", { key: "Tab", shiftKey: true, preventDefault });
            });
            setup.update();

            expect(getPanel(setup).exists()).toBeFalsy();
            expect(preventDefault).not.toHaveBeenCalled();
            expect(document.activeElement).toBe(getTrigger(setup).getDOMNode());
        });

        it("keeps the panel open on Shift+Tab from its other controls and on Tab from the search field", () => {
            mountAttached({ recentItems: items, onItemClick: jest.fn() });
            getTrigger(setup).simulate("click");

            setup.find("button.advancedSearchItem__content").at(0).simulate("keydown", { key: "Tab", shiftKey: true });
            getSearchInput(setup).simulate("keydown", { key: "Tab" });

            expect(getPanel(setup).exists()).toBeTruthy();
        });

        it("does not move focus to the trigger on a mouse press outside", async () => {
            mountAttached();
            getTrigger(setup).simulate("click");

            await act(async () => {
                document.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, detail: 1 }));
            });
            setup.update();

            expect(getPanel(setup).exists()).toBeFalsy();
            expect(document.activeElement).not.toBe(getTrigger(setup).getDOMNode());
        });

        it("closes the panel when focus leaves it", async () => {
            const onOpenChange = jest.fn();
            mountAttached({ onOpenChange });
            const outsideButton = document.createElement("button");
            document.body.appendChild(outsideButton);
            getTrigger(setup).simulate("click");

            await act(async () => {
                outsideButton.focus();
            });
            setup.update();
            outsideButton.remove();

            expect(onOpenChange).toHaveBeenLastCalledWith(false);
            expect(getPanel(setup).exists()).toBeFalsy();
        });

        it.each(["ArrowDown", "Tab"])(
            "focuses the search field again on the trigger %p key while the panel is open",
            (key) => {
                mountAttached();
                getTrigger(setup).simulate("click");
                (getTrigger(setup).getDOMNode() as HTMLElement).focus();

                getTrigger(setup).simulate("keydown", { key });

                expect(document.activeElement).toBe(getSearchInput(setup).getDOMNode());
            }
        );

        it("leaves the trigger Tab key to the browser when it moves focus away from the panel", () => {
            const preventDefault = jest.fn();
            mountAttached();

            getTrigger(setup).simulate("keydown", { key: "Tab", preventDefault });
            getTrigger(setup).simulate("click");
            (getTrigger(setup).getDOMNode() as HTMLElement).focus();
            getTrigger(setup).simulate("keydown", { key: "Tab", shiftKey: true, preventDefault });

            expect(preventDefault).not.toHaveBeenCalled();
            expect(document.activeElement).toBe(getTrigger(setup).getDOMNode());
        });
    });

    describe("mobile", () => {
        beforeEach(() => {
            act(() => setWindowWidth(MOBILE_WIDTH));
        });

        afterEach(() => {
            if (setup.exists()) setup.unmount();
            act(() => setWindowWidth(initialInnerWidth));
        });

        const mountMobile = (props: IAdvancedSearchProps = {}) => {
            setup.unmount();
            setup = mountComponent({ open: true, size: "xLarge", ...props });
        };

        it("renders the panel in the bottom sheet with the compact layout", () => {
            mountMobile({ defaultValue: "bonus", items, filters });
            const panel = getPanel(setup);

            expect(setup.getWrappingComponent().find(".spreadsheet").exists()).toBeTruthy();
            expect(panel.hasClass("advancedSearch__panel_mobile")).toBeTruthy();
            expect(panel.hasClass("advancedSearch__panel_size_xLarge")).toBeFalsy();
            expect(getTrigger(setup).hasClass("textField__wrapper_size_medium")).toBeTruthy();
            expect(setup.find(".advancedSearch__filters_side").exists()).toBeFalsy();
            expect(getFilterButton(setup).exists()).toBeTruthy();
        });

        it("renders the filters view with the mobile layout", () => {
            mountMobile({ defaultValue: "bonus", items, filters });

            getFilterButton(setup).simulate("click");

            expect(setup.find(".advancedSearchFilter").at(0).hasClass("advancedSearchFilter_mobile")).toBeTruthy();
        });

        it("renders cancelText prop correctly", () => {
            mountMobile();

            expect(getHeaderButtons(setup).exists()).toBeFalsy();

            setup.setProps({ cancelText: "Cancel" });

            expect(getHeaderButtons(setup).text()).toBe("Cancel");
        });

        it("closes the panel with the cancel button", () => {
            const onOpenChange = jest.fn();
            setup.unmount();
            setup = mountComponent({ cancelText: "Cancel", onOpenChange });
            getTrigger(setup).simulate("click");

            getHeaderButtons(setup).simulate("click");

            expect(onOpenChange).toHaveBeenLastCalledWith(false);
            expect(getPanel(setup).exists()).toBeFalsy();
        });

        it("keeps focus in the search field of a panel that is open on mount", async () => {
            mountAttached({ open: true });
            await act(async () => {});

            expect(document.activeElement).toBe(getSearchInput(setup).getDOMNode());
        });

        it("returns focus to the trigger when the panel is closed with the cancel button", async () => {
            mountAttached({ cancelText: "Cancel" });
            getTrigger(setup).simulate("click");

            expect(document.activeElement).toBe(getSearchInput(setup).getDOMNode());

            await act(async () => {
                getHeaderButtons(setup).simulate("click");
            });
            setup.update();

            expect(getPanel(setup).exists()).toBeFalsy();
            expect(document.activeElement).toBe(getTrigger(setup).getDOMNode());
        });

        it("calls onOpenChange once for a press outside the bottom sheet", () => {
            const onOpenChange = jest.fn();
            setup.unmount();
            setup = mountComponent({ onOpenChange });
            getTrigger(setup).simulate("click");
            onOpenChange.mockClear();

            pressOutside();
            setup.update();

            expect(onOpenChange.mock.calls).toEqual([[false]]);
            expect(getPanel(setup).exists()).toBeFalsy();
        });
    });

    describe("filters", () => {
        const mountWithFilters = (props: IAdvancedSearchProps = {}) => {
            setup.unmount();
            setup = mountComponent({ open: true, defaultValue: "bonus", items, filters, ...props });
        };

        it("renders filters next to the results in xLarge size", () => {
            mountWithFilters({ size: "xLarge" });

            expect(setup.find(".advancedSearch__filters_side").exists()).toBeTruthy();
            expect(setup.find(".advancedSearchFilter")).toHaveLength(filters.length);
            expect(setup.find(".advancedSearchFilter__title").at(0).text()).toBe("Filter by type");
            expect(getFilterButton(setup).exists()).toBeFalsy();
        });

        it("calls onFilterChange on every selection in xLarge size", () => {
            const onFilterChange = jest.fn();
            mountWithFilters({ size: "xLarge", onFilterChange });

            getOptions(setup).at(0).simulate("change");

            expect(onFilterChange).toHaveBeenLastCalledWith({ type: ["segment"] });

            getOptions(setup).at(2).simulate("change");

            expect(onFilterChange).toHaveBeenLastCalledWith({ type: ["segment"], owner: ["liam"] });

            getOptions(setup).at(0).simulate("change");

            expect(onFilterChange).toHaveBeenLastCalledWith({ type: [], owner: ["liam"] });
        });

        it("scrolls the list to the top when a filter option is selected in xLarge size", () => {
            mountWithFilters({ size: "xLarge" });
            const scroller = getListScroller(setup);
            scroller.scrollTop = 120;

            getOptions(setup).at(0).simulate("change");

            expect(scroller.scrollTop).toBe(0);
        });

        it("renders filterValues prop correctly", () => {
            mountWithFilters({ size: "xLarge", filterValues: { type: ["template"] } });

            expect(getOptions(setup).at(0).prop("checked")).toBeFalsy();
            expect(getOptions(setup).at(1).prop("checked")).toBeTruthy();
        });

        it("keeps filterValues prop controlled", () => {
            const onFilterChange = jest.fn();
            mountWithFilters({ size: "xLarge", filterValues: { type: ["template"] }, onFilterChange });

            getOptions(setup).at(0).simulate("change");

            expect(onFilterChange).toHaveBeenCalledWith({ type: ["template", "segment"] });
            expect(getOptions(setup).at(0).prop("checked")).toBeFalsy();
        });

        it("renders filters with an id that matches an Object.prototype key", () => {
            const onFilterChange = jest.fn();
            mountWithFilters({
                size: "xLarge",
                filters: [{ id: "constructor", options: filters[0].options }],
                onFilterChange
            });

            getOptions(setup).at(0).simulate("change");

            expect(onFilterChange.mock.calls[0][0].constructor).toEqual(["segment"]);
            expect(getOptions(setup).at(0).prop("checked")).toBeTruthy();
        });

        it("opens the filters view with the filter button in medium size", () => {
            mountWithFilters({ size: "medium", filterText: "Filter" });

            expect(setup.find(".advancedSearchFilter").exists()).toBeFalsy();

            const filterButton = getFilterButton(setup);

            expect(filterButton.text()).toBe("Filter");

            filterButton.simulate("click");

            expect(setup.find(".advancedSearch__filtersTitle").text()).toBe("Filter");
            expect(setup.find(".advancedSearchFilter")).toHaveLength(filters.length);
            expect(setup.find(".advancedSearch__field").exists()).toBeFalsy();
        });

        it("keeps the filter button without resultTitle when there are no items in medium size", () => {
            mountWithFilters({ size: "medium", items: [], resultTitle: "Results", totalCount: 0 });

            expect(getFilterButton(setup).exists()).toBeTruthy();
            expect(setup.find(".advancedSearch__sectionText").exists()).toBeFalsy();
            expect(setup.find(".advancedSearch__count").exists()).toBeFalsy();
        });

        it("focuses the back button with backAriaLabel when the filters view opens", () => {
            mountWithFilters({ size: "medium", backAriaLabel: "Back to results" });
            const focus = jest.spyOn(HTMLElement.prototype, "focus");

            getFilterButton(setup).simulate("click");
            const backButton = getHeaderButtons(setup).at(0);

            expect(backButton.prop("aria-label")).toBe("Back to results");
            expect(focus.mock.instances[focus.mock.instances.length - 1]).toBe(backButton.getDOMNode());
        });

        it.each([
            ["ltr", ChevronLeft],
            ["rtl", ChevronRight]
        ])("renders the back button icon for %p direction", (dir, Icon) => {
            document.dir = dir as string;
            mountWithFilters({ size: "medium" });

            getFilterButton(setup).simulate("click");

            expect(setup.find(".advancedSearch__header").find(Icon).exists()).toBeTruthy();
        });

        it("focuses the search field again when the filters view is left", () => {
            mountWithFilters({ size: "medium" });
            getFilterButton(setup).simulate("click");
            const focus = jest.spyOn(HTMLElement.prototype, "focus");

            expect(setup.find(".advancedSearch__filtersTitle").exists()).toBeTruthy();

            getHeaderButtons(setup).at(0).simulate("click");

            expect(focus).toHaveBeenLastCalledWith({ preventScroll: true });
            expect(focus.mock.instances[focus.mock.instances.length - 1]).toBe(getSearchInput(setup).getDOMNode());
        });

        it("calls onFilterChange only when the selection is applied in medium size", () => {
            const onFilterChange = jest.fn();
            mountWithFilters({ size: "medium", applyText: "Apply", onFilterChange });

            getFilterButton(setup).simulate("click");
            getOptions(setup).at(1).simulate("change");

            expect(onFilterChange).not.toHaveBeenCalled();

            const applyButton = getHeaderButtons(setup).at(1);

            expect(applyButton.text()).toBe("Apply");

            applyButton.simulate("click");

            expect(onFilterChange).toHaveBeenCalledWith({ type: ["template"] });
            expect(setup.find(".advancedSearch__field").exists()).toBeTruthy();
        });

        it("follows filterValues prop in the filters view when the applied selection is not taken", () => {
            const onFilterChange = jest.fn();
            mountWithFilters({ size: "medium", filterValues: { type: ["template"] }, onFilterChange });

            getFilterButton(setup).simulate("click");

            expect(getOptions(setup).at(1).prop("checked")).toBeTruthy();

            getOptions(setup).at(0).simulate("change");
            getHeaderButtons(setup).at(1).simulate("click");

            expect(onFilterChange).toHaveBeenCalledWith({ type: ["template", "segment"] });
            expect(setup.find(".advancedSearch__section").find(Badge).exists()).toBeTruthy();

            getFilterButton(setup).simulate("click");

            expect(getOptions(setup).at(0).prop("checked")).toBeFalsy();
            expect(getOptions(setup).at(1).prop("checked")).toBeTruthy();
        });

        it("discards the selection when the filters view is left without applying", () => {
            const onFilterChange = jest.fn();
            mountWithFilters({ size: "medium", onFilterChange });

            getFilterButton(setup).simulate("click");
            getOptions(setup).at(1).simulate("change");
            getHeaderButtons(setup).at(0).simulate("click");

            expect(onFilterChange).not.toHaveBeenCalled();

            getFilterButton(setup).simulate("click");

            expect(getOptions(setup).at(1).prop("checked")).toBeFalsy();
        });

        it("ignores a character typed on the trigger while the filters view is open", () => {
            const onChange = jest.fn();
            mountWithFilters({ size: "medium", onChange });
            getFilterButton(setup).simulate("click");

            getTrigger(setup).simulate("keydown", { key: "x" });

            expect(onChange).not.toHaveBeenCalled();
            expect(setup.find(".advancedSearch__filtersTitle").exists()).toBeTruthy();
        });

        it("closes the panel on Shift+Tab from the back button of the filters view", () => {
            const onOpenChange = jest.fn();
            mountWithFilters({ size: "medium", onOpenChange });
            getFilterButton(setup).simulate("click");

            getHeaderButtons(setup).at(1).simulate("keydown", { key: "Tab", shiftKey: true });

            expect(onOpenChange).not.toHaveBeenCalled();

            getHeaderButtons(setup).at(0).simulate("keydown", { key: "Tab", shiftKey: true });

            expect(onOpenChange).toHaveBeenLastCalledWith(false);
        });

        it("leaves the filters view when the panel is closed", () => {
            mountWithFilters({ size: "medium" });
            getFilterButton(setup).simulate("click");

            setup.setProps({ open: false });
            setOpenProps(setup);

            expect(setup.find(".advancedSearch__filtersTitle").exists()).toBeFalsy();
            expect(setup.find(".advancedSearch__field").exists()).toBeTruthy();
        });

        it("marks the filter button when filters are applied", () => {
            mountWithFilters({ size: "medium" });

            expect(setup.find(".advancedSearch__section").find(Badge).exists()).toBeFalsy();

            mountWithFilters({ size: "medium", defaultFilterValues: { type: ["segment"] } });

            expect(setup.find(".advancedSearch__section").find(Badge).exists()).toBeTruthy();
        });

        it("does not mark the filter button for values that match no filter option", () => {
            mountWithFilters({ size: "medium", defaultFilterValues: { unknown: ["segment"], type: ["unknown"] } });

            expect(getFilterButton(setup).exists()).toBeTruthy();
            expect(setup.find(".advancedSearch__section").find(Badge).exists()).toBeFalsy();
        });

        it("leaves the filters view and discards the unapplied selection when the layout changes", () => {
            const onFilterChange = jest.fn();
            mountWithFilters({ size: "medium", onFilterChange });

            getFilterButton(setup).simulate("click");
            getOptions(setup).at(1).simulate("change");
            setup.setProps({ size: "xLarge" });
            setup.update();

            expect(setup.find(".advancedSearch__filters_side").exists()).toBeTruthy();
            expect(getOptions(setup).at(1).prop("checked")).toBeFalsy();

            setup.setProps({ size: "medium" });
            setup.update();

            expect(setup.find(".advancedSearch__filtersTitle").exists()).toBeFalsy();
            expect(setup.find(".advancedSearch__field").exists()).toBeTruthy();

            getFilterButton(setup).simulate("click");

            expect(getOptions(setup).at(1).prop("checked")).toBeFalsy();
            expect(onFilterChange).not.toHaveBeenCalled();
        });

        it("renders filter option content correctly", () => {
            mountWithFilters({
                size: "xLarge",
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

        it("renders filter title and infoText correctly", () => {
            mountWithFilters({
                size: "xLarge",
                filters: [
                    { ...filters[0], infoText: "Info text" },
                    { id: "owner", options: filters[1].options }
                ]
            });
            const titledFilter = setup.find("div.advancedSearchFilter").at(0);
            const untitledFilter = setup.find("div.advancedSearchFilter").at(1);

            expect(titledFilter.prop("aria-labelledby")).toBe(
                titledFilter.find(".advancedSearchFilter__title").prop("id")
            );
            expect(titledFilter.find(".advancedSearchFilter__header").find(Info).prop("infoText")).toBe("Info text");
            expect(untitledFilter.prop("aria-labelledby")).toBeUndefined();
            expect(untitledFilter.find(".advancedSearchFilter__header").exists()).toBeFalsy();
        });

        it("renders filter loading, showMore and onShowMore correctly", () => {
            const onShowMore = jest.fn();
            mountWithFilters({
                size: "xLarge",
                showMoreText: "Show More",
                filters: [
                    { ...filters[0], showMore: true, onShowMore },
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
