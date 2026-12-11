import React, { ChangeEvent } from "react";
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
    afterEach(() => {
        if (setup.exists()) setup.unmount();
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

    describe("addon", () => {
        const addonOptions: ISearchFieldWithAddonOption[] = [
            { value: "name", label: "Name" },
            { value: "email", label: "Email" }
        ];

        it("calls onAddonChange with the selected options", () => {
            const onAddonChange = jest.fn();
            const wrapper = mount(
                <SearchFieldWithAddon
                    addonOptions={addonOptions}
                    defaultAddonValues={["email"]}
                    onAddonChange={onAddonChange}
                />
            );

            act(() => {
                wrapper.find(DropdownPopover).prop("onOptionSelect")({ id: "name", value: "name", label: "Name" });
            });

            expect(onAddonChange).toHaveBeenCalledWith(addonOptions);
        });

        it("selects all options with select all", () => {
            const onAddonChange = jest.fn();
            const wrapper = setup.setProps({ addonOptions, onAddonChange });

            act(() => {
                wrapper.find(DropdownPopover).prop("onSelectAll")?.({
                    target: { checked: true }
                } as ChangeEvent<HTMLInputElement>);
            });

            expect(onAddonChange).toHaveBeenCalledWith(addonOptions);
        });

        it("keeps the menu open after selecting an option", () => {
            const wrapper = setup.setProps({ addonOptions });

            wrapper.find("button.searchFieldWithAddon__addon").simulate("click");
            act(() => {
                wrapper.find(DropdownPopover).prop("onOptionSelect")({ id: "name", value: "name", label: "Name" });
            });
            wrapper.update();

            expect(wrapper.find(DropdownPopover).prop("open")).toBe(true);
        });
    });
});
