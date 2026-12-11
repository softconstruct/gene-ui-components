import React from "react";
import { mount, ReactWrapper } from "enzyme";

// Components
import TextFieldWithAddon, { ITextFieldWithAddonProps } from "./index";

describe("TextFieldWithAddon ", () => {
    let setup: ReactWrapper<ITextFieldWithAddonProps>;
    beforeEach(() => {
        setup = mount(<TextFieldWithAddon />);
    });

    it("renders without crashing", () => {
        expect(setup.exists()).toBeTruthy();
    });

    it("renders className prop correctly", () => {
        const className = "test-class";
        const wrapper = setup.setProps({ className });

        expect(wrapper.hasClass(className)).toBeTruthy();
    });

    // Your tests here
});
