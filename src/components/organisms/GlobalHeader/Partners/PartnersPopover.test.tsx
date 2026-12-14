import React from "react";
import { mount, ReactWrapper } from "enzyme";

// Components
import Loader from "@components/atoms/Loader";
import Empty from "@components/molecules/Empty";
import GeneUIProvider from "@components/providers/GeneUIProvider";

import PartnersPopover, { IPartnerItemData, IPartnersPopoverProps } from "./PartnersPopover";

const partners: IPartnerItemData[] = [
    { title: "Alpha", id: 101, selected: false },
    { title: "Beta", id: 202, selected: true },
    { title: "Gamma", id: "G-303", selected: false }
];

describe("PartnersPopover ", () => {
    let setup: ReactWrapper<IPartnersPopoverProps>;
    const onPartnerSelect = jest.fn();

    const getItems = () => setup.find("button.partnersPopover__item");
    const getNames = () => setup.find("span.partnersPopover__itemName").map((name) => name.text());
    const search = (value: string) => {
        setup.find("input").simulate("change", { target: { value } } as React.ChangeEvent<HTMLInputElement>);
        setup.update();
    };

    beforeEach(() => {
        onPartnerSelect.mockClear();
        setup = mount(
            <PartnersPopover
                open
                setProps={jest.fn()}
                partners={partners}
                onPartnerSelect={onPartnerSelect}
                title="Partner"
                idName="ID"
            />,
            { wrappingComponent: GeneUIProvider }
        );
        setup.update();
    });

    it("should render without crashing", () => {
        expect(setup.exists()).toBeTruthy();
    });

    it("should render partners prop correctly", () => {
        expect(getNames()).toEqual(["Alpha", "Beta", "Gamma"]);
        expect(setup.find("span.partnersPopover__itemId").map((id) => id.text())).toEqual(["101", "202", "G-303"]);
    });

    it("should have selected modifier only on the selected partner", () => {
        expect(getItems().map((item) => item.hasClass("partnersPopover__item_selected"))).toEqual([false, true, false]);
        expect(getItems().map((item) => item.prop("aria-selected"))).toEqual([false, true, false]);
    });

    it("should render title and idName props correctly", () => {
        expect(setup.find("span.partnersPopover__nameTitle").text()).toBe("Partner");
        expect(setup.find("span.partnersPopover__idTitle").text()).toBe("ID");
    });

    it("should render searchPlaceholder prop correctly", () => {
        setup.setProps({ searchPlaceholder: "Search" });

        expect(setup.find("input").prop("placeholder")).toBe("Search");
    });

    it.each([
        ["title", "alp", ["Alpha"]],
        ["numeric id", "20", ["Beta"]],
        ["string id", "g-3", ["Gamma"]],
        ["title with surrounding spaces", "  beta ", ["Beta"]]
    ])("should filter partners by %s", (_, value, expected) => {
        search(value);

        expect(getNames()).toEqual(expected);
    });

    it("should render Empty when no partner matches the search", () => {
        search("no such partner");

        expect(getItems()).toHaveLength(0);
        expect(setup.find(Empty).exists()).toBeTruthy();
    });

    it("should clear the search when the popover closes", () => {
        search("alp");
        setup.setProps({ open: false });
        setup.setProps({ open: true });
        setup.update();

        expect(setup.find("input").prop("value")).toBe("");
        expect(getItems()).toHaveLength(partners.length);
    });

    it("should render Loader with loadingText instead of partners when loading", () => {
        setup.setProps({ loading: true, loadingText: "Loading" });

        expect(getItems()).toHaveLength(0);
        expect(setup.find(Loader).prop("text")).toBe("Loading");
        expect(setup.find("input").prop("disabled")).toBeTruthy();
    });

    it("should call onPartnerSelect with the clicked partner", () => {
        getItems().at(2).simulate("click");

        expect(onPartnerSelect).toHaveBeenCalledTimes(1);
        expect(onPartnerSelect).toHaveBeenCalledWith(partners[2]);
    });

    it.each([
        ["ArrowDown", 0, 1],
        ["ArrowUp", 2, 1],
        ["Home", 2, 0],
        ["End", 0, 2]
    ])("should move focus on %s key", (key, from, to) => {
        const focus = jest.spyOn(getItems().at(to).getDOMNode<HTMLButtonElement>(), "focus");
        getItems().at(from).simulate("keydown", { key });

        expect(focus).toHaveBeenCalledTimes(1);
    });

    it("should move focus from the search field to the first partner on ArrowDown key", () => {
        const focus = jest.spyOn(getItems().at(0).getDOMNode<HTMLButtonElement>(), "focus");
        setup.find("input").simulate("keydown", { key: "ArrowDown" });

        expect(focus).toHaveBeenCalledTimes(1);
    });
});
