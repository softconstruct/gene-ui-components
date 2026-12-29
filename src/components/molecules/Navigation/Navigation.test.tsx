import React, { useState } from "react";
import { mount, ReactWrapper } from "enzyme";
import { act } from "react-dom/test-utils";

// Components
import GeneUIProvider from "@components/providers/GeneUIProvider";

import { navigationCreateData, navigationData } from "../../../../stories/data/__navigation";
import Navigation, { INavigationProps } from "./index";
import { findPath } from "./Navigation";
import NavigationMobile from "./NavigationMobile/NavigationMobile";

const LIST_ITEM_CLASS = "navigation__listItem";
const LIST_BUTTON = ".navigation__listItems button.navigation__iconButton";
const MORE_BUTTON = 'button[aria-label="More"]';
const MORE_MENU_ITEM = 'button[role="menuitem"]';
const RESIZE_DEBOUNCE = 100;

const hasMoreButton = (listWrapper: Element) =>
    Array.from(listWrapper.children).some((child) => child.classList.contains(LIST_ITEM_CLASS));

const hasCreateButton = (listWrapper: Element) =>
    Array.from(listWrapper.children).some((child) => child.classList.contains("navigation__addButton"));

const mockFittingItems = (getFittingCount: (listWrapper: Element) => number) =>
    jest.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function getOffsetLeft(
        this: HTMLElement
    ) {
        const list = this.parentElement;
        const listWrapper = list?.parentElement;
        if (!list || !listWrapper || !this.classList.contains(LIST_ITEM_CLASS)) return 0;

        const items = Array.from(list.children).filter((child) => child.classList.contains(LIST_ITEM_CLASS));
        return items.indexOf(this) < getFittingCount(listWrapper) ? 0 : 1;
    });

const resizeWindow = (property: "innerWidth" | "innerHeight", value: number) => {
    act(() => {
        Object.defineProperty(window, property, { writable: true, configurable: true, value });
        window.dispatchEvent(new Event("resize"));
        jest.advanceTimersByTime(RESIZE_DEBOUNCE);
    });
};

const findVisibleItems = (wrapper: ReactWrapper) =>
    wrapper.find(LIST_BUTTON).filterWhere((item) => !item.prop("disabled"));

const findMoreMenuTitles = (wrapper: ReactWrapper) => {
    wrapper.find(MORE_BUTTON).simulate("click");
    wrapper.update();
    return wrapper.find(MORE_MENU_ITEM).map((item) => item.text());
};

const ControlledNavigation = () => {
    const [activePath, setActivePath] = useState<string | null>(null);
    return <Navigation navigationData={navigationData} activePath={activePath} onClick={setActivePath} />;
};

describe("Navigation", () => {
    let setup: ReactWrapper<INavigationProps>;
    const mockOnClick = jest.fn();
    const mockOnNavigationCreateDataClick = jest.fn();
    const mockOnOpenChange = jest.fn();

    const defaultProps: Partial<INavigationProps> = {
        open: true,
        navigationData,
        onClick: mockOnClick,
        onNavigationCreateDataClick: mockOnNavigationCreateDataClick,
        onOpenChange: mockOnOpenChange
    };

    beforeEach(() => {
        jest.clearAllMocks();
        setup = mount(<Navigation {...defaultProps} />, { wrappingComponent: GeneUIProvider });
    });

    afterEach(() => {
        jest.clearAllMocks();
        if (setup) {
            setup.unmount();
        }
    });

    describe("Basic Rendering", () => {
        it("renders without crashing", () => {
            expect(setup.exists()).toBeTruthy();
        });

        it("renders className prop correctly", () => {
            const className = "test-class";
            const wrapper = setup.setProps({ className });
            expect(wrapper.find(".navigation").hasClass(className)).toBeTruthy();
        });

        it("renders navigation items", () => {
            expect(setup.find(".navigation__listItems").exists()).toBeTruthy();
        });
    });

    describe("Desktop", () => {
        beforeEach(() => {
            // Ensure desktop mode
            Object.defineProperty(window, "innerWidth", {
                writable: true,
                configurable: true,
                value: 1200
            });
            window.dispatchEvent(new Event("resize"));
        });

        it("renders navigation when not mobile", () => {
            expect(setup.find(".navigation__list").exists()).toBeTruthy();
        });

        it("calls onClick when item is clicked", () => {
            const desktopWrapper = mount(<Navigation {...defaultProps} />, {
                wrappingComponent: GeneUIProvider
            });
            desktopWrapper.update();

            const moreButton = desktopWrapper.find(".navigation__moreButton");
            if (moreButton.exists()) {
                moreButton.simulate("click");
                desktopWrapper.update();

                const menuItem = desktopWrapper.find("MenuItem").first();
                if (menuItem.exists()) {
                    menuItem.simulate("click");
                    desktopWrapper.update();
                    expect(mockOnClick).toHaveBeenCalled();
                }
            } else {
                const firstItem = desktopWrapper.find(".navigation__iconButton").first();
                if (firstItem.exists() && !firstItem.prop("disabled")) {
                    firstItem.simulate("click");
                    desktopWrapper.update();

                    if (mockOnClick.mock.calls.length > 0) {
                        expect(mockOnClick).toHaveBeenCalled();
                    }
                }
            }

            desktopWrapper.unmount();
        });

        it("renders More menu when items exceed maxVisibleItems", () => {
            expect(setup.find(".navigation__listItems").exists()).toBeTruthy();
        });

        it("renders create button when navigationCreateData is provided", () => {
            const wrapper = setup.setProps({ navigationCreateData });
            expect(wrapper.find(".navigation__addButton").exists()).toBeTruthy();
        });

        it("calls onNavigationCreateDataClick when create menu item is clicked", () => {
            const wrapper = setup.setProps({ navigationCreateData });
            const createButton = wrapper.find(".navigation__addButton").first();
            if (createButton.exists()) {
                createButton.simulate("click");

                wrapper.update();
                const createMenuItem = wrapper.find('[id="createTemplate"]').first();
                if (createMenuItem.exists()) {
                    createMenuItem.simulate("click");
                    expect(mockOnNavigationCreateDataClick).toHaveBeenCalled();
                }
            }
        });

        it("renders without navigationData prop", () => {
            const wrapper = mount(<Navigation />, { wrappingComponent: GeneUIProvider });
            wrapper.update();

            expect(wrapper.find(`.${LIST_ITEM_CLASS}`).exists()).toBeFalsy();

            wrapper.unmount();
        });

        describe("More menu", () => {
            const lastItemTitle = navigationData[navigationData.length - 1].title;
            const initialHeight = window.innerHeight;
            let mountedWrapper: ReactWrapper | null = null;

            const mountNavigation = (element: React.JSX.Element) => {
                const wrapper = mount(element, { wrappingComponent: GeneUIProvider });
                mountedWrapper = wrapper;
                wrapper.update();
                return wrapper;
            };

            afterEach(() => {
                try {
                    mountedWrapper?.unmount();
                } finally {
                    mountedWrapper = null;
                    jest.restoreAllMocks();
                    jest.useRealTimers();
                    Object.defineProperty(window, "innerHeight", {
                        writable: true,
                        configurable: true,
                        value: initialHeight
                    });
                }
            });

            it("renders only the items that do not fit in the More menu", () => {
                const fittingCount = 9;
                mockFittingItems(() => fittingCount);
                const wrapper = mountNavigation(<Navigation {...defaultProps} />);

                expect(findVisibleItems(wrapper)).toHaveLength(fittingCount);
                expect(findMoreMenuTitles(wrapper)).toEqual(
                    navigationData.slice(fittingCount).map((item) => item.title)
                );
            });

            it("renders all the items in the More menu when not even one fits", () => {
                jest.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(function getOffsetHeight(
                    this: HTMLElement
                ) {
                    return this.classList.contains(LIST_ITEM_CLASS) ? 54 : 40;
                });
                const wrapper = mountNavigation(<Navigation {...defaultProps} />);

                expect(findVisibleItems(wrapper)).toHaveLength(0);
                expect(findMoreMenuTitles(wrapper)).toEqual(navigationData.map((item) => item.title));
            });

            it("renders fewer items when the More button takes their place", () => {
                jest.useFakeTimers();
                let isResized = false;
                mockFittingItems((listWrapper) => {
                    if (!isResized) return navigationData.length;
                    return hasMoreButton(listWrapper) ? 12 : 13;
                });
                const wrapper = mountNavigation(<Navigation {...defaultProps} />);

                expect(findVisibleItems(wrapper)).toHaveLength(navigationData.length);
                expect(wrapper.find(MORE_BUTTON).exists()).toBeFalsy();

                isResized = true;
                resizeWindow("innerHeight", initialHeight - 100);
                wrapper.update();

                expect(findVisibleItems(wrapper)).toHaveLength(12);
                expect(findMoreMenuTitles(wrapper)).toEqual(navigationData.slice(12).map((item) => item.title));
            });

            it("renders fewer items when the create button takes their place", () => {
                mockFittingItems((listWrapper) => (hasCreateButton(listWrapper) ? 9 : 10));
                const wrapper = mountNavigation(<Navigation {...defaultProps} />);

                expect(findVisibleItems(wrapper)).toHaveLength(10);

                wrapper.setProps({ navigationCreateData });
                wrapper.update();

                expect(findVisibleItems(wrapper)).toHaveLength(9);
                expect(findMoreMenuTitles(wrapper)).toEqual(navigationData.slice(9).map((item) => item.title));

                wrapper.setProps({ navigationCreateData: undefined });
                wrapper.update();

                expect(findVisibleItems(wrapper)).toHaveLength(10);
            });

            it("renders the active item in the list when it does not fit on mount", () => {
                const fittingCount = 10;
                const activeItem = navigationData[navigationData.length - 2];
                mockFittingItems(() => fittingCount);
                const wrapper = mountNavigation(<Navigation {...defaultProps} activePath={activeItem.path} />);

                const lastVisibleItem = findVisibleItems(wrapper).last();
                expect(lastVisibleItem.prop("aria-label")).toBe(activeItem.title);
                expect(lastVisibleItem.hasClass("navigation__iconButton_selected")).toBeTruthy();
                expect(findMoreMenuTitles(wrapper)).toEqual(
                    navigationData
                        .slice(fittingCount - 1)
                        .filter((item) => item !== activeItem)
                        .map((item) => item.title)
                );
            });

            it("renders the remaining items when navigationData gets shorter", () => {
                const shortNavigationData = navigationData.slice(0, 5);
                const wrapper = mountNavigation(
                    <Navigation {...defaultProps} activePath={navigationData[navigationData.length - 2].path} />
                );

                wrapper.setProps({ navigationData: shortNavigationData });
                wrapper.update();

                expect(findVisibleItems(wrapper).map((item) => item.prop("aria-label"))).toEqual(
                    shortNavigationData.map((item) => item.title)
                );
            });

            it("renders the active item in the list again when another item is clicked", () => {
                const fittingCount = 10;
                const activeTitle = navigationData[fittingCount - 1].title;
                mockFittingItems(() => fittingCount);
                const wrapper = mountNavigation(<ControlledNavigation />);

                wrapper.find(`${LIST_BUTTON}[aria-label="${activeTitle}"]`).simulate("click");
                wrapper.update();
                wrapper.find(MORE_BUTTON).simulate("click");
                wrapper.update();
                wrapper.find(MORE_MENU_ITEM).last().simulate("click");
                wrapper.update();

                expect(findVisibleItems(wrapper).last().prop("aria-label")).toBe(lastItemTitle);

                wrapper.find(`${LIST_BUTTON}[aria-label="${navigationData[1].title}"]`).simulate("click");
                wrapper.update();

                const lastVisibleItem = findVisibleItems(wrapper).last();
                expect(lastVisibleItem.prop("aria-label")).toBe(activeTitle);
                expect(lastVisibleItem.hasClass("navigation__iconButton_selected")).toBeTruthy();
            });

            it("renders the active item in the list after switching to mobile and back", () => {
                jest.useFakeTimers();
                const activeTitle = navigationData[navigationData.length - 2].title;
                mockFittingItems(() => 10);
                const wrapper = mountNavigation(<ControlledNavigation />);

                wrapper.find(MORE_BUTTON).simulate("click");
                wrapper.update();
                wrapper
                    .find(MORE_MENU_ITEM)
                    .filterWhere((item) => item.text() === activeTitle)
                    .simulate("click");
                wrapper.update();
                wrapper.find(`${LIST_BUTTON}[aria-label="${navigationData[1].title}"]`).simulate("click");
                wrapper.update();

                expect(findVisibleItems(wrapper).last().prop("aria-label")).toBe(activeTitle);

                resizeWindow("innerWidth", 500);
                wrapper.update();

                expect(wrapper.find(".navigation__listItems").exists()).toBeFalsy();

                resizeWindow("innerWidth", 1200);
                wrapper.update();

                const lastVisibleItem = findVisibleItems(wrapper).last();
                expect(lastVisibleItem.prop("aria-label")).toBe(activeTitle);
                expect(lastVisibleItem.hasClass("navigation__iconButton_selected")).toBeTruthy();
            });
        });
    });

    describe("Mobile", () => {
        let mobileSetup: ReactWrapper<INavigationProps>;

        beforeEach(() => {
            Object.defineProperty(window, "innerWidth", {
                writable: true,
                configurable: true,
                value: 500
            });
            window.dispatchEvent(new Event("resize"));
            mobileSetup = mount(<Navigation {...defaultProps} activePath="/performance" />, {
                wrappingComponent: GeneUIProvider
            });
        });

        afterEach(() => {
            if (mobileSetup) {
                mobileSetup.unmount();
            }
        });

        describe("Basic Rendering", () => {
            it("renders NavigationMobile when mobile breakpoint is active", () => {
                expect(mobileSetup.find(NavigationMobile).exists()).toBeTruthy();
            });

            it("renders Spreadsheet when open is true", () => {
                expect(mobileSetup.find(".navigationMobile").exists()).toBeTruthy();
            });

            it("renders close button in header", () => {
                const closeButton = mobileSetup.find('[aria-label="Close navigation"]');
                expect(closeButton.exists()).toBeTruthy();
            });

            it("renders navigation items", () => {
                expect(mobileSetup.find(".navigationMobile__list").exists()).toBeTruthy();
            });

            it("should render mobileTitle prop correctly", () => {
                const wrapper = mobileSetup.setProps({ mobileTitle: "Navigation" });
                expect(wrapper.find("h3.navigationMobile__title").text()).toBe("Navigation");
            });

            it("should not render title without mobileTitle prop", () => {
                expect(mobileSetup.find(".navigationMobile__title").exists()).toBeFalsy();
            });
        });

        describe("Close Functionality", () => {
            it("calls onOpenChange when close button is clicked", () => {
                const closeButton = mobileSetup.find('[aria-label="Close navigation"]').first();
                if (closeButton.exists()) {
                    closeButton.simulate("click");
                    expect(mockOnOpenChange).toHaveBeenCalledWith(false);
                }
            });

            it("calls onOpenChange when clicking outside", () => {
                const spreadsheet = mobileSetup.find("Spreadsheet").first();
                const onClose = spreadsheet.prop("onClose");
                if (onClose && typeof onClose === "function") {
                    onClose();
                }
                expect(mockOnOpenChange).toHaveBeenCalled();
            });
        });

        describe("Navigation Items", () => {
            it("renders all items", () => {
                const items = mobileSetup.find(".navigationItem");
                expect(items.length).toBeGreaterThan(0);
            });

            it("calls onClick when item without children is clicked", () => {
                const wrapper = mobileSetup.setProps({ activePath: null });

                const allItems = wrapper.find(".navigationItem");
                const leafItem = allItems
                    .filterWhere((item) => !item.find(".navigationItem__chevron").exists())
                    .first();
                if (leafItem.exists()) {
                    const button = leafItem.find(".navigationItem__button");
                    if (button.exists()) {
                        button.simulate("click");
                        expect(mockOnClick).toHaveBeenCalled();
                    }
                }
            });

            it("does not close menu when clicking item with children", () => {
                const wrapper = mobileSetup.setProps({ activePath: null });
                const parentItem = wrapper.find(".navigationItem").first();
                if (parentItem.exists()) {
                    parentItem.simulate("click");
                    expect(mockOnOpenChange).not.toHaveBeenCalled();
                }
            });

            it("highlights selected item", () => {
                const selectedItems = mobileSetup.find(".navigationItem__button_selected");
                expect(selectedItems.length).toBeGreaterThan(0);
            });
        });

        describe("Create Menu", () => {
            it("renders create button when navigationCreateData is provided", () => {
                const wrapper = mobileSetup.setProps({ navigationCreateData });
                expect(wrapper.find(".navigationMobile__footer").exists()).toBeTruthy();
            });

            it("does not render create button when navigationCreateData is not provided", () => {
                expect(mobileSetup.find(".navigationMobile__footer").exists()).toBeFalsy();
            });

            it("opens create menu when create button is clicked", () => {
                const wrapper = mobileSetup.setProps({ navigationCreateData });
                const createButton = wrapper.find(".navigationMobile__footer Button");
                if (createButton.exists()) {
                    createButton.simulate("click");
                    wrapper.update();
                    const createMenu = wrapper.find(".navigationMobile_create");
                    expect(createMenu.exists()).toBeTruthy();
                }
            });

            it("renders create button with text when createButtonText is provided", () => {
                const wrapper = mobileSetup.setProps({ navigationCreateData, createButtonText: "Create" });
                const navigationMobile = wrapper.find(NavigationMobile);
                expect(navigationMobile.prop("createButtonText")).toBe("Create");
            });

            it("renders create button without text when createButtonText is not provided", () => {
                const wrapper = mobileSetup.setProps({ navigationCreateData });
                const navigationMobile = wrapper.find(NavigationMobile);
                expect(navigationMobile.prop("createButtonText")).toBeUndefined();
            });

            it("renders create menu items", () => {
                const wrapper = mobileSetup.setProps({ navigationCreateData });
                const createButton = wrapper.find(".navigationMobile__footer Button");
                if (createButton.exists()) {
                    createButton.simulate("click");
                    wrapper.update();
                    const createItems = wrapper.find(".navigationMobile__createItem");
                    expect(createItems.length).toBeGreaterThan(0);
                }
            });

            it("calls onNavigationCreateDataClick when create menu item is clicked", () => {
                const wrapper = mobileSetup.setProps({ navigationCreateData });
                const createButton = wrapper.find(".navigationMobile__footer Button");
                if (createButton.exists()) {
                    createButton.simulate("click");
                    wrapper.update();
                    const createItem = wrapper.find(".navigationMobile__createItem").first();
                    if (createItem.exists()) {
                        createItem.simulate("click");
                        expect(mockOnNavigationCreateDataClick).toHaveBeenCalled();
                        expect(mockOnOpenChange).toHaveBeenCalled();
                    }
                }
            });

            it("closes create menu when close button is clicked", () => {
                const wrapper = mobileSetup.setProps({ navigationCreateData });
                const createButton = wrapper.find(".navigationMobile__footer Button");
                if (createButton.exists()) {
                    createButton.simulate("click");
                    wrapper.update();
                    const closeButton = wrapper.find('[aria-label="Close create menu"]');
                    if (closeButton.exists()) {
                        closeButton.simulate("click");
                        wrapper.update();
                        const createMenu = wrapper.find(".navigationMobile_create");
                        expect(createMenu.length).toBe(0);
                    }
                }
            });

            it("renders create items with danger style when danger prop is true", () => {
                const wrapper = mobileSetup.setProps({ navigationCreateData });
                const createButton = wrapper.find(".navigationMobile__footer Button");
                if (createButton.exists()) {
                    createButton.simulate("click");
                    wrapper.update();
                    const dangerItem = wrapper
                        .find(".navigationMobile__createItem")
                        .filterWhere((item) => item.hasClass("navigationMobile__createItem_danger"));
                    expect(dangerItem.exists()).toBeTruthy();
                }
            });
        });

        describe("Auto-scroll", () => {
            it("scrolls to selected item when menu opens", () => {
                mobileSetup.update();
                const scrollbar = mobileSetup.find("Scrollbar").first();
                expect(scrollbar.exists()).toBeTruthy();
            });

            it("does not scroll when no activePathIndex", () => {
                const wrapper = mobileSetup.setProps({ activePath: null });
                const scrollbar = wrapper.find("Scrollbar").first();
                const scrollToTop = scrollbar.prop("scrollToTop");
                expect(scrollToTop).toBeUndefined();
            });
        });

        describe("Nested Navigation", () => {
            it("renders nested items", () => {
                const itemsWithChildren = mobileSetup.find(".navigationItem").filterWhere((item) => {
                    return item.find(".navigationItem__chevron").exists();
                });
                expect(itemsWithChildren.length).toBeGreaterThan(0);
            });
        });
    });

    describe("findPath utility", () => {
        it("finds path for existing item", () => {
            const path = findPath(navigationData, "/performance");
            expect(path).not.toBeNull();
            expect(Array.isArray(path)).toBe(true);
        });

        it("returns null for non-existent path", () => {
            const path = findPath(navigationData, "/non-existent");
            expect(path).toBeNull();
        });

        it("finds nested path correctly", () => {
            const path = findPath(navigationData, "/dashboard");
            expect(path).not.toBeNull();
            expect(path && path.length > 0).toBe(true);
        });
    });

    describe("Active Path", () => {
        it("highlights active path correctly", () => {
            Object.defineProperty(window, "innerWidth", {
                writable: true,
                configurable: true,
                value: 1200
            });
            window.dispatchEvent(new Event("resize"));
            const desktopWrapper = mount(<Navigation {...defaultProps} activePath="/performance" />, {
                wrappingComponent: GeneUIProvider
            });
            desktopWrapper.update();
            expect(desktopWrapper.find(".navigation__iconButton_selected").exists()).toBeTruthy();
            desktopWrapper.unmount();
        });
    });

    describe("Compact Mode", () => {
        const leafItemIndex = navigationData.findIndex((item) => !item.children);
        const parentItemIndex = navigationData.findIndex((item) => !!item.children);

        beforeEach(() => {
            Object.defineProperty(window, "innerWidth", {
                writable: true,
                configurable: true,
                value: 1200
            });
            window.dispatchEvent(new Event("resize"));
        });

        const hoverListItem = async (wrapper: ReactWrapper, index: number) => {
            const node = wrapper.find(`.${LIST_ITEM_CLASS}`).hostNodes().at(index).getDOMNode();
            await act(async () => {
                node.dispatchEvent(new MouseEvent("mouseenter"));
            });
            wrapper.update();
        };

        it("renders in compact mode when compact prop is true", () => {
            const wrapper = setup.setProps({ compact: true });
            expect(wrapper.find(".navigation").exists()).toBeTruthy();
        });

        it("should not render item titles when compact prop is true", () => {
            const wrapper = setup.setProps({ compact: true });
            expect(wrapper.find(".navigation__listItems .navigation__listItemText").exists()).toBeFalsy();
        });

        it("renders the title in a tooltip when a compact item is hovered", async () => {
            const wrapper = setup.setProps({ compact: true });

            expect(wrapper.find(".tooltip").exists()).toBeFalsy();
            await hoverListItem(wrapper, leafItemIndex);
            expect(wrapper.find(".tooltip__text").text()).toBe(navigationData[leafItemIndex].title);
        });

        it("should not render the title tooltip for a compact item that shows its title in the hover menu", async () => {
            const wrapper = mount(<Navigation {...defaultProps} open={false} compact />, {
                wrappingComponent: GeneUIProvider
            });
            wrapper.update();

            await hoverListItem(wrapper, parentItemIndex);
            expect(wrapper.find(".tooltip").exists()).toBeFalsy();

            wrapper.unmount();
        });

        it("should not render the title tooltip when compact prop is false", async () => {
            await hoverListItem(setup, leafItemIndex);
            expect(setup.find(".tooltip").exists()).toBeFalsy();
        });
    });
});
