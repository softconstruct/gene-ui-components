import React from "react";
import { mount, ReactWrapper } from "enzyme";
import { act } from "react-dom/test-utils";

// Components
import DropdownPopover from "@internal/components/DropdownPopover";

import SearchFieldWithAddon, { ISearchFieldWithAddonOption, ISearchFieldWithAddonProps } from "./index";

describe("SearchFieldWithAddon ", () => {
    let setup: ReactWrapper<ISearchFieldWithAddonProps>;
    beforeEach(() => {
        setup = mount(<SearchFieldWithAddon addonOptions={[]} />);
    });

    it("renders without crashing", () => {
        expect(setup.exists()).toBeTruthy();
    });

    it("renders className prop correctly", () => {
        const className = "test-class";
        const wrapper = setup.setProps({ className });

        expect(wrapper.hasClass(className)).toBeTruthy();
    });

    it("calls onKeyDown when a key is pressed in the input", () => {
        const onKeyDown = jest.fn();
        const wrapper = setup.setProps({ onKeyDown });

        wrapper.find(".searchFieldWithAddon__input").simulate("keydown", { key: "Enter" });

        expect(onKeyDown).toHaveBeenCalledWith(expect.objectContaining({ key: "Enter" }));
    });

    it("calls onAddonChange with the selected option", () => {
        const addonOptions: ISearchFieldWithAddonOption[] = [
            { value: "name", label: "Name" },
            { value: "email", label: "Email" }
        ];
        const onAddonChange = jest.fn();
        const wrapper = setup.setProps({ addonOptions, onAddonChange });

        act(() => {
            wrapper.find(DropdownPopover).prop("onOptionSelect")({ id: "email", value: "email", label: "Email" });
        });

        expect(onAddonChange).toHaveBeenCalledWith({ value: "email", label: "Email" });
    });
});
