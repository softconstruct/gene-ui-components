import React, { createRef } from "react";
import { mount, ReactWrapper } from "enzyme";

import { Globe, Info } from "@geneui/icons";

// Components
import { IDropdownOption } from "@components/molecules/Dropdown";
import { ITextFieldRef } from "@components/molecules/TextField/TextField";
import GeneUIProvider from "@components/providers/GeneUIProvider";

import TextFieldWithAddon, { ITextFieldWithAddonProps } from "./index";

const options: IDropdownOption[] = [
    { id: 1, label: "Option 1", value: "option-1" },
    { id: 2, label: "Option 2", value: "option-2" },
    { id: 3, label: "Option 3", value: "option-3", disabled: true }
];

const getInput = (wrapper: ReactWrapper<ITextFieldWithAddonProps>) => wrapper.find("input.textFieldWithAddon__input");
const getClearButton = (wrapper: ReactWrapper<ITextFieldWithAddonProps>) =>
    wrapper.find(".textFieldWithAddon__actions button");
const getAddon = (wrapper: ReactWrapper<ITextFieldWithAddonProps>) => wrapper.find("div.textFieldAddon");
const getAddonInput = (wrapper: ReactWrapper<ITextFieldWithAddonProps>) => wrapper.find("input.textFieldAddon__input");
const getOptions = (wrapper: ReactWrapper<ITextFieldWithAddonProps>) => wrapper.find(".dropdownItem__action");
const openAddon = (wrapper: ReactWrapper<ITextFieldWithAddonProps>) => {
    getAddon(wrapper).simulate("click");
    wrapper.update();
};
const selectOption = (wrapper: ReactWrapper<ITextFieldWithAddonProps>, index: number) => {
    getOptions(wrapper).at(index).simulate("click");
    wrapper.update();
};

describe("TextFieldWithAddon ", () => {
    let setup: ReactWrapper<ITextFieldWithAddonProps>;
    beforeEach(() => {
        setup = mount(<TextFieldWithAddon />);
    });
    afterEach(() => {
        if (setup && setup.exists()) {
            setup.unmount();
        }
    });

    it("renders without crashing", () => {
        expect(setup.exists()).toBeTruthy();
    });

    it("renders className prop correctly", () => {
        const className = "test-class";
        const wrapper = setup.setProps({ className });

        expect(wrapper.hasClass(className)).toBeTruthy();
    });

    it.each<ITextFieldWithAddonProps["size"]>(["large", "medium", "small"])("should have %s size", (size) => {
        setup.setProps({ size, addonConfig: { options } });

        expect(setup.find(".textFieldWithAddon").hasClass(`textFieldWithAddon_size_${size}`)).toBeTruthy();
        expect(getAddon(setup).hasClass(`textFieldAddon_size_${size}`)).toBeTruthy();
    });

    it.each<ITextFieldWithAddonProps["status"]>(["rest", "warning", "error"])("should have %s status", (status) => {
        setup.setProps({ status });

        expect(setup.find(".textFieldWithAddon").hasClass(`textFieldWithAddon_status_${status}`)).toBeTruthy();
        expect(getInput(setup).prop("aria-invalid")).toBe(status === "error");
    });

    it("renders label prop correctly", () => {
        setup.setProps({ label: "Label" });

        expect(setup.find(".textFieldWithAddon__label").exists()).toBeTruthy();
        expect(setup.find(".textFieldWithAddon__label").hostNodes().text()).toContain("Label");
    });

    it("renders helperText prop correctly", () => {
        setup.setProps({ helperText: "Helper text" });

        expect(setup.find(".textFieldWithAddon__helperText").exists()).toBeTruthy();
        expect(setup.find(".textFieldWithAddon__helperText").hostNodes().text()).toContain("Helper text");
    });

    it("renders placeholder prop correctly", () => {
        setup.setProps({ placeholder: "Placeholder" });

        expect(getInput(setup).prop("placeholder")).toBe("Placeholder");
    });

    it("renders id prop correctly", () => {
        setup.setProps({ id: "field-id" });

        expect(getInput(setup).prop("id")).toBe("field-id");
    });

    it("renders name prop correctly", () => {
        expect(getInput(setup).prop("name")).toBeUndefined();

        setup.setProps({ name: "amount" });

        expect(getInput(setup).prop("name")).toBe("amount");
    });

    it("exposes the input and focuses it through ref", () => {
        const ref = createRef<ITextFieldRef>();
        const container = document.createElement("div");
        document.body.appendChild(container);
        setup.unmount();
        setup = mount(<TextFieldWithAddon ref={ref} addonConfig={{ options }} />, { attachTo: container });

        ref.current?.focus();

        expect(ref.current?.getInputRef()).toBe(getInput(setup).getDOMNode());
        expect(document.activeElement).toBe(getInput(setup).getDOMNode());

        setup.unmount();
        container.remove();
    });

    it("renders IconBefore and IconAfter props correctly", () => {
        setup.setProps({ IconBefore: Globe, IconAfter: Info });

        expect(setup.find(Globe).exists()).toBeTruthy();
        expect(setup.find(Info).exists()).toBeTruthy();
        expect(setup.find(".textFieldWithAddon__field").hasClass("textFieldWithAddon__field_iconBefore")).toBeTruthy();
        expect(setup.find(".textFieldWithAddon__field").hasClass("textFieldWithAddon__field_iconAfter")).toBeTruthy();
    });

    it("renders disabled prop correctly", () => {
        setup.setProps({ disabled: true });

        expect(setup.find(".textFieldWithAddon").hasClass("textFieldWithAddon_disabled")).toBeTruthy();
        expect(getInput(setup).prop("disabled")).toBe(true);
    });

    it("renders readOnly prop correctly", () => {
        setup.setProps({ readOnly: true });

        expect(setup.find(".textFieldWithAddon").hasClass("textFieldWithAddon_readOnly")).toBeTruthy();
        expect(getInput(setup).prop("readOnly")).toBe(true);
    });

    it("updates the value in uncontrolled mode", () => {
        const onChange = jest.fn();
        setup.unmount();
        setup = mount(<TextFieldWithAddon defaultValue="initial" onChange={onChange} />);

        expect(getInput(setup).prop("value")).toBe("initial");

        getInput(setup).simulate("change", { target: { value: "next" } });
        setup.update();

        expect(onChange).toHaveBeenCalledTimes(1);
        expect(getInput(setup).prop("value")).toBe("next");
    });

    it("keeps the value prop in controlled mode", () => {
        const onChange = jest.fn();
        setup.setProps({ value: "controlled", onChange });

        getInput(setup).simulate("change", { target: { value: "next" } });
        setup.update();

        expect(onChange).toHaveBeenCalledTimes(1);
        expect(getInput(setup).prop("value")).toBe("controlled");
    });

    it("clears the value with the clear button", () => {
        const onClear = jest.fn();
        setup.unmount();
        setup = mount(<TextFieldWithAddon clearable defaultValue="text" onClear={onClear} />);

        expect(getClearButton(setup).exists()).toBeTruthy();

        getClearButton(setup).simulate("click");
        setup.update();

        expect(onClear).toHaveBeenCalledTimes(1);
        expect(getInput(setup).prop("value")).toBe("");
        expect(getClearButton(setup).exists()).toBeFalsy();
    });

    it.each<keyof ITextFieldWithAddonProps>(["disabled", "readOnly"])(
        "should not show the clear button when %s",
        (state) => {
            setup.unmount();
            setup = mount(<TextFieldWithAddon clearable defaultValue="text" {...{ [state]: true }} />);

            expect(getClearButton(setup).exists()).toBeFalsy();
        }
    );

    it("should not render the addon without addonConfig", () => {
        expect(getAddon(setup).exists()).toBeFalsy();
    });

    it.each<"before" | "after">(["before", "after"])("renders the addon %s the field", (position) => {
        setup.setProps({ addonConfig: { options, position } });

        const controlChildren = setup.find(".textFieldWithAddon__control").children();
        const addonIndex = position === "before" ? 0 : controlChildren.length - 1;

        expect(getAddon(setup).hasClass(`textFieldAddon_position_${position}`)).toBeTruthy();
        expect(controlChildren.at(addonIndex).find("div.textFieldAddon").exists()).toBeTruthy();
        expect(
            setup.find(".textFieldWithAddon__field").hasClass(`textFieldWithAddon__field_addon_${position}`)
        ).toBeTruthy();
    });

    it("renders the addon placeholder when nothing is selected", () => {
        setup.setProps({ addonConfig: { options, placeholder: "Choose" } });

        expect(getAddonInput(setup).prop("value")).toBe("");
        expect(getAddonInput(setup).prop("placeholder")).toBe("Choose");
        expect(getAddon(setup).prop("aria-label")).toBe("Choose");
    });

    it("renders the label of the addon defaultValue", () => {
        setup.setProps({ addonConfig: { options, defaultValue: "option-2" } });

        expect(getAddonInput(setup).prop("value")).toBe("Option 2");
        expect(getAddon(setup).prop("aria-label")).toBe("Option 2");
    });

    it("opens the addon menu on click", () => {
        setup.setProps({ addonConfig: { options } });

        expect(getOptions(setup).exists()).toBeFalsy();

        openAddon(setup);

        expect(getOptions(setup)).toHaveLength(options.length);
    });

    it("opens the addon menu in a compact Spreadsheet on mobile", () => {
        const { innerWidth } = window;
        window.innerWidth = 375;
        setup.unmount();
        setup = mount(<TextFieldWithAddon addonConfig={{ options }} />, { wrappingComponent: GeneUIProvider });

        openAddon(setup);

        expect(setup.find(".spreadsheet__body_height_compact").exists()).toBeTruthy();

        window.innerWidth = innerWidth;
    });

    it.each(["Enter", " "])("opens the addon menu with %p key", (key) => {
        setup.setProps({ addonConfig: { options } });

        getAddon(setup).simulate("keydown", { key });
        setup.update();

        expect(getOptions(setup).exists()).toBeTruthy();
    });

    it.each<keyof ITextFieldWithAddonProps>(["disabled", "readOnly"])(
        "should not open the addon menu when %s",
        (state) => {
            setup.setProps({ addonConfig: { options }, [state]: true });

            openAddon(setup);
            getAddon(setup).simulate("keydown", { key: "Enter" });
            setup.update();

            expect(getOptions(setup).exists()).toBeFalsy();
        }
    );

    it.each<keyof ITextFieldWithAddonProps>(["disabled", "readOnly"])(
        "should remove the addon from tab order when %s",
        (state) => {
            setup.setProps({ addonConfig: { options }, [state]: true });

            expect(getAddon(setup).prop("tabIndex")).toBe(-1);
            expect(getAddon(setup).prop("aria-disabled")).toBe(true);
        }
    );

    it("should not open the addon menu in multi variant when readOnly and one option is selected", () => {
        setup.setProps({ addonConfig: { options, variant: "multi", defaultValues: ["option-1"] }, readOnly: true });

        openAddon(setup);

        expect(getOptions(setup).exists()).toBeFalsy();
        expect(getAddonInput(setup).prop("value")).toBe("Option 1");
        expect(getAddon(setup).prop("aria-disabled")).toBe(true);
        expect(getAddon(setup).hasClass("textFieldAddon_readOnly_notInteractive")).toBeTruthy();
    });

    it("should open only the selected options as plain labels in multi variant when readOnly and several options are selected", () => {
        const multiOptions: IDropdownOption[] = [
            ...options,
            { id: 4, label: "Option 4", value: "option-4" },
            { id: 5, label: "Option 5", value: "option-5" }
        ];
        setup.setProps({
            addonConfig: {
                options: multiOptions,
                variant: "multi",
                defaultValues: ["option-1", "option-2", "option-4", "option-5"]
            },
            readOnly: true
        });

        expect(getAddonInput(setup).prop("value")).toBe("Option 1, Option 2");
        expect(setup.find(".textFieldAddon__suffix").text()).toBe("+2");
        expect(getAddon(setup).prop("aria-disabled")).toBe(false);
        expect(getAddon(setup).hasClass("textFieldAddon_readOnly_notInteractive")).toBeFalsy();

        openAddon(setup);

        expect(getOptions(setup)).toHaveLength(4);
        expect(setup.find(".dropdownPopover__actions").exists()).toBeFalsy();
        expect(setup.find(".dropdownItem__checkbox").exists()).toBeFalsy();
        expect(setup.find('[role="listbox"]').prop("aria-readonly")).toBe(true);

        selectOption(setup, 0);

        expect(getAddonInput(setup).prop("value")).toBe("Option 1, Option 2");
        expect(setup.find(".textFieldAddon__suffix").text()).toBe("+2");
    });

    it("renders the addon aria-label before the selected option or the placeholder", () => {
        setup.setProps({ addonConfig: { options, "aria-label": "Currency", placeholder: "Choose" } });
        expect(getAddon(setup).prop("aria-label")).toBe("Currency, Choose");

        setup.setProps({ addonConfig: { options, "aria-label": "Currency", value: "option-1" } });
        expect(getAddon(setup).prop("aria-label")).toBe("Currency, Option 1");
    });

    it("renders emptyText prop correctly", () => {
        setup.setProps({ addonConfig: { options: [], emptyText: "Nothing here" } });

        openAddon(setup);

        expect(setup.find("div.empty").text()).toBe("Nothing here");
    });

    it("selects an option in single variant and closes the menu", () => {
        const onChange = jest.fn();
        setup.setProps({ addonConfig: { options, onChange } });

        openAddon(setup);
        selectOption(setup, 1);

        expect(onChange).toHaveBeenCalledWith(options[1]);
        expect(getAddonInput(setup).prop("value")).toBe("Option 2");
        expect(getOptions(setup).exists()).toBeFalsy();
    });

    it("should not select a disabled option", () => {
        const onChange = jest.fn();
        setup.setProps({ addonConfig: { options, onChange } });

        openAddon(setup);
        selectOption(setup, 2);

        expect(onChange).not.toHaveBeenCalled();
        expect(getAddonInput(setup).prop("value")).toBe("");
    });

    it("keeps the addon value prop in controlled mode", () => {
        const onChange = jest.fn();
        setup.setProps({ addonConfig: { options, value: "option-1", onChange } });

        openAddon(setup);
        selectOption(setup, 1);

        expect(onChange).toHaveBeenCalledWith(options[1]);
        expect(getAddonInput(setup).prop("value")).toBe("Option 1");
    });

    it("selects options in multi variant and keeps the menu open", () => {
        const onChange = jest.fn();
        setup.setProps({ addonConfig: { options, variant: "multi", onChange } });

        openAddon(setup);
        selectOption(setup, 0);
        selectOption(setup, 1);

        expect(onChange).toHaveBeenLastCalledWith([options[0], options[1]]);
        expect(getAddonInput(setup).prop("value")).toBe("Option 1, Option 2");
        expect(getOptions(setup).exists()).toBeTruthy();
    });

    it("renders the count suffix in multi variant", () => {
        const multiOptions: IDropdownOption[] = [
            ...options.slice(0, 2),
            { id: 4, label: "Option 4", value: "option-4" },
            { id: 5, label: "Option 5", value: "option-5" }
        ];
        setup.setProps({
            addonConfig: {
                options: multiOptions,
                variant: "multi",
                defaultValues: ["option-1", "option-2", "option-4", "option-5"]
            }
        });

        expect(getAddonInput(setup).prop("value")).toBe("Option 1, Option 2");
        expect(setup.find(".textFieldAddon__suffix").text()).toBe("+2");
        expect(getAddon(setup).prop("aria-label")).toBe("Option 1, Option 2 +2");
    });

    it("renders the same labels after an option is selected and unselected in multi variant", () => {
        const getContext = jest.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
        const clientWidth = jest.spyOn(Element.prototype, "clientWidth", "get").mockImplementation(function get(
            this: Element
        ) {
            const isInput = this.classList.contains("textFieldAddon__input");
            const hasSuffix = !!this.parentElement?.querySelector(".textFieldAddon__suffix");
            return isInput && hasSuffix ? 46 : 70;
        });
        const multiOptions: IDropdownOption[] = ["A", "B", "Name"].map((label) => ({ id: label, label, value: label }));
        setup.setProps({ addonConfig: { options: multiOptions, variant: "multi", defaultValues: ["A", "B"] } });
        setup.update();

        expect(getAddon(setup).prop("aria-label")).toBe("A, B");

        openAddon(setup);
        selectOption(setup, 2);
        expect(getAddon(setup).prop("aria-label")).toBe("A +2");

        selectOption(setup, 2);
        expect(getAddon(setup).prop("aria-label")).toBe("A, B");

        clientWidth.mockRestore();
        getContext.mockRestore();
    });

    it("renders default select-all and clear labels in multi variant", () => {
        setup.setProps({ addonConfig: { options, variant: "multi" } });

        openAddon(setup);

        expect(setup.find("div.dropdownPopover__actions").text()).toContain("Select All");
        expect(setup.find("div.dropdownPopover__actions button").text()).toBe("Clear");
    });

    it("renders selectAllLabel and clearLabel props correctly", () => {
        setup.setProps({
            addonConfig: { options, variant: "multi", selectAllLabel: "Choose all", clearLabel: "Reset" }
        });

        openAddon(setup);

        expect(setup.find("div.dropdownPopover__actions").text()).toContain("Choose all");
        expect(setup.find("div.dropdownPopover__actions button").text()).toBe("Reset");
    });

    it("clears the selection in multi variant", () => {
        const onChange = jest.fn();
        setup.setProps({
            addonConfig: { options, variant: "multi", defaultValues: ["option-1"], clearLabel: "Clear", onChange }
        });

        openAddon(setup);
        setup.find(".dropdownPopover__actions button").at(0).simulate("click");
        setup.update();

        expect(onChange).toHaveBeenLastCalledWith([]);
        expect(getAddonInput(setup).prop("value")).toBe("");
    });
});
