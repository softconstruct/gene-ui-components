import React from "react";
import { mount, ReactWrapper } from "enzyme";

// Components
import SearchFieldWithAddon, { ISearchFieldWithAddonProps } from "./index";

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

    // Your tests here
});
