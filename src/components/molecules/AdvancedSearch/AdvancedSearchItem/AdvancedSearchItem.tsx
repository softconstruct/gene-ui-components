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

    const idTextRef = useRef<HTMLSpanElement | null>(null);
    const titleRef = useRef<HTMLSpanElement | null>(null);
    const helperTextRef = useRef<HTMLSpanElement | null>(null);
    const isIdTextTruncated = useEllipsisDetection(idTextRef, [idText]);
    const isTitleTruncated = useEllipsisDetection(titleRef, [title]);
    const isHelperTextTruncated = useEllipsisDetection(helperTextRef, [helperText]);

    const content = (
        <>
            {Icon && <Icon className="advancedSearchItem__icon" size={ICON_SIZE} />}
            <span className="advancedSearchItem__info">
                <span className="advancedSearchItem__heading">
                    {idText && (
                        <Tooltip text={idText} isVisible={isIdTextTruncated}>
                            <span className="advancedSearchItem__idText ellipsis-text" ref={idTextRef}>
                                {idText}
                            </span>
                        </Tooltip>
                    )}
                    <Tooltip text={title} isVisible={isTitleTruncated}>
                        <span className="advancedSearchItem__title ellipsis-text" ref={titleRef}>
                            {title}
                        </span>
                    </Tooltip>
                </span>
                {(helperText || dateText) && (
                    <span className="advancedSearchItem__details">
                        {helperText && (
                            <Tooltip text={helperText} isVisible={isHelperTextTruncated}>
                                <span className="advancedSearchItem__helperText ellipsis-text" ref={helperTextRef}>
                                    {helperText}
                                </span>
                            </Tooltip>
                        )}
                        {helperText && dateText && (
                            <CircleSmallFilled className="advancedSearchItem__separator" size={SEPARATOR_SIZE} />
                        )}
                        {dateText && <span className="advancedSearchItem__dateText ellipsis-text">{dateText}</span>}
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
