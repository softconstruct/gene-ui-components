import React from "react";
import { mount, ReactWrapper } from "enzyme";
import { act } from "react-dom/test-utils";

// Components
import { Menu } from "@components/molecules/Menu";
import GeneUIProvider from "@components/providers/GeneUIProvider";

import { DataTableOverflowAction, IDataTableAction } from "../types";
import OverflowActions from "./OverflowActions";

const TestIcon = () => <svg />;

const createActions = (count: number): IDataTableAction[] =>
    Array.from({ length: count }, (_, index) => ({
        id: `action${index}`,
        Icon: TestIcon,
        title: `Action ${index}`,
        onClick: jest.fn()
    }));

const mountActions = (actions: DataTableOverflowAction[], onOpenChange?: (open: boolean) => void) =>
    mount(
        <OverflowActions actions={actions} maxVisible={3} moreLabel="More" type="row" onOpenChange={onOpenChange} />,
        {
            wrappingComponent: GeneUIProvider
        }
    );

const getMoreButton = (wrapper: ReactWrapper) => wrapper.find("button[aria-label='More']");
const getMenuItems = (wrapper: ReactWrapper) => wrapper.find("button.menu__item");

const click = (wrapper: ReactWrapper, getTarget: () => ReactWrapper) => {
    act(() => {
        getTarget().simulate("click");
    });
    wrapper.update();
};

describe("OverflowActions", () => {
    it("should render without crashing", () => {
        const wrapper = mountActions(createActions(1));

        expect(wrapper.find(".overflowActions").exists()).toBeTruthy();
        wrapper.unmount();
    });

    it("should render nothing without actions", () => {
        const wrapper = mountActions([]);

        expect(wrapper.find(".overflowActions").exists()).toBeFalsy();
        wrapper.unmount();
    });

    it.each([1, 3])("should render %i actions as icon buttons without the more button", (count) => {
        const wrapper = mountActions(createActions(count));

        expect(wrapper.find(".overflowActions button")).toHaveLength(count);
        expect(getMoreButton(wrapper).exists()).toBeFalsy();
        expect(wrapper.find(Menu).exists()).toBeFalsy();
        wrapper.unmount();
    });

    it.each([4, 8])("should render 3 of %i actions as icon buttons and the rest in the menu", (count) => {
        const wrapper = mountActions(createActions(count));

        expect(wrapper.find(".overflowActions button")).toHaveLength(4);
        expect(getMenuItems(wrapper).exists()).toBeFalsy();

        click(wrapper, () => getMoreButton(wrapper));

        expect(getMenuItems(wrapper)).toHaveLength(count - 3);
        wrapper.unmount();
    });

    it("should keep the order of the actions", () => {
        const wrapper = mountActions(createActions(5));

        click(wrapper, () => getMoreButton(wrapper));

        const buttonLabels = wrapper.find(".overflowActions button").map((button) => button.prop("aria-label"));
        expect(buttonLabels).toEqual(["Action 0", "Action 1", "Action 2", "More"]);
        expect(getMenuItems(wrapper).map((item) => item.text())).toEqual(["Action 3", "Action 4"]);
        wrapper.unmount();
    });

    it("should call onClick of an icon button action without arguments", () => {
        const actions = createActions(4);
        const wrapper = mountActions(actions);

        click(wrapper, () => wrapper.find(".overflowActions button").first());

        expect(actions[0].onClick).toHaveBeenCalledTimes(1);
        expect(actions[0].onClick).toHaveBeenCalledWith();
        wrapper.unmount();
    });

    it("should call onClick of a menu action once and close the menu", () => {
        const actions = createActions(5);
        const wrapper = mountActions(actions);

        click(wrapper, () => getMoreButton(wrapper));
        click(wrapper, () => getMenuItems(wrapper).last());

        expect(actions[4].onClick).toHaveBeenCalledTimes(1);
        expect(actions[4].onClick).toHaveBeenCalledWith();
        expect(actions[3].onClick).not.toHaveBeenCalled();
        expect(getMenuItems(wrapper).exists()).toBeFalsy();
        wrapper.unmount();
    });

    it("should count a disabled action and disable its icon button", () => {
        const actions = createActions(4);
        actions[0].disabled = true;
        const wrapper = mountActions(actions);

        expect(wrapper.find(".overflowActions button").first().prop("disabled")).toBe(true);
        expect(wrapper.find(".overflowActions button")).toHaveLength(4);
        wrapper.unmount();
    });

    it("should not call onClick of a disabled menu action", () => {
        const actions = createActions(4);
        actions[3].disabled = true;
        const wrapper = mountActions(actions);

        click(wrapper, () => getMoreButton(wrapper));

        expect(getMenuItems(wrapper).hasClass("menu__item_disabled")).toBeTruthy();

        click(wrapper, () => getMenuItems(wrapper));

        expect(actions[3].onClick).not.toHaveBeenCalled();
        wrapper.unmount();
    });

    it("should render triggers first, count them and keep them out of the menu", () => {
        const wrapper = mountActions([
            ...createActions(3),
            { type: "trigger", id: "sort", Icon: TestIcon, buttonProps: { className: "sortTrigger" } }
        ]);

        const buttons = wrapper.find(".overflowActions button");
        expect(buttons).toHaveLength(4);
        expect(buttons.first().hasClass("sortTrigger")).toBeTruthy();

        click(wrapper, () => getMoreButton(wrapper));

        expect(getMenuItems(wrapper).map((item) => item.text())).toEqual(["Action 2"]);
        wrapper.unmount();
    });

    it.each<"row" | "column">(["row", "column"])("should have %s type", (type) => {
        const wrapper = mount(<OverflowActions actions={createActions(1)} maxVisible={3} type={type} />, {
            wrappingComponent: GeneUIProvider
        });

        expect(wrapper.find(".overflowActions").hasClass(`overflowActions_type_${type}`)).toBeTruthy();
        wrapper.unmount();
    });

    it("should render moreLabel prop as the accessible name of the more button", () => {
        const wrapper = mountActions(createActions(4));

        expect(getMoreButton(wrapper).prop("aria-label")).toBe("More");
        expect(getMoreButton(wrapper).prop("aria-haspopup")).toBeTruthy();
        expect(getMoreButton(wrapper).prop("aria-expanded")).toBe("false");

        click(wrapper, () => getMoreButton(wrapper));

        expect(getMoreButton(wrapper).prop("aria-expanded")).toBe("true");
        wrapper.unmount();
    });

    it("should report the menu state through onOpenChange", () => {
        const onOpenChange = jest.fn();
        const wrapper = mountActions(createActions(4), onOpenChange);

        click(wrapper, () => getMoreButton(wrapper));
        expect(onOpenChange).toHaveBeenLastCalledWith(true);

        click(wrapper, () => getMoreButton(wrapper));
        expect(onOpenChange).toHaveBeenLastCalledWith(false);
        expect(getMenuItems(wrapper).exists()).toBeFalsy();
        wrapper.unmount();
    });

    it("should close the menu on Escape", () => {
        const wrapper = mountActions(createActions(4));

        click(wrapper, () => getMoreButton(wrapper));
        expect(getMenuItems(wrapper).exists()).toBeTruthy();

        act(() => {
            document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        });
        wrapper.update();

        expect(getMenuItems(wrapper).exists()).toBeFalsy();
        wrapper.unmount();
    });

    it("should close the menu on outside click", () => {
        const wrapper = mountActions(createActions(4));

        click(wrapper, () => getMoreButton(wrapper));

        act(() => {
            document.body.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
            document.body.dispatchEvent(new MouseEvent("click", { bubbles: true }));
        });
        wrapper.update();

        expect(getMenuItems(wrapper).exists()).toBeFalsy();
        wrapper.unmount();
    });
});
