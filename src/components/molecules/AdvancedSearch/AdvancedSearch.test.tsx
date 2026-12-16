import React from "react";
import { mount, ReactWrapper } from "enzyme";

// Components
import AdvancedSearch, { IAdvancedSearchProps } from "./index";

describe("AdvancedSearch ", () => {
    let setup: ReactWrapper<IAdvancedSearchProps>;
    beforeEach(() => {
        setup = mount(<AdvancedSearch />);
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
