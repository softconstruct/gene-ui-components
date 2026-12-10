import React from "react";
import { mount, ReactWrapper } from "enzyme";

import { Info, X } from "@geneui/icons";

// Components
import HelperText from "@components/atoms/HelperText";
import Label from "@components/atoms/Label";

import TextField, { ITextFieldProps } from "./index";

describe("TextField ", () => {
    const jestFn = jest.fn();
    let setup: ReactWrapper<ITextFieldProps>;
    beforeEach(() => {
        setup = mount(<TextField />);
    });

    it("renders without crashing", () => {
        expect(setup.exists()).toBeTruthy();
    });

    it("renders className prop correctly", () => {
        const className = "test-class";
        const wrapper = setup.setProps({ className });

        expect(wrapper.hasClass(className)).toBeTruthy();
    });

    it("renders id prop correctly", () => {
        const id = "test-id";
        const wrapper = setup.setProps({ id });

        expect(wrapper.find("input").prop("id")).toEqual(id);
    });

    it("renders name prop correctly", () => {
        const name = "test-name";
        const wrapper = setup.setProps({ name });

        expect(wrapper.find("input").prop("name")).toEqual(name);
    });

    it("renders autoComplete prop correctly", () => {
        const wrapper = setup.setProps({ autoComplete: "email" });

        expect(wrapper.find("input").prop("autoComplete")).toEqual("email");
    });

    it("renders autoFocus prop correctly", () => {
        const wrapper = setup.setProps({ autoFocus: true });

        expect(wrapper.find("input").prop("autoFocus")).toEqual(true);
    });

    it.each<ITextFieldProps["size"]>(["large", "medium", "small"])("should have %s size", (size) => {
        const wrapper = setup.setProps({ size });
        expect(wrapper.find(".textField__wrapper").hasClass(`textField__wrapper_size_${size}`)).toBeTruthy();
    });

    it.each<ITextFieldProps["type"]>(["text", "password"])("should have %s type", (type) => {
        const wrapper = setup.setProps({ type });
        expect(wrapper.find("input").prop("type")).toEqual(type);
    });

    it("renders value prop correctly", () => {
        const value = "test-value";
        const wrapper = setup.setProps({ value });
        wrapper.update();
        expect(wrapper.find("input").prop("value")).toEqual(value);
    });

    it("renders null value prop as empty string", () => {
        const wrapper = setup.setProps({ value: null });
        wrapper.update();
        expect(wrapper.find("input").prop("value")).toEqual("");
    });

    it("renders defaultValue prop correctly", () => {
        const defaultValue = "test-value";
        const wrapper = mount(<TextField defaultValue={defaultValue} />);
        expect(wrapper.find("input").prop("value")).toEqual(defaultValue);
    });

    it("renders null defaultValue as empty string", () => {
        const wrapper = mount(<TextField defaultValue={null} />);
        expect(wrapper.find("input").prop("value")).toEqual("");
    });

    it("renders placeholder correctly", () => {
        const placeholder = "test placeholder";
        const wrapper = setup.setProps({ placeholder });
        expect(wrapper.find("input").prop("placeholder")).toEqual(placeholder);
    });

    it("renders IconBefore prop correctly", () => {
        const wrapper = setup.setProps({ IconBefore: Info });
        expect(wrapper.find(Info).exists()).toBeTruthy();
    });

    it("renders IconAfter prop correctly", () => {
        const wrapper = setup.setProps({ IconAfter: Info });
        expect(wrapper.find(Info).exists()).toBeTruthy();
        expect(wrapper.find(".textField__wrapper").hasClass("textField__wrapper_iconAfter")).toBeTruthy();
    });

    it("renders onChange prop correctly", () => {
        const wrapper = setup.setProps({ onChange: jestFn });
        const value = "testValue";
        wrapper.find(".textField__input").simulate("change", { target: { name: "value", value } });
        expect(wrapper.find("input").prop("value")).toEqual(value);
    });

    it("calls onKeyDown prop on input keydown", () => {
        const onKeyDown = jest.fn();
        const wrapper = setup.setProps({ onKeyDown });

        wrapper.find(".textField__input").simulate("keyDown", { key: "ArrowDown" });

        expect(onKeyDown).toHaveBeenCalledTimes(1);
        expect(onKeyDown).toHaveBeenCalledWith(
            expect.objectContaining({
                key: "ArrowDown"
            })
        );
    });

    it("renders controlled component without onChange handler", () => {
        const initialValue = "initial";
        const typedValue = "user-typed";
        const wrapper = mount(<TextField value={initialValue} />);

        expect(wrapper.find("input").prop("value")).toEqual(initialValue);

        wrapper.find(".textField__input").simulate("change", {
            target: { name: "text", value: typedValue }
        });
        wrapper.update();

        expect(wrapper.find("input").prop("value")).toEqual(initialValue);
    });

    it("renders controlled component with onChange handler", () => {
        const initialValue = "initial";
        const newValue = "new-value";
        const onChange = jest.fn();

        const wrapper = mount(<TextField value={initialValue} onChange={onChange} />);

        expect(wrapper.find("input").prop("value")).toEqual(initialValue);

        wrapper.find(".textField__input").simulate("change", {
            target: { name: "text", value: newValue }
        });
        wrapper.update();

        expect(onChange).toHaveBeenCalledTimes(1);
        expect(onChange).toHaveBeenCalledWith(
            expect.objectContaining({
                target: expect.objectContaining({
                    value: newValue
                })
            })
        );

        wrapper.setProps({ value: newValue });
        wrapper.update();

        expect(wrapper.find("input").prop("value")).toEqual(newValue);
    });

    it("renders uncontrolled component with defaultValue prop", () => {
        const defaultValue = "default";
        const newValue = "user-typed-value";

        const wrapper = mount(<TextField defaultValue={defaultValue} />);

        expect(wrapper.find("input").prop("value")).toEqual(defaultValue);

        wrapper.find(".textField__input").simulate("change", {
            target: { name: "text", value: newValue }
        });
        wrapper.update();

        expect(wrapper.find("input").prop("value")).toEqual(newValue);
    });

    it("renders readOnly prop correctly", () => {
        const readOnly = true;
        const wrapper = setup.setProps({ readOnly });

        expect(wrapper.find(".textField__wrapper").hasClass("textField__wrapper_readOnly")).toBeTruthy();
    });

    it("renders disabled prop correctly", () => {
        const disabled = true;
        const wrapper = setup.setProps({ disabled });

        expect(wrapper.find(".textField__wrapper").hasClass("textField__wrapper_disabled")).toBeTruthy();
    });

    it("renders required prop correctly", () => {
        const wrapper = setup.setProps({ required: true, label: "Label" });

        expect(wrapper.find(".label__asterisk").exists()).toBeTruthy();
    });

    it("renders label prop correctly", () => {
        const wrapper = setup.setProps({ label: "Label" });

        expect(wrapper.find(Label).exists()).toBeTruthy();
    });

    it("renders infoText prop correctly", () => {
        const infoText = "infoText";
        const label = "test-label";
        const wrapper = setup.setProps({ infoText, label });
        expect(wrapper.find(Label).props().infoText).toBe(infoText);
    });

    it("renders characterLimit prop correctly", () => {
        const characterLimit = 100;
        const value = "1";

        const wrapper = setup.setProps({ characterLimit, value });
        wrapper.update();

        const characterCounter = wrapper.find(".textField__characterLimit").filter("span");
        expect(characterCounter.text()).toEqual(`${value.length} / ${characterLimit}`);
    });

    it("renders clearable prop correctly", () => {
        const clearable = true;
        const value = "test value";
        const wrapper = setup.setProps({ clearable, value });
        wrapper.update();
        expect(wrapper.find(X).exists()).toBeTruthy();
    });

    it("renders helperText prop correctly", () => {
        const helperText = "test";
        const wrapper = setup.setProps({ helperText });

        expect(wrapper.find(HelperText).text()).toStrictEqual(helperText);
    });

    it("renders suffixText before icon area", () => {
        const wrapper = setup.setProps({ suffixText: "+8..." });
        expect(wrapper.find(".textField__suffix").text()).toBe("+8...");
    });

    it("forwards popoverProps to input wrapper element", () => {
        const onClick = jest.fn();
        const wrapper = setup.setProps({
            popoverProps: {
                title: "textfield-popover-trigger",
                onClick
            }
        });

        const inputWrapper = wrapper.find(".textField__wrapper");
        expect(inputWrapper.prop("title")).toBe("textfield-popover-trigger");

        inputWrapper.simulate("click");
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it.each<ITextFieldProps["status"]>(["rest", "warning", "error"])('should have "%s" status', (status) => {
        const wrapper = setup.setProps({ status, helperText: "test helper text" });

        expect(wrapper.find(HelperText).props().status).toEqual(status);
    });

    it("fires onClear when the clear button is clicked", () => {
        const onClear = jest.fn();
        const onChange = jest.fn();

        const wrapper = mount(<TextField value="text" onClear={onClear} onChange={onChange} clearable />);

        wrapper.find("button").simulate("click");

        expect(onClear).toHaveBeenCalledTimes(1);
    });

    it.each<ITextFieldProps["inputMode"]>(["numeric", "decimal", "tel", "text", "search", "email", "url"])(
        'should have "%s" inputMode',
        (inputMode) => {
            const wrapper = setup.setProps({ inputMode });

            expect(wrapper.find(".textField__input").props().inputMode).toEqual(inputMode);
        }
    );

    it('inputBehavior="trigger" sets the input to readOnly and role=presentation without applying the read-only visual variant', () => {
        const wrapper = setup.setProps({ inputBehavior: "trigger" });

        const input = wrapper.find("input");
        const inputWrapper = wrapper.find(".textField__wrapper");
        expect(input.prop("readOnly")).toBe(true);
        expect(input.prop("role")).toBe("presentation");
        expect(input.prop("tabIndex")).toBe(-1);
        expect(inputWrapper.prop("role")).toBe("button");
        expect(inputWrapper.prop("tabIndex")).toBe(0);
        expect(wrapper.find(".textField__wrapper").hasClass("textField__wrapper_readOnly")).toBe(false);
    });

    it.each<[ITextFieldProps["inputBehavior"], boolean]>([
        ["trigger", true],
        ["editable", false]
    ])('should have trigger modifiers for "%s" inputBehavior: %s', (inputBehavior, hasModifier) => {
        const wrapper = setup.setProps({ inputBehavior });

        expect(wrapper.find(".textField__input").hasClass("textField__input_trigger")).toBe(hasModifier);
        expect(wrapper.find(".textField__wrapper").hasClass("textField__wrapper_trigger")).toBe(hasModifier);
    });

    it('inputBehavior="trigger" allows overriding default wrapper role/tabIndex via popoverProps', () => {
        const wrapper = setup.setProps({
            inputBehavior: "trigger",
            popoverProps: { role: "combobox", tabIndex: 2 }
        });
        const inputWrapper = wrapper.find(".textField__wrapper");
        expect(inputWrapper.prop("role")).toBe("combobox");
        expect(inputWrapper.prop("tabIndex")).toBe(2);
    });

    it('readOnly visual variant still applies independently of inputBehavior="trigger"', () => {
        const wrapper = setup.setProps({ readOnly: true });

        expect(wrapper.find("input").prop("readOnly")).toBe(true);
        expect(wrapper.find("input").prop("role")).toBeUndefined();
        expect(wrapper.find(".textField__wrapper").hasClass("textField__wrapper_readOnly")).toBe(true);
    });

    it('inputBehavior="trigger" keeps focus, blur, and keydown wired on the input', () => {
        const onFocus = jest.fn();
        const onBlur = jest.fn();
        const onKeyDown = jest.fn();
        const wrapper = setup.setProps({ inputBehavior: "trigger", onFocus, onBlur, onKeyDown });

        const input = wrapper.find(".textField__input");
        input.simulate("focus");
        input.simulate("keyDown", { key: "ArrowDown" });
        input.simulate("blur");

        expect(onFocus).toHaveBeenCalledTimes(1);
        expect(onKeyDown).toHaveBeenCalledTimes(1);
        expect(onKeyDown).toHaveBeenCalledWith(expect.objectContaining({ key: "ArrowDown" }));
        expect(onBlur).toHaveBeenCalledTimes(1);
    });
});
