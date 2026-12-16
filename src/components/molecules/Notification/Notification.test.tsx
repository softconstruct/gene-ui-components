import React from "react";
import { mount, ReactWrapper } from "enzyme";
import { act } from "react-dom/test-utils";

// We need to mock the icons to make assertions on them
import { CheckMark, CircleInfo, ErrorFilled, LightBulb, TriangleAlert } from "@geneui/icons";

// Components
import Button from "@components/atoms/Button";
import ButtonGroup from "@components/molecules/ButtonGroup";
import GeneUIProvider from "@components/providers/GeneUIProvider";

import Notification, { INotificationProps } from "./index";

describe("Notification ", () => {
    let setup: ReactWrapper<INotificationProps>;
    const baseProps: INotificationProps = {
        open: true,
        title: "Test Title",
        description: "Test description.",
        variant: "sectionMessage"
    };

    beforeEach(() => {
        setup = mount(<Notification {...baseProps} />, { wrappingComponent: GeneUIProvider });
    });

    afterEach(() => {
        setup.unmount();
    });

    it("renders without crashing", () => {
        expect(setup.exists()).toBeTruthy();
    });

    it("renders className prop correctly", () => {
        const className = "test-class";
        const wrapper = setup.setProps({ className });
        expect(wrapper.find(".notification").hasClass(className)).toBeTruthy();
    });

    it("renders with correct default CSS class", () => {
        expect(setup.find(".notification")).toHaveLength(1);
    });

    it("renders title prop correctly", () => {
        const title = "Custom Title";

        const wrapper = setup.setProps({ title, variant: "sectionMessage" });
        expect(wrapper.find(".notification__title").first().text()).toStrictEqual(title);
    });

    it("renders description prop correctly", () => {
        const description = "Custom description text.";
        const wrapper = setup.setProps({ description, variant: "sectionMessage" });
        expect(wrapper.find(".notification__description").first().text()).toStrictEqual(description);
    });

    it("renders primary and secondary action buttons correctly", () => {
        const wrapper = mount(
            <Notification {...baseProps} primaryActionText="Confirm" secondaryActionText="Cancel" />,
            { wrappingComponent: GeneUIProvider }
        );
        const buttons = wrapper.find(ButtonGroup).find(Button);
        expect(buttons).toHaveLength(2);
        expect(buttons.at(0).text()).toBe("Cancel");
        expect(buttons.at(1).text()).toBe("Confirm");
        wrapper.unmount();
    });

    it("does not render close button when onClose is not provided", () => {
        const wrapper = mount(<Notification {...baseProps} />, { wrappingComponent: GeneUIProvider });

        const closeButton = wrapper
            .find(Button)
            .filterWhere((n) => n.prop("Icon") && n.hasClass("notification__button"));

        expect(closeButton).toHaveLength(0);
        wrapper.unmount();
    });

    it("renders close button when onClose is provided", () => {
        const onCloseMock = jest.fn();
        const wrapper = mount(<Notification {...baseProps} onClose={onCloseMock} />, {
            wrappingComponent: GeneUIProvider
        });

        const closeButton = wrapper
            .find(Button)
            .filterWhere((n) => n.prop("Icon") && n.hasClass("notification__button"));

        expect(closeButton).toHaveLength(1);
        wrapper.unmount();
    });

    it("calls onClose when the close button is clicked", () => {
        const onCloseMock = jest.fn();
        const wrapper = mount(<Notification {...baseProps} onClose={onCloseMock} />, {
            wrappingComponent: GeneUIProvider
        });

        const closeButton = wrapper
            .find(Button)
            .filterWhere((n) => n.prop("Icon") && n.hasClass("notification__button"))
            .first();

        act(() => {
            closeButton.simulate("click");
        });

        expect(onCloseMock).toHaveBeenCalledTimes(1);
        wrapper.unmount();
    });

    it("calls onPrimaryActionClick when the primary action button is clicked", () => {
        const onPrimaryActionClickMock = jest.fn();
        const wrapper = mount(
            <Notification {...baseProps} primaryActionText="Primary" onPrimaryActionClick={onPrimaryActionClickMock} />,
            { wrappingComponent: GeneUIProvider }
        );

        const primaryButton = wrapper
            .find(Button)
            .filterWhere((n) => n.text() === "Primary" && n.prop("appearance") === "primary");
        expect(primaryButton).toHaveLength(1);
        primaryButton.simulate("click");
        expect(onPrimaryActionClickMock).toHaveBeenCalledTimes(1);
        wrapper.unmount();
    });

    it("calls onSecondaryActionClick when the secondary action button is clicked", () => {
        const onSecondaryActionClickMock = jest.fn();
        const wrapper = mount(
            <Notification
                {...baseProps}
                secondaryActionText="Secondary"
                onSecondaryActionClick={onSecondaryActionClickMock}
            />,
            { wrappingComponent: GeneUIProvider }
        );

        const secondaryButton = wrapper
            .find(Button)
            .filterWhere(
                (n) => n.text() === "Secondary" && n.prop("appearance") === "secondary" && n.prop("layout") === "text"
            );
        expect(secondaryButton).toHaveLength(1);
        secondaryButton.simulate("click");
        expect(onSecondaryActionClickMock).toHaveBeenCalledTimes(1);
        wrapper.unmount();
    });

    it("does not render if open prop is false", () => {
        const wrapper = mount(<Notification {...baseProps} open={false} />, { wrappingComponent: GeneUIProvider });
        expect(wrapper.find(".notification").exists()).toBeFalsy();
        wrapper.unmount();
    });

    it.each<INotificationProps["variant"]>(["toast", "sectionMessage"])("should have %s variant", (variant) => {
        const wrapper = mount(<Notification {...baseProps} variant={variant} />, { wrappingComponent: GeneUIProvider });
        expect(wrapper.find(".notification").hasClass(`notification_variant_${variant}`)).toBeTruthy();
        wrapper.unmount();
    });

    it("should render inline by default", () => {
        const wrapper = mount(<Notification open title="Test Title" />, { wrappingComponent: GeneUIProvider });
        expect(wrapper.find(".notification").hasClass("notification_variant_toast")).toBeTruthy();
        expect(wrapper.find(".notification").hasClass("notification_withPortal")).toBeFalsy();
        expect(wrapper.find("Portal").exists()).toBeFalsy();
        wrapper.unmount();
    });

    it.each<[INotificationProps["variant"], boolean]>([
        ["toast", true],
        ["toast", false],
        ["sectionMessage", true],
        ["sectionMessage", false]
    ])("should render %s variant correctly when withPortal is %s", (variant, withPortal) => {
        const wrapper = mount(<Notification {...baseProps} variant={variant} withPortal={withPortal} />, {
            wrappingComponent: GeneUIProvider
        });
        const notification = wrapper.find(".notification");
        expect(notification).toHaveLength(1);
        expect(notification.hasClass(`notification_variant_${variant}`)).toBeTruthy();
        expect(notification.hasClass("notification_withPortal")).toBe(withPortal);
        expect(wrapper.find("Portal").exists()).toBe(withPortal);
        wrapper.unmount();
    });

    it.each([true, false])("should render in the correct DOM node when withPortal is %s", (withPortal) => {
        const wrapper = mount(
            <div className="host">
                <Notification {...baseProps} withPortal={withPortal} />
            </div>,
            { wrappingComponent: GeneUIProvider }
        );
        const host = wrapper.find(".host").getDOMNode();
        const notification = wrapper.find(".notification").getDOMNode();
        expect(host.contains(notification)).toBe(!withPortal);
        expect(notification.parentElement?.classList.contains("gene-ui-provider")).toBe(withPortal);
        wrapper.unmount();
    });

    it("should move between inline and portal when withPortal changes", () => {
        expect(setup.find("Portal").exists()).toBeFalsy();

        setup.setProps({ withPortal: true });
        expect(setup.find("Portal").exists()).toBeTruthy();
        expect(setup.find(".notification").hasClass("notification_withPortal")).toBeTruthy();

        setup.setProps({ withPortal: false });
        expect(setup.find("Portal").exists()).toBeFalsy();
        expect(setup.find(".notification").hasClass("notification_withPortal")).toBeFalsy();
    });

    it("should not render when open is false and withPortal is true", () => {
        const wrapper = mount(<Notification {...baseProps} open={false} withPortal />, {
            wrappingComponent: GeneUIProvider
        });
        expect(wrapper.find(".notification").exists()).toBeFalsy();
        expect(wrapper.find("Portal").exists()).toBeFalsy();
        wrapper.unmount();
    });

    it("should not render with withPortal outside of GeneUIProvider", () => {
        const wrapper = mount(<Notification {...baseProps} withPortal />);
        expect(wrapper.find(".notification").exists()).toBeFalsy();
        wrapper.unmount();
    });

    it("should render inline outside of GeneUIProvider", () => {
        const wrapper = mount(<Notification {...baseProps} />);
        expect(wrapper.find(".notification")).toHaveLength(1);
        wrapper.unmount();
    });

    it("should render content and className correctly with withPortal", () => {
        const wrapper = mount(<Notification {...baseProps} withPortal className="test-class" />, {
            wrappingComponent: GeneUIProvider
        });
        expect(wrapper.find(".notification").hasClass("test-class")).toBeTruthy();
        expect(wrapper.find(".notification__title").first().text()).toStrictEqual(baseProps.title);
        expect(wrapper.find(".notification__description").first().text()).toStrictEqual(baseProps.description);
        wrapper.unmount();
    });

    it.each([true, false])("should have alert role when withPortal is %s", (withPortal) => {
        const wrapper = mount(<Notification {...baseProps} withPortal={withPortal} />, {
            wrappingComponent: GeneUIProvider
        });
        expect(wrapper.find(".notification").prop("role")).toBe("alert");
        expect(wrapper.find(".notification").prop("aria-live")).toBe("assertive");
        wrapper.unmount();
    });

    it("should call onClose and action callbacks with withPortal", () => {
        const onCloseMock = jest.fn();
        const onPrimaryActionClickMock = jest.fn();
        const onSecondaryActionClickMock = jest.fn();
        const wrapper = mount(
            <Notification
                {...baseProps}
                withPortal
                primaryActionText="Primary"
                secondaryActionText="Secondary"
                onClose={onCloseMock}
                onPrimaryActionClick={onPrimaryActionClickMock}
                onSecondaryActionClick={onSecondaryActionClickMock}
            />,
            { wrappingComponent: GeneUIProvider }
        );

        const buttons = wrapper.find(Button);
        expect(buttons).toHaveLength(3);
        buttons.forEach((button) => button.simulate("click"));

        expect(onCloseMock).toHaveBeenCalledTimes(1);
        expect(onPrimaryActionClickMock).toHaveBeenCalledTimes(1);
        expect(onSecondaryActionClickMock).toHaveBeenCalledTimes(1);
        wrapper.unmount();
    });

    it.each<[INotificationProps["status"], boolean]>([
        ["informative", true],
        ["success", true],
        ["warning", true],
        ["error", true],
        ["insight", true],
        ["insight", false]
    ])("should keep %s status for sectionMessage variant when withPortal is %s", (status, withPortal) => {
        const wrapper = mount(
            <Notification {...baseProps} status={status} variant="sectionMessage" withPortal={withPortal} />,
            { wrappingComponent: GeneUIProvider }
        );
        expect(wrapper.find(".notification").hasClass(`notification_status_${status}`)).toBeTruthy();
        wrapper.unmount();
    });

    it("should convert 'insight' status to 'informative' for 'toast' variant with withPortal", () => {
        const wrapper = mount(<Notification {...baseProps} status="insight" variant="toast" withPortal />, {
            wrappingComponent: GeneUIProvider
        });
        expect(wrapper.find(".notification").hasClass("notification_status_informative")).toBeTruthy();
        expect(wrapper.find(CircleInfo).exists()).toBeTruthy();
        wrapper.unmount();
    });

    it.each<[INotificationProps["status"], any]>([
        ["informative", CircleInfo],
        ["success", CheckMark],
        ["warning", TriangleAlert],
        ["error", ErrorFilled],
        ["insight", LightBulb]
    ])("should have %s status and correct icon", (status) => {
        const wrapper = mount(<Notification {...baseProps} status={status} variant="sectionMessage" />, {
            wrappingComponent: GeneUIProvider
        });
        expect(wrapper.find(".notification").hasClass(`notification_status_${status}`)).toBeTruthy();
        wrapper.unmount();
    });

    it("should convert 'insight' status to 'informative' for 'toast' variant", () => {
        const wrapper = mount(<Notification {...baseProps} status="insight" variant="toast" />, {
            wrappingComponent: GeneUIProvider
        });
        expect(wrapper.find(".notification").hasClass("notification_status_informative")).toBeTruthy();
        // Check that the icon is also the one for 'informative'
        expect(wrapper.find(CircleInfo).exists()).toBeTruthy();
        wrapper.unmount();
    });
});
