import React, { Children, ReactElement } from "react";
import { mount, ReactWrapper } from "enzyme";

import BreadcrumbItem from "@components/molecules/Breadcrumb/BreadcrumbItem";
import { IMenuItemProps, Menu } from "@components/molecules/Menu";
import GeneUIProvider from "@components/providers/GeneUIProvider";

import Breadcrumb, { IBreadcrumbProps } from "./index";

const createBreadcrumbData = (count: number) =>
    Array.from({ length: count }, (_, i) => ({
        title: `Nav Item ${i + 1}`,
        path: `/nav-${i + 1}`
    }));

describe("Breadcrumb", () => {
    let setup: ReactWrapper<IBreadcrumbProps>;

    describe("Rendering", () => {
        beforeEach(() => {
            setup = mount(<Breadcrumb items={[]} />, {
                wrappingComponent: GeneUIProvider
            });
        });

        it("renders without crashing", () => {
            expect(setup.exists()).toBeTruthy();
        });

        it("renders className prop correctly", () => {
            const className = "test-class";
            setup.setProps({ className });

            expect(setup.find(".breadcrumb").hasClass(className)).toBeTruthy();
        });

        it("renders nav with aria-label", () => {
            expect(setup.find('nav[aria-label="breadcrumb navigation"]').exists()).toBeTruthy();
        });

        it("renders hidden measurement DOM for width calculation", () => {
            expect(setup.find(".breadcrumb__measure").exists()).toBeTruthy();
            expect(setup.find(".breadcrumb__measure").prop("aria-hidden")).toBe(true);
        });
    });

    describe("Breadcrumb items display", () => {
        it("renders single item without ellipsis", () => {
            setup = mount(<Breadcrumb items={createBreadcrumbData(1)} />, {
                wrappingComponent: GeneUIProvider
            });

            const visibleItems = setup.find("nav").find(BreadcrumbItem);
            expect(visibleItems).toHaveLength(1);
            expect(setup.find(".breadcrumb__item_hidden").exists()).toBeTruthy();
        });

        it("renders two items without ellipsis", () => {
            setup = mount(<Breadcrumb items={createBreadcrumbData(2)} />, {
                wrappingComponent: GeneUIProvider
            });

            const visibleItems = setup.find("nav").find(BreadcrumbItem);
            expect(visibleItems).toHaveLength(2);
            expect(setup.find(".breadcrumb__item_hidden").exists()).toBeTruthy();
        });

        it("renders all items when count is 6 or less and fits", () => {
            setup = mount(<Breadcrumb items={createBreadcrumbData(6)} />, {
                wrappingComponent: GeneUIProvider
            });

            const visibleItems = setup.find("nav").find(BreadcrumbItem);
            expect(visibleItems.length).toBeGreaterThanOrEqual(6);
        });

        it("shows ellipsis button when items exceed 6", () => {
            setup = mount(<Breadcrumb items={createBreadcrumbData(7)} />, {
                wrappingComponent: GeneUIProvider
            });

            const ellipsisLi = setup
                .find("li.breadcrumb__item")
                .filterWhere((n) => n.find("button").exists() && n.find(Menu).exists());
            expect(ellipsisLi.exists()).toBeTruthy();
        });

        it("renders Menu with hidden items when truncated", () => {
            setup = mount(<Breadcrumb items={createBreadcrumbData(9)} />, {
                wrappingComponent: GeneUIProvider
            });

            expect(setup.find(Menu).exists()).toBeTruthy();
        });
    });

    describe("Props", () => {
        afterEach(() => {
            jest.clearAllMocks();
        });

        it("renders an item with path as a link", () => {
            setup = mount(<Breadcrumb items={createBreadcrumbData(2)} />, {
                wrappingComponent: GeneUIProvider
            });

            const link = setup.find("nav").find(BreadcrumbItem).first().find("a.breadcrumb__link");
            expect(link.prop("href")).toBe("/nav-1");
        });

        it("calls onClick with the item and the click event", () => {
            const onClick = jest.fn();
            setup = mount(<Breadcrumb items={createBreadcrumbData(3)} onClick={onClick} />, {
                wrappingComponent: GeneUIProvider
            });

            setup.find("nav").find(BreadcrumbItem).first().find("a").simulate("click");

            expect(onClick).toHaveBeenCalledWith(
                expect.objectContaining({ title: "Nav Item 1", path: "/nav-1" }),
                expect.objectContaining({ type: "click" })
            );
        });

        it("renders an item without path as static text", () => {
            const onClick = jest.fn();
            setup = mount(
                <Breadcrumb items={[{ title: "Reports" }, { title: "Login", path: "/login" }]} onClick={onClick} />,
                { wrappingComponent: GeneUIProvider }
            );

            const item = setup.find("nav").find(BreadcrumbItem).first();
            const text = item.find("span.breadcrumb__link_static");
            expect(text.exists()).toBeTruthy();
            expect(item.find("a").exists()).toBeFalsy();
            expect(item.find("button").exists()).toBeFalsy();

            text.simulate("click");
            expect(onClick).not.toHaveBeenCalled();
        });

        it("renders the last item as the current page", () => {
            setup = mount(<Breadcrumb items={createBreadcrumbData(2)} />, {
                wrappingComponent: GeneUIProvider
            });

            const lastItem = setup.find("nav").find(BreadcrumbItem).last();
            expect(lastItem.find("span.breadcrumb__link_active").prop("aria-current")).toBe("page");
            expect(lastItem.find("a").exists()).toBeFalsy();
        });

        it("uses custom render when provided", () => {
            const render = ({ path, title }: { path?: string; title?: string }) => (
                <a href={path} data-testid="custom-link">
                    {title}
                </a>
            );
            setup = mount(
                <Breadcrumb
                    items={[
                        { title: "Home", path: "/" },
                        { title: "Current", path: "/current" }
                    ]}
                    render={render}
                />,
                { wrappingComponent: GeneUIProvider }
            );

            expect(setup.find('[data-testid="custom-link"]').exists()).toBeTruthy();
            expect(setup.find('[data-testid="custom-link"]').first().text()).toBe("Home");
        });

        it("calls render only for items with path", () => {
            const render = jest.fn(({ path, title }: { path: string; title: string }) => <a href={path}>{title}</a>);
            setup = mount(
                <Breadcrumb
                    items={[{ title: "Home", path: "/" }, { title: "Reports" }, { title: "Current", path: "/current" }]}
                    render={render}
                />,
                { wrappingComponent: GeneUIProvider }
            );

            const titles = render.mock.calls.map(([{ title }]) => title);
            expect(titles).toContain("Home");
            expect(titles).not.toContain("Reports");
            expect(titles).not.toContain("Current");
        });

        it("keeps the className and onClick of the rendered element", () => {
            const onClick = jest.fn();
            const elementOnClick = jest.fn();
            setup = mount(
                <Breadcrumb
                    items={[
                        { title: "Home", path: "/" },
                        { title: "Current", path: "/current" }
                    ]}
                    render={({ path, title }) => (
                        <a href={path} className="router-link" onClick={elementOnClick}>
                            {title}
                        </a>
                    )}
                    onClick={onClick}
                />,
                { wrappingComponent: GeneUIProvider }
            );

            const link = setup.find("nav").find("a.router-link");
            expect(link.hasClass("breadcrumb__link")).toBeTruthy();

            link.simulate("click");
            expect(elementOnClick).toHaveBeenCalledTimes(1);
            expect(onClick).toHaveBeenCalledWith(expect.objectContaining({ path: "/" }), expect.anything());
        });

        it("disables an item without path in the overflow menu", () => {
            const items = createBreadcrumbData(9).map((item, index) => (index === 4 ? { title: item.title } : item));
            setup = mount(<Breadcrumb items={items} />, {
                wrappingComponent: GeneUIProvider
            });

            // Menu mounts its items only when open: check the elements it receives
            const menuItems = Children.toArray(setup.find(Menu).prop("children")) as ReactElement<IMenuItemProps>[];
            const getMenuItem = (title: string) => menuItems.find(({ props }) => props.children === title);

            expect(getMenuItem("Nav Item 5")?.props.disabled).toBe(true);
            expect(getMenuItem("Nav Item 4")?.props.disabled).toBe(false);
        });

        it("applies iconOnly when true", () => {
            setup = mount(<Breadcrumb items={createBreadcrumbData(2)} iconOnly />, {
                wrappingComponent: GeneUIProvider
            });

            expect(setup.find(".breadcrumb__link_iconOnly").exists()).toBeTruthy();
        });
    });

    describe("Edge cases", () => {
        it("handles empty items", () => {
            setup = mount(<Breadcrumb items={[]} />, {
                wrappingComponent: GeneUIProvider
            });

            expect(setup.find(".breadcrumb__list").exists()).toBeTruthy();
            expect(setup.find(BreadcrumbItem)).toHaveLength(0);
        });

        it("renders items with path or title as identifier", () => {
            setup = mount(<Breadcrumb items={[{ title: "Root" }, { title: "Current", path: "/current" }]} />, {
                wrappingComponent: GeneUIProvider
            });

            const visibleItems = setup.find("nav").find(BreadcrumbItem);
            expect(visibleItems).toHaveLength(2);
        });
    });
});
