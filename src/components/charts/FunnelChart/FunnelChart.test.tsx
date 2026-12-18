import React from "react";
import { mount, ReactWrapper } from "enzyme";

// Components
import FunnelChart, { IFunnelChartProps } from "./index";

describe("FunnelChart ", () => {
    let setup: ReactWrapper<IFunnelChartProps>;
    beforeEach(() => {
        setup = mount(<FunnelChart />);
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
