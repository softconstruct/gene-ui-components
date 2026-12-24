import React from "react";
import { mount, ReactWrapper } from "enzyme";
import { act } from "react-dom/test-utils";

// Components
import Pill from "@components/atoms/Pill";
import GeneUIProvider from "@components/providers/GeneUIProvider";

import PillGroup, { IPillGroupProps } from "./index";

const currencies = ["AMD", "USD", "EUR", "GBP", "CHF"];
const pills = currencies.map((currency) => <Pill key={currency} text={currency} />);

const VISIBLE_PILL = "li:not(.pillGroup__item_hidden) .pill";
const MORE_BUTTON = "li:not(.pillGroup__item_sizer) button";

const ITEM_WIDTH = 50;

const getPopoverPillTexts = (wrapper: ReactWrapper<IPillGroupProps>) =>
    wrapper
        .find("div.popover")
        .find(VISIBLE_PILL)
        .map((pill) => pill.text());

/**
 * jsdom has no layout: gives every list item the same width and the list the given one.
 */
const mockListWidth = (getListWidth: () => number) =>
    jest.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function getRect(this: Element) {
        return { width: this.tagName === "UL" ? getListWidth() : ITEM_WIDTH } as DOMRect;
    });

describe("PillGroup", () => {
    let setup: ReactWrapper<IPillGroupProps>;

    beforeEach(() => {
        setup = mount(<PillGroup>{pills}</PillGroup>, { wrappingComponent: GeneUIProvider });
    });

    afterEach(() => {
        setup.unmount();
    });

    it("renders without crashing", () => {
        expect(setup.exists()).toBeTruthy();
    });

    it("renders label prop correctly", () => {
        expect(setup.find(".label").exists()).toBeFalsy();

        setup.setProps({ label: "Supported currencies" });
        expect(setup.find("span.label").text()).toBe("Supported currencies");
        expect(setup.find("ul").prop("aria-label")).toBe("Supported currencies");
    });

    it("renders all the pills when maxVisible is not provided", () => {
        expect(setup.find(VISIBLE_PILL)).toHaveLength(currencies.length);
        expect(setup.find(MORE_BUTTON).exists()).toBeFalsy();
    });

    it("renders maxVisible prop correctly", () => {
        setup.setProps({ maxVisible: 3 });
        expect(setup.find(VISIBLE_PILL).map((pill) => pill.text())).toEqual(["AMD", "USD", "EUR"]);
        expect(setup.find(MORE_BUTTON).text()).toBe("+2...");
    });

    it.each([currencies.length, currencies.length + 1])("doesn't render the button when maxVisible is %s", (max) => {
        setup.setProps({ maxVisible: max });
        expect(setup.find(VISIBLE_PILL)).toHaveLength(currencies.length);
        expect(setup.find(MORE_BUTTON).exists()).toBeFalsy();
    });

    it("opens a popover with the collapsed pills only", () => {
        setup.setProps({ maxVisible: 3 });
        expect(setup.find("div.popover").exists()).toBeFalsy();

        setup.find(MORE_BUTTON).simulate("click");

        expect(getPopoverPillTexts(setup)).toEqual(["GBP", "CHF"]);
        expect(setup.find("div.popover .popover__header").exists()).toBeFalsy();
    });

    it("opens a popover with the pills that don't fit", () => {
        const rectSpy = mockListWidth(() => 150);
        const group = mount(<PillGroup>{pills}</PillGroup>, { wrappingComponent: GeneUIProvider });

        group.find(MORE_BUTTON).simulate("click");

        expect(getPopoverPillTexts(group)).toEqual(["EUR", "GBP", "CHF"]);

        group.unmount();
        rectSpy.mockRestore();
    });

    it("updates the opened popover when the collapsed pills change", () => {
        setup.setProps({ maxVisible: 3 });
        setup.find(MORE_BUTTON).simulate("click");

        setup.setProps({ maxVisible: 1 });
        expect(getPopoverPillTexts(setup)).toEqual(["USD", "EUR", "GBP", "CHF"]);

        setup.setProps({ maxVisible: currencies.length });
        expect(setup.find("div.popover").exists()).toBeFalsy();
    });

    it.each([
        [250, 5, null],
        [249, 3, "+2..."],
        [150, 2, "+3..."],
        [100, 1, "+4..."],
        [60, 1, "+4..."]
    ])("fits the pills in %spx", (width, visibleCount, moreText) => {
        const rectSpy = mockListWidth(() => width);
        const group = mount(<PillGroup>{pills}</PillGroup>, { wrappingComponent: GeneUIProvider });

        expect(group.find(VISIBLE_PILL)).toHaveLength(visibleCount);
        const moreButton = group.find(MORE_BUTTON);
        expect(moreButton.exists() ? moreButton.text() : null).toBe(moreText);

        group.unmount();
        rectSpy.mockRestore();
    });

    it("truncates the only visible pill when it doesn't fit next to the button", () => {
        const rectSpy = mockListWidth(() => 80);
        const group = mount(<PillGroup>{pills}</PillGroup>, { wrappingComponent: GeneUIProvider });

        expect(group.find("li").first().getDOMNode<HTMLElement>().style.maxWidth).toBe("30px");

        group.unmount();
        rectSpy.mockRestore();
    });

    it("doesn't get narrower than the min-width of one pill and the button", () => {
        const style = document.createElement("style");
        style.innerHTML = ".pill { min-width: 40px; }";
        document.head.appendChild(style);
        const container = document.body.appendChild(document.createElement("div"));
        const rectSpy = mockListWidth(() => 60);
        const group = mount(<PillGroup>{pills}</PillGroup>, { attachTo: container });

        expect(group.find("li").first().getDOMNode<HTMLElement>().style.maxWidth).toBe("40px");
        expect(group.find("div.pillGroup").getDOMNode<HTMLElement>().style.minWidth).toBe(`${40 + ITEM_WIDTH}px`);

        group.unmount();
        rectSpy.mockRestore();
        container.remove();
        style.remove();
    });

    it("updates the visible pills when the width changes", () => {
        let listWidth = 100;
        let resize: () => void = () => undefined;
        const rectSpy = mockListWidth(() => listWidth);
        const OriginalResizeObserver = global.ResizeObserver;
        global.ResizeObserver = class {
            constructor(callback: () => void) {
                resize = callback;
            }

            observe = jest.fn();

            unobserve = jest.fn();

            disconnect = jest.fn();
        } as unknown as typeof ResizeObserver;

        const group = mount(<PillGroup>{pills}</PillGroup>);
        expect(group.find(VISIBLE_PILL)).toHaveLength(1);

        listWidth = 250;
        act(() => resize());
        group.update();
        expect(group.find(VISIBLE_PILL)).toHaveLength(currencies.length);

        group.unmount();
        global.ResizeObserver = OriginalResizeObserver;
        rectSpy.mockRestore();
    });

    it("renders renderMoreAriaLabel prop correctly", () => {
        setup.setProps({ maxVisible: 3, renderMoreAriaLabel: (count: number) => `Show ${count} more` });
        expect(setup.find(MORE_BUTTON).prop("aria-label")).toBe("Show 2 more");
    });

    it.each<NonNullable<IPillGroupProps["size"]>>(["medium", "small"])("should have %s size", (size) => {
        setup.setProps({ size, maxVisible: 3 });
        expect(setup.find(`.pill_size_${size}`)).toHaveLength(3);
        expect(setup.find(`${MORE_BUTTON}.button_size_${size}`).exists()).toBeTruthy();
    });

    it("renders className prop correctly", () => {
        setup.setProps({ className: "test-class" });
        expect(setup.find("div.pillGroup").hasClass("test-class")).toBeTruthy();
    });
});
