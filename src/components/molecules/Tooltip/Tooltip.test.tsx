import React, { act, createRef, forwardRef, memo, ReactNode } from "react";
import { mount, ReactWrapper } from "enzyme";
import * as TestsUtils from "react-dom/test-utils";

// Components
import { Info } from "@geneui/icons";

import Button from "@components/atoms/Button";
import HelperText from "@components/atoms/HelperText";

import GeneUIProvider from "../../providers/GeneUIProvider";
import Tooltip, { ITooltipProps } from "./index";

describe("Tooltip", () => {
    let setup: ReactWrapper<ITooltipProps>;
    const Component = (
        <Tooltip>
            <div className="test">Test</div>
        </Tooltip>
    );
    const action = typeof act === "function" ? act : TestsUtils.act;

    const provider = () =>
        setup.getWrappingComponent().setProps({
            children: Component
        });

    beforeEach(() => {
        setup = mount(Component, {
            wrappingComponent: GeneUIProvider
        });
    });

    afterEach(() => {
        setup.unmount();
    });

    it("renders without crashing", () => {
        expect(setup.exists()).toBeTruthy();
    });

    it("renders text prop correct inside the portal", async () => {
        const text = "test";
        setup.setProps({ text, alwaysShow: true });

        expect(provider().find(".tooltip__text").text()).toEqual(text);
    });

    it("renders Icon prop correct inside the portal", () => {
        setup.setProps({ alwaysShow: true, Icon: Info });
        expect(provider().find(".tooltip__icon").exists()).toBeTruthy();
    });

    it("renders alwaysShow prop correct inside the portal", () => {
        setup.setProps({ alwaysShow: true });
        expect(provider().find(".tooltip").exists()).toBeTruthy();
    });

    it("renders appearance prop correct inside the portal", () => {
        const appearance = "inverse";
        setup.setProps({ alwaysShow: true, appearance });
        expect(provider().find(`.tooltip_color_${appearance}`).exists()).toBeTruthy();
    });

    it("renders position prop correct inside the portal", async () => {
        const position = "top-center";

        setup.setProps({ alwaysShow: true, position, text: "test" });
        await action(async () => {
            await new Promise((resolve) => {
                setTimeout(resolve);
            });
        });
        expect(provider().find(".tooltip_position_top").exists()).toBeTruthy();
    });
    describe("opens on hover", () => {
        const ForwardRefChild = forwardRef<HTMLSpanElement, { children: ReactNode }>(({ children }, ref) => (
            <span ref={ref} className="test">
                {children}
            </span>
        ));
        const MemoForwardRefChild = memo(ForwardRefChild);
        const PlainChild = ({ children }: { children: ReactNode }) => <span className="test">{children}</span>;
        const MemoPlainChild = memo(PlainChild);

        const hover = async (wrapper: ReactWrapper) => {
            const node = wrapper.find(".test").hostNodes().getDOMNode();
            await action(async () => {
                node.dispatchEvent(new MouseEvent("mouseenter"));
            });
            wrapper.update();
        };

        it.each([
            ["a DOM element", <span className="test">Test</span>],
            ["a forwardRef component", <ForwardRefChild>Test</ForwardRefChild>],
            ["a memo(forwardRef) component", <MemoForwardRefChild>Test</MemoForwardRefChild>],
            ["Button", <Button className="test">Test</Button>],
            ["a function component without forwardRef", <PlainChild>Test</PlainChild>],
            ["a memo function component without forwardRef", <MemoPlainChild>Test</MemoPlainChild>],
            ["HelperText", <HelperText className="test" text="Test" />],
            [
                "a child inside a Fragment",
                <>
                    <span className="test">Test</span>
                </>
            ]
        ])("should open for %s", async (_, child) => {
            const wrapper = mount(<Tooltip text="tooltip text">{child}</Tooltip>, {
                wrappingComponent: GeneUIProvider
            });

            expect(wrapper.find(".tooltip").exists()).toBeFalsy();
            await hover(wrapper);
            expect(wrapper.find(".tooltip__text").text()).toEqual("tooltip text");

            wrapper.unmount();
        });

        it("keeps the child's own ref", async () => {
            const childRef = createRef<HTMLButtonElement>();
            const wrapper = mount(
                <Tooltip text="tooltip text">
                    <Button ref={childRef} className="test">
                        Test
                    </Button>
                </Tooltip>,
                { wrappingComponent: GeneUIProvider }
            );

            expect(childRef.current).toBeInstanceOf(HTMLButtonElement);
            await hover(wrapper);
            expect(wrapper.find(".tooltip").exists()).toBeTruthy();

            wrapper.unmount();
        });

        it("keeps the child's own handlers", async () => {
            const onMouseEnter = jest.fn();
            const wrapper = mount(
                <Tooltip text="tooltip text">
                    <Button className="test" onMouseEnter={onMouseEnter}>
                        Test
                    </Button>
                </Tooltip>,
                { wrappingComponent: GeneUIProvider }
            );

            wrapper.find("button").simulate("mouseenter");
            expect(onMouseEnter).toHaveBeenCalledTimes(1);

            wrapper.unmount();
        });

        it("anchors a function component without forwardRef with a hidden element, without warnings", async () => {
            const consoleError = jest.spyOn(console, "error").mockImplementation(() => {});
            const wrapper = mount(
                <Tooltip text="tooltip text">
                    <PlainChild>Test</PlainChild>
                </Tooltip>,
                { wrappingComponent: GeneUIProvider }
            );

            const anchor = wrapper.find("span[hidden]");
            expect(anchor.exists()).toBeTruthy();
            expect(anchor.getDOMNode().nextElementSibling).toBe(wrapper.find(".test").hostNodes().getDOMNode());

            await hover(wrapper);
            expect(wrapper.find(".tooltip").exists()).toBeTruthy();
            expect(consoleError).not.toHaveBeenCalled();

            consoleError.mockRestore();
            wrapper.unmount();
        });

        it("renders no hidden element for a child that takes a ref", () => {
            const wrapper = mount(
                <Tooltip text="tooltip text">
                    <Button className="test">Test</Button>
                </Tooltip>,
                { wrappingComponent: GeneUIProvider }
            );

            expect(wrapper.find("span[hidden]").exists()).toBeFalsy();

            wrapper.unmount();
        });
    });
});
