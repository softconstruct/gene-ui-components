import React, { useState } from "react";
import { mount, ReactWrapper } from "enzyme";
import { act } from "react-dom/test-utils";

// Components
import Scrollbar from "@components/atoms/Scrollbar";
import GeneUIProvider from "@components/providers/GeneUIProvider";

import { navigationCreateData, navigationData } from "../../../../stories/data/__navigation";
import Navigation, { INavigationProps } from "./index";
import { findPath, INavigationData } from "./Navigation";
import NavigationMobile from "./NavigationMobile/NavigationMobile";

const LIST_ITEM_CLASS = "navigation__listItem";
const LIST_BUTTON = ".navigation__listItems button.navigation__iconButton";
const MORE_BUTTON = 'button[aria-label="More"]';
const MORE_MENU_ITEM = 'button[role="menuitem"]';
const OPENED_MENU = "div.navigation__menu";
const HOVER_MENU = "div.navigation__content";
const MENU_HEADER = ".navigation__header h3";
const MENU_ITEM = ".navigationItem__button";
const MOBILE_LIST = ".navigationMobile__list";
const CREATE_BUTTON = ".navigationMobile__footer button";
const CREATE_ITEM = "button.navigationMobile__createItem";
const CREATE_ITEM_DANGER = "navigationMobile__createItem_danger";
const CLOSE_NAVIGATION_BUTTON = 'button[aria-label="Close navigation"]';
const RESIZE_DEBOUNCE = 100;
const PARENT_ITEM_TITLE = "Reports";
const PARENT_ITEM_CHILD = { title: "Monthly Reports", path: "/monthlyReports" };
const LEAF_ITEM = { title: "Help Center 1", path: "/helpCenter1" };

const SELECTED_MENU_ITEM_CLASS = "navigationItem__button_selected";
const SIBLING_GROUPS_DATA: INavigationData[] = [
    {
        title: "Group",
        children: [
            {
                title: "A",
                children: [
                    { title: "a1", path: "/a1" },
                    { title: "a2", path: "/a2" }
                ]
            },
            {
                title: "B",
                children: [
                    { title: "b1", path: "/b1" },
                    { title: "b2", path: "/b2" }
                ]
            }
        ]
    }
];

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

const findMobileScrollbar = (wrapper: ReactWrapper) =>
    wrapper.find(Scrollbar).filterWhere((scrollbar) => scrollbar.prop("className") === "navigationMobile__scrollbar");

const findListButton = (wrapper: ReactWrapper, title: string) => wrapper.find(`${LIST_BUTTON}[aria-label="${title}"]`);

const findMenuItem = (wrapper: ReactWrapper, menu: string, title: string) =>
    wrapper.find(`${menu} ${MENU_ITEM}`).filterWhere((item) => item.text() === title);

const hoverListButton = async (wrapper: ReactWrapper, title: string) => {
    findListButton(wrapper, title).simulate("mouseenter");
    wrapper.update();
    await act(async () => {
        findListButton(wrapper, title).getDOMNode().dispatchEvent(new MouseEvent("mouseenter"));
    });
    wrapper.update();
};

const renderLink: INavigationProps["render"] = (linkData) => <a href={linkData.path}>{linkData.title}</a>;

const clickOutside = () => {
    act(() => {
        document.body.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    });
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
        let mountedWrapper: ReactWrapper | null = null;

        const mountNavigation = (element: React.JSX.Element) => {
            const wrapper = mount(element, { wrappingComponent: GeneUIProvider });
            mountedWrapper = wrapper;
            wrapper.update();
            return wrapper;
        };

        beforeEach(() => {
            // Ensure desktop mode
            Object.defineProperty(window, "innerWidth", {
                writable: true,
                configurable: true,
                value: 1200
            });
            window.dispatchEvent(new Event("resize"));
        });

        afterEach(() => {
            try {
                mountedWrapper?.unmount();
            } finally {
                mountedWrapper = null;
                jest.restoreAllMocks();
                jest.useRealTimers();
            }
        });

        it("renders navigation when not mobile", () => {
            expect(setup.find(".navigation__list").exists()).toBeTruthy();
        });

        it("calls onClick when item is clicked", () => {
            const wrapper = mountNavigation(<Navigation {...defaultProps} />);

            findListButton(wrapper, LEAF_ITEM.title).simulate("click");

            expect(mockOnClick).toHaveBeenCalledWith(LEAF_ITEM.path);
        });

        it("should not call onClick when an item without a path is clicked", () => {
            const wrapper = mountNavigation(<Navigation {...defaultProps} />);

            findListButton(wrapper, PARENT_ITEM_TITLE).simulate("click");

            expect(mockOnClick).not.toHaveBeenCalled();
        });

        it("renders the item menu when an item with children is clicked", () => {
            const wrapper = mountNavigation(<Navigation {...defaultProps} open={false} />);

            findListButton(wrapper, PARENT_ITEM_TITLE).simulate("click");
            wrapper.update();

            expect(wrapper.find(`${OPENED_MENU} ${MENU_HEADER}`).text()).toBe(PARENT_ITEM_TITLE);
        });

        it("should not render the item menu when an item without children is clicked", () => {
            const wrapper = mountNavigation(<Navigation {...defaultProps} activePath={PARENT_ITEM_CHILD.path} />);

            expect(wrapper.find(OPENED_MENU).exists()).toBeTruthy();

            findListButton(wrapper, LEAF_ITEM.title).simulate("click");
            wrapper.update();

            expect(wrapper.find(OPENED_MENU).exists()).toBeFalsy();
        });

        it("calls onClick when a menu item is clicked", () => {
            const wrapper = mountNavigation(<Navigation {...defaultProps} activePath="/2023Highlights" />);

            findMenuItem(wrapper, OPENED_MENU, PARENT_ITEM_CHILD.title).simulate("click");

            expect(mockOnClick).toHaveBeenCalledWith(PARENT_ITEM_CHILD.path);
        });

        it("renders the selected menu item when activePath is a nested path", () => {
            const wrapper = mountNavigation(<Navigation {...defaultProps} activePath={PARENT_ITEM_CHILD.path} />);

            expect(
                findMenuItem(wrapper, OPENED_MENU, PARENT_ITEM_CHILD.title).hasClass("navigationItem__button_selected")
            ).toBeTruthy();
        });

        it("should have disabled item when the item is disabled", () => {
            const data: INavigationData[] = navigationData.map((item) =>
                item.title === PARENT_ITEM_TITLE ? { ...item, disabled: true } : item
            );
            const wrapper = mountNavigation(<Navigation {...defaultProps} navigationData={data} />);
            const disabledButton = findListButton(wrapper, PARENT_ITEM_TITLE);

            expect(disabledButton.prop("disabled")).toBeTruthy();
            expect(disabledButton.hasClass("navigation__iconButton_disabled")).toBeTruthy();
        });

        it("should not render the menu title for an item without a title", () => {
            const data: INavigationData[] = [{ title: "", children: [PARENT_ITEM_CHILD] }];
            const wrapper = mountNavigation(
                <Navigation {...defaultProps} navigationData={data} activePath={PARENT_ITEM_CHILD.path} />
            );

            expect(findMenuItem(wrapper, OPENED_MENU, PARENT_ITEM_CHILD.title).exists()).toBeTruthy();
            expect(wrapper.find(`${OPENED_MENU} .navigation__header`).exists()).toBeFalsy();
        });

        it("renders only the item on the active path as selected in sibling groups", () => {
            const wrapper = mountNavigation(
                <Navigation {...defaultProps} navigationData={SIBLING_GROUPS_DATA} activePath="/a2" />
            );

            findMenuItem(wrapper, OPENED_MENU, "B").simulate("click");
            wrapper.update();

            expect(findMenuItem(wrapper, OPENED_MENU, "a2").hasClass(SELECTED_MENU_ITEM_CLASS)).toBeTruthy();
            expect(findMenuItem(wrapper, OPENED_MENU, "b2").hasClass(SELECTED_MENU_ITEM_CLASS)).toBeFalsy();
        });

        it("should not render a chevron for a nested item with an empty children array", () => {
            const data: INavigationData[] = [
                { title: "Group", children: [{ title: "Empty", path: "/empty", children: [] }] }
            ];
            const wrapper = mountNavigation(<Navigation {...defaultProps} navigationData={data} activePath="/empty" />);
            const menuItem = findMenuItem(wrapper, OPENED_MENU, "Empty");

            expect(menuItem.find(".navigationItem__chevron").exists()).toBeFalsy();
            expect(menuItem.hasClass("navigationItem__button_selected_noChildren")).toBeTruthy();
        });

        it("renders More menu when items exceed maxVisibleItems", () => {
            mockFittingItems(() => 3);
            const wrapper = mountNavigation(<Navigation {...defaultProps} />);

            expect(wrapper.find(MORE_BUTTON).exists()).toBeTruthy();
        });

        it("should not render create button when navigationCreateData is empty", () => {
            const wrapper = mountNavigation(<Navigation {...defaultProps} navigationCreateData={[]} />);

            expect(wrapper.find(".navigation__addButton").exists()).toBeFalsy();
        });

        it("renders create button when navigationCreateData is provided", () => {
            const wrapper = setup.setProps({ navigationCreateData });
            expect(wrapper.find(".navigation__addButton").exists()).toBeTruthy();
        });

        it("renders createButtonText prop as the label of the create button", () => {
            const createButtonText = "Create";
            const wrapper = mountNavigation(
                <Navigation
                    {...defaultProps}
                    navigationCreateData={navigationCreateData}
                    createButtonText={createButtonText}
                />
            );

            expect(wrapper.find("button.navigation__addButton").prop("aria-label")).toBe(createButtonText);
        });

        it("calls onNavigationCreateDataClick when create menu item is clicked", () => {
            const [createItem] = navigationCreateData;
            const wrapper = mountNavigation(
                <Navigation {...defaultProps} navigationCreateData={navigationCreateData} />
            );

            wrapper.find("button.navigation__addButton").simulate("click");
            wrapper.update();
            wrapper
                .find(MORE_MENU_ITEM)
                .filterWhere((item) => item.text() === createItem.title)
                .simulate("click");

            expect(mockOnNavigationCreateDataClick).toHaveBeenCalledWith(
                expect.objectContaining({ id: createItem.id, title: createItem.title })
            );
        });

        it("renders without navigationData prop", () => {
            const wrapper = mount(<Navigation />, { wrappingComponent: GeneUIProvider });
            wrapper.update();

            expect(wrapper.find(`.${LIST_ITEM_CLASS}`).exists()).toBeFalsy();

            wrapper.unmount();
        });

        describe("Hover menu", () => {
            it("renders the item menu when an item with children is hovered", async () => {
                const wrapper = mountNavigation(<Navigation {...defaultProps} open={false} />);

                await hoverListButton(wrapper, PARENT_ITEM_TITLE);

                expect(wrapper.find(`${HOVER_MENU} ${MENU_HEADER}`).text()).toBe(PARENT_ITEM_TITLE);
                expect(findMenuItem(wrapper, HOVER_MENU, PARENT_ITEM_CHILD.title).exists()).toBeTruthy();
            });

            it("should not render the hover menu when an item without children is hovered", async () => {
                const wrapper = mountNavigation(<Navigation {...defaultProps} open={false} />);

                await hoverListButton(wrapper, PARENT_ITEM_TITLE);
                await hoverListButton(wrapper, LEAF_ITEM.title);

                expect(wrapper.find(HOVER_MENU).exists()).toBeFalsy();
            });

            it("should not render the hover menu when the item menu is opened", async () => {
                const wrapper = mountNavigation(<Navigation {...defaultProps} activePath="/2023Highlights" />);

                await hoverListButton(wrapper, "Users");

                expect(wrapper.find(HOVER_MENU).exists()).toBeFalsy();
            });

            it("calls onClick and renders the item menu when a hover menu item is clicked", async () => {
                const wrapper = mountNavigation(<Navigation {...defaultProps} open={false} />);

                await hoverListButton(wrapper, PARENT_ITEM_TITLE);
                findMenuItem(wrapper, HOVER_MENU, PARENT_ITEM_CHILD.title).simulate("click");
                wrapper.update();

                expect(mockOnClick).toHaveBeenCalledWith(PARENT_ITEM_CHILD.path);
                expect(wrapper.find(`${OPENED_MENU} ${MENU_HEADER}`).text()).toBe(PARENT_ITEM_TITLE);
                expect(wrapper.find(HOVER_MENU).exists()).toBeFalsy();
            });

            it("renders the item menu when a hover menu item is clicked without onClick prop", async () => {
                const wrapper = mountNavigation(<Navigation navigationData={navigationData} open={false} />);

                await hoverListButton(wrapper, PARENT_ITEM_TITLE);
                findMenuItem(wrapper, HOVER_MENU, PARENT_ITEM_CHILD.title).simulate("click");
                wrapper.update();

                expect(wrapper.find(`${OPENED_MENU} ${MENU_HEADER}`).text()).toBe(PARENT_ITEM_TITLE);
                expect(wrapper.find(HOVER_MENU).exists()).toBeFalsy();
            });

            it("should not render the hover menu when navigationData gets shorter than the hovered item", async () => {
                const wrapper = mountNavigation(<Navigation {...defaultProps} open={false} />);

                await hoverListButton(wrapper, "Billing");
                wrapper.setProps({ navigationData: navigationData.slice(0, 2) });
                wrapper.update();

                expect(findVisibleItems(wrapper)).toHaveLength(2);
                expect(wrapper.find(HOVER_MENU).exists()).toBeFalsy();
            });

            it("renders the item menu when a hovered item is clicked", async () => {
                const wrapper = mountNavigation(<Navigation {...defaultProps} open={false} />);

                await hoverListButton(wrapper, PARENT_ITEM_TITLE);
                findListButton(wrapper, PARENT_ITEM_TITLE).simulate("click");
                wrapper.update();

                expect(wrapper.find(`${OPENED_MENU} ${MENU_HEADER}`).text()).toBe(PARENT_ITEM_TITLE);
                expect(wrapper.find(HOVER_MENU).exists()).toBeFalsy();
            });
        });

        describe("Render", () => {
            const findListLink = (wrapper: ReactWrapper, title: string) =>
                wrapper.find(`.navigation__listItems a.navigation__iconButton[aria-label="${title}"]`);

            it("renders the items that have a path with the render prop", () => {
                const wrapper = mountNavigation(
                    <Navigation {...defaultProps} render={renderLink} activePath="/2023Highlights" />
                );

                expect(findListLink(wrapper, LEAF_ITEM.title).prop("href")).toBe(LEAF_ITEM.path);
                expect(findListButton(wrapper, PARENT_ITEM_TITLE).exists()).toBeTruthy();
                expect(findMenuItem(wrapper, OPENED_MENU, PARENT_ITEM_CHILD.title).prop("href")).toBe(
                    PARENT_ITEM_CHILD.path
                );
            });

            it("calls render with the link data of the item", () => {
                const render = jest.fn(renderLink);
                mountNavigation(<Navigation {...defaultProps} render={render} activePath={LEAF_ITEM.path} />);

                expect(render).toHaveBeenCalledWith(expect.objectContaining({ ...LEAF_ITEM, isActive: true }));
                expect(render).toHaveBeenCalledWith(
                    expect.objectContaining({ title: "Help Center 2", path: "/helpCenter2", isActive: false })
                );
            });

            it("calls onClick when an item rendered with the render prop is clicked", () => {
                const wrapper = mountNavigation(<Navigation {...defaultProps} render={renderLink} />);

                findListLink(wrapper, LEAF_ITEM.title).simulate("click");

                expect(mockOnClick).toHaveBeenCalledWith(LEAF_ITEM.path);
            });

            it("should not have the hidden items rendered with the render prop in the tab order", () => {
                mockFittingItems(() => 3);
                const wrapper = mountNavigation(<Navigation {...defaultProps} render={renderLink} />);
                const hiddenLink = findListLink(wrapper, LEAF_ITEM.title);

                expect(hiddenLink.prop("tabIndex")).toBe(-1);
                expect(hiddenLink.closest(`.${LIST_ITEM_CLASS}`).prop("aria-hidden")).toBeTruthy();
            });

            it("renders the visible items rendered with the render prop in the tab order", () => {
                const wrapper = mountNavigation(<Navigation {...defaultProps} render={renderLink} />);
                const visibleLink = findListLink(wrapper, LEAF_ITEM.title);

                expect(visibleLink.prop("tabIndex")).toBeUndefined();
                expect(visibleLink.closest(`.${LIST_ITEM_CLASS}`).prop("aria-hidden")).toBeUndefined();
            });

            it("should not have a disabled item rendered with the render prop in the tab order", () => {
                const data: INavigationData[] = navigationData.map((item) =>
                    item.title === LEAF_ITEM.title ? { ...item, disabled: true } : item
                );
                const wrapper = mountNavigation(
                    <Navigation {...defaultProps} navigationData={data} render={renderLink} />
                );
                const disabledLink = findListLink(wrapper, LEAF_ITEM.title);

                expect(disabledLink.prop("tabIndex")).toBe(-1);
                expect(disabledLink.prop("aria-disabled")).toBeTruthy();
            });

            it("renders buttons when render does not return an element", () => {
                const wrapper = mountNavigation(
                    <Navigation {...defaultProps} render={() => null} activePath="/2023Highlights" />
                );

                expect(findListButton(wrapper, LEAF_ITEM.title).exists()).toBeTruthy();
                expect(findMenuItem(wrapper, OPENED_MENU, PARENT_ITEM_CHILD.title).name()).toBe("button");
            });
        });

        describe("Open", () => {
            const parentItem = navigationData[1];
            const activePath = "/2023Highlights";

            const findMenuTitle = (wrapper: ReactWrapper) => wrapper.find(`${OPENED_MENU} ${MENU_HEADER}`);

            it("renders the active item menu on mount when open prop is true", () => {
                const wrapper = mountNavigation(<Navigation {...defaultProps} open activePath={activePath} />);

                expect(findMenuTitle(wrapper).text()).toBe(parentItem.title);
            });

            it("should not render the active item menu on mount when open prop is false", () => {
                const wrapper = mountNavigation(<Navigation {...defaultProps} open={false} activePath={activePath} />);

                expect(wrapper.find(OPENED_MENU).exists()).toBeFalsy();
            });

            it("renders the active item menu when open prop becomes true", () => {
                const wrapper = mountNavigation(<Navigation {...defaultProps} open={false} activePath={activePath} />);

                wrapper.setProps({ open: true });
                wrapper.update();

                expect(findMenuTitle(wrapper).text()).toBe(parentItem.title);
            });

            it("should not render the active item menu when open prop becomes false", () => {
                const wrapper = mountNavigation(<Navigation {...defaultProps} open activePath={activePath} />);

                wrapper.setProps({ open: false });
                wrapper.update();

                expect(wrapper.find(OPENED_MENU).exists()).toBeFalsy();
            });

            it("renders the active item menu after switching to mobile and back when open prop is true", () => {
                jest.useFakeTimers();
                const wrapper = mountNavigation(<Navigation {...defaultProps} open activePath={activePath} />);

                resizeWindow("innerWidth", 500);
                wrapper.update();

                expect(wrapper.find(OPENED_MENU).exists()).toBeFalsy();

                resizeWindow("innerWidth", 1200);
                wrapper.update();

                expect(findMenuTitle(wrapper).text()).toBe(parentItem.title);
            });
        });

        describe("Direction", () => {
            const directions = [
                ["ltr", "right"],
                ["rtl", "left"]
            ];

            const mountWithDirection = (direction: string, element: React.JSX.Element) => {
                document.dir = direction;
                return mountNavigation(element);
            };

            const findPopover = (wrapper: ReactWrapper) => wrapper.find(".popover").hostNodes();

            afterEach(() => {
                document.dir = "";
            });

            it.each([
                ["ltr", false],
                ["rtl", true]
            ])("renders the item chevrons for %s direction with mirrored: %s", (direction, isMirrored) => {
                const wrapper = mountWithDirection(
                    direction,
                    <Navigation {...defaultProps} activePath="/2023Highlights" />
                );
                const chevrons = wrapper.find(`${OPENED_MENU} .navigationItem__chevron`).hostNodes();

                expect(chevrons.exists()).toBeTruthy();
                expect(
                    chevrons.everyWhere((chevron) => chevron.hasClass("navigationItem__chevron_rtl") === isMirrored)
                ).toBeTruthy();
            });

            it.each(directions)("renders the hover menu for %s direction on the %s side", async (direction, side) => {
                const wrapper = mountWithDirection(direction, <Navigation {...defaultProps} open={false} />);

                await hoverListButton(wrapper, PARENT_ITEM_TITLE);

                expect(findPopover(wrapper).hasClass(`popover_position_${side}`)).toBeTruthy();
            });

            it.each(directions)("renders the More menu for %s direction on the %s side", (direction, side) => {
                mockFittingItems(() => 3);
                const wrapper = mountWithDirection(direction, <Navigation {...defaultProps} />);

                wrapper.find(MORE_BUTTON).simulate("click");
                wrapper.update();

                expect(findPopover(wrapper).hasClass(`popover_position_${side}`)).toBeTruthy();
            });

            it.each(directions)("renders the create menu for %s direction on the %s side", (direction, side) => {
                const wrapper = mountWithDirection(
                    direction,
                    <Navigation {...defaultProps} navigationCreateData={navigationCreateData} />
                );

                wrapper.find("button.navigation__addButton").simulate("click");
                wrapper.update();

                expect(findPopover(wrapper).hasClass(`popover_position_${side}`)).toBeTruthy();
            });
        });

        describe("More menu", () => {
            const lastItemTitle = navigationData[navigationData.length - 1].title;
            const initialHeight = window.innerHeight;

            afterEach(() => {
                Object.defineProperty(window, "innerHeight", {
                    writable: true,
                    configurable: true,
                    value: initialHeight
                });
            });

            it("renders moreMenuTitle prop correctly", () => {
                const moreMenuTitle = "Other";
                mockFittingItems(() => 10);
                const wrapper = mountNavigation(<Navigation {...defaultProps} moreMenuTitle={moreMenuTitle} />);

                expect(wrapper.find(`button[aria-label="${moreMenuTitle}"]`).exists()).toBeTruthy();
                expect(wrapper.find(MORE_BUTTON).exists()).toBeFalsy();
            });

            it("renders the More menu items with the render prop", () => {
                mockFittingItems(() => 10);
                const wrapper = mountNavigation(<Navigation {...defaultProps} render={renderLink} />);

                wrapper.find(MORE_BUTTON).simulate("click");
                wrapper.update();
                const menuLink = wrapper
                    .find(`a[href="${navigationData[navigationData.length - 2].path}"]`)
                    .filterWhere((link) => !link.closest(".navigation__listItems").exists());

                expect(menuLink.exists()).toBeTruthy();
            });

            it("renders the item menu when an item with children is clicked in the More menu", () => {
                mockFittingItems(() => 10);
                const wrapper = mountNavigation(<Navigation {...defaultProps} open={false} />);

                wrapper.find(MORE_BUTTON).simulate("click");
                wrapper.update();
                wrapper
                    .find(MORE_MENU_ITEM)
                    .filterWhere((item) => item.text() === lastItemTitle)
                    .simulate("click");
                wrapper.update();

                expect(wrapper.find(`${OPENED_MENU} ${MENU_HEADER}`).text()).toBe(lastItemTitle);
                expect(mockOnClick).not.toHaveBeenCalled();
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
            jest.restoreAllMocks();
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
                mobileSetup.find(CLOSE_NAVIGATION_BUTTON).simulate("click");

                expect(mockOnOpenChange).toHaveBeenCalledWith(false);
            });

            it("calls onOpenChange when clicking outside", () => {
                const onOpenChange = jest.fn();
                mobileSetup.setProps({ onOpenChange });

                clickOutside();

                expect(onOpenChange).toHaveBeenCalledTimes(1);
                expect(onOpenChange).toHaveBeenCalledWith(false);
            });

            it("should not call onOpenChange when clicking outside while the create menu is opened", () => {
                const onOpenChange = jest.fn();
                const wrapper = mobileSetup.setProps({ navigationCreateData, onOpenChange });
                wrapper.find(CREATE_BUTTON).simulate("click");
                wrapper.update();

                clickOutside();
                wrapper.update();

                expect(wrapper.find(CREATE_ITEM).exists()).toBeFalsy();
                expect(onOpenChange).not.toHaveBeenCalled();
            });
        });

        describe("Navigation Items", () => {
            it("renders all items", () => {
                expect(mobileSetup.find(".navigationMobile__itemWrapper")).toHaveLength(navigationData.length);
            });

            it("calls onClick when item without children is clicked", () => {
                findMenuItem(mobileSetup, MOBILE_LIST, LEAF_ITEM.title).simulate("click");

                expect(mockOnClick).toHaveBeenCalledWith(LEAF_ITEM.path);
                expect(mockOnOpenChange).toHaveBeenCalledWith(false);
            });

            it("does not close menu when clicking item with children", () => {
                findMenuItem(mobileSetup, MOBILE_LIST, PARENT_ITEM_TITLE).simulate("click");
                mobileSetup.update();

                expect(findMenuItem(mobileSetup, MOBILE_LIST, PARENT_ITEM_TITLE).prop("aria-expanded")).toBeTruthy();
                expect(findMenuItem(mobileSetup, MOBILE_LIST, PARENT_ITEM_CHILD.title).exists()).toBeTruthy();
                expect(mockOnClick).not.toHaveBeenCalled();
                expect(mockOnOpenChange).not.toHaveBeenCalled();
            });

            it("should not render the children of a collapsed item", () => {
                expect(findMenuItem(mobileSetup, MOBILE_LIST, PARENT_ITEM_TITLE).prop("aria-expanded")).toBeFalsy();
                expect(findMenuItem(mobileSetup, MOBILE_LIST, PARENT_ITEM_CHILD.title).exists()).toBeFalsy();
            });

            it("highlights selected item", () => {
                expect(
                    findMenuItem(mobileSetup, MOBILE_LIST, "Performance").hasClass("navigationItem__button_selected")
                ).toBeTruthy();
            });

            it("renders only the item on the active path as selected in sibling groups", () => {
                const wrapper = mobileSetup.setProps({ navigationData: SIBLING_GROUPS_DATA, activePath: "/a2" });
                wrapper.update();

                findMenuItem(wrapper, MOBILE_LIST, "B").simulate("click");
                wrapper.update();

                expect(findMenuItem(wrapper, MOBILE_LIST, "a2").hasClass(SELECTED_MENU_ITEM_CLASS)).toBeTruthy();
                expect(findMenuItem(wrapper, MOBILE_LIST, "b2").hasClass(SELECTED_MENU_ITEM_CLASS)).toBeFalsy();
            });

            it("should have disabled item when the item is disabled", () => {
                const data: INavigationData[] = navigationData.map((item) =>
                    item.title === PARENT_ITEM_TITLE ? { ...item, disabled: true } : item
                );
                const wrapper = mobileSetup.setProps({ navigationData: data });
                const disabledItem = findMenuItem(wrapper, MOBILE_LIST, PARENT_ITEM_TITLE);

                expect(disabledItem.prop("disabled")).toBeTruthy();
                expect(disabledItem.hasClass("navigationItem__button_disabled")).toBeTruthy();
            });

            it("renders the items that have a path with the render prop", () => {
                const wrapper = mobileSetup.setProps({ render: renderLink });

                expect(findMenuItem(wrapper, MOBILE_LIST, LEAF_ITEM.title).prop("href")).toBe(LEAF_ITEM.path);
                expect(findMenuItem(wrapper, MOBILE_LIST, PARENT_ITEM_TITLE).name()).toBe("button");
            });
        });

        describe("Create Menu", () => {
            const openCreateMenu = () => {
                const wrapper = mobileSetup.setProps({ navigationCreateData });
                wrapper.find(CREATE_BUTTON).simulate("click");
                wrapper.update();
                return wrapper;
            };

            it("renders create button when navigationCreateData is provided", () => {
                const wrapper = mobileSetup.setProps({ navigationCreateData });
                expect(wrapper.find(".navigationMobile__footer").exists()).toBeTruthy();
            });

            it("does not render create button when navigationCreateData is not provided", () => {
                expect(mobileSetup.find(".navigationMobile__footer").exists()).toBeFalsy();
            });

            it("does not render create button when navigationCreateData is empty", () => {
                const wrapper = mobileSetup.setProps({ navigationCreateData: [] });
                expect(wrapper.find(".navigationMobile__footer").exists()).toBeFalsy();
            });

            it("opens create menu when create button is clicked", () => {
                const wrapper = mobileSetup.setProps({ navigationCreateData });

                expect(wrapper.find(CREATE_ITEM).exists()).toBeFalsy();

                wrapper.find(CREATE_BUTTON).simulate("click");
                wrapper.update();

                expect(wrapper.find(CREATE_ITEM).exists()).toBeTruthy();
            });

            it("renders create button with text when createButtonText is provided", () => {
                const wrapper = mobileSetup.setProps({ navigationCreateData, createButtonText: "Create" });
                expect(wrapper.find(CREATE_BUTTON).text()).toBe("Create");
            });

            it("renders create button without text when createButtonText is not provided", () => {
                const wrapper = mobileSetup.setProps({ navigationCreateData });
                expect(wrapper.find(CREATE_BUTTON).text()).toBe("");
            });

            it("renders create menu items", () => {
                const wrapper = openCreateMenu();

                expect(wrapper.find(CREATE_ITEM).map((item) => item.text())).toEqual(
                    navigationCreateData.map((item) => item.title)
                );
            });

            it("calls onNavigationCreateDataClick when create menu item is clicked", () => {
                const wrapper = openCreateMenu();

                wrapper.find(CREATE_ITEM).first().simulate("click");
                wrapper.update();

                expect(mockOnNavigationCreateDataClick).toHaveBeenCalledWith(navigationCreateData[0]);
                expect(mockOnOpenChange).toHaveBeenCalledWith(false);
                expect(wrapper.find(CREATE_ITEM).exists()).toBeFalsy();
            });

            it("closes create menu when close button is clicked", () => {
                const wrapper = openCreateMenu();

                wrapper.find('button[aria-label="Close create menu"]').simulate("click");
                wrapper.update();

                expect(wrapper.find(CREATE_ITEM).exists()).toBeFalsy();
                expect(mockOnOpenChange).not.toHaveBeenCalled();
            });

            it("closes create menu when navigation close button is clicked", () => {
                const wrapper = openCreateMenu();

                wrapper.find(CLOSE_NAVIGATION_BUTTON).simulate("click");
                wrapper.update();

                expect(wrapper.find(CREATE_ITEM).exists()).toBeFalsy();
                expect(mockOnOpenChange).toHaveBeenCalledWith(false);
            });

            it("renders create items with danger style when danger prop is true", () => {
                const wrapper = openCreateMenu();
                const dangerItems = wrapper
                    .find(CREATE_ITEM)
                    .filterWhere((item) => !!item.hasClass(CREATE_ITEM_DANGER));

                expect(dangerItems.map((item) => item.text())).toEqual(
                    navigationCreateData.filter((item) => item.danger).map((item) => item.title)
                );
            });

            it("should have disabled create item when the item is disabled", () => {
                const wrapper = mobileSetup.setProps({
                    navigationCreateData: [{ ...navigationCreateData[0], disabled: true }]
                });
                wrapper.find(CREATE_BUTTON).simulate("click");
                wrapper.update();
                const createItem = wrapper.find(CREATE_ITEM);

                expect(createItem.prop("disabled")).toBeTruthy();
                expect(createItem.hasClass("navigationMobile__createItem_disabled")).toBeTruthy();
            });
        });

        describe("Auto-scroll", () => {
            it("scrolls to selected item when menu opens", async () => {
                const itemTop = 500;
                const itemHeight = 40;
                const listHeight = 300;
                jest.spyOn(HTMLElement.prototype, "offsetTop", "get").mockReturnValue(itemTop);
                jest.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(itemHeight);
                jest.spyOn(Element.prototype, "clientHeight", "get").mockImplementation(function getClientHeight(
                    this: Element
                ) {
                    return this.classList.contains("navigationMobile__content") ? listHeight : 2000;
                });

                await act(async () => {
                    await new Promise((resolve) => {
                        requestAnimationFrame(resolve);
                    });
                });
                mobileSetup.update();

                expect(findMobileScrollbar(mobileSetup).prop("scrollToTop")).toBe(
                    itemTop - listHeight / 2 + itemHeight / 2
                );
            });

            it("does not scroll when no activePathIndex", () => {
                const wrapper = mobileSetup.setProps({ activePath: null });
                const scrollbar = findMobileScrollbar(wrapper);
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
            expect(findPath(navigationData, LEAF_ITEM.path)).toEqual([7]);
        });

        it("returns null for non-existent path", () => {
            const path = findPath(navigationData, "/non-existent");
            expect(path).toBeNull();
        });

        it("finds nested path correctly", () => {
            expect(findPath(navigationData, "/performance")).toEqual([0, 0, 1]);
            expect(findPath(navigationData, "/dashboard")).toEqual([0, 0, 0, 0]);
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

        afterEach(() => {
            document.dir = "";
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

        it.each([
            ["ltr", "right"],
            ["rtl", "left"]
        ])("renders the title tooltip for %s direction on the %s side", async (direction, side) => {
            document.dir = direction;
            const wrapper = mount(<Navigation {...defaultProps} compact />, { wrappingComponent: GeneUIProvider });
            wrapper.update();

            await hoverListItem(wrapper, leafItemIndex);
            const hasSideClass = wrapper.find(".tooltip").hostNodes().hasClass(`tooltip_position_${side}`);

            wrapper.unmount();

            expect(hasSideClass).toBeTruthy();
        });
    });
});
