import React, { FormEvent, MouseEvent } from "react";
import { mount, ReactWrapper } from "enzyme";

import { Globe } from "@geneui/icons";

// Components
import GeneUIProvider from "@components/providers/GeneUIProvider";

import Button, { IButtonProps } from "./index";

describe("Button ", () => {
    let setup: ReactWrapper<IButtonProps>;
    const mockFn = jest.fn();

    beforeEach(() => {
        setup = mount(<Button onClick={() => {}} />, { wrappingComponent: GeneUIProvider });
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it("renders without crashing", () => {
        expect(setup.exists()).toBeTruthy();
    });

    it("renders disabled prop correctly", () => {
        const wrapper = setup.setProps({ disabled: true });
        expect(wrapper.find(".button").props().disabled).toBeTruthy();
    });

    it("renders fullWidth prop correctly", () => {
        const wrapper = setup.setProps({ fullWidth: true });
        expect(wrapper.find(".button").hasClass("button_width_full")).toBeTruthy();
    });

    it("renders Icon prop correctly", () => {
        const wrapper = setup.setProps({ Icon: Globe });
        expect(wrapper.find(Globe).exists()).toBeTruthy();
    });

    it("renders name prop correctly", () => {
        const name = "test";
        const wrapper = setup.setProps({ name });
        expect(wrapper.find("button").props().name).toBe(name);
    });

    it("handles user's click", () => {
        const wrapper = setup.setProps({ onClick: mockFn });
        const event = {
            currentTarget: {
                innerHTML: "test"
            }
        } as MouseEvent<HTMLButtonElement>;
        wrapper.find("button").props().onClick!(event);
        expect(mockFn).toHaveBeenCalledWith(event);
    });

    it.each<IButtonProps["size"]>(["large", "medium", "small", "smallNudge"])("should have %s size", (size) => {
        const wrapper = setup.setProps({ size });
        expect(wrapper.find(".button").hasClass(`button_size_${size}`)).toBeTruthy();
    });

    it.each<IButtonProps["iconPosition"]>(["before", "after"])("should have %s position", (iconPosition) => {
        const wrapper = setup.setProps({ iconPosition, Icon: Globe, children: "Search" });
        expect(wrapper.find(".button").hasClass(`button_icon_${iconPosition}`)).toBeTruthy();
    });

    it.each<IButtonProps["appearance"]>(["primary", "secondary", "danger", "success", "inverse", "transparent"])(
        "should have %s appearance",
        (appearance) => {
            const wrapper = setup.setProps({ appearance });
            expect(wrapper.find(".button").hasClass(`button_color_${appearance}`)).toBeTruthy();
        }
    );

    it.each<IButtonProps["layout"]>(["fill", "outline", "text"])("should have %s layout", (layout) => {
        const wrapper = setup.setProps({ layout });
        expect(wrapper.find(".button").hasClass(`button_type_${layout}`)).toBeTruthy();
    });

    it("renders className prop correctly", () => {
        const className = "test-class";
        const wrapper = setup.setProps({ className });

        expect(wrapper.hasClass(className)).toBeTruthy();
    });

    it.each<IButtonProps["type"]>(["button", "submit", "reset"])("should have %s type", (type) => {
        const wrapper = setup.setProps({ type });
        expect(wrapper.find("button").props().type).toBe(type);
    });

    it("handles onFocus event", () => {
        const onFocusMock = jest.fn();
        const wrapper = setup.setProps({ onFocus: onFocusMock });

        wrapper.find("button").simulate("focus");

        expect(onFocusMock).toHaveBeenCalled();
    });

    it("handles onBlur event", () => {
        const onBlurMock = jest.fn();
        const wrapper = setup.setProps({ onBlur: onBlurMock });

        wrapper.find("button").simulate("blur");

        expect(onBlurMock).toHaveBeenCalled();
    });

    it("handles onMouseEnter event", () => {
        const onMouseEnterMock = jest.fn();
        const wrapper = setup.setProps({ onMouseEnter: onMouseEnterMock });

        wrapper.find("button").simulate("mouseenter");

        expect(onMouseEnterMock).toHaveBeenCalled();
    });

    it("handles onMouseLeave event", () => {
        const onMouseLeaveMock = jest.fn();
        const wrapper = setup.setProps({ onMouseLeave: onMouseLeaveMock });

        wrapper.find("button").simulate("mouseleave");

        expect(onMouseLeaveMock).toHaveBeenCalled();
    });

    it("renders form prop correctly", () => {
        const form = "user-form";
        const wrapper = setup.setProps({ form });
        expect(wrapper.find("button").props().form).toBe(form);
    });

    it("should cancel the click without calling onClick while loading", () => {
        const wrapper = setup.setProps({ onClick: mockFn, loading: true });
        const event = { preventDefault: jest.fn() } as unknown as MouseEvent<HTMLButtonElement>;
        wrapper.find("button").props().onClick!(event);
        expect(event.preventDefault).toHaveBeenCalled();
        expect(mockFn).not.toHaveBeenCalled();
    });

    it("should be announced as busy and disabled only while loading", () => {
        expect(setup.find("button").prop("aria-busy")).toBeUndefined();
        expect(setup.find("button").prop("aria-disabled")).toBeUndefined();

        const button = setup.setProps({ loading: true }).find("button");
        expect(button.prop("aria-busy")).toBe(true);
        expect(button.prop("aria-disabled")).toBe(true);
    });

    it("should not render aria-busy and aria-disabled when loading is false", () => {
        const button = setup.setProps({ disabled: true, loading: false }).find("button");
        expect(button.prop("disabled")).toBe(true);
        expect(button.prop("aria-busy")).toBeUndefined();
        expect(button.prop("aria-disabled")).toBeUndefined();
    });

    it("should pass aria-disabled through without the native disabled", () => {
        const button = setup.setProps({ "aria-disabled": true }).find("button");
        expect(button.prop("aria-disabled")).toBe(true);
        expect(button.prop("disabled")).toBe(false);
    });

    it("should keep the loading state when disabled is set together with loading", () => {
        const button = setup.setProps({ disabled: true, loading: true }).find("button");
        expect(button.prop("disabled")).toBeFalsy();
        expect(button.hasClass("button_loading")).toBeTruthy();
        expect(button.prop("aria-disabled")).toBe(true);
        expect(button.prop("tabIndex")).toBe(-1);
    });

    it("should not call onClick when a focused button is pressed while loading", () => {
        // Enter and Space on a focused button reach it as a click, which jsdom can't trigger from key events
        const container = document.createElement("div");
        document.body.appendChild(container);
        const onClick = jest.fn();
        const wrapper = mount(<Button onClick={onClick}>Save</Button>, { attachTo: container });
        const button = wrapper.find("button").getDOMNode<HTMLButtonElement>();

        button.focus();
        wrapper.setProps({ loading: true, disabled: true });
        button.click();

        expect(document.activeElement).toBe(button);
        expect(onClick).not.toHaveBeenCalled();

        wrapper.detach();
        container.remove();
    });

    describe("form submission", () => {
        let container: HTMLDivElement;

        beforeEach(() => {
            container = document.createElement("div");
            document.body.appendChild(container);
        });

        afterEach(() => {
            container.remove();
        });

        // The form attribute is resolved by id in the document, so the button must be attached to it
        const clickSubmitButton = (props: IButtonProps) => {
            const onSubmit = jest.fn((event: FormEvent) => event.preventDefault());
            const wrapper = mount(
                <div>
                    <form id="user-form" onSubmit={onSubmit} />
                    <Button type="submit" form="user-form" {...props}>
                        Save
                    </Button>
                </div>,
                { attachTo: container }
            );
            wrapper.find("button").getDOMNode<HTMLButtonElement>().click();
            wrapper.detach();
            return onSubmit;
        };

        it("should submit the form linked by the form prop", () => {
            expect(clickSubmitButton({})).toHaveBeenCalledTimes(1);
        });

        it.each<keyof IButtonProps>(["loading", "disabled"])("should not submit the form while %s", (prop) => {
            expect(clickSubmitButton({ [prop]: true })).not.toHaveBeenCalled();
        });
    });
});
