import React, { createRef } from "react";
import { mount, ReactWrapper } from "enzyme";

// Components
import Copy from "@components/atoms/Copy";
import HelperText from "@components/atoms/HelperText";
import Label from "@components/atoms/Label";
import Scrollbar from "@components/atoms/Scrollbar";
import GeneUIProvider from "@components/providers/GeneUIProvider";

import TextArea, { ITextAreaProps } from "./index";

describe("TextArea ", () => {
    let setup: ReactWrapper<ITextAreaProps>;
    beforeEach(() => {
        setup = mount(<TextArea />, { wrappingComponent: GeneUIProvider });
    });

    it("should render without crashing", () => {
        expect(setup.exists()).toBeTruthy();
    });

    it("should render className prop correctly", () => {
        const className = "test-class";
        const wrapper = setup.setProps({ className });

        expect(wrapper.find(".textArea").hasClass(className)).toBeTruthy();
    });

    it("should render id prop correctly", () => {
        const id = "test-id";
        const wrapper = setup.setProps({ id });

        expect(wrapper.find("textarea").prop("id")).toEqual(id);
    });

    it("should render name prop correctly", () => {
        const name = "test-name";
        const wrapper = setup.setProps({ name });

        expect(wrapper.find("textarea").prop("name")).toEqual(name);
    });

    it("should render placeholder prop correctly", () => {
        const placeholder = "test-placeholder";
        const wrapper = setup.setProps({ placeholder });

        expect(wrapper.find("textarea").prop("placeholder")).toEqual(placeholder);
    });

    it("should render autoFocus prop correctly", () => {
        const wrapper = setup.setProps({ autoFocus: true });

        expect(wrapper.find("textarea").prop("autoFocus")).toEqual(true);
    });

    it("should render the textarea inside the Scrollbar", () => {
        expect(setup.find(Scrollbar).find("textarea").exists()).toBeTruthy();
    });

    it("should forward ref to the textarea", () => {
        const ref = createRef<HTMLTextAreaElement>();
        mount(<TextArea ref={ref} />, { wrappingComponent: GeneUIProvider });

        expect(ref.current?.tagName).toEqual("TEXTAREA");
    });

    it.each<ITextAreaProps["size"]>(["large", "medium", "small"])("should have %s size", (size) => {
        const wrapper = setup.setProps({ size });

        expect(wrapper.find(".textArea__wrapper").hasClass(`textArea__wrapper_size_${size}`)).toBeTruthy();
    });

    it("should have medium size by default", () => {
        expect(setup.find(".textArea__wrapper").hasClass("textArea__wrapper_size_medium")).toBeTruthy();
    });

    it("should render label, required and infoText props correctly", () => {
        const wrapper = setup.setProps({ label: "test-label", required: true, infoText: "test-info", id: "test-id" });
        const label = wrapper.find(Label);

        expect(label.prop("text")).toEqual("test-label");
        expect(label.prop("required")).toBeTruthy();
        expect(label.prop("infoText")).toEqual("test-info");
        expect(label.prop("labelFor")).toEqual("test-id");
        expect(wrapper.find("textarea").prop("required")).toBeTruthy();
        expect(wrapper.find("textarea").prop("aria-required")).toBeTruthy();
    });

    it.each<[ITextAreaProps["size"], string]>([
        ["large", "medium"],
        ["medium", "medium"],
        ["small", "small"]
    ])("should pass the matching size to Label and HelperText for %s size", (size, expected) => {
        const wrapper = setup.setProps({ size, label: "test-label", helperText: "test-helper" });

        expect(wrapper.find(Label).prop("size")).toEqual(expected);
        expect(wrapper.find(HelperText).prop("size")).toEqual(expected);
    });

    it("should render helperText prop correctly", () => {
        const wrapper = setup.setProps({ helperText: "test-helper" });

        expect(wrapper.find(HelperText).prop("text")).toEqual("test-helper");
    });

    it("should not render the info row without helperText and characterLimit", () => {
        expect(setup.find(".textArea__info").exists()).toBeFalsy();
    });

    it.each<[string, string | undefined]>([
        ["an empty", ""],
        ["no", undefined]
    ])("should render nothing under the field when characterLimit is 0 with %s helperText", (_, helperText) => {
        const wrapper = setup.setProps({ characterLimit: 0, helperText });

        expect(wrapper.find(".textArea__info").exists()).toBeFalsy();
        expect(wrapper.find(".textArea__characterLimit").exists()).toBeFalsy();
        expect(wrapper.find(".textArea").text()).toEqual("");
    });

    it("should not render the character counter when characterLimit is 0", () => {
        const wrapper = setup.setProps({ characterLimit: 0, helperText: "test-helper" });

        expect(wrapper.find(".textArea__characterLimit").exists()).toBeFalsy();
        expect(wrapper.find(".textArea__info").text()).toEqual("test-helper");
    });

    it.each<ITextAreaProps["status"]>(["rest", "warning", "error"])("should have %s status", (status) => {
        const wrapper = setup.setProps({ status, helperText: "test-helper" });

        expect(wrapper.find(HelperText).prop("status")).toEqual(status);
        expect(wrapper.find(".textArea__wrapper").hasClass("textArea__wrapper_error")).toBe(status === "error");
        expect(wrapper.find("textarea").prop("aria-invalid")).toBe(status === "error");
    });

    it("should render disabled prop correctly", () => {
        const wrapper = setup.setProps({ disabled: true, label: "test-label", helperText: "test-helper" });

        expect(wrapper.find("textarea").prop("disabled")).toBeTruthy();
        expect(wrapper.find(".textArea__wrapper").hasClass("textArea__wrapper_disabled")).toBeTruthy();
        expect(wrapper.find(Label).prop("disabled")).toBeTruthy();
        expect(wrapper.find(HelperText).prop("disabled")).toBeTruthy();
    });

    it("should render readOnly prop correctly", () => {
        const wrapper = setup.setProps({ readOnly: true });

        expect(wrapper.find("textarea").prop("readOnly")).toBeTruthy();
        expect(wrapper.find(".textArea__wrapper").hasClass("textArea__wrapper_readOnly")).toBeTruthy();
    });

    it("should not have the readOnly modifier when disabled", () => {
        const wrapper = setup.setProps({ readOnly: true, disabled: true });

        expect(wrapper.find(".textArea__wrapper").hasClass("textArea__wrapper_readOnly")).toBeFalsy();
    });

    it("should render value prop correctly", () => {
        const wrapper = setup.setProps({ value: "test-value" });

        expect(wrapper.find("textarea").prop("value")).toEqual("test-value");
        expect(wrapper.find(".textArea__content").prop("data-value")).toEqual("test-value");
    });

    it("should keep the value prop when controlled", () => {
        const wrapper = setup.setProps({ value: "test-value" });
        wrapper.find("textarea").simulate("change", { target: { value: "changed" } });

        expect(wrapper.find("textarea").prop("value")).toEqual("test-value");
    });

    it("should be an empty controlled field when value is null", () => {
        const onChange = jest.fn();
        const wrapper = mount(<TextArea value={null} defaultValue="test-default" onChange={onChange} />, {
            wrappingComponent: GeneUIProvider
        });
        expect(wrapper.find("textarea").prop("value")).toEqual("");

        wrapper.find("textarea").simulate("change", { target: { value: "changed" } });
        expect(onChange).toHaveBeenCalledTimes(1);
        expect(wrapper.find("textarea").prop("value")).toEqual("");

        wrapper.setProps({ value: "changed" });
        expect(wrapper.find("textarea").prop("value")).toEqual("changed");

        wrapper.setProps({ value: null });
        expect(wrapper.find("textarea").prop("value")).toEqual("");
    });

    it("should render defaultValue prop correctly", () => {
        const wrapper = mount(<TextArea defaultValue="test-default" />, { wrappingComponent: GeneUIProvider });

        expect(wrapper.find("textarea").prop("value")).toEqual("test-default");
    });

    it("should update the value on change when uncontrolled", () => {
        setup.find("textarea").simulate("change", { target: { value: "changed" } });

        expect(setup.find("textarea").prop("value")).toEqual("changed");
    });

    it("should call onChange with the event", () => {
        const onChange = jest.fn();
        const wrapper = setup.setProps({ onChange });
        wrapper.find("textarea").simulate("change", { target: { value: "changed" } });

        expect(onChange).toHaveBeenCalledTimes(1);
        expect(onChange.mock.calls[0][0].target.value).toEqual("changed");
    });

    it.each<[string, number | undefined, boolean]>([
        ["below the limit", 10, false],
        ["equal to the limit", 7, false],
        ["above the limit", 3, true],
        ["without a limit", undefined, false]
    ])("should call onChange with limitDetails when the value is %s", (_, characterLimit, isLimitExceeded) => {
        const onChange = jest.fn();
        const wrapper = setup.setProps({ onChange, characterLimit });
        wrapper.find("textarea").simulate("change", { target: { value: "changed" } });

        expect(onChange.mock.calls[0][1]).toEqual({ characterCount: 7, characterLimit, isLimitExceeded });
    });

    it("should call onFocus, onBlur and onKeyDown", () => {
        const onFocus = jest.fn();
        const onBlur = jest.fn();
        const onKeyDown = jest.fn();
        const wrapper = setup.setProps({ onFocus, onBlur, onKeyDown });
        const textarea = wrapper.find("textarea");

        textarea.simulate("focus");
        textarea.simulate("keyDown", { key: "Enter" });
        textarea.simulate("blur");

        expect(onFocus).toHaveBeenCalledTimes(1);
        expect(onKeyDown).toHaveBeenCalledWith(expect.objectContaining({ key: "Enter" }));
        expect(onBlur).toHaveBeenCalledTimes(1);
    });

    it("should render characterLimit prop correctly", () => {
        const wrapper = setup.setProps({ characterLimit: 100, value: "test" });

        expect(wrapper.find(".textArea__characterLimit").hostNodes().text()).toEqual("4/100");
    });

    it("should allow a value longer than characterLimit", () => {
        const wrapper = setup.setProps({ characterLimit: 3 });
        wrapper.find("textarea").simulate("change", { target: { value: "test" } });

        expect(wrapper.find("textarea").prop("value")).toEqual("test");
        expect(wrapper.find("textarea").prop("maxLength")).toBeUndefined();
        expect(wrapper.find(".textArea__characterLimit").hostNodes().text()).toEqual("4/3");
    });

    it("should have the disabled modifier on the character counter when disabled", () => {
        const wrapper = setup.setProps({ characterLimit: 100, disabled: true });

        expect(
            wrapper.find(".textArea__characterLimit").hostNodes().hasClass("textArea__characterLimit_disabled")
        ).toBeTruthy();
    });

    it("should not render Copy by default", () => {
        expect(setup.find(Copy).exists()).toBeFalsy();
        expect(setup.find(".textArea__content").hasClass("textArea__content_copyable")).toBeFalsy();
    });

    it("should render copyable prop correctly", () => {
        const wrapper = setup.setProps({
            copyable: true,
            value: "test-value",
            copyTooltipText: "test-copy",
            copiedTooltipText: "test-copied"
        });
        const copy = wrapper.find(Copy);

        expect(copy.prop("value")).toEqual("test-value");
        expect(copy.prop("copyTooltipText")).toEqual("test-copy");
        expect(copy.prop("copiedTooltipText")).toEqual("test-copied");
        expect(copy.prop("disabled")).toBeFalsy();
        expect(wrapper.find(".textArea__content").hasClass("textArea__content_copyable")).toBeTruthy();
    });

    it("should render Copy only while the field has a value", () => {
        const wrapper = setup.setProps({ copyable: true });

        expect(wrapper.find(Copy).exists()).toBeFalsy();
        expect(wrapper.find(".textArea__actions").exists()).toBeFalsy();
        expect(wrapper.find(".textArea__content").hasClass("textArea__content_copyable")).toBeTruthy();

        wrapper.find("textarea").simulate("change", { target: { value: "changed" } });
        expect(wrapper.find(Copy).prop("value")).toEqual("changed");

        wrapper.find("textarea").simulate("change", { target: { value: "" } });
        expect(wrapper.find(Copy).exists()).toBeFalsy();
    });

    it.each<[ITextAreaProps["size"], string]>([
        ["large", "small"],
        ["medium", "small"],
        ["small", "smallNudge"]
    ])("should pass the matching size to Copy for %s size", (size, expected) => {
        const wrapper = setup.setProps({ size, copyable: true, value: "test-value" });

        expect(wrapper.find(Copy).prop("size")).toEqual(expected);
    });

    it("should disable Copy when disabled", () => {
        const wrapper = setup.setProps({ copyable: true, disabled: true, value: "test-value" });

        expect(wrapper.find(Copy).prop("disabled")).toBeTruthy();
    });

    it("should not disable Copy when readOnly", () => {
        const wrapper = setup.setProps({ copyable: true, readOnly: true, value: "test-value" });

        expect(wrapper.find(Copy).prop("disabled")).toBeFalsy();
    });

    it("should have vertical resize by default", () => {
        expect(
            setup.find(".textArea__resizeHandle").hasClass("textArea__resizeHandle_direction_vertical")
        ).toBeTruthy();
    });

    it.each<ITextAreaProps["resize"]>(["vertical", "all"])("should have %s resize", (resize) => {
        const wrapper = setup.setProps({ resize });

        expect(
            wrapper.find(".textArea__resizeHandle").hasClass(`textArea__resizeHandle_direction_${resize}`)
        ).toBeTruthy();
    });

    it("should draw the resize handle from the asset", () => {
        expect(setup.find(".textArea__resizeHandle").prop("style")?.maskImage).toEqual('url("SvgrURL")');
    });

    it("should not render the resize handle when resize is none", () => {
        const wrapper = setup.setProps({ resize: "none" });

        expect(wrapper.find(".textArea__resizeHandle").exists()).toBeFalsy();
    });

    it.each<[ITextAreaProps["resize"], number | undefined, number]>([
        ["vertical", undefined, 30],
        ["all", 20, 30]
    ])("should resize on handle drag when resize is %s", (resize, width, height) => {
        const wrapper = setup.setProps({ resize });
        const handle = () => wrapper.find(".textArea__resizeHandle");

        handle().simulate("pointerDown", { button: 0, clientX: 100, clientY: 100, pointerId: 1 });
        handle().simulate("pointerMove", { clientX: 120, clientY: 130, pointerId: 1 });

        expect(wrapper.find(".textArea").prop("style")?.width).toEqual(width);
        expect(wrapper.find(".textArea__wrapper").prop("style")?.height).toEqual(height);
    });

    it.each<["ltr" | "rtl", boolean, number]>([
        ["ltr", false, 120],
        ["rtl", true, 80]
    ])("should follow the document direction when it is %s", (dir, isRtl, clientX) => {
        const originalDir = document.dir;
        document.dir = dir;
        const wrapper = setup.setProps({ resize: "all" });
        const handle = () => wrapper.find(".textArea__resizeHandle");

        expect(handle().hasClass("textArea__resizeHandle_rtl")).toBe(isRtl);

        handle().simulate("pointerDown", { button: 0, clientX: 100, clientY: 100, pointerId: 1 });
        handle().simulate("pointerMove", { clientX, clientY: 100, pointerId: 1 });
        expect(wrapper.find(".textArea").prop("style")?.width).toEqual(20);

        document.dir = originalDir;
    });

    it("should not resize below zero", () => {
        const handle = () => setup.find(".textArea__resizeHandle");

        handle().simulate("pointerDown", { button: 0, clientX: 100, clientY: 100, pointerId: 1 });
        handle().simulate("pointerMove", { clientX: 100, clientY: 50, pointerId: 1 });

        expect(setup.find(".textArea__wrapper").prop("style")?.height).toEqual(0);
    });

    it("should stop resizing after the pointer is released", () => {
        const handle = () => setup.find(".textArea__resizeHandle");

        handle().simulate("pointerDown", { button: 0, clientX: 100, clientY: 100, pointerId: 1 });
        handle().simulate("pointerMove", { clientX: 100, clientY: 130, pointerId: 1 });
        handle().simulate("pointerUp", { pointerId: 1 });
        handle().simulate("pointerMove", { clientX: 100, clientY: 200, pointerId: 1 });

        expect(setup.find(".textArea__wrapper").prop("style")?.height).toEqual(30);
    });

    it.each([
        ["middle", 1],
        ["right", 2]
    ])("should not resize when dragging with the %s button", (_, button) => {
        const handle = () => setup.find(".textArea__resizeHandle");

        handle().simulate("pointerDown", { button, clientX: 100, clientY: 100, pointerId: 1 });
        handle().simulate("pointerMove", { clientX: 100, clientY: 130, pointerId: 1 });

        expect(setup.find(".textArea__wrapper").prop("style")?.height).toBeUndefined();
    });

    it("should not resize on pointer move without a drag start", () => {
        setup.find(".textArea__resizeHandle").simulate("pointerMove", { clientX: 100, clientY: 200, pointerId: 1 });

        expect(setup.find(".textArea__wrapper").prop("style")?.height).toBeUndefined();
    });
});
