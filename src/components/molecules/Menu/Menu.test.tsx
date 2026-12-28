import React from "react";
import { mount, ReactWrapper } from "enzyme";
import { act } from "react-dom/test-utils";

import { CheckMark, ChevronRight, Receipt } from "@geneui/icons";

// Components
import Loader from "@components/atoms/Loader";
import Popover from "@components/atoms/Popover/Popover";
import { IMenuProps, Menu, MenuItem } from "@components/molecules/Menu";
import MenuItemButton from "@components/molecules/Menu/MenuItemButton";
import Tooltip from "@components/molecules/Tooltip";

import GeneUIProvider from "../../providers/GeneUIProvider";

describe("Menu ", () => {
    let setup: ReactWrapper<IMenuProps>;
    beforeEach(() => {
        setup = mount(
            <Menu onChange={() => {}} setPropsForPopover={() => {}} open>
                <MenuItem selected={false} danger={false} disabled={false} id="testId">
                    test
                </MenuItem>
            </Menu>,
            { wrappingComponent: GeneUIProvider }
        );
    });

    afterEach(() => {
        setup.unmount();
    });

    it("renders without crashing", () => {
        expect(setup.exists()).toBeTruthy();
    });

    it("renders open prop correctly", () => {
        expect(setup.find(Menu).exists()).toBeTruthy();
    });

    it("renders children prop correctly", () => {
        expect(setup.find(MenuItem)).toBeTruthy();
    });

    it("renders loading prop correctly", () => {
        const wrapper = setup.setProps({ loading: true });

        expect(wrapper.find(Loader)).toBeTruthy();
    });

    it("renders loadingText prop correctly", () => {
        const wrapper = setup.setProps({ loading: true, loadingText: "Loading" });

        expect(wrapper.find(Loader).contains("Loading")).toBeTruthy();
    });

    it("renders swappable prop correctly", () => {
        const wrapper = setup.setProps({ swappable: true });

        expect(wrapper.find(".menu_swappable")).toBeTruthy();
    });

    it("should close on Escape", () => {
        expect(setup.find(".menu__item").exists()).toBeTruthy();

        act(() => {
            document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        });
        setup.update();

        expect(setup.find(".menu__item").exists()).toBeFalsy();
    });

    it("should render the item title as truncatable text", () => {
        expect(setup.find(".menu__item .ellipsis-text").hostNodes().text()).toBe("test");
    });

    it("should not wrap ComponentRender content as text", () => {
        const wrapper = mount(
            <Menu setPropsForPopover={() => {}} open>
                <MenuItem id="custom" ComponentRender={() => <i className="customContent" />} />
            </Menu>,
            { wrappingComponent: GeneUIProvider }
        );

        expect(wrapper.find(".menu__item .customContent").exists()).toBeTruthy();
        expect(wrapper.find(".menu__item .ellipsis-text").exists()).toBeFalsy();
        wrapper.unmount();
    });

    it("renders icons of an item with render prop", () => {
        const wrapper = mount(
            <Menu setPropsForPopover={() => {}} open>
                <MenuItem
                    id="link"
                    IconBefore={Receipt}
                    IconAfter={ChevronRight}
                    render={({ id, title }) => <a href={`/${id}`}>{title}</a>}
                >
                    Link
                </MenuItem>
            </Menu>,
            { wrappingComponent: GeneUIProvider }
        );

        const link = wrapper.find("a.menu__item");
        expect(link.find(".menu__cell").find(Receipt).exists()).toBeTruthy();
        expect(link.find(ChevronRight).exists()).toBeTruthy();
        expect(link.find(".menu__cell .ellipsis-text").hostNodes().text()).toBe("Link");
        wrapper.unmount();
    });

    it("renders the selected check mark of an item with render prop", () => {
        const wrapper = mount(
            <Menu setPropsForPopover={() => {}} open>
                <MenuItem id="link" selected render={({ id, title }) => <a href={`/${id}`}>{title}</a>}>
                    Link
                </MenuItem>
            </Menu>,
            { wrappingComponent: GeneUIProvider }
        );

        expect(wrapper.find("a.menu__item").find(CheckMark).exists()).toBeTruthy();
        wrapper.unmount();
    });

    it("should render the header title as truncatable text with tooltip", () => {
        const wrapper = mount(<MenuItemButton type="header" onItemClickHandler={() => {}} title="Header title" />, {
            wrappingComponent: GeneUIProvider
        });

        expect(wrapper.find(".menu__headerTitle.ellipsis-text").last().text()).toBe("Header title");
        expect(wrapper.find(Tooltip).prop("text")).toBe("Header title");
        wrapper.unmount();
    });

    it.each<IMenuProps["size"]>(["large", "medium", "small"])("should have %s size", (size) => {
        const wrapper = setup.setProps({ size });
        expect(wrapper.find(`menu__body_size_${size}`)).toBeTruthy();
    });

    it.each<IMenuProps["position"]>([
        "bottom-center",
        "bottom-left",
        "bottom-right",
        "left-bottom",
        "left-center",
        "left-top",
        "right-bottom",
        "right-center",
        "right-top",
        "top-center",
        "top-left",
        "top-right",
        "auto"
    ])("should have %s position", (position) => {
        const wrapper = setup.setProps({ position });
        expect(wrapper.find(Popover).props().position).toBe(position);
    });
});
