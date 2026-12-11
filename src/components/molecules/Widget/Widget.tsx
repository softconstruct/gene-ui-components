import React, { FC, MouseEvent, ReactNode, useContext } from "react";
import classNames from "classnames";

import { ArrowBounceDown, ArrowBounceUp, ArrowRight, IconProps } from "@geneui/icons";

import Button from "@components/atoms/Button";
import Label from "@components/atoms/Label";
import Text from "@components/atoms/Text";
import {
    ISegmentedControlButtonProps,
    SegmentedControl,
    SegmentedControlButton
} from "@components/molecules/SegmentedControl";
import { GeneUIDesignSystemContext } from "@components/providers/GeneUIProvider";

// Styles
import "./Widget.scss";

type WidgetTrend = "up" | "down";

const trendIcons: Record<WidgetTrend, FC<IconProps>> = {
    up: ArrowBounceUp,
    down: ArrowBounceDown
};

interface IWidgetProps {
    /**
     * Additional class for the parent element.
     * This prop should be used to set placement properties for the element relative to its parent using BEM conventions.
     */
    className?: string;
    /**
     * The title text displayed in the widget's header via the `Label` component.
     */
    title?: string;
    /**
     * Additional informational text displayed alongside the title.
     * When provided, an info icon will be displayed next to the title,
     * which can be hovered over to reveal the additional context via a tooltip.
     */
    infoText?: string;
    /**
     * Icon component displayed in the widget body info section.
     */
    Icon?: FC<IconProps>;
    /**
     * Swappable content to be displayed in the widget body swap area.
     * When provided, this content will be rendered alongside the widget info section.
     */
    swappableElement?: ReactNode;
    /**
     * Primary metric value displayed in the widget body.
     * When provided, it is rendered as the main heading value above the percentage change.
     */
    value?: string;
    /**
     * Direction of the metric change shown beside the percentage value.
     * Renders an arrow icon with success styling for `up` or error styling for `down`.
     * Possible values: `up` | `down`
     */
    trend?: WidgetTrend;
    /**
     * Percentage or delta text displayed beside the trend icon.
     * When provided, it is rendered within the trend section next to the direction arrow.
     */
    trendValue?: string;
    /**
     * Called when the header details button is clicked.
     * Use it to navigate to a detailed view of the widget data.
     * When not provided, the details button is not rendered.
     */
    onDetailsClick?: (event: MouseEvent<HTMLButtonElement>) => void;
    /**
     * Configuration for the segmented control buttons displayed in the widget header.
     * When provided, a `SegmentedControl` is rendered with the given button options.
     */
    segmentedControl?: ISegmentedControlButtonProps[];
    /**
     * Fires when the user selects one of the segmented control items.
     * Returns the value of the `name` prop from the selected `SegmentedControlButton`.
     */
    onSegmentedControlChange?: (name: string) => void;
    /**
     * Controlled selected value for the segmented control.
     * When provided, the segmented control renders selection based on this value.
     */
    segmentedControlValue?: string;
}

/**
 * Widget components are versatile, self-contained elements that provide specific functionality or display information in a compact, interactive format. These components are designed to be easily embedded within various parts of a digital interface, such as dashboards, sidebars, or standalone sections, offering users quick access to key features and data.
 */
const Widget: FC<IWidgetProps> = ({
    className,
    title,
    infoText,
    Icon,
    swappableElement,
    value,
    trend,
    trendValue,
    onDetailsClick,
    segmentedControl,
    onSegmentedControlChange,
    segmentedControlValue
}) => {
    const { breakpoint } = useContext(GeneUIDesignSystemContext);
    const isMobileBreakpoint = breakpoint?.isMobileBreakpoint;
    const TrendIcon = trend ? trendIcons[trend] : null;
    const hasLabel = Boolean(title || infoText);
    const hasSegmentedControl = Boolean(segmentedControl?.length);
    const hasHeader = hasLabel || Boolean(onDetailsClick) || hasSegmentedControl;

    return (
        <div className={classNames("widget", className)}>
            {hasHeader && (
                <div
                    className={classNames("widget__header", {
                        widget__header_noLabel: !hasLabel
                    })}
                >
                    {hasLabel && <Label className="widget__label" text={title} infoText={infoText} />}
                    <div className="widget__controls">
                        {/* TODO: add DatePicker */}
                        {hasSegmentedControl && (
                            <SegmentedControl
                                value={segmentedControlValue}
                                size="small"
                                onChange={onSegmentedControlChange}
                            >
                                {segmentedControl!.map(({ name, Icon: SegmentIcon, children }) => (
                                    <SegmentedControlButton key={name} name={name} Icon={SegmentIcon}>
                                        {isMobileBreakpoint ? "" : children}
                                    </SegmentedControlButton>
                                ))}
                            </SegmentedControl>
                        )}
                        {onDetailsClick && (
                            <Button
                                className="widget__detailsButton"
                                Icon={ArrowRight}
                                appearance="secondary"
                                layout="text"
                                size="small"
                                onClick={onDetailsClick}
                            />
                        )}
                    </div>
                </div>
            )}
            <div className="widget__body">
                <div className="widget__content">
                    {Icon && (
                        <div className="widget__iconWrapper">
                            <Icon size={28} />
                        </div>
                    )}
                    <div className="widget__info">
                        <div className="widget__values">
                            {value && (
                                <Text as="h4" variant="headingLargeSemibold" className="widget__value">
                                    {value}
                                </Text>
                            )}
                            <div className="widget__trendWrapper">
                                {TrendIcon && (
                                    <TrendIcon
                                        size={16}
                                        className={classNames("widget__trendIcon", `widget__trendIcon_${trend}`)}
                                    />
                                )}
                                {trendValue && (
                                    <Text as="span" variant="labelLargeSemibold">
                                        {trendValue}
                                    </Text>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
                {swappableElement && <div className="widget__swappable">{swappableElement}</div>}
            </div>
        </div>
    );
};

export { IWidgetProps, Widget as default };
