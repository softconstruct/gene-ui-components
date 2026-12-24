import React, { FC, useRef } from "react";
import classNames from "classnames";

import { CircleSmallFilled } from "@geneui/icons";

// Components
import Button from "@components/atoms/Button";
import Tooltip from "@components/molecules/Tooltip";

// Hooks
import useEllipsisDetection from "@hooks/useEllipsisDetection";

// Types
import { IAdvancedSearchItem } from "../types";

// Styles
import "./AdvancedSearchItem.scss";

const ICON_SIZE = 20;
const SEPARATOR_SIZE = 16;

interface IAdvancedSearchItemTextProps {
    /**
     * Which text of the item it is. It is the BEM element of the text.<br>
     * Possible values: `idText | title | helperText | dateText`
     */
    element: "idText" | "title" | "helperText" | "dateText";
    /**
     * The text to display. It is also shown in the tooltip when it does not fit.
     */
    text: string;
}

/**
 * A single-line text of the `AdvancedSearchItem` that shows its full content in a tooltip when it is truncated.
 */
const AdvancedSearchItemText: FC<IAdvancedSearchItemTextProps> = ({ element, text }) => {
    const textRef = useRef<HTMLSpanElement | null>(null);
    const isTruncated = useEllipsisDetection(textRef, [text]);

    return (
        <Tooltip text={text} isVisible={isTruncated}>
            <span className={`advancedSearchItem__${element} ellipsis-text`} ref={textRef}>
                {text}
            </span>
        </Tooltip>
    );
};

interface IAdvancedSearchItemProps {
    /**
     * Additional class for the parent element.
     * This prop should be used to set placement properties for the element relative to its parent using BEM conventions.
     */
    className?: string;
    /**
     * The item to render.
     */
    item: IAdvancedSearchItem;
    /**
     * Callback fired when the item is clicked. Providing it makes the item interactive.
     */
    onClick?: (item: IAdvancedSearchItem) => void;
}

/**
 * A single row of the `AdvancedSearch` results: icon, identifier, title, helper text, date and icon actions.
 */
const AdvancedSearchItem: FC<IAdvancedSearchItemProps> = ({ className, item, onClick }) => {
    const { Icon, idText, title, helperText, dateText, disabled, actions } = item;

    const content = (
        <>
            {Icon && <Icon className="advancedSearchItem__icon" size={ICON_SIZE} />}
            <span className="advancedSearchItem__info">
                <span className="advancedSearchItem__heading">
                    {idText && <AdvancedSearchItemText element="idText" text={idText} />}
                    <AdvancedSearchItemText element="title" text={title} />
                </span>
                {(helperText || dateText) && (
                    <span className="advancedSearchItem__details">
                        {helperText && <AdvancedSearchItemText element="helperText" text={helperText} />}
                        {helperText && dateText && (
                            <CircleSmallFilled className="advancedSearchItem__separator" size={SEPARATOR_SIZE} />
                        )}
                        {dateText && <AdvancedSearchItemText element="dateText" text={dateText} />}
                    </span>
                )}
            </span>
        </>
    );

    return (
        <li
            className={classNames(
                "advancedSearchItem",
                {
                    advancedSearchItem_interactive: !!onClick && !disabled,
                    advancedSearchItem_disabled: disabled
                },
                className
            )}
        >
            {onClick ? (
                <button
                    type="button"
                    className="advancedSearchItem__content"
                    disabled={disabled}
                    onClick={() => onClick(item)}
                >
                    {content}
                </button>
            ) : (
                <div className="advancedSearchItem__content">{content}</div>
            )}
            {!!actions?.length && (
                <div className="advancedSearchItem__actions">
                    {actions.map((action) => (
                        <Tooltip key={action.id} text={action.tooltipText} isVisible={!!action.tooltipText}>
                            <Button
                                Icon={action.Icon}
                                appearance="secondary"
                                layout="text"
                                size="small"
                                disabled={disabled || action.disabled}
                                aria-label={action["aria-label"] || action.tooltipText}
                                onClick={(event) => action.onClick?.(item, event)}
                            />
                        </Tooltip>
                    ))}
                </div>
            )}
        </li>
    );
};

export { IAdvancedSearchItemProps, AdvancedSearchItem as default };
