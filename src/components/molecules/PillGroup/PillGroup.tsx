import React, {
    Children,
    cloneElement,
    FC,
    isValidElement,
    ReactElement,
    ReactNode,
    useEffect,
    useMemo,
    useState
} from "react";
import classNames from "classnames";

// Components
import Button from "@components/atoms/Button";
import Label from "@components/atoms/Label";
import { IPillProps } from "@components/atoms/Pill";
import { Popover, PopoverBody } from "@components/atoms/Popover";

// Custom hooks
import useVisiblePills from "./useVisiblePills";

// Styles
import "./PillGroup.scss";

interface IPillGroupProps {
    /**
     * The text displayed as the label above the pills. It is also the accessible name of the list.
     */
    label?: string;
    /**
     * Provide `<Pill/>` components to be rendered in the `<PillGroup/>`
     */
    children: ReactNode;
    /**
     * The maximum number of visible pills, even when there is space for more.
     * The pills always stay in one line: the ones that don't fit are collapsed into the `+N...` button, which opens a popover with the collapsed pills.
     * At least one pill is always visible.
     */
    maxVisible?: number;
    /**
     * Size for all `<Pill/>` components within the `<PillGroup/>` and for the `+N...` button.<br/>
     * Possible values: `medium | small`
     * @default "small"
     */
    size?: "medium" | "small";
    /**
     * A function to generate the accessible name of the `+N...` button.
     * It receives the number of the hidden pills and returns the string for screen readers.
     */
    renderMoreAriaLabel?: (hiddenCount: number) => string;
    /**
     * Additional class for the parent element.
     * This prop should be used to set placement properties for the element relative to its parent using BEM conventions.
     */
    className?: string;
}

/**
 * Pill Group displays a read-only list of values in one line, such as the view mode of a multi-select field. Use Tag Group when the values can be removed.
 */
const PillGroup: FC<IPillGroupProps> = ({
    label,
    children,
    maxVisible,
    size = "small",
    renderMoreAriaLabel,
    className
}) => {
    const [popoverProps, setPopoverProps] = useState<Record<string, unknown>>({});
    const [isPopoverOpen, setIsPopoverOpen] = useState(false);

    const pills = useMemo(
        () => Children.toArray(children).filter((child): child is ReactElement<IPillProps> => isValidElement(child)),
        [children]
    );

    const inlinePills = maxVisible === undefined ? pills : pills.slice(0, Math.max(1, maxVisible));

    const { groupRef, listRef, moreSizerRef, visibleCount } = useVisiblePills({
        pillsKey: inlinePills.map(({ key }) => key).join(),
        count: inlinePills.length,
        hasMore: pills.length > inlinePills.length
    });

    const hiddenCount = pills.length - visibleCount;
    const hasHiddenPills = hiddenCount > 0;

    useEffect(() => {
        if (!hasHiddenPills) setIsPopoverOpen(false);
    }, [hasHiddenPills]);

    const renderPills = (pillsToRender: ReactElement<IPillProps>[], shownCount = pillsToRender.length) =>
        pillsToRender.map((pill, index) => (
            <li
                key={pill.key}
                className={classNames("pillGroup__item", "pillGroup__item_value", {
                    pillGroup__item_hidden: index >= shownCount
                })}
            >
                {cloneElement(pill, { size })}
            </li>
        ));

    return (
        <div ref={groupRef} className={classNames("pillGroup", className)}>
            {label && <Label text={label} />}
            <ul
                ref={listRef}
                aria-label={label}
                className={classNames("pillGroup__list", "pillGroup__list_collapsible", `pillGroup__list_size_${size}`)}
            >
                {renderPills(inlinePills, visibleCount)}
                {/* Stays mounted while it is not needed, because the popover can't be unmounted together with its trigger */}
                <li className={classNames("pillGroup__item", { pillGroup__item_sizer: !hasHiddenPills })}>
                    <Button
                        {...popoverProps}
                        className="pillGroup__moreButton"
                        appearance="secondary"
                        size={size}
                        onClick={() => setIsPopoverOpen((isOpen) => !isOpen)}
                        aria-label={renderMoreAriaLabel?.(hiddenCount)}
                    >
                        {`+${hiddenCount}...`}
                    </Button>
                    <Popover
                        open={isPopoverOpen && hasHiddenPills}
                        onClose={() => setIsPopoverOpen(false)}
                        setProps={setPopoverProps}
                        size="small"
                        mobileHeightMode="fit"
                        withFocusManagement
                    >
                        <PopoverBody>
                            <ul className="pillGroup__list" aria-label={label}>
                                {renderPills(pills.slice(visibleCount))}
                            </ul>
                        </PopoverBody>
                    </Popover>
                </li>
                {/* Reserves the width of the button with its longest text, also while the button is not rendered */}
                <li ref={moreSizerRef} className="pillGroup__item pillGroup__item_sizer" aria-hidden="true">
                    <Button className="pillGroup__moreButton" appearance="secondary" size={size} tabIndex={-1}>
                        {`+${pills.length}...`}
                    </Button>
                </li>
            </ul>
        </div>
    );
};

export { IPillGroupProps, PillGroup as default };
